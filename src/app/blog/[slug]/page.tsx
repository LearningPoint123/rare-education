import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import BlogPost, { IBlogPost } from "@/models/BlogPost";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import ArticleShareBar from "@/components/blog/ArticleShareBar";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import {
  Calendar,
  Clock,
  Home,
  ChevronRight,
  Eye,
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
    const post = await BlogPost.findOne({ slug }).lean();
    if (!post) return null;

    // Fetch up to 3 related posts
    const related = await BlogPost.find({ slug: { $ne: slug } })
      .sort({ publishedAt: -1 })
      .limit(3)
      .lean();

    return {
      post: JSON.parse(JSON.stringify(post)),
      related: JSON.parse(JSON.stringify(related)),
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

  if (!post) {
    return {
      title: "Article Not Found | Rare Education",
    };
  }

  return {
    title: `${post.title} | Rare Education Blog`,
    description: post.excerpt,
    keywords: post.tags,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: [{ url: post.coverImage }],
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

  const { post, related } = data;

  const logoUrl = settings?.logoUrl || "/images/logo/main-logo.webp";
  const socialLinks = settings?.socialLinks || {
    whatsapp: "+919876543210",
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
    : "https://wa.me/919876543210";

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

  const destinations = [
    { name: "Uzbekistan", flag: "🇺🇿", href: "/mbbs-in-uzbekistan", fee: "From ₹14 Lakhs" },
    { name: "Russia", flag: "🇷🇺", href: "/mbbs-in-russia", fee: "From ₹18 Lakhs" },
    { name: "Kazakhstan", flag: "🇰🇿", href: "/mbbs-in-kazakhstan", fee: "From ₹16 Lakhs" },
    { name: "Kyrgyzstan", flag: "🇰🇬", href: "/mbbs-in-kyrgyzstan", fee: "From ₹12 Lakhs" },
    { name: "Philippines", flag: "🇵🇭", href: "/mbbs-in-philippines", fee: "From ₹18 Lakhs" },
    { name: "Georgia", flag: "🇬🇪", href: "/mbbs-in-georgia", fee: "From ₹22 Lakhs" },
    { name: "Bangladesh", flag: "🇧🇩", href: "/mbbs-in-bangladesh", fee: "From ₹25 Lakhs" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 font-dm-sans selection:bg-[#002147] selection:text-white">
      {/* 1. Oxford Site Header */}
      <SiteHeader logoUrl={logoUrl} />

      {/* 2. Breadcrumb Navigation Bar */}
      <nav
        aria-label="Breadcrumb"
        className="w-full bg-[#f8fafc] border-b border-slate-200/90 py-3"
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex items-center justify-between">
          <ol className="flex items-center space-x-2 text-xs sm:text-sm text-slate-500 overflow-x-auto scrollbar-none py-0.5">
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
            <li className="shrink-0 font-bold text-[#002147] truncate max-w-xs sm:max-w-md">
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

      {/* 3. Main Article Content Container */}
      <main className="flex-1 max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-10 sm:py-14 w-full">
        {/* Article Header */}
        <header className="max-w-4xl mx-auto space-y-4 mb-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-[#ffdf00] text-slate-950 font-bold text-xs uppercase tracking-wider px-3 py-1 rounded shadow-xs">
              {post.category}
            </span>
            <span className="text-xs text-slate-400 font-semibold flex items-center space-x-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{post.readTime}</span>
            </span>
            <span className="text-xs text-slate-300">•</span>
            <span className="text-xs text-slate-400 flex items-center space-x-1">
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              <span>{post.views || 120} views</span>
            </span>
          </div>

          <h1 className="heading-tiempos-h1 font-tiempos text-3xl sm:text-4xl lg:text-5xl text-slate-950 leading-tight">
            {post.title}
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-dm-sans">
            {post.excerpt}
          </p>

          {/* Author & Share Bar */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-11 h-11 rounded-full overflow-hidden relative bg-slate-100 shrink-0 border border-slate-200">
                <Image
                  src={post.author.avatar}
                  alt={post.author.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {post.author.name}
                </p>
                <p className="text-xs text-slate-500">
                  {post.author.role} • {formatDate(post.publishedAt)}
                </p>
              </div>
            </div>

            <ArticleShareBar title={post.title} slug={post.slug} />
          </div>
        </header>

        {/* Hero Featured Image */}
        <div className="max-w-5xl mx-auto mb-12">
          <div className="relative h-72 sm:h-96 md:h-[460px] w-full rounded-2xl overflow-hidden shadow-md bg-slate-100">
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1200px) 100vw, 1200px"
            />
          </div>
        </div>

        {/* Article Body & Sidebar Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 max-w-6xl mx-auto">
          {/* Main Article Content (8 cols) */}
          <article className="lg:col-span-8 space-y-6 text-slate-800 leading-relaxed text-base sm:text-lg font-dm-sans">
            {/* Quick Key Takeaways Callout Box */}
            <div className="bg-[#f8fafc] border-l-4 border-[#002147] p-5 sm:p-6 rounded-r-xl shadow-xs space-y-2">
              <h3 className="text-sm font-bold text-[#002147] uppercase tracking-wider flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-[#B8860B]" />
                <span>Executive Editorial Summary</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {post.excerpt}
              </p>
            </div>

            {/* Render formatted content */}
            <div className="prose prose-slate max-w-none space-y-6 pt-2">
              {post.content.split("\n\n").map((paragraph: string, idx: number) => {
                const trimmed = paragraph.trim();
                if (!trimmed) return null;

                // Handle H2
                if (trimmed.startsWith("## ")) {
                  return (
                    <h2
                      key={idx}
                      className="heading-tiempos-h2-dark font-tiempos text-2xl sm:text-3xl text-slate-950 pt-4 pb-2 border-b border-slate-200"
                    >
                      {trimmed.replace("## ", "")}
                    </h2>
                  );
                }

                // Handle H3
                if (trimmed.startsWith("### ")) {
                  return (
                    <h3
                      key={idx}
                      className="font-tiempos text-xl font-bold text-slate-900 pt-2"
                    >
                      {trimmed.replace("### ", "")}
                    </h3>
                  );
                }

                // Handle Bullet list
                if (trimmed.startsWith("- ")) {
                  const items = trimmed.split("\n").filter((l) => l.trim().startsWith("- "));
                  return (
                    <ul key={idx} className="space-y-2 my-3 pl-2">
                      {items.map((item, itemIdx) => (
                        <li key={itemIdx} className="flex items-start space-x-2.5 text-sm sm:text-base text-slate-700">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                          <span dangerouslySetInnerHTML={{ __html: item.replace("- ", "").replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                        </li>
                      ))}
                    </ul>
                  );
                }

                // Handle Markdown table
                if (trimmed.includes("|")) {
                  const lines = trimmed.split("\n").filter((l) => l.trim().startsWith("|"));
                  if (lines.length >= 2) {
                    const headerCells = lines[0].split("|").filter((c) => c.trim() !== "");
                    const bodyRows = lines.slice(2);
                    return (
                      <div key={idx} className="overflow-x-auto my-6 border border-slate-200 rounded-xl">
                        <table className="w-full text-left text-xs sm:text-sm">
                          <thead className="bg-[#002147] text-white">
                            <tr>
                              {headerCells.map((h, hIdx) => (
                                <th key={hIdx} className="px-4 py-3 font-bold">
                                  {h.trim()}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {bodyRows.map((row, rIdx) => {
                              const cells = row.split("|").filter((c) => c.trim() !== "");
                              return (
                                <tr key={rIdx} className="hover:bg-slate-50">
                                  {cells.map((cell, cIdx) => (
                                    <td key={cIdx} className="px-4 py-3">
                                      <span dangerouslySetInnerHTML={{ __html: cell.trim().replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                                    </td>
                                  ))}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    );
                  }
                }

                // Standard Paragraph
                return (
                  <p
                    key={idx}
                    className="text-sm sm:text-base text-slate-700 leading-relaxed"
                    dangerouslySetInnerHTML={{
                      __html: trimmed
                        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                        .replace(/\*(.*?)\*/g, "<em>$1</em>"),
                    }}
                  />
                );
              })}
            </div>

            {/* Tags Pill Bar */}
            {post.tags && post.tags.length > 0 && (
              <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">
                  Tags:
                </span>
                {post.tags.map((t: string) => (
                  <span
                    key={t}
                    className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}

            {/* Author Bio Box */}
            <div className="mt-8 p-6 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-4">
              <div className="w-16 h-16 rounded-full overflow-hidden relative bg-slate-200 shrink-0 border-2 border-white shadow-sm">
                <Image
                  src={post.author.avatar}
                  alt={post.author.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="text-center sm:text-left space-y-1">
                <div className="flex items-center justify-center sm:justify-start space-x-2">
                  <h4 className="text-sm font-bold text-slate-900">
                    {post.author.name}
                  </h4>
                  <span className="text-[10px] bg-[#002147] text-white px-2 py-0.5 rounded font-bold">
                    Author
                  </span>
                </div>
                <p className="text-xs font-medium text-slate-500">
                  {post.author.role}
                </p>
                <p className="text-xs text-slate-600 pt-1 leading-relaxed">
                  Overseas medical education advisor specializing in NMC regulatory compliance, international university selection, and student licensing pathways.
                </p>
              </div>
            </div>
          </article>

          {/* Sticky Sidebar (4 cols) */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Card 1: Free Counseling Booking */}
            <div className="p-6 rounded-2xl bg-[#002147] text-white shadow-lg space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#ffdf00]/10 rounded-full blur-2xl pointer-events-none" />

              <div className="relative z-10 space-y-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#ffdf00]/20 text-[#ffdf00] border border-[#ffdf00]/30 inline-block">
                  Free 1-on-1 Guidance
                </span>
                <h3 className="heading-tiempos-card font-tiempos text-xl text-white">
                  Speak Directly with an Abroad Medical Counselor
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Get personalized fee breakdowns, university brochures, hostel photos, and admission requirements for 2026-2027 intake.
                </p>
              </div>

              <div className="pt-2 space-y-2.5">
                <a
                  href={whatsappClean}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center space-x-2 px-4 py-3 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                >
                  <WhatsAppIcon className="w-4 h-4 text-white" />
                  <span>Chat with Doctor on WhatsApp</span>
                </a>

                <a
                  href="tel:+919876543210"
                  className="w-full inline-flex items-center justify-center space-x-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all text-center"
                >
                  <Phone className="w-3.5 h-3.5 text-slate-300" />
                  <span>Call: +91 98765 43210</span>
                </a>
              </div>
            </div>

            {/* Card 2: Top Abroad Destinations */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2 border-b border-slate-100 pb-2.5">
                <GraduationCap className="w-4 h-4 text-[#002147]" />
                <span>Top Abroad Destinations</span>
              </h3>

              <div className="space-y-1">
                {destinations.map((dest) => (
                  <Link
                    key={dest.name}
                    href={dest.href}
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-colors group"
                  >
                    <span className="flex items-center space-x-2 text-xs font-semibold text-slate-700 group-hover:text-[#002147]">
                      <span className="text-base">{dest.flag}</span>
                      <span>MBBS in {dest.name}</span>
                    </span>
                    <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                      {dest.fee}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Card 3: Trending Articles */}
            {related && related.length > 0 && (
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2 border-b border-slate-100 pb-2.5">
                  <BookOpen className="w-4 h-4 text-[#002147]" />
                  <span>Related Articles</span>
                </h3>

                <div className="space-y-3">
                  {related.map((rel: any) => (
                    <Link
                      key={rel.slug}
                      href={`/blog/${rel.slug}`}
                      className="flex items-start space-x-3 group"
                    >
                      <div className="w-16 h-14 rounded-lg overflow-hidden relative bg-slate-100 shrink-0">
                        <Image
                          src={rel.coverImage}
                          alt={rel.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="text-xs font-bold text-slate-800 group-hover:text-[#002147] line-clamp-2 leading-snug">
                          {rel.title}
                        </h4>
                        <span className="text-[10px] text-slate-400">
                          {rel.readTime}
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
          <section className="mt-16 pt-12 border-t border-slate-200 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="heading-tiempos-h2-dark font-tiempos text-2xl">
                More Articles You Might Like
              </h2>
              <Link
                href="/blog"
                className="text-xs font-bold text-[#002147] hover:underline"
              >
                View all articles →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((rel: any) => (
                <article
                  key={rel.slug}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-shadow group flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                      <Image
                        src={rel.coverImage}
                        alt={rel.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                      <span className="absolute top-3 left-3 bg-[#ffdf00] text-slate-950 font-bold text-[10px] tracking-wider uppercase px-2 py-0.5 rounded">
                        {rel.category}
                      </span>
                    </div>

                    <div className="p-5 space-y-2">
                      <div className="flex items-center space-x-2 text-[11px] text-slate-400">
                        <span>{formatDate(rel.publishedAt)}</span>
                        <span>•</span>
                        <span>{rel.readTime}</span>
                      </div>

                      <h3 className="heading-tiempos-card font-tiempos text-base text-slate-950 leading-snug">
                        <Link
                          href={`/blog/${rel.slug}`}
                          className="animated-underline group-hover:text-[#002147]"
                        >
                          {rel.title}
                        </Link>
                      </h3>

                      <p className="text-xs text-slate-600 line-clamp-2">
                        {rel.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#002147]">
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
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
