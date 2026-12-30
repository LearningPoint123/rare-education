"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { IMAGE_BLUR_DATA_URL } from "@/lib/imagePlaceholder";
import {
  Search,
  Calendar,
  Clock,
  ArrowRight,
  BookOpen,
  Sparkles,
  ChevronRight,
  Home,
  FileText,
  Phone,
  Mail,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";

export interface BlogItem {
  _id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  author: {
    name: string;
    role: string;
    avatar: string;
  };
  readTime: string;
  publishedAt: string | Date;
  featured?: boolean;
  tags?: string[];
  views?: number;
}

interface BlogListingClientProps {
  initialBlogs: BlogItem[];
  categories: string[];
  whatsappClean: string;
  contactPhone?: string;
  contactEmail?: string;
}

export default function BlogListingClient({
  initialBlogs,
  categories,
  whatsappClean,
  contactPhone = "+919667644116",
  contactEmail = "info@rareeducation.in",
}: BlogListingClientProps) {
  const contactPhoneHref = `tel:${contactPhone.replace(/[^0-9+]/g, "")}`;
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredBlogs = useMemo(() => {
    return initialBlogs.filter((post) => {
      const matchCategory =
        selectedCategory === "All" || post.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        (post.tags && post.tags.some((t) => t.toLowerCase().includes(q)));

      return matchCategory && matchSearch;
    });
  }, [initialBlogs, selectedCategory, searchQuery]);

  const featuredPost =
    initialBlogs.find((b) => b.featured) || initialBlogs[0];

  const formatDate = (d: string | Date) => {
    try {
      return new Date(d).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "Nov 2026";
    }
  };

  return (
    <div className="bg-[#FFFFFF] text-slate-800 font-dm-sans min-h-screen">
      {/* 1. Dedicated Breadcrumb Navigation Bar */}
      <nav
        aria-label="Breadcrumb"
        className="w-full bg-[#f8fafc] border-b border-slate-200/90 py-2"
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
            <li className="shrink-0 font-bold text-[#002147]">
              <span>Educational Blogs & Articles</span>
            </li>
          </ol>

          <span className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#002147]/5 text-[#002147] border border-[#002147]/10">
            <Sparkles className="w-3 h-3 text-[#B8860B]" />
            <span>NMC & Medical Education Insights</span>
          </span>
        </div>
      </nav>

      {/* 2. Hero Section (Matching All Other Resource Pages) */}
      <section className="bg-gradient-to-br from-[#00152e] via-[#002147] to-[#072a57] text-white py-12 sm:py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-4 max-w-3xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#ffdf00] text-xs font-bold uppercase tracking-wider">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Verified Medical Guidance</span>
              </span>

              <h1 className="heading-tiempos-h2 font-tiempos">
                Medical Education Insights &amp; Abroad Admissions Blog
              </h1>

              <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-dm-sans max-w-2xl">
                Authentic guides, NMC 2021 regulatory updates, university reviews, and FMGE/NExT
                preparation roadmaps authored by senior medical doctors and abroad consultants.
              </p>
            </div>

            {/* Search Bar & Category Filter Pills */}
            <div className="pt-2 space-y-4">
              <div className="relative max-w-xl">
                <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search articles by topic, university, NMC, fees..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-white border border-white/20 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#00c0f3] shadow-lg transition-all text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        active
                          ? "bg-[#00c0f3] text-[#002147] shadow-sm"
                          : "bg-white/10 text-white/90 hover:bg-white/20 border border-white/15"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Light-Colored WhatsApp & Contact Details Card (Desktop only) */}
          <div className="hidden lg:block lg:col-span-5">
            <div className="bg-white text-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xl space-y-4">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-50 text-[#002147] border border-sky-200/80 text-[11px] font-bold uppercase tracking-wider">
                  <span>Direct Counseling Desk</span>
                </span>
                <h2 className="font-tiempos text-xl sm:text-2xl text-[#002147]">
                  Speak With Our MBBS Advisors
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Have questions about NMC rules, fee structure, or university seats? Connect directly on WhatsApp or call us.
                </p>
              </div>

              <div className="space-y-2.5">
                <a
                  href={contactPhoneHref}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#f8fafc] hover:bg-slate-100 border border-slate-200/90 transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-200/80 text-[#002147] flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Helpline Number
                      </span>
                      <span className="block text-sm font-bold text-[#002147] truncate">
                        {contactPhone}
                      </span>
                    </span>
                  </span>
                  <span className="text-xs font-semibold text-sky-700 shrink-0">Call Now</span>
                </a>

                <a
                  href={`mailto:${contactEmail}`}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#f8fafc] hover:bg-slate-100 border border-slate-200/90 transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-200/80 text-[#002147] flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Official Email
                      </span>
                      <span className="block text-sm font-semibold text-slate-800 truncate">
                        {contactEmail}
                      </span>
                    </span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <a
                  href={whatsappClean}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs sm:text-sm transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>WhatsApp Chat</span>
                </a>

                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#002147] border border-slate-200 font-bold text-xs sm:text-sm transition-colors"
                >
                  <span>Contact Form</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-12 space-y-12">
        {/* 3. Featured Article Spotlight (Show when viewing "All" and no search query) */}
        {selectedCategory === "All" && !searchQuery && featuredPost && (
          <section>
            <div className="flex items-center space-x-2 mb-4 border-b border-slate-200 pb-2">
              <Sparkles className="w-4 h-4 text-[#B8860B]" />
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Featured Editorial Spotlight
              </h2>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow grid grid-cols-1 lg:grid-cols-12 group">
              {/* Image Side */}
              <div className="lg:col-span-7 relative h-64 sm:h-80 lg:h-full min-h-[300px] overflow-hidden bg-slate-100">
                <Image
                  src={featuredPost.coverImage}
                  alt={featuredPost.title}
                  fill
                  priority
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                  sizes="(max-width: 1024px) 100vw, 60vw"
                />
                <span className="absolute top-4 left-4 bg-[#ffdf00] text-slate-950 font-bold text-[11px] tracking-wider uppercase px-3 py-1 rounded shadow-xs">
                  {featuredPost.category}
                </span>
              </div>

              {/* Text Side */}
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 text-xs text-slate-400 font-semibold">
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{formatDate(featuredPost.publishedAt)}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{featuredPost.readTime}</span>
                    </span>
                  </div>

                  <h3 className="heading-tiempos-card font-tiempos text-xl sm:text-2xl text-slate-950 leading-snug">
                    <Link
                      href={`/blog/${featuredPost.slug}`}
                      className="animated-underline group-hover:text-[#002147]"
                    >
                      {featuredPost.title}
                    </Link>
                  </h3>

                  <p className="text-slate-600 text-xs sm:text-sm line-clamp-3 leading-relaxed">
                    {featuredPost.excerpt}
                  </p>
                </div>

                <div className="pt-6 border-t border-slate-100 mt-6 flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-full overflow-hidden relative bg-slate-100 shrink-0">
                      <Image
                        src={featuredPost.author.avatar}
                        alt={featuredPost.author.name}
                        fill
                        loading="lazy"
                        decoding="async"
                        sizes="32px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {featuredPost.author.name}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {featuredPost.author.role}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/blog/${featuredPost.slug}`}
                    className="inline-flex items-center space-x-1 text-xs font-bold text-[#002147] hover:text-[#003d7a] group/btn"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 4. Articles Grid */}
        <section>
          <div className="flex items-center justify-between mb-6 border-b border-slate-200 pb-3">
            <h2 className="heading-tiempos-h2-dark font-tiempos text-xl sm:text-2xl">
              {selectedCategory === "All"
                ? "All Medical Articles & Guides"
                : `${selectedCategory} Articles`}
            </h2>
            <span className="text-xs font-bold text-slate-400">
              Showing {filteredBlogs.length} {filteredBlogs.length === 1 ? "Article" : "Articles"}
            </span>
          </div>

          {filteredBlogs.length === 0 ? (
            <div className="text-center py-16 bg-slate-50 rounded-2xl border border-slate-200">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">
                No articles found
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                No matching posts found for &ldquo;{searchQuery}&rdquo;. Try searching for another keyword or select &ldquo;All&rdquo;.
              </p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                }}
                className="mt-4 px-4 py-2 bg-[#002147] text-white text-xs font-bold rounded-lg cursor-pointer"
              >
                Clear Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {filteredBlogs.map((post) => (
                <article
                  key={post.slug}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div>
                    {/* Thumbnail */}
                    <div className="relative h-52 w-full overflow-hidden bg-slate-100">
                      <Image
                        src={post.coverImage}
                        alt={post.title}
                        fill
                        loading="lazy"
                        decoding="async"
                        placeholder="blur"
                        blurDataURL={IMAGE_BLUR_DATA_URL}
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                      <span className="absolute top-3 left-3 bg-[#ffdf00] text-slate-950 font-bold text-[10px] tracking-wider uppercase px-2.5 py-0.5 rounded shadow-xs">
                        {post.category}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="p-5 sm:p-6 space-y-2.5">
                      <div className="flex items-center space-x-2 text-[11px] font-semibold text-slate-400">
                        <span>{formatDate(post.publishedAt)}</span>
                        <span>•</span>
                        <span className="flex items-center space-x-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span>{post.readTime}</span>
                        </span>
                      </div>

                      <h3 className="heading-tiempos-card font-tiempos text-lg text-slate-950 leading-snug">
                        <Link
                          href={`/blog/${post.slug}`}
                          className="animated-underline group-hover:text-[#002147]"
                        >
                          {post.title}
                        </Link>
                      </h3>

                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>

                  {/* Footer Bar */}
                  <div className="px-5 sm:px-6 pb-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 rounded-full overflow-hidden relative bg-slate-100 shrink-0">
                        <Image
                          src={post.author.avatar}
                          alt={post.author.name}
                          fill
                          loading="lazy"
                          decoding="async"
                          sizes="24px"
                          className="object-cover"
                        />
                      </div>
                      <span className="text-[11px] font-bold text-slate-700 truncate max-w-[140px]">
                        {post.author.name}
                      </span>
                    </div>

                    <Link
                      href={`/blog/${post.slug}`}
                      className="text-xs font-bold text-[#002147] flex items-center space-x-1 group-hover:translate-x-0.5 transition-transform"
                    >
                      <span>Read</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* 5. Free 1-on-1 Counseling Callout Banner */}
        <section className="rounded-2xl bg-gradient-to-r from-[#002147] via-[#082a54] to-[#001733] text-white p-8 sm:p-10 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#ffdf00]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold bg-[#ffdf00]/20 text-[#ffdf00] border border-[#ffdf00]/30">
                <span>Free Admission Guidance</span>
              </span>
              <h3 className="heading-tiempos-h2-white font-tiempos text-2xl sm:text-3xl">
                Confused About Choosing the Right Medical University Abroad?
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Connect directly with Rare Education&apos;s senior abroad counselors for a customized university fee comparison, eligibility assessment, and 100% transparent admission assistance.
              </p>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row items-center gap-3">
              <a
                href={whatsappClean}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-sm shadow-md transition-all cursor-pointer"
              >
                <WhatsAppIcon className="w-5 h-5 text-white" />
                <span>Chat on WhatsApp</span>
              </a>

              <Link
                href="/contact"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-1.5 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 transition-all text-center"
              >
                <span>View Universities</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
