import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import BlogPost from "@/models/BlogPost";
import { analyzeBlogSeo, slugifyText } from "@/lib/seo/blogSeoEngine";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await dbConnect();
    const { slug } = await params;

    const blog = await BlogPost.findOne({ slug });
    if (!blog) {
      return NextResponse.json(
        { error: "Blog article not found" },
        { status: 404 }
      );
    }

    // Increment view count asynchronously unless opened in Admin Editor
    if (request.nextUrl.searchParams.get("edit") !== "1") {
      await BlogPost.updateOne({ _id: blog._id }, { $inc: { views: 1 } });
    }

    // Fetch up to 3 related articles
    const relatedBlogs = await BlogPost.find({
      slug: { $ne: slug },
    })
      .sort({ publishedAt: -1 })
      .limit(3);

    return NextResponse.json({
      success: true,
      blog,
      relatedBlogs,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch blog article",
      },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await dbConnect();
    const { slug } = await params;
    const body = await request.json();

    const existing = await BlogPost.findOne({ slug });
    if (!existing) {
      return NextResponse.json(
        { error: "Blog article not found" },
        { status: 404 }
      );
    }

    const nextSlugRaw = body.seo?.seoSlug || body.slug || existing.slug;
    const baseNextSlug = slugifyText(String(nextSlugRaw));
    let finalSlug = baseNextSlug;
    let suffix = 2;
    while (
      await BlogPost.findOne({
        slug: finalSlug,
        _id: { $ne: existing._id },
      })
        .select("_id")
        .lean()
    ) {
      finalSlug = `${baseNextSlug}-${suffix}`;
      suffix += 1;
    }

    const nextStatus =
      body.status === "draft"
        ? "draft"
        : body.status === "published"
        ? "published"
        : existing.status || "published";

    const nextSeo = {
      ...(existing.seo ? JSON.parse(JSON.stringify(existing.seo)) : {}),
      ...(body.seo || {}),
      seoSlug: finalSlug,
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
        slug: finalSlug,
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

    const updateDoc = {
      ...body,
      slug: finalSlug,
      status: nextStatus,
      isPublished: nextStatus === "published",
      seo: nextSeo,
    };

    const updated = await BlogPost.findByIdAndUpdate(existing._id, updateDoc, {
      new: true,
    });
    if (!updated) {
      return NextResponse.json(
        { error: "Blog article not found" },
        { status: 404 }
      );
    }

    try {
      revalidateTag("blogs", "max");
      revalidatePath("/blog");
      revalidatePath(`/blog/${slug}`);
      if (updated.slug && updated.slug !== slug) {
        revalidatePath(`/blog/${updated.slug}`);
      }
      revalidatePath("/sitemap.xml");
    } catch {
      // Ignore revalidation errors
    }

    return NextResponse.json({
      success: true,
      message: "Blog article updated successfully",
      blog: updated,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to update blog article",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await dbConnect();
    const { slug } = await params;

    const deleted = await BlogPost.findOneAndDelete({ slug });
    if (!deleted) {
      return NextResponse.json(
        { error: "Blog article not found" },
        { status: 404 }
      );
    }

    try {
      revalidateTag("blogs", "max");
      revalidatePath("/blog");
      revalidatePath(`/blog/${slug}`);
      revalidatePath("/sitemap.xml");
    } catch {
      // Ignore revalidation errors
    }

    return NextResponse.json({
      success: true,
      message: "Blog article deleted successfully",
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to delete blog article",
      },
      { status: 500 }
    );
  }
}
