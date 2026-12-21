import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import BlogPost from "@/models/BlogPost";
import { getStaffSession } from "@/lib/guards/authGuard";
import {
  analyzeBlogSeo,
  buildBlogSchemaJson,
  generateBlogSeoSuggestions,
  getInternalLinkAnalysis,
  slugifyText,
} from "@/lib/seo/blogSeoEngine";
import { getDynamicSiteUrl } from "@/lib/runtimeConfig";

async function checkBlogPermission(req: NextRequest): Promise<NextResponse | null> {
  const session = await getStaffSession(req);
  if (
    session &&
    !session.isSuperAdmin &&
    !session.permissions.includes("blogs")
  ) {
    return NextResponse.json(
      { success: false, error: "Forbidden: Blog SEO access required." },
      { status: 403 }
    );
  }
  return null;
}

async function resolveUniqueSlug(rawSlug: string, excludeBlogId?: string): Promise<string> {
  const base = slugifyText(rawSlug);
  let candidate = base;
  let counter = 2;

  while (true) {
    const query: Record<string, unknown> = {
      $or: [{ slug: candidate }, { "seo.seoSlug": candidate }],
    };
    if (excludeBlogId) {
      query._id = { $ne: excludeBlogId };
    }
    const exists = await BlogPost.findOne(query).select("_id").lean();
    if (!exists) return candidate;
    candidate = `${base}-${counter}`;
    counter += 1;
  }
}

export async function GET(req: NextRequest) {
  try {
    const forbidden = await checkBlogPermission(req);
    if (forbidden) return forbidden;

    await dbConnect();
    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const filter = (searchParams.get("filter") || "all").trim();

    const allBlogs = await BlogPost.find()
      .sort({ publishedAt: -1, createdAt: -1 })
      .lean();

    const publishedBlogs = allBlogs.filter(
      (b) => b.status !== "draft" && b.isPublished !== false
    );

    const withSeoTitle = publishedBlogs.filter((b) =>
      Boolean(b.seo?.seoTitle?.trim())
    ).length;
    const missingMetaDesc = publishedBlogs.filter(
      (b) => !b.seo?.metaDescription?.trim()
    ).length;
    const missingFocusKw = publishedBlogs.filter(
      (b) => !b.seo?.focusKeyword?.trim()
    ).length;
    const missingAlt = publishedBlogs.filter(
      (b) => !b.seo?.ogImageAlt?.trim()
    ).length;
    const noindexCount = allBlogs.filter(
      (b) => b.seo?.robotsIndex === "noindex"
    ).length;

    const titleCounts: Record<string, number> = {};
    const descCounts: Record<string, number> = {};
    for (const b of allBlogs) {
      const st = (b.seo?.seoTitle || "").trim().toLowerCase();
      if (st) titleCounts[st] = (titleCounts[st] || 0) + 1;
      const md = (b.seo?.metaDescription || "").trim().toLowerCase();
      if (md) descCounts[md] = (descCounts[md] || 0) + 1;
    }
    const dupTitles = Object.values(titleCounts).filter((c) => c > 1).length;
    const dupDescs = Object.values(descCounts).filter((c) => c > 1).length;

    const summaries = allBlogs.map((b) => ({
      _id: String(b._id),
      title: b.title,
      slug: b.slug,
      seo: b.seo,
    }));

    const rows = allBlogs.map((b) => {
      const storedScore = b.seo?.seoScore;
      const computedScore =
        typeof storedScore === "number" && storedScore > 0
          ? storedScore
          : analyzeBlogSeo(
              {
                blogId: String(b._id),
                title: b.title,
                excerpt: b.excerpt,
                content: b.content,
                category: b.category,
                coverImage: b.coverImage,
                bannerImage: b.bannerImage,
                slug: b.slug,
                seo: b.seo,
              },
              summaries
            ).score;

      const issues: string[] = [];
      if (!b.seo?.seoTitle?.trim()) issues.push("No SEO Title");
      if (!b.seo?.metaDescription?.trim()) issues.push("No Meta Desc");
      if (!b.seo?.focusKeyword?.trim()) issues.push("No Keyword");
      if (!b.seo?.ogImageAlt?.trim()) issues.push("No Image ALT");

      return {
        _id: String(b._id),
        title: b.title,
        slug: b.slug,
        category: b.category,
        status: b.status || (b.isPublished === false ? "draft" : "published"),
        publishedAt: b.publishedAt,
        focusKeyword: b.seo?.focusKeyword || "",
        seoTitle: b.seo?.seoTitle || "",
        metaDescription: b.seo?.metaDescription || "",
        ogImageAlt: b.seo?.ogImageAlt || "",
        robotsIndex: b.seo?.robotsIndex || "index",
        sitemapEnabled: b.seo?.sitemapEnabled !== false,
        seoScore: computedScore,
        issues,
      };
    });

    const lowScoreCount = publishedBlogs.filter((b) => {
      const row = rows.find((r) => r._id === String(b._id));
      return (row?.seoScore || 0) < 60;
    }).length;

    const filteredRows = rows.filter((r) => {
      if (search) {
        const matchesSearch =
          r.title.toLowerCase().includes(search) ||
          r.seoTitle.toLowerCase().includes(search) ||
          r.focusKeyword.toLowerCase().includes(search) ||
          r.slug.toLowerCase().includes(search);
        if (!matchesSearch) return false;
      }

      switch (filter) {
        case "low_score":
          return r.seoScore < 60;
        case "missing_meta":
          return !r.metaDescription.trim();
        case "missing_kw":
          return !r.focusKeyword.trim();
        case "missing_alt":
          return !r.ogImageAlt.trim();
        case "noindex":
          return r.robotsIndex === "noindex";
        default:
          return true;
      }
    });

    return NextResponse.json({
      success: true,
      metrics: {
        totalPublished: publishedBlogs.length,
        totalAll: allBlogs.length,
        withSeoTitle,
        missingMetaDesc,
        missingFocusKw,
        missingAlt,
        dupTitles,
        dupDescs,
        noindexCount,
        lowScoreCount,
      },
      rows: filteredRows,
      siteBaseUrl: await getDynamicSiteUrl(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to load blog SEO dashboard",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const forbidden = await checkBlogPermission(req);
    if (forbidden) return forbidden;

    await dbConnect();
    const body = await req.json();
    const action = String(body.action || "").trim();
    const baseUrl = await getDynamicSiteUrl();

    if (action === "suggest") {
      const suggestions = generateBlogSeoSuggestions({
        title: body.title,
        excerpt: body.excerpt,
        content: body.content,
        category: body.category,
      });
      if (suggestions.seoSlug) {
        suggestions.seoSlug = await resolveUniqueSlug(
          suggestions.seoSlug,
          body.blogId ? String(body.blogId) : undefined
        );
      }
      return NextResponse.json({ success: true, suggestions });
    }

    if (action === "check_slug") {
      const rawSlug = String(body.slug || body.title || "").trim();
      if (!rawSlug) {
        return NextResponse.json(
          { success: false, error: "Slug or title is required." },
          { status: 400 }
        );
      }
      const clean = slugifyText(rawSlug);
      const unique = await resolveUniqueSlug(
        clean,
        body.blogId ? String(body.blogId) : undefined
      );
      return NextResponse.json({
        success: true,
        slug: unique,
        isDuplicate: clean !== unique,
      });
    }

    if (action === "analyze") {
      const otherBlogs = await BlogPost.find()
        .select("_id title slug seo.seoTitle seo.metaDescription seo.seoSlug")
        .lean();

      const summaries = otherBlogs.map((b) => ({
        _id: String(b._id),
        title: b.title,
        slug: b.slug,
        seo: b.seo,
      }));

      const analysis = analyzeBlogSeo(
        {
          blogId: body.blogId ? String(body.blogId) : "",
          title: body.title,
          excerpt: body.excerpt,
          content: body.content,
          category: body.category,
          authorName: body.authorName,
          publishedAt: body.publishedAt,
          coverImage: body.coverImage,
          bannerImage: body.bannerImage,
          slug: body.slug,
          seo: body.seo,
        },
        summaries
      );

      const internalLinks = getInternalLinkAnalysis(
        String(body.content || ""),
        String(body.title || ""),
        summaries.filter((b) => b._id !== String(body.blogId || "")),
        body.blogId ? String(body.blogId) : ""
      );

      const finalSlug = String(body.seo?.seoSlug || body.slug || "article-slug").trim();
      const canonical =
        String(body.seo?.canonicalUrl || "").trim() || `${baseUrl}/blog/${finalSlug}`;

      const schemaPreview = buildBlogSchemaJson({
        title: String(body.title || ""),
        excerpt: String(body.excerpt || ""),
        content: String(body.content || ""),
        authorName: String(body.authorName || "Rare Education Admissions Team"),
        publishedAt: body.publishedAt || new Date(),
        updatedAt: new Date(),
        coverImage: body.bannerImage || body.coverImage,
        seo: body.seo,
        canonicalUrl: canonical,
        baseUrl,
      });

      return NextResponse.json({
        success: true,
        analysis,
        internalLinks,
        schemaPreview,
        canonicalPreview: canonical,
        siteBaseUrl: baseUrl,
      });
    }

    if (action === "autosave" || action === "quick_edit") {
      const targetId = String(body.blogId || "").trim();
      if (!targetId) {
        return NextResponse.json(
          { success: false, error: "Save the article first to update SEO settings." },
          { status: 400 }
        );
      }

      const existing = await BlogPost.findById(targetId);
      if (!existing) {
        return NextResponse.json(
          { success: false, error: "Blog post not found." },
          { status: 404 }
        );
      }

      const currentSeo = existing.seo ? JSON.parse(JSON.stringify(existing.seo)) : {};
      const incomingSeo = body.seo || {};
      const nextSeo =
        action === "quick_edit"
          ? {
              ...currentSeo,
              focusKeyword:
                incomingSeo.focusKeyword !== undefined
                  ? String(incomingSeo.focusKeyword).trim()
                  : currentSeo.focusKeyword || "",
              seoTitle:
                incomingSeo.seoTitle !== undefined
                  ? String(incomingSeo.seoTitle).trim()
                  : currentSeo.seoTitle || "",
              metaDescription:
                incomingSeo.metaDescription !== undefined
                  ? String(incomingSeo.metaDescription).trim()
                  : currentSeo.metaDescription || "",
              robotsIndex:
                incomingSeo.robotsIndex === "noindex" ? "noindex" : "index",
            }
          : {
              ...currentSeo,
              ...incomingSeo,
            };

      const otherBlogs = await BlogPost.find({ _id: { $ne: existing._id } })
        .select("_id title slug seo.seoTitle seo.metaDescription seo.seoSlug")
        .lean();

      const analysis = analyzeBlogSeo(
        {
          blogId: String(existing._id),
          title: body.title ?? existing.title,
          excerpt: body.excerpt ?? existing.excerpt,
          content: body.content ?? existing.content,
          category: body.category ?? existing.category,
          coverImage: body.coverImage ?? existing.coverImage,
          bannerImage: body.bannerImage ?? existing.bannerImage,
          slug: existing.slug,
          seo: nextSeo,
        },
        otherBlogs.map((b) => ({
          _id: String(b._id),
          title: b.title,
          slug: b.slug,
          seo: b.seo,
        }))
      );

      nextSeo.seoScore = analysis.score;
      existing.seo = nextSeo;
      await existing.save();

      try {
        revalidateTag("blogs", "max");
        revalidatePath("/blog");
        revalidatePath(`/blog/${existing.slug}`);
        revalidatePath("/sitemap.xml");
      } catch {
        // Non-blocking revalidation
      }

      return NextResponse.json({
        success: true,
        seoScore: analysis.score,
        analysis,
        message: action === "quick_edit" ? "SEO Quick Edit saved." : "SEO autosaved.",
      });
    }

    if (action === "revalidate_sitemap") {
      try {
        revalidateTag("blogs", "max");
        revalidatePath("/blog");
        revalidatePath("/sitemap.xml");
      } catch {
        // Non-blocking
      }
      const indexableCount = await BlogPost.countDocuments({
        isPublished: { $ne: false },
        status: { $ne: "draft" },
        "seo.robotsIndex": { $ne: "noindex" },
        "seo.sitemapEnabled": { $ne: false },
      });
      return NextResponse.json({
        success: true,
        message: `Sitemap refreshed (${indexableCount} indexable blog URLs active).`,
      });
    }

    return NextResponse.json(
      { success: false, error: "Unsupported SEO action." },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to process blog SEO action",
      },
      { status: 500 }
    );
  }
}
