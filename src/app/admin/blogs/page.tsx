"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Newspaper,
  Plus,
  Search,
  Trash2,
  ExternalLink,
  Calendar,
  Clock,
  Eye,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  X,
  FileText,
  Sparkles,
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
  featured?: boolean;
  tags?: string[];
  views?: number;
}

export default function AdminBlogsPage() {
  const [blogs, setBlogs] = useState<AdminBlog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New Blog Form State
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    category: "Country Guide",
    coverImage:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=1200&auto=format&fit=crop",
    readTime: "5 min read",
    authorName: "Dr. Rekib Uddin",
    authorRole: "Chief Admissions Advisor",
    featured: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/blogs");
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
    fetchBlogs();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleDelete = async (slug: string, title: string) => {
    if (!confirm(`Are you sure you want to delete article "${title}"?`)) return;

    try {
      const res = await fetch(`/api/blogs/${slug}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Article deleted successfully.");
        fetchBlogs();
      }
    } catch (err) {
      console.error("Failed to delete article:", err);
    }
  };

  const handleCreateBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.title.trim() || !formData.excerpt.trim() || !formData.content.trim()) {
      setFormError("Title, excerpt, and content are required.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/blogs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          slug:
            formData.slug ||
            formData.title
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/(^-|-$)+/g, ""),
          excerpt: formData.excerpt,
          content: formData.content,
          category: formData.category,
          coverImage: formData.coverImage,
          readTime: formData.readTime,
          featured: formData.featured,
          author: {
            name: formData.authorName,
            role: formData.authorRole,
            avatar:
              "https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=200&auto=format&fit=crop",
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create blog post");
      }

      showToast("New blog post published successfully!");
      setIsModalOpen(false);
      setFormData({
        title: "",
        slug: "",
        excerpt: "",
        content: "",
        category: "Country Guide",
        coverImage:
          "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=1200&auto=format&fit=crop",
        readTime: "5 min read",
        authorName: "Dr. Rekib Uddin",
        authorRole: "Chief Admissions Advisor",
        featured: false,
      });
      fetchBlogs();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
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
        b.category.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });
  }, [blogs, selectedCategory, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#002147] text-white px-5 py-3 rounded-xl shadow-2xl border border-white/10 flex items-center space-x-2.5 text-xs font-semibold animate-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-[#002147] via-[#092c57] to-[#001733] text-white border border-[#002147] shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center space-x-1.5 px-3 py-0.5 rounded-full text-xs font-bold bg-[#ffdf00]/15 text-[#ffdf00] border border-[#ffdf00]/30">
              <Sparkles className="w-3.5 h-3.5 text-[#ffdf00]" />
              <span>CMS Editorial Desk</span>
            </span>
            <span className="text-xs text-slate-300">•</span>
            <span className="text-xs text-slate-300">
              {blogs.length} Published Articles
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight flex items-center space-x-2">
            <span className="text-white">Educational Blogs & Article Manager</span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Publish authentic guides, NMC regulatory updates, fee comparison articles, and student life stories for Indian medical aspirants.
          </p>
        </div>

        <div className="flex items-center space-x-3 shrink-0">
          <button
            onClick={fetchBlogs}
            disabled={loading}
            title="Refresh articles"
            className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all border border-white/15 cursor-pointer"
          >
            <RefreshCw
              className={`w-4 h-4 ${loading ? "animate-spin text-[#ffdf00]" : ""}`}
            />
          </button>

          <Link
            href="/blog"
            target="_blank"
            className="inline-flex items-center space-x-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all border border-white/15"
          >
            <span>Live Blog Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center space-x-2 px-5 py-3 rounded-xl bg-[#ffdf00] hover:bg-[#ffe633] text-slate-950 text-xs font-extrabold shadow-md shadow-[#ffdf00]/20 transition-all cursor-pointer hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4 text-slate-950 stroke-[3]" />
            <span>Publish New Article</span>
          </button>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        {/* Filter & Search Bar */}
        <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="relative min-w-[260px] sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by title, topic, category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] transition-all text-slate-900"
            />
          </div>

          <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
            {[
              "All",
              "Country Guide",
              "NMC Guidelines",
              "Medical Licensing",
              "Campus Life",
              "Admissions",
            ].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[#002147] text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Articles Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3.5">Article Info</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Author</th>
                <th className="px-5 py-3.5">Read Time & Date</th>
                <th className="px-5 py-3.5">Views</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#002147]" />
                    <span>Loading blog articles...</span>
                  </td>
                </tr>
              ) : filteredBlogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-bold text-slate-700">No articles found</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Click "+ Publish New Article" above to create your first article.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredBlogs.map((b) => (
                  <tr key={b.slug} className="hover:bg-slate-50/80 transition-colors">
                    {/* Article Info */}
                    <td className="px-5 py-4 max-w-md">
                      <div className="flex items-start space-x-3">
                        <div className="w-14 h-12 rounded-lg overflow-hidden relative bg-slate-100 shrink-0 border border-slate-200">
                          <Image
                            src={b.coverImage}
                            alt={b.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm line-clamp-1">
                            {b.title}
                          </p>
                          <p className="text-slate-500 text-xs mt-0.5 line-clamp-1">
                            {b.excerpt}
                          </p>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                            /blog/{b.slug}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-5 py-4">
                      <span className="inline-block px-2.5 py-0.5 rounded text-xs font-bold bg-[#ffdf00]/20 text-slate-900 border border-[#ffdf00]/40">
                        {b.category}
                      </span>
                    </td>

                    {/* Author */}
                    <td className="px-5 py-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 rounded-full overflow-hidden relative bg-slate-100 shrink-0">
                          <Image
                            src={b.author?.avatar || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=200&auto=format&fit=crop"}
                            alt={b.author?.name || "Author"}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <span className="font-bold text-slate-800">
                          {b.author?.name}
                        </span>
                      </div>
                    </td>

                    {/* Read Time & Date */}
                    <td className="px-5 py-4">
                      <div className="text-slate-600">
                        <p className="font-medium text-slate-800">
                          {new Date(b.publishedAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                        <p className="text-[11px] text-slate-400 flex items-center space-x-1 mt-0.5">
                          <Clock className="w-3 h-3" />
                          <span>{b.readTime}</span>
                        </p>
                      </div>
                    </td>

                    {/* Views */}
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center space-x-1 font-semibold text-slate-700">
                        <Eye className="w-3.5 h-3.5 text-slate-400" />
                        <span>{b.views || 0}</span>
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <Link
                          href={`/blog/${b.slug}`}
                          target="_blank"
                          title="View Live Article"
                          className="p-2 rounded-lg bg-[#002147]/5 text-[#002147] hover:bg-[#002147]/10 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>

                        <button
                          onClick={() => handleDelete(b.slug, b.title)}
                          title="Delete Article"
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Blog Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-[#002147] via-[#092c57] to-[#001733] text-white flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-[#ffdf00] uppercase tracking-wider">
                  CMS Publishing
                </span>
                <h3 className="text-lg font-bold text-white tracking-tight">
                  Write & Publish New Medical Article
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Error */}
            {formError && (
              <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleCreateBlog} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Article Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Complete Guide to Studying MBBS in Uzbekistan (2026 Intake)"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 font-medium"
                  >
                    <option value="Country Guide">Country Guide</option>
                    <option value="NMC Guidelines">NMC Guidelines</option>
                    <option value="Medical Licensing">Medical Licensing</option>
                    <option value="Campus Life">Campus Life</option>
                    <option value="Admissions">Admissions</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Estimated Read Time
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 5 min read"
                    value={formData.readTime}
                    onChange={(e) =>
                      setFormData({ ...formData, readTime: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cover Image URL
                </label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={formData.coverImage}
                  onChange={(e) =>
                    setFormData({ ...formData, coverImage: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Short Excerpt / Summary *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="A short 2-line summary to be displayed on the blog card and Google search snippet..."
                  value={formData.excerpt}
                  onChange={(e) =>
                    setFormData({ ...formData, excerpt: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Article Body (Markdown supported with ## Headings, lists, bold text) *
                </label>
                <textarea
                  rows={8}
                  required
                  placeholder="Write your article body here... Use ## for subheadings, - for bullet points, and **bold** for emphasis."
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Author Name
                  </label>
                  <input
                    type="text"
                    value={formData.authorName}
                    onChange={(e) =>
                      setFormData({ ...formData, authorName: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Author Designation
                  </label>
                  <input
                    type="text"
                    value={formData.authorRole}
                    onChange={(e) =>
                      setFormData({ ...formData, authorRole: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-[#002147] hover:bg-[#0c2e59] text-white text-sm font-semibold shadow-md disabled:opacity-50 transition-all cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Publishing...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Publish Article</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
