"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  ExternalLink,
  Eye,
  Filter,
  Loader2,
  Pencil,
  RefreshCw,
  Search,
  Sparkles,
  X,
  Zap,
} from "lucide-react";

interface SeoAuditMetrics {
  totalPublished: number;
  totalAll: number;
  withSeoTitle: number;
  missingMetaDesc: number;
  missingFocusKw: number;
  missingAlt: number;
  dupTitles: number;
  dupDescs: number;
  noindexCount: number;
  lowScoreCount: number;
}

interface SeoAuditRow {
  _id: string;
  title: string;
  slug: string;
  category: string;
  status: string;
  publishedAt: string;
  focusKeyword: string;
  seoTitle: string;
  metaDescription: string;
  ogImageAlt: string;
  robotsIndex: "index" | "noindex";
  sitemapEnabled: boolean;
  seoScore: number;
  issues: string[];
}

function scoreBadgeClass(score: number) {
  if (score >= 75) return "bg-emerald-600 text-white";
  if (score >= 45) return "bg-amber-500 text-white";
  return "bg-rose-600 text-white";
}

export default function BlogSeoDashboardPage() {
  const [metrics, setMetrics] = useState<SeoAuditMetrics | null>(null);
  const [rows, setRows] = useState<SeoAuditRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [regeneratingSitemap, setRegeneratingSitemap] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  // Quick Edit Modal State
  const [quickTarget, setQuickTarget] = useState<SeoAuditRow | null>(null);
  const [qeFocusKw, setQeFocusKw] = useState("");
  const [qeSeoTitle, setQeSeoTitle] = useState("");
  const [qeMetaDesc, setQeMetaDesc] = useState("");
  const [qeRobotsIndex, setQeRobotsIndex] = useState<"index" | "noindex">("index");
  const [savingQuick, setSavingQuick] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  const loadDashboard = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (filter !== "all") params.set("filter", filter);

        const res = await fetch(`/api/blogs/seo?${params.toString()}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setMetrics(data.metrics || null);
          setRows(data.rows || []);
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [filter, search]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (filter !== "all") params.set("filter", filter);

        const res = await fetch(`/api/blogs/seo?${params.toString()}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!cancelled && res.ok && data.success) {
          setMetrics(data.metrics || null);
          setRows(data.rows || []);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [filter, search]);

  const handleRegenSitemap = async () => {
    setRegeneratingSitemap(true);
    try {
      const res = await fetch("/api/blogs/seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "revalidate_sitemap" }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || "Sitemap refreshed!");
      }
    } finally {
      setRegeneratingSitemap(false);
    }
  };

  const openQuickEdit = (row: SeoAuditRow) => {
    setQuickTarget(row);
    setQeFocusKw(row.focusKeyword || "");
    setQeSeoTitle(row.seoTitle || "");
    setQeMetaDesc(row.metaDescription || "");
    setQeRobotsIndex(row.robotsIndex === "noindex" ? "noindex" : "index");
  };

  const handleSaveQuickEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTarget) return;
    setSavingQuick(true);
    try {
      const res = await fetch("/api/blogs/seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "quick_edit",
          blogId: quickTarget._id,
          seo: {
            focusKeyword: qeFocusKw,
            seoTitle: qeSeoTitle,
            metaDescription: qeMetaDesc,
            robotsIndex: qeRobotsIndex,
          },
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`Saved Quick SEO (Score: ${data.seoScore}/100)`);
        setQuickTarget(null);
        await loadDashboard(true);
      }
    } finally {
      setSavingQuick(false);
    }
  };

  return (
    <div className="space-y-6">
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-medium text-slate-500 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>AIOSEO · Search Engine Optimization Audit</span>
          </div>
          <h1 className="text-xl font-semibold text-slate-900 tracking-tight mt-0.5 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-slate-700" />
            <span>Blog SEO Audit Dashboard</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/sitemap.xml"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700"
          >
            <span>sitemap.xml</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </Link>
          <button
            type="button"
            disabled={regeneratingSitemap}
            onClick={handleRegenSitemap}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer disabled:opacity-60"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${regeneratingSitemap ? "animate-spin" : ""}`}
            />
            <span>Refresh Sitemap</span>
          </button>
          <Link
            href="/admin/blogs"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Blogs</span>
          </Link>
        </div>
      </div>

      {/* 8 KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {[
          { label: "Published", val: metrics?.totalPublished ?? 0, tone: "text-slate-900" },
          { label: "With SEO Title", val: metrics?.withSeoTitle ?? 0, tone: "text-emerald-600" },
          { label: "Missing Meta", val: metrics?.missingMetaDesc ?? 0, tone: "text-rose-600" },
          { label: "Missing Focus KW", val: metrics?.missingFocusKw ?? 0, tone: "text-amber-600" },
          { label: "Missing ALT", val: metrics?.missingAlt ?? 0, tone: "text-amber-600" },
          {
            label: "Dup Titles/Desc",
            val: `${metrics?.dupTitles ?? 0}/${metrics?.dupDescs ?? 0}`,
            tone: "text-rose-600",
          },
          { label: "Noindex", val: metrics?.noindexCount ?? 0, tone: "text-slate-600" },
          { label: "Low Score (<60)", val: metrics?.lowScoreCount ?? 0, tone: "text-rose-600" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white rounded-xl border border-slate-200/80 p-3.5"
          >
            <div className={`text-xl font-bold tabular-nums ${kpi.tone}`}>
              {kpi.val}
            </div>
            <div className="text-[10.5px] font-medium text-slate-500 mt-0.5">
              {kpi.label}
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search blog title, SEO title, focus keyword..."
            className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white text-slate-900"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
          >
            <option value="all">All Articles</option>
            <option value="low_score">Low SEO Score (&lt; 60)</option>
            <option value="missing_meta">Missing Meta Description</option>
            <option value="missing_kw">Missing Focus Keyword</option>
            <option value="missing_alt">Missing Image ALT</option>
            <option value="noindex">Noindex Pages</option>
          </select>
          {(search || filter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setFilter("all");
              }}
              className="px-3 py-2 text-xs font-medium text-rose-600 hover:underline cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Audit Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/60 text-[11px] font-medium text-slate-500">
                <th className="px-5 py-3">Article &amp; SEO Title</th>
                <th className="px-5 py-3">Focus Keyword</th>
                <th className="px-5 py-3">Issues</th>
                <th className="px-5 py-3">Robots</th>
                <th className="px-5 py-3">SEO Score</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2" />
                    <span>Running SEO audit...</span>
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    No articles match the selected SEO filter.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3.5 max-w-sm">
                      <div className="font-semibold text-slate-900 line-clamp-1">
                        {r.title}
                      </div>
                      <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                        {r.seoTitle || "Using default title"}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                        /blog/{r.slug}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      {r.focusKeyword ? (
                        <span className="inline-block px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium text-[11px]">
                          {r.focusKeyword}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      {r.issues.length === 0 ? (
                        <span className="text-emerald-600 font-semibold text-[11px]">
                          All Good
                        </span>
                      ) : (
                        <span className="text-rose-600 font-medium text-[11px]">
                          {r.issues.join(", ")}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`text-[11px] font-semibold ${
                          r.robotsIndex === "noindex"
                            ? "text-rose-600"
                            : "text-emerald-600"
                        }`}
                      >
                        {r.robotsIndex}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${scoreBadgeClass(
                          r.seoScore
                        )}`}
                      >
                        {r.seoScore}/100
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/blog/${r.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => openQuickEdit(r)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700 cursor-pointer"
                        >
                          <Zap className="w-3 h-3 text-amber-500" />
                          <span>Quick Edit</span>
                        </button>
                        <Link
                          href={`/admin/blogs/editor?slug=${encodeURIComponent(r.slug)}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-medium"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Full SEO</span>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Edit SEO Modal */}
      {quickTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Quick Edit Blog SEO
                </h3>
                <p className="text-[11px] text-slate-500 line-clamp-1">
                  {quickTarget.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuickTarget(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveQuickEdit} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Focus Keyword
                </label>
                <input
                  type="text"
                  value={qeFocusKw}
                  onChange={(e) => setQeFocusKw(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-900"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  SEO Title ({qeSeoTitle.length}/60)
                </label>
                <input
                  type="text"
                  value={qeSeoTitle}
                  onChange={(e) => setQeSeoTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-900"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Meta Description ({qeMetaDesc.length}/160)
                </label>
                <textarea
                  rows={3}
                  value={qeMetaDesc}
                  onChange={(e) => setQeMetaDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-900"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Robots Index
                </label>
                <select
                  value={qeRobotsIndex}
                  onChange={(e) =>
                    setQeRobotsIndex(
                      e.target.value === "noindex" ? "noindex" : "index"
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-900"
                >
                  <option value="index">Index (Visible in Google)</option>
                  <option value="noindex">Noindex (Hidden from Google)</option>
                </select>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setQuickTarget(null)}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 text-slate-700 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingQuick}
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer disabled:opacity-60"
                >
                  {savingQuick ? "Saving..." : "Save SEO"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
