"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BarChart3,
  Bot,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  ExternalLink,
  Eye,
  Globe,
  Heading2,
  Heading3,
  Image as ImageIcon,
  KeyRound,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Monitor,
  Plus,
  RefreshCw,
  Rocket,
  Save,
  Search,
  Share2,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  AlertTriangle,
  XCircle,
  Bold,
  Upload,
} from "lucide-react";
import type { BlogSchemaType, IBlogSeo } from "@/models/BlogPost";
import type {
  ExistingLinkAudit,
  InternalLinkSuggestion,
  SeoAnalysisResult,
} from "@/lib/seo/blogSeoEngine";

type SeoTabKey =
  | "general"
  | "analysis"
  | "google"
  | "social"
  | "schema"
  | "advanced"
  | "readability"
  | "keywords"
  | "linking";

const STATIC_PORTAL_PATHS = [
  "/mbbs-in-uzbekistan",
  "/mbbs-in-mongolia",
  "/mbbs-in-philippines",
  "/nmc-guidelines",
  "/mbbs-fee-structures",
  "/admission-process",
  "/our-partners-university",
  "/indian-hostels-mess",
  "/about",
  "/services",
  "/contact",
  "/faq",
  "/blog",
];

const DEFAULT_COVER =
  "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=1200&auto=format&fit=crop";
const DEFAULT_AVATAR =
  "https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=200&auto=format&fit=crop";

const DEFAULT_SEO: Required<IBlogSeo> = {
  focusKeyword: "",
  additionalKeywords: "",
  seoTitle: "",
  metaDescription: "",
  seoSlug: "",
  canonicalUrl: "",
  ogTitle: "",
  ogDescription: "",
  ogImage: "",
  ogImageAlt: "",
  twitterTitle: "",
  twitterDescription: "",
  twitterImage: "",
  twitterCardType: "summary_large_image",
  schemaType: "Article",
  schemaJson: "",
  robotsIndex: "index",
  robotsFollow: "follow",
  robotsNoarchive: false,
  robotsNosnippet: false,
  robotsNoimageindex: false,
  maxSnippet: -1,
  maxImagePreview: "large",
  maxVideoPreview: -1,
  breadcrumbVisible: true,
  sitemapEnabled: true,
  seoScore: 0,
};

function getScoreTone(score: number) {
  if (score >= 75) return "bg-emerald-600 text-white";
  if (score >= 45) return "bg-amber-500 text-white";
  return "bg-rose-600 text-white";
}

function BlogSeoEditorContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editSlug = searchParams.get("slug") || "";
  const isEditMode = Boolean(editSlug);

  const [loadingArticle, setLoadingArticle] = useState<boolean>(isEditMode);
  const [blogId, setBlogId] = useState<string>("");
  const [title, setTitle] = useState<string>("");
  const [category, setCategory] = useState<string>("Country Guide");
  const [authorName, setAuthorName] = useState<string>("Dr. Rekib Uddin");
  const [authorRole, setAuthorRole] = useState<string>("Chief Admissions Advisor");
  const [authorAvatar, setAuthorAvatar] = useState<string>(DEFAULT_AVATAR);
  const [publishedAt, setPublishedAt] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [readTime, setReadTime] = useState<string>("5 min read");
  const [tagsText, setTagsText] = useState<string>("MBBS Abroad, Medical Admissions");
  const [featured, setFeatured] = useState<boolean>(false);
  const [showFaq, setShowFaq] = useState<boolean>(true);
  const [coverImage, setCoverImage] = useState<string>(DEFAULT_COVER);
  const [bannerImage, setBannerImage] = useState<string>("");
  const [excerpt, setExcerpt] = useState<string>("");
  const [content, setContent] = useState<string>("");

  const [seo, setSeo] = useState<Required<IBlogSeo>>(DEFAULT_SEO);
  const [activeTab, setActiveTab] = useState<SeoTabKey>("general");
  const [googleMode, setGoogleMode] = useState<"desktop" | "mobile">("desktop");
  const [slugStatus, setSlugStatus] = useState<{ text: string; ok: boolean } | null>(
    null
  );

  const [analysis, setAnalysis] = useState<SeoAnalysisResult | null>(null);
  const [internalLinks, setInternalLinks] = useState<{
    suggestions: InternalLinkSuggestion[];
    existingLinks: ExistingLinkAudit[];
  }>({ suggestions: [], existingLinks: [] });
  const [schemaPreview, setSchemaPreview] = useState<string>("");
  const [siteBaseUrl, setSiteBaseUrl] = useState<string>("https://rareeducation.com");

  const [suggesting, setSuggesting] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [toastMsg, setToastMsg] = useState<string>("");
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const [customLinkAnchor, setCustomLinkAnchor] = useState("");
  const [customLinkUrl, setCustomLinkUrl] = useState("");

  const contentRef = useRef<HTMLTextAreaElement | null>(null);
  const manualSeoFieldsRef = useRef<Set<keyof IBlogSeo>>(new Set());
  const analysisTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoSuggestTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  // Load article in Edit mode
  useEffect(() => {
    if (!editSlug) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/blogs/${encodeURIComponent(editSlug)}?edit=1`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok || !data.blog) {
          if (!cancelled) setErrorMsg(data.error || "Article not found.");
          return;
        }
        if (cancelled) return;
        const b = data.blog;
        setBlogId(String(b._id || ""));
        setTitle(b.title || "");
        setCategory(b.category || "Country Guide");
        setAuthorName(b.author?.name || "Dr. Rekib Uddin");
        setAuthorRole(b.author?.role || "Chief Admissions Advisor");
        setAuthorAvatar(b.author?.avatar || DEFAULT_AVATAR);
        setPublishedAt(
          b.publishedAt ? new Date(b.publishedAt).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10)
        );
        setStatus(b.status === "draft" || b.isPublished === false ? "draft" : "published");
        setReadTime(b.readTime || "5 min read");
        setTagsText(Array.isArray(b.tags) ? b.tags.join(", ") : "");
        setFeatured(Boolean(b.featured));
        setShowFaq(b.showFaq !== false);
        setCoverImage(b.coverImage || DEFAULT_COVER);
        setBannerImage(b.bannerImage || "");
        setExcerpt(b.excerpt || "");
        setContent(b.content || "");

        const loadedSeo: Required<IBlogSeo> = {
          ...DEFAULT_SEO,
          ...(b.seo || {}),
          seoSlug: b.seo?.seoSlug || b.slug || "",
        };
        setSeo(loadedSeo);

        // Track already-populated SEO fields as manually set
        (Object.keys(loadedSeo) as Array<keyof IBlogSeo>).forEach((k) => {
          const val = loadedSeo[k];
          if (typeof val === "string" && val.trim() !== "") {
            manualSeoFieldsRef.current.add(k);
          }
        });
      } catch {
        if (!cancelled) setErrorMsg("Failed to load article.");
      } finally {
        if (!cancelled) setLoadingArticle(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [editSlug]);

  const runLiveAnalysis = useCallback(
    async (overrideSeo?: Required<IBlogSeo>, overrideTitle?: string) => {
      const activeSeo = overrideSeo || seo;
      const activeTitle = overrideTitle !== undefined ? overrideTitle : title;
      try {
        const res = await fetch("/api/blogs/seo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "analyze",
            blogId,
            title: activeTitle,
            excerpt,
            content,
            category,
            authorName,
            publishedAt,
            coverImage,
            bannerImage,
            slug: activeSeo.seoSlug || editSlug,
            seo: activeSeo,
          }),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setAnalysis(data.analysis);
          setInternalLinks(
            data.internalLinks || { suggestions: [], existingLinks: [] }
          );
          setSchemaPreview(data.schemaPreview || "");
          if (data.siteBaseUrl) setSiteBaseUrl(data.siteBaseUrl);
        }
      } catch {
        // Non-blocking analysis update
      }
    },
    [
      authorName,
      bannerImage,
      blogId,
      category,
      content,
      coverImage,
      editSlug,
      excerpt,
      publishedAt,
      seo,
      title,
    ]
  );

  // Trigger initial & debounced live analysis
  useEffect(() => {
    if (loadingArticle) return;
    if (analysisTimerRef.current) clearTimeout(analysisTimerRef.current);
    analysisTimerRef.current = setTimeout(() => {
      runLiveAnalysis();
    }, 350);
    return () => {
      if (analysisTimerRef.current) clearTimeout(analysisTimerRef.current);
    };
  }, [loadingArticle, runLiveAnalysis]);

  const scheduleAutosave = (nextSeo: Required<IBlogSeo>) => {
    if (!isEditMode || !blogId) return;
    if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    setAutosaveStatus("Unsaved SEO changes...");
    autosaveTimerRef.current = setTimeout(async () => {
      setAutosaveStatus("Saving SEO...");
      try {
        const res = await fetch("/api/blogs/seo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "autosave",
            blogId,
            title,
            excerpt,
            content,
            category,
            coverImage,
            bannerImage,
            seo: nextSeo,
          }),
        });
        const data = await res.json();
        setAutosaveStatus(data.success ? "SEO Autosaved" : "Autosave failed");
      } catch {
        setAutosaveStatus("Autosave failed");
      }
    }, 1500);
  };

  const updateSeoField = <K extends keyof IBlogSeo>(
    key: K,
    value: Required<IBlogSeo>[K],
    trackManual = true
  ) => {
    if (trackManual) {
      manualSeoFieldsRef.current.add(key);
    }
    setSeo((prev) => {
      const next = { ...prev, [key]: value };
      scheduleAutosave(next);
      return next;
    });
  };

  const handleGenerateSuggestions = async (forceOverwrite: boolean, customTitle?: string) => {
    setSuggesting(true);
    try {
      const res = await fetch("/api/blogs/seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "suggest",
          blogId,
          title: customTitle !== undefined ? customTitle : title,
          excerpt,
          content,
          category,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.suggestions) return;

      const s = data.suggestions as Partial<IBlogSeo>;
      setSeo((prev) => {
        const next = { ...prev };
        const keys: Array<keyof IBlogSeo> = [
          "focusKeyword",
          "additionalKeywords",
          "seoTitle",
          "metaDescription",
          "seoSlug",
          "ogTitle",
          "ogDescription",
          "twitterTitle",
          "twitterDescription",
          "ogImageAlt",
          "schemaType",
        ];

        for (const k of keys) {
          const incomingVal = s[k];
          if (incomingVal === undefined) continue;
          const currentVal = prev[k];
          const isEmpty = typeof currentVal === "string" ? currentVal.trim() === "" : !currentVal;
          if (forceOverwrite || (!manualSeoFieldsRef.current.has(k) && isEmpty)) {
            // @ts-expect-error assigned by shared key union
            next[k] = incomingVal;
            if (forceOverwrite) {
              manualSeoFieldsRef.current.delete(k);
            }
          }
        }
        return next;
      });
      if (forceOverwrite) {
        showToast("SEO suggestions regenerated from your article content!");
      }
    } finally {
      setSuggesting(false);
    }
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isEditMode) {
      if (autoSuggestTimerRef.current) clearTimeout(autoSuggestTimerRef.current);
      autoSuggestTimerRef.current = setTimeout(() => {
        handleGenerateSuggestions(false, val);
      }, 650);
    }
  };

  const handleCheckUniqueSlug = async () => {
    const res = await fetch("/api/blogs/seo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "check_slug",
        blogId,
        slug: seo.seoSlug || title,
      }),
    });
    const data = await res.json();
    if (data.success && data.slug) {
      updateSeoField("seoSlug", data.slug);
      setSlugStatus({
        text: data.isDuplicate ? "Adjusted for uniqueness" : "Unique OK",
        ok: !data.isDuplicate,
      });
    }
  };

  const handleUploadImage = async (
    file: File,
    target: "coverImage" | "bannerImage" | "authorAvatar" | "ogImage" | "twitterImage"
  ) => {
    setUploadingField(target);
    try {
      const fd = new FormData();
      fd.append("files", file);
      fd.append("folder", "media");
      fd.append("convertToWebp", "true");
      fd.append("quality", "82");
      if (target === "authorAvatar") fd.append("maxWidth", "400");

      const res = await fetch("/api/media", { method: "POST", body: fd });
      const data = await res.json();
      if (data.success && data.uploaded?.[0]?.url) {
        const url = data.uploaded[0].url;
        if (target === "coverImage") setCoverImage(url);
        else if (target === "bannerImage") setBannerImage(url);
        else if (target === "authorAvatar") setAuthorAvatar(url);
        else if (target === "ogImage") updateSeoField("ogImage", url);
        else if (target === "twitterImage") updateSeoField("twitterImage", url);
        showToast("Image uploaded & converted to WebP!");
      } else {
        setErrorMsg(data.error || "Image upload failed.");
      }
    } catch {
      setErrorMsg("Network error uploading image.");
    } finally {
      setUploadingField(null);
    }
  };

  const insertIntoContent = (snippet: string) => {
    const el = contentRef.current;
    if (!el) {
      setContent((prev) => (prev ? `${prev}\n${snippet}` : snippet));
      return;
    }
    const start = el.selectionStart ?? content.length;
    const end = el.selectionEnd ?? content.length;
    const next = content.slice(0, start) + snippet + content.slice(end);
    setContent(next);
    setTimeout(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    }, 0);
  };

  const insertLinkMarkup = (url: string, anchor: string) => {
    const md = `[${anchor}](${url})`;
    insertIntoContent(md);
    showToast(`Inserted link to ${url}`);
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!title.trim() || !excerpt.trim() || !content.trim()) {
      setErrorMsg("Article Title, Short Excerpt, and Full Content are required.");
      return;
    }

    const parsedTags = tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const finalSlug = seo.seoSlug.trim() || undefined;
    const payload = {
      title: title.trim(),
      slug: finalSlug,
      excerpt: excerpt.trim(),
      content,
      category,
      coverImage: coverImage.trim() || DEFAULT_COVER,
      bannerImage: bannerImage.trim(),
      readTime: readTime.trim() || "5 min read",
      publishedAt,
      status,
      showFaq,
      featured,
      tags: parsedTags.length > 0 ? parsedTags : ["MBBS Abroad"],
      author: {
        name: authorName.trim() || "Dr. Rekib Uddin",
        role: authorRole.trim() || "Chief Admissions Advisor",
        avatar: authorAvatar.trim() || DEFAULT_AVATAR,
      },
      seo: {
        ...seo,
        seoScore: analysis?.score ?? seo.seoScore,
      },
    };

    setSaving(true);
    try {
      const url = isEditMode
        ? `/api/blogs/${encodeURIComponent(editSlug)}`
        : "/api/blogs";
      const method = isEditMode ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save article.");
      }

      showToast(
        isEditMode
          ? "Article & SEO settings updated successfully!"
          : "Article published with full SEO configuration!"
      );
      setTimeout(() => {
        router.push("/admin/blogs");
      }, 600);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save article.");
    } finally {
      setSaving(false);
    }
  };

  if (loadingArticle) {
    return (
      <div className="p-16 flex flex-col items-center justify-center gap-2 text-slate-500">
        <Loader2 className="w-7 h-7 animate-spin text-slate-800" />
        <span className="text-xs font-medium">Loading article &amp; SEO settings...</span>
      </div>
    );
  }

  const effectiveSeoTitle = seo.seoTitle.trim() || title.trim() || "Article SEO Title Preview";
  const effectiveMetaDesc =
    seo.metaDescription.trim() ||
    excerpt.trim() ||
    "Meta description preview will appear here as you type...";
  const effectiveSlug = seo.seoSlug.trim() || "article-slug";
  const effectiveSocialImage = bannerImage || coverImage || DEFAULT_COVER;
  const ogImgPreview = seo.ogImage.trim() || effectiveSocialImage;
  const twImgPreview = seo.twitterImage.trim() || ogImgPreview;

  const titleLen = (seo.seoTitle || title).length;
  const descLen = seo.metaDescription.length;
  const score = analysis?.score ?? seo.seoScore ?? 0;

  return (
    <div className="space-y-6 pb-12">
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-medium text-slate-500">
            Blog &amp; AIOSEO Editor · {isEditMode ? `Editing /blog/${editSlug}` : "New Article"}
          </div>
          <h1 className="text-xl font-semibold text-slate-900 tracking-tight mt-0.5">
            {isEditMode ? "Edit Article & Complete SEO" : "Create New Article with Complete SEO"}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/blogs/seo"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
          >
            <BarChart3 className="w-3.5 h-3.5 text-blue-600" />
            <span>SEO Audit Dashboard</span>
          </Link>
          <Link
            href="/admin/blogs"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Articles</span>
          </Link>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSaveArticle} className="space-y-6">
        {/* Main Article Details Card */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Article Title <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Complete Guide to MBBS in Mongolia 2027 – Fees & NMC Rules"
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 text-slate-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 text-slate-900"
                >
                  <option value="Country Guide">Country Guide</option>
                  <option value="NMC Guidelines">NMC Guidelines</option>
                  <option value="Medical Licensing">Medical Licensing</option>
                  <option value="Campus Life">Campus Life</option>
                  <option value="Admissions">Admissions</option>
                  <option value="University Review">University Review</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Publication Status
                </label>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value === "draft" ? "draft" : "published")
                  }
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 text-slate-900"
                >
                  <option value="published">Published (Live)</option>
                  <option value="draft">Draft (Saved Only)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Author Name
              </label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Author Role
              </label>
              <input
                type="text"
                value={authorRole}
                onChange={(e) => setAuthorRole(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Publish Date
              </label>
              <input
                type="date"
                value={publishedAt}
                onChange={(e) => setPublishedAt(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Estimated Read Time
              </label>
              <input
                type="text"
                value={readTime}
                onChange={(e) => setReadTime(e.target.value)}
                placeholder="5 min read"
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white text-slate-900"
              />
            </div>
          </div>

          {/* Dual Images Upload Panel */}
          <div className="p-4 rounded-xl bg-slate-50/70 border border-dashed border-slate-300 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <ImageIcon className="w-3.5 h-3.5 text-slate-600" />
                <span>1. Card Thumbnail Image (Listing Card)</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="/uploads/media/... or https://..."
                  className="flex-1 px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900"
                />
                <label className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer shrink-0">
                  {uploadingField === "coverImage" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={Boolean(uploadingField)}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadImage(f, "coverImage");
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
              {coverImage && (
                <div className="flex items-center gap-3 p-2 rounded-lg bg-white border border-slate-200">
                  <img
                    src={coverImage}
                    alt={seo.ogImageAlt || title || "Thumbnail"}
                    className="w-20 h-12 object-cover rounded border border-slate-200"
                  />
                  <div className="text-[11px] text-slate-500">
                    <div className="font-semibold text-slate-800">Listing Thumbnail Ready</div>
                    <div>Recommended 600×400 WebP</div>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <ImageIcon className="w-3.5 h-3.5 text-slate-600" />
                <span>2. Details Page Banner Image (Optional override)</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={bannerImage}
                  onChange={(e) => setBannerImage(e.target.value)}
                  placeholder="Defaults to Card Thumbnail if empty"
                  className="flex-1 px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900"
                />
                <label className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer shrink-0">
                  {uploadingField === "bannerImage" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={Boolean(uploadingField)}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadImage(f, "bannerImage");
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
              {bannerImage && (
                <div className="flex items-center gap-3 p-2 rounded-lg bg-white border border-slate-200">
                  <img
                    src={bannerImage}
                    alt={seo.ogImageAlt || title || "Banner"}
                    className="w-24 h-12 object-cover rounded border border-slate-200"
                  />
                  <div className="text-[11px] text-slate-500">
                    <div className="font-semibold text-slate-800">Detail Banner Ready</div>
                    <div>Recommended 1200×600 WebP</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                SEO Tags (comma-separated)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="MBBS in Mongolia, NMC Guidelines, NEET 2026"
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white text-slate-900"
              />
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Author Photo
                </label>
                <div className="flex items-center gap-2">
                  <img
                    src={authorAvatar || DEFAULT_AVATAR}
                    alt={authorName}
                    className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                  />
                  <input
                    type="text"
                    value={authorAvatar}
                    onChange={(e) => setAuthorAvatar(e.target.value)}
                    className="flex-1 px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                  />
                  <label className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer shrink-0">
                    {uploadingField === "authorAvatar" ? "..." : "Upload"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadImage(f, "authorAvatar");
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-4 h-4 accent-slate-900"
                />
                <span>Featured</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Short Excerpt (Card Summary) <span className="text-rose-600">*</span>
            </label>
            <textarea
              rows={2}
              required
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Brief 1-2 sentence overview for listing cards..."
              className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 text-slate-900"
            />
          </div>

          {/* Full Content Editor with Quick Formatting Toolbar */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-700">
                Full Article Content (Markdown &amp; Links Supported){" "}
                <span className="text-rose-600">*</span>
              </label>
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => insertIntoContent("\n## Section Heading\n")}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700 cursor-pointer"
                  title="Insert H2 Heading"
                >
                  <Heading2 className="w-3 h-3" />
                  <span>H2</span>
                </button>
                <button
                  type="button"
                  onClick={() => insertIntoContent("\n### Subheading\n")}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700 cursor-pointer"
                  title="Insert H3 Subheading"
                >
                  <Heading3 className="w-3 h-3" />
                  <span>H3</span>
                </button>
                <button
                  type="button"
                  onClick={() => insertIntoContent("**Key Highlight**")}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700 cursor-pointer"
                  title="Insert Bold Text"
                >
                  <Bold className="w-3 h-3" />
                  <span>Bold</span>
                </button>
                <button
                  type="button"
                  onClick={() => insertIntoContent("\n- Bullet point one\n- Bullet point two\n")}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700 cursor-pointer"
                  title="Insert Bullet List"
                >
                  <List className="w-3 h-3" />
                  <span>Bullets</span>
                </button>
                <button
                  type="button"
                  onClick={() => insertIntoContent("\n1. Step one\n2. Step two\n")}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700 cursor-pointer"
                  title="Insert Numbered List"
                >
                  <ListOrdered className="w-3 h-3" />
                  <span>Numbered</span>
                </button>
                <button
                  type="button"
                  onClick={() => insertIntoContent("[Apply for MBBS Abroad](/admission-process)")}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700 cursor-pointer"
                  title="Insert Internal Link"
                >
                  <Link2 className="w-3 h-3" />
                  <span>Link</span>
                </button>
              </div>
            </div>
            <textarea
              ref={contentRef}
              rows={13}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your article using ## Headings, - bullet points, **bold**, and [anchor](/url) links..."
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 text-slate-900 font-mono leading-relaxed"
            />
          </div>

          {/* FAQ Section Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <label className="inline-flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-slate-800">
              <input
                type="checkbox"
                checked={showFaq}
                onChange={(e) => setShowFaq(e.target.checked)}
                className="w-4 h-4 accent-slate-900"
              />
              <span>
                Show FAQ Section at Bottom of this Blog (with Google FAQPage SEO Schema)
              </span>
            </label>
            <Link
              href="/admin/faqs"
              target="_blank"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              <span>Manage FAQs</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* ============================================================
            COMPLETE AIOSEO-STYLE 9-TAB SEO MANAGEMENT PANEL
        ============================================================= */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          {/* AIOSEO Header */}
          <div className="bg-slate-900 text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <Rocket className="w-4 h-4 text-sky-400" />
                <span>Rare Education All in One SEO (AIOSEO)</span>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tabular-nums ${getScoreTone(
                  score
                )}`}
              >
                <span>SEO Score:</span>
                <span>{score}/100</span>
              </span>
              {autosaveStatus && (
                <span className="text-[11px] text-slate-300 font-medium">
                  {autosaveStatus}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={suggesting}
                onClick={() => handleGenerateSuggestions(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {suggesting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>Generate SEO Suggestions</span>
              </button>
              <button
                type="button"
                disabled={suggesting}
                onClick={() => handleGenerateSuggestions(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Regenerate</span>
              </button>
            </div>
          </div>

          {/* 9 Tabs */}
          <div className="flex flex-wrap gap-1 bg-slate-100 px-3 py-2 border-b border-slate-200">
            {[
              { key: "general", label: "General SEO", icon: SlidersHorizontal },
              { key: "analysis", label: "SEO Analysis", icon: Search },
              { key: "google", label: "Google Preview", icon: Globe },
              { key: "social", label: "Social Preview", icon: Share2 },
              { key: "schema", label: "Schema Markup", icon: Code2 },
              { key: "advanced", label: "Advanced SEO", icon: Bot },
              { key: "readability", label: "Readability", icon: BookOpen },
              { key: "keywords", label: "Keyword Analysis", icon: KeyRound },
              { key: "linking", label: "Internal Linking", icon: Link2 },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key as SeoTabKey)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Panes */}
          <div className="p-5 sm:p-6">
            {/* TAB 1: General SEO */}
            {activeTab === "general" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Focus Keyword
                    </label>
                    <input
                      type="text"
                      value={seo.focusKeyword}
                      onChange={(e) => updateSeoField("focusKeyword", e.target.value)}
                      placeholder="e.g. MBBS in Mongolia"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Additional / Related Keywords (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={seo.additionalKeywords}
                      onChange={(e) =>
                        updateSeoField("additionalKeywords", e.target.value)
                      }
                      placeholder="e.g. NMC Approved, Ulaanbaatar, Tuition Fees"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    SEO Title
                  </label>
                  <input
                    type="text"
                    value={seo.seoTitle}
                    onChange={(e) => updateSeoField("seoTitle", e.target.value)}
                    placeholder="e.g. MBBS in Mongolia 2027 Guide | Rare Education"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white text-slate-900"
                  />
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                    <span>Recommended: 35–60 characters</span>
                    <span className="font-semibold tabular-nums">{titleLen} / 60</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-200 mt-1 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        titleLen >= 35 && titleLen <= 60
                          ? "bg-emerald-600"
                          : titleLen > 60
                          ? "bg-rose-600"
                          : "bg-amber-500"
                      }`}
                      style={{
                        width: `${Math.min(100, Math.round((titleLen / 60) * 100))}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Meta Description
                  </label>
                  <textarea
                    rows={3}
                    value={seo.metaDescription}
                    onChange={(e) => updateSeoField("metaDescription", e.target.value)}
                    placeholder="Compelling summary for search engines (120–160 characters)..."
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white text-slate-900"
                  />
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                    <span>Recommended: 120–160 characters</span>
                    <span className="font-semibold tabular-nums">{descLen} / 160</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-200 mt-1 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        descLen >= 120 && descLen <= 160
                          ? "bg-emerald-600"
                          : descLen > 160
                          ? "bg-rose-600"
                          : "bg-amber-500"
                      }`}
                      style={{
                        width: `${Math.min(100, Math.round((descLen / 160) * 100))}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      URL Slug{" "}
                      {slugStatus && (
                        <span
                          className={`ml-1.5 text-[11px] font-semibold ${
                            slugStatus.ok ? "text-emerald-600" : "text-amber-600"
                          }`}
                        >
                          ({slugStatus.text})
                        </span>
                      )}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={seo.seoSlug}
                        onChange={(e) => updateSeoField("seoSlug", e.target.value)}
                        placeholder="mbbs-in-mongolia-2027-guide"
                        className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white font-mono text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={handleCheckUniqueSlug}
                        title="Check & Fix Duplicate Slug"
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer shrink-0"
                      >
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Check</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Canonical URL (Leave blank for automatic)
                    </label>
                    <input
                      type="url"
                      value={seo.canonicalUrl}
                      onChange={(e) => updateSeoField("canonicalUrl", e.target.value)}
                      placeholder={`${siteBaseUrl}/blog/${effectiveSlug}`}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white text-slate-900"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: SEO Analysis */}
            {activeTab === "analysis" && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-3">
                  <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                    Passed: {analysis?.passed.length ?? 0}
                  </div>
                  <div className="px-4 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
                    Warnings: {analysis?.warnings.length ?? 0}
                  </div>
                  <div className="px-4 py-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
                    Errors: {analysis?.errors.length ?? 0}
                  </div>
                </div>

                <div className="space-y-2">
                  {(analysis?.errors || []).map((item, idx) => (
                    <div
                      key={`err-${idx}`}
                      className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-xs"
                    >
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-semibold">[{item.category}]</strong>{" "}
                        {item.message}
                      </div>
                    </div>
                  ))}
                  {(analysis?.warnings || []).map((item, idx) => (
                    <div
                      key={`warn-${idx}`}
                      className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs"
                    >
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-semibold">[{item.category}]</strong>{" "}
                        {item.message}
                      </div>
                    </div>
                  ))}
                  {(analysis?.passed || []).map((item, idx) => (
                    <div
                      key={`pass-${idx}`}
                      className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-semibold">[{item.category}]</strong>{" "}
                        {item.message}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: Google Preview */}
            {activeTab === "google" && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setGoogleMode("desktop")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                      googleMode === "desktop"
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-700 border-slate-200"
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Desktop</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGoogleMode("mobile")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                      googleMode === "mobile"
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-700 border-slate-200"
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Mobile</span>
                  </button>
                </div>

                <div
                  className={`border border-slate-200 rounded-xl p-5 bg-white font-sans ${
                    googleMode === "mobile" ? "max-w-sm shadow-sm" : "max-w-2xl"
                  }`}
                >
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <div className="w-6 h-6 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center">
                      R
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-800">
                        Rare Education
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {siteBaseUrl} &rsaquo; blog &rsaquo; {effectiveSlug}
                      </div>
                    </div>
                  </div>
                  <div className="text-[#1a0dab] text-lg font-medium leading-snug">
                    {effectiveSeoTitle}
                  </div>
                  <div className="text-xs sm:text-[13px] text-[#4d5156] leading-relaxed mt-1">
                    {effectiveMetaDesc}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: Social Preview */}
            {activeTab === "social" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Facebook / Open Graph */}
                <div className="border border-slate-200 rounded-xl p-4 space-y-3">
                  <h4 className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                    Facebook / Open Graph
                  </h4>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      OG Title
                    </label>
                    <input
                      type="text"
                      value={seo.ogTitle}
                      onChange={(e) => updateSeoField("ogTitle", e.target.value)}
                      placeholder="Defaults to SEO Title"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      OG Description
                    </label>
                    <textarea
                      rows={2}
                      value={seo.ogDescription}
                      onChange={(e) => updateSeoField("ogDescription", e.target.value)}
                      placeholder="Defaults to Meta Description"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      OG Image Override (URL or Upload WebP)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={seo.ogImage}
                        onChange={(e) => updateSeoField("ogImage", e.target.value)}
                        placeholder="Leave blank to use Article Cover/Banner"
                        className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                      />
                      <label className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium cursor-pointer">
                        {uploadingField === "ogImage" ? "..." : "Upload"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleUploadImage(f, "ogImage");
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Image ALT Text (Featured &amp; OG Image)
                    </label>
                    <input
                      type="text"
                      value={seo.ogImageAlt}
                      onChange={(e) => updateSeoField("ogImageAlt", e.target.value)}
                      placeholder="Descriptive ALT text including Focus Keyword"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                    />
                  </div>
                  <div className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                    <img
                      src={ogImgPreview}
                      alt="OG Preview"
                      className="w-full h-44 object-cover bg-slate-200"
                    />
                    <div className="p-3 bg-white border-t border-slate-200">
                      <div className="text-[10px] uppercase text-slate-400">
                        rareeducation.com
                      </div>
                      <div className="text-xs font-bold text-slate-900 mt-0.5 line-clamp-1">
                        {seo.ogTitle.trim() || effectiveSeoTitle}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                        {seo.ogDescription.trim() || effectiveMetaDesc}
                      </div>
                    </div>
                  </div>
                </div>

                {/* X / Twitter Card */}
                <div className="border border-slate-200 rounded-xl p-4 space-y-3">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    X / Twitter Card
                  </h4>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Twitter Card Type
                    </label>
                    <select
                      value={seo.twitterCardType}
                      onChange={(e) =>
                        updateSeoField(
                          "twitterCardType",
                          e.target.value === "summary"
                            ? "summary"
                            : "summary_large_image"
                        )
                      }
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                    >
                      <option value="summary_large_image">
                        Summary Card with Large Image
                      </option>
                      <option value="summary">Summary Card</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Twitter Title
                    </label>
                    <input
                      type="text"
                      value={seo.twitterTitle}
                      onChange={(e) => updateSeoField("twitterTitle", e.target.value)}
                      placeholder="Defaults to OG / SEO Title"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Twitter Description
                    </label>
                    <textarea
                      rows={2}
                      value={seo.twitterDescription}
                      onChange={(e) =>
                        updateSeoField("twitterDescription", e.target.value)
                      }
                      placeholder="Defaults to OG / Meta Description"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Twitter Image Override (URL or Upload WebP)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={seo.twitterImage}
                        onChange={(e) => updateSeoField("twitterImage", e.target.value)}
                        placeholder="Leave blank to use OG / Cover Image"
                        className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                      />
                      <label className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium cursor-pointer">
                        {uploadingField === "twitterImage" ? "..." : "Upload"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleUploadImage(f, "twitterImage");
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <div className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                    <img
                      src={twImgPreview}
                      alt="Twitter Preview"
                      className="w-full h-44 object-cover bg-slate-200"
                    />
                    <div className="p-3 bg-white border-t border-slate-200">
                      <div className="text-xs font-bold text-slate-900 line-clamp-1">
                        {seo.twitterTitle.trim() || seo.ogTitle.trim() || effectiveSeoTitle}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                        {seo.twitterDescription.trim() ||
                          seo.ogDescription.trim() ||
                          effectiveMetaDesc}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1">
                        rareeducation.com
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: Schema Markup */}
            {activeTab === "schema" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Schema Type
                    </label>
                    <select
                      value={seo.schemaType}
                      onChange={(e) =>
                        updateSeoField("schemaType", e.target.value as BlogSchemaType)
                      }
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                    >
                      {(["Article", "BlogPosting", "NewsArticle", "WebPage", "Course"] as const).map(
                        (st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Valid JSON-LD Schema Ready</span>
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Auto-Generated JSON-LD Preview
                  </label>
                  <pre className="bg-slate-900 text-slate-100 p-4 rounded-xl text-[11px] font-mono overflow-x-auto max-h-64">
                    {schemaPreview || "{}"}
                  </pre>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Custom JSON-LD Override (Optional — leave blank for automatic schema)
                  </label>
                  <textarea
                    rows={4}
                    value={seo.schemaJson}
                    onChange={(e) => updateSeoField("schemaJson", e.target.value)}
                    placeholder='{"@context": "https://schema.org", ...}'
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-mono text-slate-900"
                  />
                </div>
              </div>
            )}

            {/* TAB 6: Advanced SEO */}
            {activeTab === "advanced" && (
              <div className="space-y-4">
                {seo.robotsIndex === "noindex" && (
                  <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      Warning: Setting this article to Noindex hides it from Google Search and excludes it from sitemap.xml.
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Search Engine Indexing
                    </label>
                    <select
                      value={seo.robotsIndex}
                      onChange={(e) =>
                        updateSeoField(
                          "robotsIndex",
                          e.target.value === "noindex" ? "noindex" : "index"
                        )
                      }
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                    >
                      <option value="index">Index (Allow search engines)</option>
                      <option value="noindex">Noindex (Hide from search engines)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Link Following
                    </label>
                    <select
                      value={seo.robotsFollow}
                      onChange={(e) =>
                        updateSeoField(
                          "robotsFollow",
                          e.target.value === "nofollow" ? "nofollow" : "follow"
                        )
                      }
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                    >
                      <option value="follow">Follow</option>
                      <option value="nofollow">Nofollow</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                    {[
                      {
                        key: "robotsNoarchive" as const,
                        label: "Noarchive (Prevent cached copy)",
                        desc: "Stops Google from saving a cached backup. Keep unchecked normally.",
                      },
                      {
                        key: "robotsNosnippet" as const,
                        label: "Nosnippet (Hide text snippet)",
                        desc: "Hides the description snippet under Google Search title.",
                      },
                      {
                        key: "robotsNoimageindex" as const,
                        label: "Noimageindex (Prevent image indexing)",
                        desc: "Prevents article images from appearing in Google Images.",
                      },
                      {
                        key: "sitemapEnabled" as const,
                        label: "Include in XML Sitemap",
                        desc: "Adds this article to /sitemap.xml for faster discovery.",
                      },
                      {
                        key: "breadcrumbVisible" as const,
                        label: "Show Breadcrumb Schema",
                        desc: "Includes Home › Blog › Article structured breadcrumb JSON-LD.",
                      },
                    ].map((opt) => (
                      <label key={opt.key} className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(seo[opt.key])}
                          onChange={(e) => updateSeoField(opt.key, e.target.checked)}
                          className="w-4 h-4 accent-slate-900 mt-0.5"
                        />
                        <div>
                          <div className="font-semibold text-slate-800">{opt.label}</div>
                          <div className="text-[11px] text-slate-500">{opt.desc}</div>
                        </div>
                      </label>
                    ))}
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Max Snippet (-1 for unlimited)
                      </label>
                      <input
                        type="number"
                        value={seo.maxSnippet}
                        onChange={(e) =>
                          updateSeoField("maxSnippet", Number(e.target.value))
                        }
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Max Image Preview
                      </label>
                      <select
                        value={seo.maxImagePreview}
                        onChange={(e) =>
                          updateSeoField(
                            "maxImagePreview",
                            e.target.value as "none" | "standard" | "large"
                          )
                        }
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                      >
                        <option value="large">Large</option>
                        <option value="standard">Standard</option>
                        <option value="none">None</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Max Video Preview (-1 for unlimited)
                      </label>
                      <input
                        type="number"
                        value={seo.maxVideoPreview}
                        onChange={(e) =>
                          updateSeoField("maxVideoPreview", Number(e.target.value))
                        }
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 7: Readability */}
            {activeTab === "readability" && (
              <div className="space-y-2.5">
                {(analysis?.readability.checks || []).map((c, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-lg border text-xs ${
                      c.status === "green"
                        ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                        : c.status === "orange"
                        ? "bg-amber-50 border-amber-200 text-amber-900"
                        : "bg-rose-50 border-rose-200 text-rose-900"
                    }`}
                  >
                    <div className="font-semibold">
                      {c.label}: <span className="font-normal">{c.message}</span>
                    </div>
                    {c.tip && <div className="text-[11px] mt-1 opacity-90">{c.tip}</div>}
                  </div>
                ))}
              </div>
            )}

            {/* TAB 8: Keyword Analysis */}
            {activeTab === "keywords" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {[
                  {
                    label: "Word Count",
                    val: `${analysis?.keywordStats.wordCount ?? 0} words`,
                  },
                  {
                    label: "Focus Keyword Hits",
                    val: `${analysis?.keywordStats.keywordCount ?? 0} hits`,
                  },
                  {
                    label: "Keyword Density",
                    val: `${analysis?.keywordStats.keywordDensity ?? 0}% (ideal 0.5–2.5%)`,
                  },
                  {
                    label: "Subheadings (H2/H3)",
                    val: `${analysis?.keywordStats.h2H3Count ?? 0} headings`,
                  },
                  {
                    label: "Internal / External Links",
                    val: `${analysis?.keywordStats.internalLinks ?? 0} internal / ${
                      analysis?.keywordStats.externalLinks ?? 0
                    } external`,
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <div className="text-[11px] font-medium text-slate-500">
                      {stat.label}
                    </div>
                    <div className="text-sm font-bold text-slate-900 mt-1 tabular-nums">
                      {stat.val}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 9: Internal Linking */}
            {activeTab === "linking" && (
              <div className="space-y-5">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <h4 className="text-xs font-bold text-slate-800">
                    Add Custom Internal / External Link
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3 items-end">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Anchor Text
                      </label>
                      <input
                        type="text"
                        value={customLinkAnchor}
                        onChange={(e) => setCustomLinkAnchor(e.target.value)}
                        placeholder="e.g. Apply for MBBS in Mongolia"
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Page / URL
                      </label>
                      <input
                        type="text"
                        list="rare_pages_datalist"
                        value={customLinkUrl}
                        onChange={(e) => setCustomLinkUrl(e.target.value)}
                        placeholder="e.g. /mbbs-in-mongolia"
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900"
                      />
                      <datalist id="rare_pages_datalist">
                        {STATIC_PORTAL_PATHS.map((p) => (
                          <option key={p} value={p} />
                        ))}
                      </datalist>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!customLinkAnchor.trim() || !customLinkUrl.trim()) {
                          showToast("Enter both Anchor Text and URL.");
                          return;
                        }
                        insertLinkMarkup(
                          customLinkUrl.trim(),
                          customLinkAnchor.trim()
                        );
                        setCustomLinkAnchor("");
                        setCustomLinkUrl("");
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Insert Link</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-bold text-slate-800">
                      Suggested Internal Links
                    </h4>
                    {internalLinks.suggestions.map((s, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 bg-slate-50/70"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-800 truncate">
                            {s.title}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {s.type} · {s.url}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => insertLinkMarkup(s.url, s.anchor)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[11px] font-semibold text-slate-700 cursor-pointer shrink-0"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Insert</span>
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    <h4 className="text-xs font-bold text-slate-800">
                      Existing &amp; Broken Links in Content
                    </h4>
                    {internalLinks.existingLinks.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        No links detected in your article body yet.
                      </p>
                    ) : (
                      internalLinks.existingLinks.map((l, idx) => (
                        <div
                          key={idx}
                          className={`p-3 rounded-lg border text-xs ${
                            l.broken
                              ? "bg-rose-50 border-rose-200 text-rose-900"
                              : "bg-emerald-50 border-emerald-200 text-emerald-900"
                          }`}
                        >
                          <div className="font-semibold">
                            {l.anchor} ({l.type})
                          </div>
                          <div className="text-[11px] opacity-85 truncate">
                            {l.href} {l.broken ? "— Broken/Unknown Route" : ""}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Submit Bar */}
        <div className="flex flex-wrap items-center justify-end gap-3">
          {isEditMode && (
            <Link
              href={`/blog/${editSlug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>View Live Blog</span>
            </Link>
          )}
          <Link
            href="/admin/blogs"
            className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>
              {saving
                ? "Saving..."
                : isEditMode
                ? "Update Article & SEO"
                : "Save & Publish Article"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}

export default function BlogEditorPage() {
  return (
    <Suspense
      fallback={
        <div className="p-16 flex items-center justify-center text-slate-500">
          <Loader2 className="w-7 h-7 animate-spin text-slate-800" />
        </div>
      }
    >
      <BlogSeoEditorContent />
    </Suspense>
  );
}
