import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import BlogPost from "@/models/BlogPost";
import Faq from "@/models/Faq";
import {
  buildBlogSchemaJson,
  buildBreadcrumbSchemaJson,
  buildFaqSchemaJson,
} from "@/lib/seo/blogSeoEngine";
import { getDynamicSiteUrl } from "@/lib/runtimeConfig";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import ArticleShareBar from "@/components/blog/ArticleShareBar";
import BlogCommentsSection from "@/components/blog/BlogCommentsSection";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import {
  Calendar,
  Clock,
  Home,
  ChevronRight,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  Phone,
  Sparkles,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export const instant = false;

async function getSiteSettings() {
  try {
    await dbConnect();
    const settings = await SiteSetting.findOne().lean();
    return settings ? JSON.parse(JSON.stringify(settings)) : null;
  } catch {
    return null;
  }
}

async function getBlogPost(slug: string) {
  try {
    await dbConnect();
    const post = await BlogPost.findOne({
      slug,
      status: { $ne: "draft" },
      isPublished: { $ne: false },
    }).lean();
    if (!post) return null;

    // Fetch up to 3 related posts and active FAQs (when enabled)
    const [related, faqs] = await Promise.all([
      BlogPost.find({
        slug: { $ne: slug },
        status: { $ne: "draft" },
        isPublished: { $ne: false },
      })
        .sort({ publishedAt: -1 })
        .limit(3)
        .lean(),
      post.showFaq !== false
        ? Faq.find({ isActive: true }).sort({ order: 1, _id: 1 }).limit(12).lean()
        : Promise.resolve([]),
    ]);

    return {
      post: JSON.parse(JSON.stringify(post)),
      related: JSON.parse(JSON.stringify(related)),
      faqs: JSON.parse(JSON.stringify(faqs)),
    };
  } catch (err) {
    console.error("Error fetching blog post:", err);
    return null;
  }
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  await dbConnect();
  const post = await BlogPost.findOne({ slug }).lean();

  if (!post || post.status === "draft" || post.isPublished === false) {
    return {
      title: "Article Not Found | Rare Education",
      robots: { index: false, follow: false },
    };
  }

  const seo = post.seo || {};
  const metaTitle = seo.seoTitle?.trim() || `${post.title} | Rare Education Blog`;
  const metaDescription = seo.metaDescription?.trim() || post.excerpt;
  const canonicalUrl = seo.canonicalUrl?.trim() || `/blog/${slug}`;
  const ogTitle = seo.ogTitle?.trim() || metaTitle;
  const ogDescription = seo.ogDescription?.trim() || metaDescription;
  const ogImage =
    seo.ogImage?.trim() ||
    post.bannerImage?.trim() ||
    post.coverImage ||
    "/images/mbbs-abroad-consultancy-in-india-best.webp";
  const ogImageAlt = seo.ogImageAlt?.trim() || post.title;
  const twitterTitle = seo.twitterTitle?.trim() || ogTitle;
  const twitterDescription = seo.twitterDescription?.trim() || ogDescription;
  const twitterImage = seo.twitterImage?.trim() || ogImage;
  const extraKeywords = (seo.additionalKeywords || "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
  const keywords = Array.from(
    new Set([
      ...(seo.focusKeyword ? [seo.focusKeyword] : []),
      ...extraKeywords,
      ...(Array.isArray(post.tags) ? post.tags : []),
    ])
  );

  return {
    title: metaTitle,
    description: metaDescription,
    keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: seo.robotsIndex !== "noindex",
      follow: seo.robotsFollow !== "nofollow",
      noarchive: Boolean(seo.robotsNoarchive),
      nosnippet: Boolean(seo.robotsNosnippet),
      noimageindex: Boolean(seo.robotsNoimageindex),
      googleBot: {
        index: seo.robotsIndex !== "noindex",
        follow: seo.robotsFollow !== "nofollow",
        "max-snippet": typeof seo.maxSnippet === "number" ? seo.maxSnippet : -1,
        "max-image-preview": seo.maxImagePreview || "large",
        "max-video-preview":
          typeof seo.maxVideoPreview === "number" ? seo.maxVideoPreview : -1,
      },
    },
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title: ogTitle,
      description: ogDescription,
      publishedTime: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
      authors: [
        typeof post.author === "string"
          ? post.author
          : post.author?.name || "Rare Education Admissions Team",
      ],
      images: [
        {
          url: ogImage,
          alt: ogImageAlt,
        },
      ],
    },
    twitter: {
      card: seo.twitterCardType === "summary" ? "summary" : "summary_large_image",
      title: twitterTitle,
      description: twitterDescription,
      images: [twitterImage],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const [data, settings] = await Promise.all([
    getBlogPost(slug),
    getSiteSettings(),
  ]);

  if (!data || !data.post) {
    notFound();
  }

  const { post, related, faqs } = data;

  const logoUrl = settings?.logoUrl || "/images/logo/main-logo.webp";
  const contactPhone = settings?.contactPhone || "+919667644116";
  const contactPhoneHref = `tel:${contactPhone.replace(/[^0-9+]/g, "")}`;
  const socialLinks = settings?.socialLinks || {
    whatsapp: "+919667644116",
    facebook: "https://facebook.com/rareeducation",
    instagram: "https://instagram.com/rareeducation",
    youtube: "https://youtube.com/@rareeducation",
    linkedin: "https://linkedin.com/company/rareeducation",
    twitter: "https://x.com/rareeducation",
  };
  const whatsappClean = socialLinks.whatsapp
    ? socialLinks.whatsapp.startsWith("http")
      ? socialLinks.whatsapp
      : "https://wa.me/" + socialLinks.whatsapp.replace(/[^0-9]/g, "")
    : "https://wa.me/919667644116";

  const formatDate = (d: string | Date) => {
    try {
      return new Date(d).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "November 2026";
    }
  };

  const formatInlineMarkdown = (text: string) =>
    text
      .replace(
        /\[([^\]]+)\]\(([^)\s]+)\)/g,
        '<a href="$2" class="text-[#1e3e8a] font-semibold underline decoration-blue-300 hover:decoration-[#1e3e8a]">$1</a>'
      )
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-slate-900">$1</strong>')
      .replace(/\*(.*?)\*/g, "<em>$1</em>");

  type ContentBlock =
    | { type: "hr" }
    | { type: "h2"; text: string }
    | { type: "h3"; text: string }
    | { type: "ul"; items: string[] }
    | { type: "ol"; items: string[] }
    | { type: "quote"; text: string }
    | { type: "table"; headers: string[]; rows: string[][] }
    | { type: "p"; text: string };

  const parseMarkdownBlocks = (raw: string): ContentBlock[] => {
    const lines = raw.replace(/\r\n/g, "\n").split("\n");
    const blocks: ContentBlock[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i].trim();

      if (!line) {
        i++;
        continue;
      }

      // Horizontal rule (--- or ***)
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
        blocks.push({ type: "hr" });
        i++;
        continue;
      }

      // H2
      if (line.startsWith("## ")) {
        blocks.push({ type: "h2", text: line.replace(/^##\s+/, "") });
        i++;
        continue;
      }

      // H3
      if (line.startsWith("### ")) {
        blocks.push({ type: "h3", text: line.replace(/^###\s+/, "") });
        i++;
        continue;
      }

      // Blockquote
      if (line.startsWith("> ")) {
        const quoteLines: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith("> ")) {
          quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
          i++;
        }
        blocks.push({ type: "quote", text: quoteLines.join(" ") });
        continue;
      }

      // Bullet list (- or *)
      if (/^[-*]\s+/.test(line)) {
        const items: string[] = [];
        while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
          i++;
        }
        blocks.push({ type: "ul", items });
        continue;
      }

      // Numbered list (1. 2. 3.)
      if (/^\d+\.\s+/.test(line)) {
        const items: string[] = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
          i++;
        }
        blocks.push({ type: "ol", items });
        continue;
      }

      // Markdown table
      if (line.startsWith("|")) {
        const tableLines: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith("|")) {
          tableLines.push(lines[i].trim());
          i++;
        }
        if (tableLines.length >= 2) {
          const headers = tableLines[0]
            .split("|")
            .map((c) => c.trim())
            .filter(Boolean);
          const rows = tableLines
            .slice(2)
            .map((r) =>
              r
                .split("|")
                .map((c) => c.trim())
                .filter(Boolean)
            )
            .filter((cells) => cells.length > 0);
          blocks.push({ type: "table", headers, rows });
        }
        continue;
      }

      // Regular paragraph (stop before blank line, heading, list, rule, quote, or table)
      const paraLines: string[] = [];
      while (i < lines.length) {
        const cur = lines[i].trim();
        if (
          !cur ||
          /^(-{3,}|\*{3,}|_{3,})$/.test(cur) ||
          cur.startsWith("## ") ||
          cur.startsWith("### ") ||
          cur.startsWith("> ") ||
          /^[-*]\s+/.test(cur) ||
          /^\d+\.\s+/.test(cur) ||
          cur.startsWith("|")
        ) {
          break;
        }
        paraLines.push(cur);
        i++;
      }
      if (paraLines.length > 0) {
        blocks.push({ type: "p", text: paraLines.join(" ") });
      }
    }

    return blocks;
  };

  const contentBlocks = parseMarkdownBlocks(post.content || "");

  const destinations = [
    { name: "Uzbekistan", flag: "🇺🇿", href: "/mbbs-in-uzbekistan", fee: "From $3,200/yr" },
    { name: "Mongolia", flag: "🇲🇳", href: "/mbbs-in-mongolia", fee: "From $3,200/yr" },
    { name: "Philippines", flag: "🇵🇭", href: "/mbbs-in-philippines", fee: "From $3,400/yr" },
  ];

  const siteUrl = await getDynamicSiteUrl();
  const seo = post.seo || {};
  const canonicalUrl = seo.canonicalUrl?.trim() || `${siteUrl}/blog/${slug}`;
  const authorName =
    typeof post.author === "string"
      ? post.author
      : post.author?.name || "Rare Education Admissions Team";

  let mainSchemaJsonStr = seo.schemaJson?.trim() || "";
  if (mainSchemaJsonStr) {
    try {
      JSON.parse(mainSchemaJsonStr);
    } catch {
      mainSchemaJsonStr = "";
    }
  }
  if (!mainSchemaJsonStr) {
    mainSchemaJsonStr = buildBlogSchemaJson({
      title: post.title,
      excerpt: post.excerpt,
      content: post.content || "",
      authorName,
      publishedAt: post.publishedAt,
      updatedAt: post.updatedAt || post.publishedAt,
      coverImage: post.bannerImage || post.coverImage,
      seo,
      canonicalUrl,
      baseUrl: siteUrl,
    });
  }

  const breadcrumbSchemaJsonStr =
    seo.breadcrumbVisible !== false
      ? buildBreadcrumbSchemaJson({
          baseUrl: siteUrl,
          articleTitle: post.title,
          articleUrl: canonicalUrl,
        })
      : null;

  const faqSchemaJsonStr =
    post.showFaq !== false && Array.isArray(faqs) && faqs.length > 0
      ? buildFaqSchemaJson(faqs)
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 font-dm-sans selection:bg-[#002147] selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: mainSchemaJsonStr }}
      />
      {breadcrumbSchemaJsonStr && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: breadcrumbSchemaJsonStr }}
        />
      )}
      {faqSchemaJsonStr && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: faqSchemaJsonStr }}
        />
      )}
      {/* 1. Oxford Site Header */}
      <SiteHeader logoUrl={logoUrl} />

      {/* 2. Breadcrumb Navigation Bar */}
      <nav
        aria-label="Breadcrumb"
        className="w-full bg-[#f8fafc] border-b border-slate-200/90 py-3"
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex items-center justify-between gap-4">
          <ol className="flex items-center space-x-2 text-xs sm:text-sm text-slate-500 overflow-x-auto scrollbar-none py-0.5 min-w-0">
            <li className="flex items-center space-x-1.5 shrink-0">
              <Link
                href="/"
                className="flex items-center text-slate-500 hover:text-[#002147] transition-colors"
              >
                <Home className="w-3.5 h-3.5 mr-1" />
                <span>Home</span>
              </Link>
            </li>
            <li className="shrink-0 text-slate-300">
              <ChevronRight className="w-3.5 h-3.5" />
            </li>
            <li className="shrink-0">
              <Link
                href="/blog"
                className="text-slate-500 hover:text-[#002147] transition-colors"
              >
                <span>Blog</span>
              </Link>
            </li>
            <li className="shrink-0 text-slate-300">
              <ChevronRight className="w-3.5 h-3.5" />
            </li>
            <li className="font-semibold text-[#002147] truncate max-w-[180px] sm:max-w-md">
              <span>{post.title}</span>
            </li>
          </ol>

          <Link
            href="/blog"
            className="text-xs font-bold text-[#002147] hover:underline shrink-0 hidden sm:inline"
          >
            ← Back to all articles
          </Link>
        </div>
      </nav>

      {/* 3. Editorial Article Header & Featured Media */}
      <section className="w-full bg-gradient-to-b from-[#f4f8fc] via-[#f9fbfd] to-white border-b border-slate-100">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 pt-8 sm:pt-12 pb-8 sm:pb-10">
          <div className="max-w-6xl mx-auto">
          <header className="space-y-5">
            {/* Category & Meta Strip (Clean — no fake view count) */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="inline-flex items-center bg-[#002147] text-white font-semibold uppercase tracking-wider px-3 py-1 rounded-full shadow-xs">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
                <Calendar className="w-3.5 h-3.5 text-[#002147]/70" />
                <span>{formatDate(post.publishedAt)}</span>
              </span>
              <span className="text-slate-300">•</span>
              <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
                <Clock className="w-3.5 h-3.5 text-[#002147]/70" />
                <span>{post.readTime || "5 min read"}</span>
              </span>
            </div>

            {/* Editorial Tiempos Headline H1 */}
            <h1 className="font-tiempos font-light text-[28px] leading-[36px] sm:text-[40px] sm:leading-[48px] lg:text-[46px] lg:leading-[54px] tracking-[-0.015em] text-[#1e3e8a]">
              {post.title}
            </h1>

            {/* Lead Excerpt */}
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl font-dm-sans">
              {post.excerpt}
            </p>

            {/* Author & Share Bar */}
            <div className="pt-5 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center space-x-3.5">
                <div className="w-11 h-11 rounded-full overflow-hidden relative bg-slate-200 shrink-0 ring-2 ring-white shadow-xs">
                  <Image
                    src={post.author?.avatar || "/images/logo/main-logo.webp"}
                    alt={post.author?.name || "Rare Education Editorial"}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {post.author?.name || "Rare Education Editorial Team"}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {post.author?.role || "MBBS Abroad Advisory Desk"}
                  </p>
                </div>
              </div>

              <ArticleShareBar title={post.title} slug={post.slug} />
            </div>
          </header>

          {/* Hero Featured Image */}
          <div className="mt-8">
            <div className="relative aspect-[16/9] max-h-[480px] w-full rounded-2xl overflow-hidden shadow-lg border border-slate-200/80 bg-slate-100">
              <Image
                src={post.bannerImage || post.coverImage}
                alt={seo.ogImageAlt?.trim() || post.title}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1152px) 100vw, 1152px"
              />
            </div>
          </div>
          </div>
        </div>
      </section>

      {/* 4. Main Article Content & Sticky Sidebar */}
      <main className="flex-1 max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-10 sm:py-14 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 max-w-6xl mx-auto items-start">
          {/* Main Article Content (8 cols) */}
          <article className="lg:col-span-8 min-w-0 space-y-6 text-slate-700 leading-relaxed text-[15px] sm:text-[17px] font-dm-sans">
            {/* Verified Editorial Trust Note */}
            <div className="flex items-start gap-3 px-4 py-3.5 rounded-xl bg-[#f4f8fc] border border-blue-100 text-xs sm:text-sm text-slate-700">
              <ShieldCheck className="w-5 h-5 text-[#1e3e8a] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="font-semibold text-[#002147]">Verified Student Guide (2026–27):</strong>{" "}
                Prepared by the Rare Education International Admissions &amp; Student Welfare Desk based on current university campus guidelines.
              </p>
            </div>

            {/* Render formatted markdown content */}
            <div className="space-y-5 pt-1">
              {contentBlocks.map((block, idx) => {
                if (block.type === "hr") {
                  return <hr key={idx} className="my-6 border-slate-200/80" />;
                }

                if (block.type === "h2") {
                  return (
                    <h2
                      key={idx}
                      className="font-tiempos font-light text-2xl sm:text-[28px] leading-[1.28] text-[#1e3e8a] pt-5 pb-2 border-b border-slate-200/80"
                    >
                      {block.text}
                    </h2>
                  );
                }

                if (block.type === "h3") {
                  return (
                    <h3
                      key={idx}
                      className="font-tiempos font-normal text-xl sm:text-[22px] leading-snug text-[#002147] pt-3"
                    >
                      {block.text}
                    </h3>
                  );
                }

                if (block.type === "quote") {
                  return (
                    <blockquote
                      key={idx}
                      className="border-l-4 border-[#002147] bg-slate-50 px-5 py-4 rounded-r-xl italic text-slate-700 text-sm sm:text-base"
                      dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(block.text) }}
                    />
                  );
                }

                if (block.type === "ul") {
                  return (
                    <ul
                      key={idx}
                      className="space-y-2.5 my-3 bg-slate-50/70 border border-slate-200/70 rounded-xl p-4 sm:p-5"
                    >
                      {block.items.map((item, itemIdx) => (
                        <li
                          key={itemIdx}
                          className="flex items-start space-x-2.5 text-sm sm:text-[15.5px] text-slate-700 leading-relaxed"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                          <span
                            dangerouslySetInnerHTML={{
                              __html: formatInlineMarkdown(item),
                            }}
                          />
                        </li>
                      ))}
                    </ul>
                  );
                }

                if (block.type === "ol") {
                  return (
                    <ol key={idx} className="space-y-2.5 my-3">
                      {block.items.map((item, itemIdx) => (
                        <li
                          key={itemIdx}
                          className="flex items-start gap-3 text-sm sm:text-[15.5px] text-slate-700 leading-relaxed"
                        >
                          <span className="w-6 h-6 rounded-full bg-[#002147] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {itemIdx + 1}
                          </span>
                          <span
                            dangerouslySetInnerHTML={{
                              __html: formatInlineMarkdown(item),
                            }}
                          />
                        </li>
                      ))}
                    </ol>
                  );
                }

                if (block.type === "table") {
                  return (
                    <div
                      key={idx}
                      className="overflow-x-auto my-6 border border-slate-200 rounded-xl shadow-2xs"
                    >
                      <table className="w-full text-left text-xs sm:text-sm">
                        <thead className="bg-[#002147] text-white">
                          <tr>
                            {block.headers.map((h, hIdx) => (
                              <th key={hIdx} className="px-4 py-3 font-semibold whitespace-nowrap">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 bg-white">
                          {block.rows.map((cells, rIdx) => (
                            <tr key={rIdx} className={rIdx % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                              {cells.map((cell, cIdx) => (
                                <td key={cIdx} className="px-4 py-3 text-slate-700">
                                  <span
                                    dangerouslySetInnerHTML={{
                                      __html: formatInlineMarkdown(cell),
                                    }}
                                  />
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                }

                return (
                  <p
                    key={idx}
                    className="text-[15px] sm:text-[16.5px] text-slate-700 leading-[1.8]"
                    dangerouslySetInnerHTML={{
                      __html: formatInlineMarkdown(block.text),
                    }}
                  />
                );
              })}
            </div>

            {/* Tags Pill Bar */}
            {post.tags && post.tags.length > 0 && (
              <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">
                  Topics:
                </span>
                {post.tags.map((t: string) => (
                  <span
                    key={t}
                    className="px-3 py-1 bg-blue-50/80 text-[#1e3e8a] border border-blue-100 rounded-full text-xs font-semibold"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}

            {/* Author Bio Box */}
            <div className="mt-8 p-5 sm:p-6 rounded-2xl bg-[#f8fafc] border border-slate-200/90 flex flex-col sm:flex-row items-center sm:items-start gap-4">
              <div className="w-16 h-16 rounded-full overflow-hidden relative bg-slate-200 shrink-0 ring-2 ring-white shadow-xs">
                <Image
                  src={post.author?.avatar || "/images/logo/main-logo.webp"}
                  alt={post.author?.name || "Rare Education Editorial"}
                  fill
                  loading="lazy"
                  decoding="async"
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div className="text-center sm:text-left space-y-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h4 className="text-sm sm:text-base font-bold text-slate-900">
                    {post.author?.name || "Rare Education Editorial Team"}
                  </h4>
                  <span className="text-[10px] bg-[#002147] text-white px-2.5 py-0.5 rounded-full font-semibold uppercase tracking-wide">
                    Author
                  </span>
                </div>
                <p className="text-xs font-medium text-[#1e3e8a]">
                  {post.author?.role || "MBBS Abroad Advisory Desk"}
                </p>
                <p className="text-xs sm:text-sm text-slate-600 pt-1 leading-relaxed">
                  Overseas medical education advisor specializing in NMC regulatory compliance, international university selection, campus welfare, and student licensing pathways.
                </p>
              </div>
            </div>

            {/* Optional Blog FAQ Section (with FAQPage JSON-LD) */}
            {post.showFaq !== false && Array.isArray(faqs) && faqs.length > 0 && (
              <div className="mt-8 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1e3e8a]">
                    Frequently Asked Questions
                  </span>
                  <h2 className="font-tiempos text-xl sm:text-2xl font-normal text-[#002147] mt-0.5">
                    Common Questions About Studying MBBS Abroad
                  </h2>
                </div>
                <div className="divide-y divide-slate-100">
                  {faqs.map((faq: { _id: string; question: string; answer: string }) => (
                    <details key={faq._id} className="py-3 group">
                      <summary className="cursor-pointer list-none flex items-center justify-between gap-3 text-sm font-semibold text-slate-900">
                        <span>{faq.question}</span>
                        <span className="text-slate-400 group-open:rotate-45 transition-transform text-lg leading-none">
                          +
                        </span>
                      </summary>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            )}

            {/* Reader Comments & Discussion Section */}
            <BlogCommentsSection blogSlug={post.slug} blogTitle={post.title} />
          </article>

          {/* Sticky Sidebar (4 cols) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            {/* Card 1: Free Counseling Booking */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-[#002147] via-[#072a57] to-[#00152e] text-white shadow-lg space-y-4 relative overflow-hidden border border-white/10">
              <div className="absolute -top-10 -right-10 w-36 h-36 bg-[#00c0f3]/15 rounded-full blur-2xl pointer-events-none" />

              <div className="relative z-10 space-y-2.5">
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#ffdf00]/20 text-[#ffdf00] border border-[#ffdf00]/30 inline-flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3" />
                  <span>Free 1-on-1 Guidance</span>
                </span>
                <h3 className="font-tiempos font-light text-2xl leading-snug text-white">
                  Speak Directly with an Abroad Medical Counselor
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed">
                  Get verified fee breakdowns, university brochures, hostel &amp; Indian mess details, and 2026–27 admission requirements.
                </p>
              </div>

              <div className="relative z-10 pt-1 space-y-2.5">
                <a
                  href={whatsappClean}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center space-x-2 px-4 py-3 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer"
                >
                  <WhatsAppIcon className="w-4 h-4 text-white" />
                  <span>Chat with Counselor on WhatsApp</span>
                </a>

                <a
                  href={contactPhoneHref}
                  className="w-full inline-flex items-center justify-center space-x-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm border border-white/20 transition-all text-center"
                >
                  <Phone className="w-3.5 h-3.5 text-cyan-300" />
                  <span>Call: {contactPhone}</span>
                </a>
              </div>
            </div>

            {/* Card 2: Active MBBS Destinations */}
            <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-[#002147] flex items-center space-x-2 border-b border-slate-100 pb-2.5">
                <GraduationCap className="w-4 h-4 text-[#1e3e8a]" />
                <span>Top MBBS Destinations (2026–27)</span>
              </h3>

              <div className="space-y-1.5">
                {destinations.map((dest) => (
                  <Link
                    key={dest.name}
                    href={dest.href}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-blue-50/70 transition-colors group border border-transparent hover:border-blue-100"
                  >
                    <span className="flex items-center space-x-2.5 text-xs sm:text-sm font-semibold text-slate-700 group-hover:text-[#002147]">
                      <span className="text-base">{dest.flag}</span>
                      <span>MBBS in {dest.name}</span>
                    </span>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full">
                      {dest.fee}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Card 3: Related Articles */}
            {related && related.length > 0 && (
              <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3.5">
                <h3 className="text-sm font-bold text-[#002147] flex items-center space-x-2 border-b border-slate-100 pb-2.5">
                  <BookOpen className="w-4 h-4 text-[#1e3e8a]" />
                  <span>Related Articles</span>
                </h3>

                <div className="space-y-3.5">
                  {related.map((rel: { slug: string; coverImage: string; title: string; readTime?: string }) => (
                    <Link
                      key={rel.slug}
                      href={`/blog/${rel.slug}`}
                      className="flex items-start space-x-3 group"
                    >
                      <div className="w-16 h-14 rounded-lg overflow-hidden relative bg-slate-100 shrink-0 border border-slate-200/70">
                        <Image
                          src={rel.coverImage}
                          alt={rel.title}
                          fill
                          loading="lazy"
                          decoding="async"
                          sizes="64px"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <h4 className="text-xs font-bold text-slate-800 group-hover:text-[#1e3e8a] line-clamp-2 leading-snug transition-colors">
                          {rel.title}
                        </h4>
                        <span className="text-[11px] text-slate-400">
                          {rel.readTime || "5 min read"}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>

        {/* Bottom Related Articles Section */}
        {related && related.length > 0 && (
          <section className="mt-16 pt-12 border-t border-slate-200 space-y-7 max-w-6xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                  Continue Reading
                </span>
                <h2 className="heading-tiempos-h2-dark font-tiempos mt-1">
                  More Articles You Might Like
                </h2>
              </div>
              <Link
                href="/blog"
                className="text-xs sm:text-sm font-bold text-[#1e3e8a] hover:underline shrink-0"
              >
                View all articles →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((rel: { slug: string; coverImage: string; title: string; category: string; publishedAt: string; readTime?: string; excerpt: string }) => (
                <article
                  key={rel.slug}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg hover:border-blue-200 transition-all group flex flex-col justify-between"
                >
                  <div>
                    <Link href={`/blog/${rel.slug}`} className="block relative h-44 w-full overflow-hidden bg-slate-100">
                      <Image
                        src={rel.coverImage}
                        alt={rel.title}
                        fill
                        loading="lazy"
                        decoding="async"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                      <span className="absolute top-3 left-3 bg-[#002147]/90 text-white font-semibold text-[10px] tracking-wider uppercase px-2.5 py-1 rounded-full backdrop-blur-xs">
                        {rel.category}
                      </span>
                    </Link>

                    <div className="p-5 space-y-2.5">
                      <div className="flex items-center space-x-2 text-[11px] text-slate-400 font-medium">
                        <span>{formatDate(rel.publishedAt)}</span>
                        <span>•</span>
                        <span>{rel.readTime || "5 min read"}</span>
                      </div>

                      <h3 className="font-tiempos font-normal text-lg text-[#002147] leading-snug">
                        <Link
                          href={`/blog/${rel.slug}`}
                          className="group-hover:text-[#1e3e8a] transition-colors line-clamp-2"
                        >
                          {rel.title}
                        </Link>
                      </h3>

                      <p className="text-xs sm:text-[13px] text-slate-600 line-clamp-2 leading-relaxed">
                        {rel.excerpt}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/blog/${rel.slug}`}
                    className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#1e3e8a] hover:bg-blue-50/50 transition-colors"
                  >
                    <span>Read Full Article</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* 4. Oxford Institutional Mega Footer */}
      <HomeFooter
        socialLinks={socialLinks}
        whatsappClean={whatsappClean}
        logoUrl={logoUrl}
      />
    </div>
  );
}
