"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import {
  Image as ImageIcon,
  Upload,
  Trash2,
  Copy,
  Check,
  Sparkles,
  Minimize2,
  Search,
  RefreshCw,
  FolderOpen,
  LayoutGrid,
  List,
  X,
  Loader2,
  ExternalLink,
  CheckSquare,
  Square,
  SlidersHorizontal,
  ArrowRightLeft,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

interface MediaItem {
  url: string;
  name: string;
  folder: string;
  root: "uploads" | "images";
  ext: string;
  size: number;
  modifiedAt: string;
  isWebp: boolean;
  convertible: boolean;
  compressible: boolean;
}

interface MediaStats {
  totalFiles: number;
  totalSizeBytes: number;
  webpCount: number;
  nonWebpConvertibleCount: number;
  folders: string[];
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 1)} ${sizes[i]}`;
}

const UPLOAD_FOLDER_PRESETS = [
  "media",
  "hero_banners",
  "campuses",
  "destinations",
  "university_logos",
  "homepage_student_life",
  "gallery",
  "popup_banners",
  "branding",
];

export default function AdminMediaLibraryPage() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [stats, setStats] = useState<MediaStats>({
    totalFiles: 0,
    totalSizeBytes: 0,
    webpCount: 0,
    nonWebpConvertibleCount: 0,
    folders: [],
  });
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [cacheBust, setCacheBust] = useState<number>(Date.now());

  // Toast
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Filters & view
  const [search, setSearch] = useState("");
  const [folderFilter, setFolderFilter] = useState("all");
  const [formatFilter, setFormatFilter] = useState<"all" | "webp" | "non_webp" | "png" | "jpg" | "svg">("all");
  const [sortBy, setSortBy] = useState<"newest" | "largest" | "smallest" | "name">("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Selection
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // Optimizer settings
  const [quality, setQuality] = useState<number>(80);
  const [maxWidth, setMaxWidth] = useState<number>(1920);
  const [deleteOriginal, setDeleteOriginal] = useState<boolean>(true);
  const [updateDbRefs, setUpdateDbRefs] = useState<boolean>(true);
  const [showSettings, setShowSettings] = useState<boolean>(false);

  // Copy feedback
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Upload modal
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadFolder, setUploadFolder] = useState("media");
  const [uploadConvertWebp, setUploadConvertWebp] = useState(true);
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Preview lightbox
  const [previewItem, setPreviewItem] = useState<MediaItem | null>(null);

  const notify = (text: string, type: "success" | "error" = "success") => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  };

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/media", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setItems(data.items || []);
        setStats(
          data.stats || {
            totalFiles: 0,
            totalSizeBytes: 0,
            webpCount: 0,
            nonWebpConvertibleCount: 0,
            folders: [],
          }
        );
        setCacheBust(Date.now());
      } else {
        notify(data.error || "Failed to load media library", "error");
      }
    } catch {
      notify("Network error loading media", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((item) => {
      if (folderFilter === "uploads" && item.root !== "uploads") return false;
      if (folderFilter === "images" && item.root !== "images") return false;
      if (
        folderFilter !== "all" &&
        folderFilter !== "uploads" &&
        folderFilter !== "images" &&
        item.folder !== folderFilter
      ) {
        return false;
      }

      if (formatFilter === "webp" && !item.isWebp) return false;
      if (formatFilter === "non_webp" && !item.convertible) return false;
      if (formatFilter === "png" && item.ext !== "png") return false;
      if (formatFilter === "jpg" && item.ext !== "jpg" && item.ext !== "jpeg") return false;
      if (formatFilter === "svg" && item.ext !== "svg") return false;

      if (q && !item.name.toLowerCase().includes(q) && !item.url.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === "newest") {
      sorted.sort((a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime());
    } else if (sortBy === "largest") {
      sorted.sort((a, b) => b.size - a.size);
    } else if (sortBy === "smallest") {
      sorted.sort((a, b) => a.size - b.size);
    } else if (sortBy === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    }
    return sorted;
  }, [items, search, folderFilter, formatFilter, sortBy]);

  const filteredConvertibleCount = useMemo(
    () => filteredItems.filter((i) => i.convertible).length,
    [filteredItems]
  );

  const toggleSelect = (url: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(url)) next.delete(url);
      else next.add(url);
      return next;
    });
  };

  const selectAllVisible = () => {
    setSelected(new Set(filteredItems.map((i) => i.url)));
  };

  const clearSelection = () => setSelected(new Set());

  const handleCopyUrl = async (url: string, full = false) => {
    const textToCopy = full && typeof window !== "undefined" ? `${window.location.origin}${url}` : url;
    try {
      await navigator.clipboard.writeText(textToCopy);
      const key = `${full ? "full" : "rel"}:${url}`;
      setCopiedKey(key);
      notify(`Copied: ${textToCopy}`);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      notify("Clipboard copy failed", "error");
    }
  };

  const handleUploadSubmit = async () => {
    if (uploadFiles.length === 0) return;
    setUploading(true);
    try {
      const fd = new FormData();
      uploadFiles.forEach((f) => fd.append("files", f));
      fd.append("folder", uploadFolder);
      fd.append("convertToWebp", String(uploadConvertWebp));
      fd.append("quality", String(quality));
      fd.append("maxWidth", String(maxWidth));

      const res = await fetch("/api/media", { method: "POST", body: fd });
      const data = await res.json();
      if (data.success) {
        const saved = (data.uploaded || []).reduce(
          (acc: number, u: { savedBytes?: number }) => acc + (u.savedBytes || 0),
          0
        );
        notify(
          `Uploaded ${data.count} image(s)${saved > 0 ? ` — saved ${formatBytes(saved)}` : ""}!`
        );
        setUploadFiles([]);
        setUploadOpen(false);
        await fetchMedia();
      } else {
        notify(data.error || "Upload failed", "error");
      }
    } catch {
      notify("Upload error", "error");
    } finally {
      setUploading(false);
    }
  };

  const runProcess = async (
    action: "compress" | "convert_webp" | "convert_all_webp" | "compress_all",
    urls?: string[]
  ) => {
    if (action === "convert_all_webp") {
      const scopeLabel = folderFilter === "all" ? "ALL folders" : folderFilter;
      const ok = window.confirm(
        `Convert all non-WebP images in "${scopeLabel}" to WebP (Quality: ${quality}%)?\n\n` +
          `• Delete original files: ${deleteOriginal ? "YES" : "NO"}\n` +
          `• Auto-update MongoDB image URLs: ${updateDbRefs ? "YES" : "NO"}`
      );
      if (!ok) return;
    }

    if (action === "compress_all") {
      const scopeLabel = folderFilter === "all" ? "ALL folders" : folderFilter;
      const ok = window.confirm(
        `Compress all images in "${scopeLabel}" (Quality: ${quality}%, Max Width: ${maxWidth || "Original"})?`
      );
      if (!ok) return;
    }

    const actionKey = urls && urls.length === 1 ? `${action}:${urls[0]}` : action;
    setBusyAction(actionKey);

    try {
      const res = await fetch("/api/media", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          urls,
          folder: folderFilter,
          quality,
          maxWidth,
          deleteOriginal,
          updateDbRefs,
        }),
      });
      const data = await res.json();
      if (data.success) {
        const savedText = data.savedBytes > 0 ? ` | Saved ${formatBytes(data.savedBytes)}` : "";
        const dbText = data.dbUpdatedCount > 0 ? ` | ${data.dbUpdatedCount} DB docs updated` : "";
        notify(
          `${action.includes("webp") ? "WebP Converted" : "Compressed"}: ${data.processed} done, ${data.skipped} skipped${savedText}${dbText}`
        );
        clearSelection();
        if (previewItem && data.results?.length === 1 && data.results[0].newUrl) {
          setPreviewItem(null);
        }
        await fetchMedia();
      } else {
        notify(data.error || "Processing failed", "error");
      }
    } catch {
      notify("Error while processing images", "error");
    } finally {
      setBusyAction(null);
    }
  };

  const handleDelete = async (urls: string[]) => {
    if (urls.length === 0) return;
    const ok = window.confirm(
      urls.length === 1
        ? `Delete this image permanently?\n${urls[0]}`
        : `Delete ${urls.length} selected images permanently? This cannot be undone.`
    );
    if (!ok) return;

    setBusyAction(urls.length === 1 ? `delete:${urls[0]}` : "delete_bulk");
    try {
      const res = await fetch("/api/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ urls }),
      });
      const data = await res.json();
      if (data.success) {
        notify(`Deleted ${data.deleted?.length || 0} image(s)`);
        clearSelection();
        if (previewItem && urls.includes(previewItem.url)) {
          setPreviewItem(null);
        }
        await fetchMedia();
      } else {
        notify(data.error || "Delete failed", "error");
      }
    } catch {
      notify("Delete request failed", "error");
    } finally {
      setBusyAction(null);
    }
  };

  const webpPercent =
    stats.totalFiles > 0 ? Math.round((stats.webpCount / stats.totalFiles) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-50/80 p-4 sm:p-6 lg:p-8">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-xs sm:text-sm font-medium animate-in fade-in slide-in-from-bottom-3 ${
            toast.type === "success"
              ? "bg-emerald-950 text-emerald-50 border-emerald-700"
              : "bg-rose-950 text-rose-50 border-rose-700"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-semibold mb-2">
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Media Manager &amp; WebP Optimizer</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              All Media Library
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              View, upload, compress, copy URLs, delete, and bulk-convert all images to WebP.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#002147] hover:bg-[#00316b] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Images</span>
            </button>

            <button
              type="button"
              disabled={!!busyAction || filteredConvertibleCount === 0}
              onClick={() => runProcess("convert_all_webp")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer"
            >
              {busyAction === "convert_all_webp" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ArrowRightLeft className="w-4 h-4" />
              )}
              <span>
                Convert All to WebP ({filteredConvertibleCount})
              </span>
            </button>

            <button
              type="button"
              disabled={!!busyAction || filteredItems.length === 0}
              onClick={() => runProcess("compress_all")}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {busyAction === "compress_all" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Minimize2 className="w-4 h-4 text-blue-600" />
              )}
              <span>Compress All</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSettings((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                showSettings
                  ? "bg-blue-50 border-blue-300 text-blue-700"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
              title="Compression & WebP Settings"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Settings</span>
            </button>

            <button
              type="button"
              onClick={fetchMedia}
              disabled={loading}
              className="p-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 cursor-pointer"
              title="Refresh Media"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Total Media Files
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalFiles}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Across {stats.folders.length} folders
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Total Storage Used
            </p>
            <p className="text-2xl font-bold text-blue-700 mt-1">
              {formatBytes(stats.totalSizeBytes)}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              public/uploads &amp; public/images
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              WebP Optimized
            </p>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-2xl font-bold text-emerald-600">{stats.webpCount}</p>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                {webpPercent}%
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">Fast next-gen format</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Convertible to WebP
            </p>
            <p className="text-2xl font-bold text-amber-600 mt-1">
              {stats.nonWebpConvertibleCount}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              JPG, PNG, GIF, AVIF ready
            </p>
          </div>
        </div>

        {/* Compression & WebP Settings Panel */}
        {showSettings && (
          <div className="bg-white rounded-2xl border border-blue-200 p-4 sm:p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-bold text-slate-900">
                  Compression &amp; WebP Conversion Settings
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Image Quality: <span className="text-blue-700">{quality}%</span>
                </label>
                <input
                  type="range"
                  min={40}
                  max={95}
                  step={5}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                  <span>Smaller (40%)</span>
                  <span>Balanced (80%)</span>
                  <span>High (95%)</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Max Image Width
                </label>
                <select
                  value={maxWidth}
                  onChange={(e) => setMaxWidth(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={0}>Keep Original Dimensions</option>
                  <option value={1920}>1920px (Full HD Recommended)</option>
                  <option value={1600}>1600px (Web Hero)</option>
                  <option value={1200}>1200px (Blog / Cards)</option>
                  <option value={800}>800px (Thumbnails / Logos)</option>
                </select>
              </div>

              <div className="flex flex-col justify-center gap-2.5 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={deleteOriginal}
                    onChange={(e) => setDeleteOriginal(e.target.checked)}
                    className="rounded border-slate-300 accent-blue-600 w-4 h-4"
                  />
                  <span>Delete original JPG/PNG after WebP conversion</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={updateDbRefs}
                    onChange={(e) => setUpdateDbRefs(e.target.checked)}
                    className="rounded border-slate-300 accent-blue-600 w-4 h-4"
                  />
                  <span>Auto-update MongoDB image URLs to .webp</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Filter & Search Toolbar */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 shadow-xs space-y-3">
          <div className="flex flex-col md:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by filename or URL..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Folder Dropdown */}
            <div className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block" />
              <select
                value={folderFilter}
                onChange={(e) => setFolderFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs sm:text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Folders ({stats.totalFiles})</option>
                <option value="uploads">All /uploads</option>
                <option value="images">All /images</option>
                {stats.folders.map((f) => (
                  <option key={f} value={f}>
                    /{f}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs sm:text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="newest">Sort: Newest</option>
              <option value="largest">Sort: Largest Size</option>
              <option value="smallest">Sort: Smallest Size</option>
              <option value="name">Sort: Name A–Z</option>
            </select>

            {/* View Toggle */}
            <div className="flex items-center rounded-xl border border-slate-200 p-0.5 bg-slate-50 self-start">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  viewMode === "grid" ? "bg-white text-blue-700 shadow-xs" : "text-slate-500"
                }`}
                title="Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  viewMode === "list" ? "bg-white text-blue-700 shadow-xs" : "text-slate-500"
                }`}
                title="List View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Format Pills + Select All */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", label: "All Formats" },
                  { id: "webp", label: "WebP Only" },
                  { id: "non_webp", label: "Non-WebP (Convertible)" },
                  { id: "jpg", label: "JPG / JPEG" },
                  { id: "png", label: "PNG" },
                  { id: "svg", label: "SVG" },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setFormatFilter(pill.id)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                    formatFilter === pill.id
                      ? "bg-[#002147] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>Showing {filteredItems.length} files</span>
              {filteredItems.length > 0 && (
                <button
                  type="button"
                  onClick={
                    selected.size === filteredItems.length ? clearSelection : selectAllVisible
                  }
                  className="text-blue-600 hover:text-blue-800 font-semibold cursor-pointer"
                >
                  {selected.size === filteredItems.length ? "Deselect All" : "Select All Visible"}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Bulk Action Bar */}
        {selected.size > 0 && (
          <div className="sticky top-3 z-30 bg-[#002147] text-white rounded-2xl px-4 py-3 shadow-lg flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
              <CheckSquare className="w-4 h-4 text-emerald-400" />
              <span>{selected.size} image(s) selected</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!!busyAction}
                onClick={() => runProcess("convert_webp", Array.from(selected))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>Convert to WebP</span>
              </button>
              <button
                type="button"
                disabled={!!busyAction}
                onClick={() => runProcess("compress", Array.from(selected))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Compress</span>
              </button>
              <button
                type="button"
                disabled={!!busyAction}
                onClick={() => handleDelete(Array.from(selected))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
              <button
                type="button"
                onClick={clearSelection}
                className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Main Content */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-16 flex flex-col items-center justify-center text-slate-500 gap-3">
            <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
            <p className="text-sm font-medium">Scanning media folders...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-14 text-center space-y-3">
            <ImageIcon className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-base font-semibold text-slate-800">No media files found</p>
            <p className="text-xs text-slate-500">
              Try changing your search/filter or upload new images.
            </p>
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#002147] text-white text-xs font-semibold cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Images</span>
            </button>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredItems.map((item) => {
              const isSelected = selected.has(item.url);
              const isBusy =
                busyAction === `compress:${item.url}` ||
                busyAction === `convert_webp:${item.url}` ||
                busyAction === `delete:${item.url}`;

              return (
                <div
                  key={item.url}
                  className={`group bg-white rounded-2xl border overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col ${
                    isSelected ? "border-blue-500 ring-2 ring-blue-500/20" : "border-slate-200/80"
                  }`}
                >
                  {/* Preview Image */}
                  <div className="relative aspect-[16/10] bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:12px_12px] bg-slate-100 overflow-hidden">
                    {/* Select Checkbox */}
                    <button
                      type="button"
                      onClick={() => toggleSelect(item.url)}
                      className="absolute top-2 left-2 z-10 w-6 h-6 rounded-md bg-white/90 hover:bg-white shadow-xs flex items-center justify-center text-slate-700 cursor-pointer"
                      title="Select"
                    >
                      {isSelected ? (
                        <CheckSquare className="w-4 h-4 text-blue-600" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400" />
                      )}
                    </button>

                    {/* Format & Size badges */}
                    <div className="absolute top-2 right-2 z-10 flex items-center gap-1">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide shadow-xs ${
                          item.isWebp
                            ? "bg-emerald-600 text-white"
                            : item.ext === "svg"
                              ? "bg-indigo-600 text-white"
                              : "bg-amber-500 text-white"
                        }`}
                      >
                        {item.ext}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-900/80 text-white">
                        {formatBytes(item.size)}
                      </span>
                    </div>

                    <img
                      src={`${item.url}?v=${cacheBust}`}
                      alt={item.name}
                      loading="lazy"
                      onClick={() => setPreviewItem(item)}
                      className="w-full h-full object-contain p-2 cursor-pointer group-hover:scale-[1.03] transition-transform duration-200"
                    />
                  </div>

                  {/* Card Details */}
                  <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                    <div className="min-w-0">
                      <p
                        className="text-xs font-semibold text-slate-900 truncate"
                        title={item.name}
                      >
                        {item.name}
                      </p>
                      <p
                        className="text-[11px] text-slate-500 truncate mt-0.5 font-mono"
                        title={item.url}
                      >
                        /{item.folder}
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => handleCopyUrl(item.url, false)}
                        className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer"
                        title="Copy relative URL"
                      >
                        {copiedKey === `rel:${item.url}` ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-700">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy URL</span>
                          </>
                        )}
                      </button>

                      {item.compressible && (
                        <button
                          type="button"
                          disabled={isBusy || !!busyAction}
                          onClick={() => runProcess("compress", [item.url])}
                          className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                          title={`Compress image (${quality}% quality)`}
                        >
                          {busyAction === `compress:${item.url}` ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Minimize2 className="w-3.5 h-3.5" />
                          )}
                          <span>Compress</span>
                        </button>
                      )}

                      {item.convertible && (
                        <button
                          type="button"
                          disabled={isBusy || !!busyAction}
                          onClick={() => runProcess("convert_webp", [item.url])}
                          className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                          title="Convert to WebP"
                        >
                          {busyAction === `convert_webp:${item.url}` ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <ArrowRightLeft className="w-3.5 h-3.5" />
                          )}
                          <span>WebP</span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isBusy || !!busyAction}
                        onClick={() => handleDelete([item.url])}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer disabled:opacity-50"
                        title="Delete image"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* List View */
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-x-auto shadow-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 w-10"></th>
                  <th className="py-3 px-4">Preview &amp; File</th>
                  <th className="py-3 px-4">Folder</th>
                  <th className="py-3 px-4">Format</th>
                  <th className="py-3 px-4">Size</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredItems.map((item) => {
                  const isSelected = selected.has(item.url);
                  return (
                    <tr
                      key={item.url}
                      className={`hover:bg-slate-50/80 ${isSelected ? "bg-blue-50/40" : ""}`}
                    >
                      <td className="py-2.5 px-4">
                        <button
                          type="button"
                          onClick={() => toggleSelect(item.url)}
                          className="cursor-pointer"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-blue-600" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400" />
                          )}
                        </button>
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={`${item.url}?v=${cacheBust}`}
                            alt={item.name}
                            onClick={() => setPreviewItem(item)}
                            className="w-12 h-10 rounded-lg object-contain bg-slate-100 border border-slate-200 p-0.5 cursor-pointer shrink-0"
                          />
                          <div className="min-w-0 max-w-xs">
                            <p className="font-semibold text-slate-900 truncate">{item.name}</p>
                            <p className="text-[11px] text-slate-400 font-mono truncate">
                              {item.url}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 font-mono text-[11px]">
                        /{item.folder}
                      </td>
                      <td className="py-2.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                            item.isWebp
                              ? "bg-emerald-100 text-emerald-700"
                              : item.ext === "svg"
                                ? "bg-indigo-100 text-indigo-700"
                                : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {item.ext}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-slate-700">
                        {formatBytes(item.size)}
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopyUrl(item.url, false)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer inline-flex items-center gap-1"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </button>
                          {item.compressible && (
                            <button
                              type="button"
                              disabled={!!busyAction}
                              onClick={() => runProcess("compress", [item.url])}
                              className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold cursor-pointer"
                            >
                              Compress
                            </button>
                          )}
                          {item.convertible && (
                            <button
                              type="button"
                              disabled={!!busyAction}
                              onClick={() => runProcess("convert_webp", [item.url])}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold cursor-pointer"
                            >
                              To WebP
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={!!busyAction}
                            onClick={() => handleDelete([item.url])}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {uploadOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Upload className="w-4 h-4 text-blue-600" />
                <h2 className="text-base font-bold text-slate-900">Upload &amp; Optimize Images</h2>
              </div>
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  const dropped = Array.from(e.dataTransfer.files).filter((f) =>
                    f.type.startsWith("image/")
                  );
                  if (dropped.length > 0) {
                    setUploadFiles((prev) => [...prev, ...dropped]);
                  }
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors ${
                  dragActive
                    ? "border-blue-500 bg-blue-50/70"
                    : "border-slate-300 hover:border-blue-400 bg-slate-50/60"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const picked = Array.from(e.target.files || []);
                    if (picked.length > 0) {
                      setUploadFiles((prev) => [...prev, ...picked]);
                    }
                    e.target.value = "";
                  }}
                />
                <Upload className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-800">
                  Click or drag &amp; drop images here
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Supports JPG, PNG, WebP, GIF, SVG, AVIF (multiple files allowed)
                </p>
              </div>

              {/* Selected Files List */}
              {uploadFiles.length > 0 && (
                <div className="max-h-36 overflow-y-auto space-y-1.5 bg-slate-50 rounded-xl p-2.5 border border-slate-200">
                  {uploadFiles.map((f, idx) => (
                    <div
                      key={`${f.name}-${idx}`}
                      className="flex items-center justify-between text-xs bg-white px-2.5 py-1.5 rounded-lg border border-slate-100"
                    >
                      <span className="truncate font-medium text-slate-700 max-w-[260px]">
                        {f.name}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-slate-400">{formatBytes(f.size)}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setUploadFiles((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-rose-500 hover:text-rose-700 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Upload Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Save to Folder (/uploads/...)
                  </label>
                  <select
                    value={uploadFolder}
                    onChange={(e) => setUploadFolder(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 bg-white"
                  >
                    {UPLOAD_FOLDER_PRESETS.map((f) => (
                      <option key={f} value={f}>
                        /uploads/{f}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Compression Quality ({quality}%)
                  </label>
                  <input
                    type="range"
                    min={40}
                    max={95}
                    step={5}
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="w-full accent-blue-600 mt-1.5"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={uploadConvertWebp}
                  onChange={(e) => setUploadConvertWebp(e.target.checked)}
                  className="rounded border-slate-300 accent-emerald-600 w-4 h-4"
                />
                <span>Auto-convert &amp; compress uploaded images to WebP (Recommended)</span>
              </label>
            </div>

            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={uploading || uploadFiles.length === 0}
                onClick={handleUploadSubmit}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#00316b] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload {uploadFiles.length > 0 ? `(${uploadFiles.length})` : ""}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">{previewItem.name}</p>
                <p className="text-[11px] text-slate-500 font-mono truncate">{previewItem.url}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:14px_14px] bg-slate-100 max-h-[55vh] flex items-center justify-center p-4 overflow-hidden">
              <img
                src={`${previewItem.url}?v=${cacheBust}`}
                alt={previewItem.name}
                className="max-h-[50vh] max-w-full object-contain rounded-lg shadow-sm"
              />
            </div>

            <div className="p-4 sm:p-5 bg-white space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-semibold uppercase">
                  {previewItem.ext}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-semibold">
                  {formatBytes(previewItem.size)}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-mono text-[11px]">
                  /{previewItem.folder}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyUrl(previewItem.url, false)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Relative URL</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyUrl(previewItem.url, true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Full URL</span>
                </button>
                <a
                  href={previewItem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open</span>
                </a>
                {previewItem.compressible && (
                  <button
                    type="button"
                    disabled={!!busyAction}
                    onClick={() => runProcess("compress", [previewItem.url])}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span>Compress</span>
                  </button>
                )}
                {previewItem.convertible && (
                  <button
                    type="button"
                    disabled={!!busyAction}
                    onClick={() => runProcess("convert_webp", [previewItem.url])}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                    <span>Convert to WebP</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={!!busyAction}
                  onClick={() => handleDelete([previewItem.url])}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold cursor-pointer ml-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
