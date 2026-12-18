"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Plus,
  Search,
  Trash2,
  ExternalLink,
  Clock,
  Eye,
  CheckCircle2,
  Loader2,
  RefreshCw,
  FileText,
  Pencil,
  BarChart3,
} from "lucide-react";

interface AdminBlog {
  _id: string;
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
  publishedAt: string;
  status?: "published" | "draft";
  isPublished?: boolean;
  featured?: boolean;
  tags?: string[];
  views?: number;
  seo?: {
    focusKeyword?: string;
    seoScore?: number;
    robotsIndex?: "index" | "noindex";
  };
}

function getScorePillClass(score: number) {
  if (score >= 75) return "bg-emerald-600 text-white";
  if (score >= 45) return "bg-amber-500 text-white";
  return "bg-rose-600 text-white";
}

export default function AdminBlogsPage() {
  const [blogs, setBlogs] = useState<AdminBlog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/blogs?includeDrafts=1", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setBlogs(data.blogs || []);
      }
    } catch (err) {
      console.error("Failed to fetch blogs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/blogs?includeDrafts=1", { cache: "no-store" });
        if (res.ok && !cancelled) {
          const data = await res.json();
          setBlogs(data.blogs || []);
        }
      } catch (err) {
        console.error("Failed to fetch blogs:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleDelete = async (slug: string, title: string) => {
    if (!confirm(`Are you sure you want to delete article "${title}"?`)) return;

    try {
      const res = await fetch(`/api/blogs/${encodeURIComponent(slug)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast("Article deleted successfully.");
        fetchBlogs();
      }
    } catch (err) {
      console.error("Failed to delete article:", err);
    }
  };

  const filteredBlogs = useMemo(() => {
    return blogs.filter((b) => {
      const matchCategory =
        selectedCategory === "All" || b.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.excerpt.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        (b.seo?.focusKeyword || "").toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });
  }, [blogs, selectedCategory, searchQuery]);

  const publishedCount = blogs.filter(
    (b) => b.status !== "draft" && b.isPublished !== false
  ).length;
  const draftCount = blogs.length - publishedCount;

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Minimal Header */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-500">
            <span>CMS Editorial &amp; AIOSEO Desk</span>
            <span className="text-slate-300">·</span>
            <span>{publishedCount} Published</span>
            {draftCount > 0 && (
              <>
                <span className="text-slate-300">·</span>
                <span>{draftCount} Drafts</span>
              </>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
            Educational Blogs &amp; SEO Manager
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            Write articles with complete 9-tab All-in-One SEO scoring, schema markup, Google &amp; Social previews, and FAQ schema.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={fetchBlogs}
            disabled={loading}
            title="Refresh articles"
            className="p-2 bg-white hover:bg-slate-50 text-slate-600 rounded-lg transition-colors border border-slate-200 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <Link
            href="/admin/blogs/seo"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium border border-slate-200"
          >
            <BarChart3 className="w-3.5 h-3.5 text-blue-600" />
            <span>SEO Audit</span>
          </Link>

          <Link
            href="/blog"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium border border-slate-200"
          >
            <span>Live Blog</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </Link>

          <Link
            href="/admin/blogs/editor"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Publish New Article</span>
          </Link>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
        <div className="p-5 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="relative min-w-[260px] sm:w-80">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search title, focus keyword, category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 text-slate-900"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
            {[
              "All",
              "Country Guide",
              "NMC Guidelines",
              "Medical Licensing",
              "Campus Life",
              "Admissions",
              "University Review",
            ].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100/80 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/60 text-[11px] font-medium text-slate-500">
                <th className="px-5 py-3">Article Info</th>
                <th className="px-5 py-3">Category &amp; Status</th>
                <th className="px-5 py-3">Focus Keyword</th>
                <th className="px-5 py-3">SEO Score</th>
                <th className="px-5 py-3">Read Time &amp; Views</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2" />
                    <span>Loading blog articles...</span>
                  </td>
                </tr>
              ) : filteredBlogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    <FileText className="w-7 h-7 text-slate-300 mx-auto mb-2" />
                    <p className="font-medium text-slate-700">No articles found</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Click &ldquo;+ Publish New Article&rdquo; above to write your first article with AIOSEO.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredBlogs.map((b) => {
                  const isDraft = b.status === "draft" || b.isPublished === false;
                  const seoScore = b.seo?.seoScore ?? 0;

                  return (
                    <tr key={b._id || b.slug} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-5 py-3.5 max-w-md">
                        <div className="flex items-start gap-3">
                          <div className="w-14 h-11 rounded-lg overflow-hidden relative bg-slate-100 shrink-0 border border-slate-200">
                            <Image
                              src={b.coverImage}
                              alt={b.title}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 line-clamp-1">
                              {b.title}
                            </p>
                            <p className="text-slate-500 text-[11px] mt-0.5 line-clamp-1">
                              {b.excerpt}
                            </p>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                              /blog/{b.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex flex-col items-start gap-1">
                          <span className="inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700">
                            {b.category}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                              isDraft
                                ? "bg-amber-50 text-amber-700"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {isDraft ? "Draft" : "Published"}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        {b.seo?.focusKeyword ? (
                          <span className="inline-block px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium text-[11px]">
                            {b.seo.focusKeyword}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Not set</span>
                        )}
                      </td>

                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${getScorePillClass(
                            seoScore
                          )}`}
                        >
                          {seoScore}/100
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-slate-600">
                        <p className="font-medium text-slate-800">
                          {new Date(b.publishedAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                        <p className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{b.readTime}</span>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Eye className="w-3 h-3" />
                            <span>{b.views || 0}</span>
                          </span>
                        </p>
                      </td>

                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/admin/blogs/editor?slug=${encodeURIComponent(b.slug)}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-medium"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Edit &amp; SEO</span>
                          </Link>

                          <Link
                            href={`/blog/${b.slug}`}
                            target="_blank"
                            title="View Live Article"
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>

                          <button
                            onClick={() => handleDelete(b.slug, b.title)}
                            title="Delete Article"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
