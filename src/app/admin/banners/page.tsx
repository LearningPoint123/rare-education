"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Edit3,
  Eye,
  Copy,
  ArrowUp,
  ArrowDown,
  Upload,
  Save,
  Sparkles,
  Layers,
  Search,
  Menu,
  X,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Sliders,
  Maximize2,
  RefreshCw,
  SlidersHorizontal,
  Loader2,
} from "lucide-react";
import { HeroSlide, DEFAULT_HERO_SLIDES } from "@/types/slider";

export default function AdminBannersPage() {
  const [slides, setSlides] = useState<HeroSlide[]>(DEFAULT_HERO_SLIDES);
  const [activeSlideIdx, setActiveSlideIdx] = useState<number>(0);
  const [bannerHeight, setBannerHeight] = useState<string>("720px");
  const [logoUrl, setLogoUrl] = useState<string>("/images/logo/main-logo.webp");

  // Editing state
  const [editingSlideIdx, setEditingSlideIdx] = useState<number | null>(null);

  // Status & loading
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [confirmDeleteIdx, setConfirmDeleteIdx] = useState<number | null>(null);
  const [deletingIdx, setDeletingIdx] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [targetUploadIndex, setTargetUploadIndex] = useState<number | null>(null);

  // Height presets
  const heightPresets = [
    { label: "Compact", value: "640px", desc: "Faster view, less scrolling" },
    { label: "Standard (Recommended)", value: "720px", desc: "Default university hero height" },
    { label: "Immersive Large", value: "800px", desc: "Grand visual impact" },
  ];

  // Fetch current settings on mount
  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch("/api/settings", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data.settings) {
            if (data.settings.logoUrl) setLogoUrl(data.settings.logoUrl);
            if (data.settings.heroBannerHeight) setBannerHeight(data.settings.heroBannerHeight);
            if (data.settings.heroSlides && data.settings.heroSlides.length > 0) {
              setSlides(data.settings.heroSlides);
            }
          }
        }
      } catch {
        setStatusMessage({ type: "error", text: "Failed to load current banners." });
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  // Update a field for a specific slide
  const updateSlideField = (index: number, field: keyof HeroSlide, value: string) => {
    const updated = [...slides];
    updated[index] = { ...updated[index], [field]: value };
    setSlides(updated);
    setHasUnsavedChanges(true);
  };

  // Add a new slide
  const handleAddNewSlide = () => {
    const newSlide: HeroSlide = {
      id: `slide-${Date.now()}`,
      badge: "NEW ANNOUNCEMENT 2026-27",
      title: "Title for New Medical Admission Banner",
      subtitle: "Add detailed description here explaining programs, university benefits, and clinical facilities.",
      imageUrl: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=1600&auto=format&fit=crop",
      buttonText: "Explore Admissions",
      buttonLink: "#admissions",
    };
    const updated = [...slides, newSlide];
    const newIdx = updated.length - 1;
    setSlides(updated);
    setActiveSlideIdx(newIdx);
    setEditingSlideIdx(newIdx);
    setHasUnsavedChanges(true);
  };

  // Duplicate a slide
  const handleDuplicateSlide = (index: number) => {
    const target = slides[index];
    const duplicated: HeroSlide = {
      ...target,
      id: `slide-${Date.now()}`,
      title: `${target.title} (Copy)`,
    };
    const updated = [...slides];
    updated.splice(index + 1, 0, duplicated);
    setSlides(updated);
    setActiveSlideIdx(index + 1);
    setEditingSlideIdx(index + 1);
    setHasUnsavedChanges(true);
    setStatusMessage({ type: "success", text: `Slide #${index + 1} duplicated successfully!` });
  };

  // Remove a slide and immediately persist to MongoDB
  const handleRemoveSlide = async (index: number) => {
    if (slides.length <= 1) {
      setStatusMessage({
        type: "error",
        text: "At least 1 active banner is required on the homepage. Add another banner first or edit this banner.",
      });
      setConfirmDeleteIdx(null);
      return;
    }

    const updated = slides.filter((_, i) => i !== index);
    setDeletingIdx(index);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heroSlides: updated,
          heroBannerHeight: bannerHeight,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete banner from database.");
      }

      setSlides(updated);
      setConfirmDeleteIdx(null);
      if (activeSlideIdx >= updated.length) {
        setActiveSlideIdx(updated.length - 1);
      }
      if (editingSlideIdx === index) {
        setEditingSlideIdx(null);
      } else if (editingSlideIdx !== null && editingSlideIdx > index) {
        setEditingSlideIdx(editingSlideIdx - 1);
      }
      setHasUnsavedChanges(false);
      setStatusMessage({
        type: "success",
        text: `Banner #${index + 1} permanently deleted & saved!`,
      });
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to delete banner.",
      });
    } finally {
      setDeletingIdx(null);
    }
  };

  // Move slide up
  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const updated = [...slides];
    const temp = updated[index];
    updated[index] = updated[index - 1];
    updated[index - 1] = temp;
    setSlides(updated);
    setActiveSlideIdx(index - 1);
    if (editingSlideIdx === index) setEditingSlideIdx(index - 1);
    else if (editingSlideIdx === index - 1) setEditingSlideIdx(index);
    setHasUnsavedChanges(true);
  };

  // Move slide down
  const handleMoveDown = (index: number) => {
    if (index === slides.length - 1) return;
    const updated = [...slides];
    const temp = updated[index];
    updated[index] = updated[index + 1];
    updated[index + 1] = temp;
    setSlides(updated);
    setActiveSlideIdx(index + 1);
    if (editingSlideIdx === index) setEditingSlideIdx(index + 1);
    else if (editingSlideIdx === index + 1) setEditingSlideIdx(index);
    setHasUnsavedChanges(true);
  };

  // Direct file change and immediate live update
  const handleDirectFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    slideIndex: number | null
  ) => {
    const file = e.target.files?.[0];
    if (!file || slideIndex === null || slideIndex === undefined) return;

    setUploading(true);
    setTargetUploadIndex(slideIndex);
    setStatusMessage(null);
    setModalError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "hero_banners");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Image upload failed");
      }

      const uploadedUrl =
        data.url || data.secure_url || data.data?.secure_url || data.data?.url;
      if (!uploadedUrl) {
        throw new Error("No image URL returned from upload server");
      }

      // Update slides state
      const updated = [...slides];
      updated[slideIndex] = {
        ...updated[slideIndex],
        imageUrl: uploadedUrl,
      };
      setSlides(updated);
      setHasUnsavedChanges(true);

      // Auto-save immediately to database so live site & preview update in real-time
      const saveRes = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heroSlides: updated,
          heroBannerHeight: bannerHeight,
        }),
      });

      if (saveRes.ok) {
        setHasUnsavedChanges(false);
        setStatusMessage({
          type: "success",
          text: `Banner #${slideIndex + 1} image updated & published live successfully!`,
        });
      } else {
        setStatusMessage({
          type: "success",
          text: `Image uploaded for Banner #${slideIndex + 1}! Click "Save & Update Live Site" to publish.`,
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to upload image";
      setStatusMessage({
        type: "error",
        text: msg,
      });
      setModalError(msg);
    } finally {
      setUploading(false);
      setTargetUploadIndex(null);
    }
  };

  // Trigger file upload dialog for slide
  const triggerImageUpload = (index: number | null) => {
    if (index === null) return;
    setTargetUploadIndex(index);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  };

  // Fallback handler for file input ref
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (targetUploadIndex !== null) {
      await handleDirectFileChange(e, targetUploadIndex);
    }
  };

  // Save all slides & height to MongoDB
  const handleSaveAll = async (overrideSlides?: HeroSlide[]) => {
    const slidesToSave = overrideSlides || slides;
    setSaving(true);
    setStatusMessage(null);
    setModalError(null);

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heroSlides: slidesToSave,
          heroBannerHeight: bannerHeight,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save banners.");
      }

      setHasUnsavedChanges(false);
      setStatusMessage({
        type: "success",
        text: `All ${slidesToSave.length} banners and height (${bannerHeight}) saved successfully to database! Live site updated.`,
      });
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save banners";
      setStatusMessage({
        type: "error",
        text: msg,
      });
      setModalError(msg);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const currentPreviewSlide = slides[activeSlideIdx] || slides[0];
  const editingSlide = editingSlideIdx !== null ? slides[editingSlideIdx] : null;

  return (
    <div className="space-y-8 pb-16">
      {/* Hidden File Input for Cloudinary Upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      {/* 1. Header & Actions Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight flex items-center space-x-2.5">
              <span className="p-2 bg-[#002147] text-white rounded-lg shadow-xs">
                <Layers className="w-5 h-5 sm:w-6 sm:h-6" />
              </span>
              <span>Banner Slider Manager</span>
            </h1>
            <span className="px-3 py-1 bg-sky-100 text-[#002147] font-semibold text-xs rounded-full border border-sky-200">
              {slides.length} Active {slides.length === 1 ? "Slide" : "Slides"}
            </span>
          </div>
          <p className="text-slate-500 text-sm mt-1 max-w-2xl">
            Manage your homepage hero banners. Browse the list of all slides, open any banner to edit its content and image, reorder slides, or add new announcements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/"
            target="_blank"
            className="px-3.5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium text-xs rounded-lg transition-colors flex items-center space-x-1.5 shadow-xs"
          >
            <span>View Live Site</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </Link>

          <button
            type="button"
            onClick={handleAddNewSlide}
            className="px-4 py-2.5 bg-[#002147] hover:bg-[#0c2e59] text-white font-semibold text-xs sm:text-sm rounded-lg transition-all shadow-xs flex items-center space-x-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Banner</span>
          </button>

          <button
            type="button"
            onClick={() => handleSaveAll()}
            disabled={saving}
            className={`px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all shadow-md flex items-center space-x-2 cursor-pointer ${
              hasUnsavedChanges
                ? "bg-emerald-600 hover:bg-emerald-700 text-white animate-pulse"
                : "bg-emerald-700 hover:bg-emerald-800 text-white"
            }`}
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving Changes..." : "Save All Banners"}</span>
          </button>
        </div>
      </div>

      {/* 2. Status Alert Message */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl text-sm flex items-start justify-between space-x-3 transition-all ${
            statusMessage.type === "success"
              ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
              : "bg-rose-50 text-rose-900 border border-rose-200"
          }`}
        >
          <div className="flex items-center space-x-2.5">
            {statusMessage.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span className="font-medium">{statusMessage.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-slate-400 hover:text-slate-600 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 3. Banner Display Height Settings Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
              <SlidersHorizontal className="w-4 h-4 text-[#002147]" />
              <span>Hero Banner Section Height</span>
            </h3>
            <p className="text-xs text-slate-500">
              Controls the vertical height of the main hero slider on both desktop and mobile views.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {heightPresets.map((preset) => {
              const isSelected = bannerHeight === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => {
                    setBannerHeight(preset.value);
                    setHasUnsavedChanges(true);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center space-x-1.5 ${
                    isSelected
                      ? "bg-[#002147] text-white shadow-xs ring-2 ring-[#002147]/20"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <span>{preset.label}</span>
                  <span className="font-mono text-[11px] opacity-75">({preset.value})</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Live Frontend Banner Preview */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Live Frontend Preview: Slide #{activeSlideIdx + 1}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-500">
              Showing {activeSlideIdx + 1} of {slides.length}
            </span>
            <button
              type="button"
              onClick={() => setActiveSlideIdx((prev) => (prev > 0 ? prev - 1 : slides.length - 1))}
              className="p-1 rounded-md bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 transition-colors"
              title="Previous Slide"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveSlideIdx((prev) => (prev < slides.length - 1 ? prev + 1 : 0))}
              className="p-1 rounded-md bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 transition-colors"
              title="Next Slide"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Container with Exact Frontend Styling */}
        <div
          className="relative w-full overflow-hidden bg-[#00152e] flex flex-col justify-between"
          style={{ height: bannerHeight || "720px", maxHeight: "560px" }}
        >
          {/* Background Image */}
          {currentPreviewSlide?.imageUrl && (
            <Image
              src={currentPreviewSlide.imageUrl}
              alt={currentPreviewSlide.title || "Banner"}
              fill
              unoptimized
              className="object-cover object-center brightness-100"
              sizes="100vw"
              priority
            />
          )}

          {/* Bottom-only Overlay: 100% clean & transparent from top; smooth contrast rising only from bottom */}
          <div
            className="absolute inset-0 pointer-events-none z-10"
            style={{
              background:
                "linear-gradient(to top, rgba(0, 15, 35, 0.92) 0%, rgba(0, 15, 35, 0.70) 25%, rgba(0, 15, 35, 0.35) 45%, rgba(0, 15, 35, 0.08) 58%, transparent 68%)",
            }}
          />

          {/* Header Overlay (Matching Screenshot) */}
          <div className="relative z-20 pt-4 px-6 flex items-center justify-between">
            {/* Left Logo Card (1px white border, 5px padding) */}
            <div className="bg-[#002147] border border-white p-[5px] rounded-[5px] shadow-xl flex items-center">
              <Image
                src={logoUrl || "/images/logo/main-logo.webp"}
                alt="Logo"
                width={200}
                height={60}
                className="h-9 sm:h-[60px] w-auto object-contain brightness-110"
                unoptimized={logoUrl.startsWith("http")}
              />
            </div>

            {/* Right Header Navigation Pills (Exact Same Height 40px, Gap 20px) */}
            <div className="hidden sm:flex items-center gap-[20px]">
              {/* Left Pill: Admissions, News, Universities */}
              <div className="bg-[#002147] border border-white/10 px-5 h-[40px] rounded-[5px] text-white text-[14px] font-normal gap-6 shadow-xl flex items-center box-border">
                <span>Admissions</span>
                <span>News</span>
                <span>Universities</span>
              </div>

              {/* Right Pill: Search 🔍, Menu ☰ (Exact Same Height 40px) */}
              <div className="bg-[#002147] border border-white/10 px-5 h-[40px] rounded-[5px] text-white text-[14px] font-normal flex items-center gap-6 shadow-xl box-border">
                <span className="flex items-center gap-1.5 leading-none">
                  <span>Search</span>
                  <Search className="w-3.5 h-3.5" />
                </span>
                <span className="flex items-center gap-1.5 leading-none">
                  <span>Menu</span>
                  <Menu className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </div>

          {/* Content Container (Exact Typography) */}
          <div className="relative z-20 p-6 sm:p-10 text-white space-y-3 max-w-3xl mt-auto">
            {currentPreviewSlide?.badge && (
              <span className="bg-[#ffdf00] text-slate-950 font-bold text-[10px] sm:text-xs px-2.5 py-1 rounded-xs inline-block uppercase tracking-wide font-dm-sans shadow-xs">
                {currentPreviewSlide.badge}
              </span>
            )}

            <h2 className="heading-tiempos-h2 font-medium leading-snug drop-shadow-md text-white">
              {currentPreviewSlide?.title || "Slide Title"}
            </h2>

            <p className="body-dm-sans text-xs sm:text-sm text-white/95 leading-relaxed max-w-2xl line-clamp-2">
              {currentPreviewSlide?.subtitle || "Slide Subtitle"}
            </p>

            <div className="pt-2">
              <span className="inline-flex items-center space-x-1.5 bg-[#00c0f3] text-[#002147] font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-lg shadow-md font-dm-sans">
                <span>{currentPreviewSlide?.buttonText || "Explore Admissions"}</span>
                <ChevronRight className="w-4 h-4 text-[#002147]" />
              </span>
            </div>
          </div>

          {/* Bottom Bar: Slide Pills & Arrows */}
          <div className="relative z-20 px-6 pb-4 pt-2 border-t border-white/10 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveSlideIdx(i)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    i === activeSlideIdx ? "w-8 bg-[#00c0f3]" : "w-2.5 bg-white/40 hover:bg-white/70"
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setActiveSlideIdx((prev) => (prev > 0 ? prev - 1 : slides.length - 1))}
                className="w-7 h-7 rounded-full bg-[#002147] border border-white/20 text-white flex items-center justify-center hover:bg-[#0c2e59]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveSlideIdx((prev) => (prev < slides.length - 1 ? prev + 1 : 0))}
                className="w-7 h-7 rounded-full bg-[#002147] border border-white/20 text-white flex items-center justify-center hover:bg-[#0c2e59]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Complete Banner List Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              All Banners List ({slides.length})
            </h2>
            <p className="text-xs text-slate-500">
              Click &quot;Open / Edit&quot; on any banner to modify its contents, or reorder using the arrows.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddNewSlide}
            className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs rounded-lg transition-colors flex items-center space-x-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Slide</span>
          </button>
        </div>

        {/* List of Banner Cards */}
        <div className="space-y-3">
          {slides.map((slide, index) => {
            const isActiveInPreview = index === activeSlideIdx;
            return (
              <div
                key={slide.id || index}
                className={`bg-white border rounded-xl p-4 sm:p-5 transition-all shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                  isActiveInPreview
                    ? "border-[#002147] ring-1 ring-[#002147]/20"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                {/* Left: Order Badges & Thumbnail */}
                <div className="flex items-center space-x-4 w-full md:w-auto">
                  {/* Order Controls */}
                  <div className="flex flex-col items-center justify-center space-y-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => handleMoveUp(index)}
                      className={`p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors ${
                        index === 0 ? "opacity-30 cursor-not-allowed" : "cursor-pointer"
                      }`}
                      title="Move Up"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <span className="font-bold text-xs text-slate-500 font-mono">
                      #{index + 1}
                    </span>
                    <button
                      type="button"
                      disabled={index === slides.length - 1}
                      onClick={() => handleMoveDown(index)}
                      className={`p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors ${
                        index === slides.length - 1 ? "opacity-30 cursor-not-allowed" : "cursor-pointer"
                      }`}
                      title="Move Down"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Thumbnail Image */}
                  <div className="relative w-28 h-18 sm:w-36 sm:h-22 rounded-lg overflow-hidden bg-slate-900 shrink-0 border border-slate-200 shadow-xs group">
                    {slide.imageUrl ? (
                      <Image
                        src={slide.imageUrl}
                        alt={slide.title || "Slide"}
                        fill
                        unoptimized
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        sizes="160px"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                        No Image
                      </div>
                    )}
                    {slide.badge && (
                      <div className="absolute top-1 left-1 max-w-[90%] truncate bg-[#ffdf00] text-slate-950 font-bold text-[8px] px-1.5 py-0.5 rounded-xs shadow-xs z-10">
                        {slide.badge}
                      </div>
                    )}
                    {/* Hover Upload Trigger */}
                    <label
                      className="absolute inset-0 bg-[#002147]/85 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[11px] font-bold space-y-1 cursor-pointer z-20"
                      title="Upload new image for this banner"
                    >
                      {uploading && targetUploadIndex === index ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-sky-300" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 text-sky-300" />
                          <span>Change Photo</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploading}
                        onChange={(e) => handleDirectFileChange(e, index)}
                      />
                    </label>
                  </div>

                  {/* Slide Content Details */}
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="font-bold text-slate-900 text-sm sm:text-base line-clamp-1">
                        {slide.title || "Untitled Slide"}
                      </h3>
                      {isActiveInPreview && (
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full uppercase tracking-wide">
                          Live In Preview
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-1">
                      {slide.subtitle || "No description provided."}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-slate-600">
                      <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-medium">
                        Button: {slide.buttonText || "Explore"}
                      </span>
                      <span className="text-slate-400">➔</span>
                      <span className="text-slate-500 font-mono">
                        {slide.buttonLink || "#admissions"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center space-x-2 w-full md:w-auto justify-end pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                  <button
                    type="button"
                    onClick={() => setActiveSlideIdx(index)}
                    className="p-2 sm:px-3 sm:py-2 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center space-x-1.5 cursor-pointer"
                    title="Preview in Hero Container"
                  >
                    <Eye className="w-3.5 h-3.5 text-slate-500" />
                    <span className="hidden sm:inline">Preview</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveSlideIdx(index);
                      setEditingSlideIdx(index);
                    }}
                    className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#002147] hover:bg-[#0c2e59] text-white transition-all shadow-xs flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Open & Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDuplicateSlide(index)}
                    className="p-2 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                    title="Duplicate Slide"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  {confirmDeleteIdx === index ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleRemoveSlide(index)}
                        disabled={deletingIdx === index}
                        className="px-2.5 py-1.5 text-[11px] font-bold rounded-lg bg-rose-600 hover:bg-rose-700 text-white transition-colors cursor-pointer disabled:opacity-60 inline-flex items-center gap-1"
                      >
                        {deletingIdx === index ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Trash2 className="w-3 h-3" />
                        )}
                        <span>{deletingIdx === index ? "Deleting..." : "Confirm Delete"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteIdx(null)}
                        disabled={deletingIdx === index}
                        className="px-2 py-1.5 text-[11px] font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (slides.length <= 1) {
                          handleRemoveSlide(index);
                        } else {
                          setConfirmDeleteIdx(index);
                        }
                      }}
                      className={`p-2 text-xs font-semibold rounded-lg transition-colors ${
                        slides.length <= 1
                          ? "text-slate-400 hover:bg-amber-50 hover:text-amber-700 cursor-pointer"
                          : "text-rose-600 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                      }`}
                      title={slides.length <= 1 ? "At least 1 banner is required" : "Delete Slide"}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================
          6. MODAL: EDIT SPECIFIC BANNER SLIDE
          ======================================================== */}
      {editingSlideIdx !== null && editingSlide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setEditingSlideIdx(null)}
          />

          {/* Modal Card */}
          <div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center space-x-2.5">
                <span className="p-1.5 bg-[#002147] text-white rounded-md">
                  <Edit3 className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Edit Banner #{editingSlideIdx + 1}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Update image, headlines, description, and button links.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingSlideIdx(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Body */}
            <div className="p-6 space-y-5 overflow-y-auto flex-1">
              {modalError && (
                <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}
              {/* Image Uploader & Preview */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Banner Background Image
                </label>
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                  <div className="relative w-full sm:w-48 h-28 rounded-lg overflow-hidden bg-slate-900 border border-slate-300 shrink-0 shadow-xs">
                    {editingSlide.imageUrl ? (
                      <Image
                        src={editingSlide.imageUrl}
                        alt="Preview"
                        fill
                        unoptimized
                        className="object-cover"
                        sizes="200px"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                        No Image
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 flex-1 w-full">
                    <label className="w-full px-4 py-2.5 bg-[#002147] hover:bg-[#0c2e59] text-white font-semibold text-xs rounded-lg transition-all shadow-xs flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50">
                      {uploading && targetUploadIndex === editingSlideIdx ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Uploading Image &amp; Publishing...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload New Image from Computer</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploading}
                        onChange={(e) => handleDirectFileChange(e, editingSlideIdx)}
                      />
                    </label>
                    <div className="text-[11px] text-slate-500">
                      Recommended: High resolution landscape image (1920x1080px or higher, max 10MB).
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editingSlide.imageUrl}
                        onChange={(e) => updateSlideField(editingSlideIdx, "imageUrl", e.target.value)}
                        placeholder="Or enter direct image URL..."
                        className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 font-mono"
                      />
                      {editingSlide.imageUrl && (
                        <button
                          type="button"
                          onClick={() => updateSlideField(editingSlideIdx, "imageUrl", "")}
                          className="px-2.5 py-1 text-xs text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg cursor-pointer"
                          title="Clear Image"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Badge Text */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Top Highlight Badge (Yellow Tag)
                </label>
                <input
                  type="text"
                  value={editingSlide.badge || ""}
                  onChange={(e) => updateSlideField(editingSlideIdx, "badge", e.target.value)}
                  placeholder="e.g. DIRECT ADMISSION 2026-27 | OFFICIAL GOVT CONTRACTOR"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-800"
                />
              </div>

              {/* Main Headline */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Main Headline (H2 Heading - Newsreader Serif)
                </label>
                <input
                  type="text"
                  value={editingSlide.title}
                  onChange={(e) => updateSlideField(editingSlideIdx, "title", e.target.value)}
                  placeholder="e.g. Direct Admission to Top 4 Govt Medical Universities in Uzbekistan"
                  className="w-full px-3.5 py-2.5 text-sm font-semibold border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-800"
                />
              </div>

              {/* Subtitle / Description */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Subtitle Description (DM Sans Body)
                </label>
                <textarea
                  rows={3}
                  value={editingSlide.subtitle}
                  onChange={(e) => updateSlideField(editingSlideIdx, "subtitle", e.target.value)}
                  placeholder="e.g. 100% Hostel Security, Indian Food & FMGE Coaching Included. Official Contractor..."
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-800"
                />
              </div>

              {/* CTA Button Label & Link */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Button Label
                  </label>
                  <input
                    type="text"
                    value={editingSlide.buttonText || ""}
                    onChange={(e) => updateSlideField(editingSlideIdx, "buttonText", e.target.value)}
                    placeholder="e.g. Explore Medical Admissions"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-800"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Button Link / Anchor
                  </label>
                  <input
                    type="text"
                    value={editingSlide.buttonLink || ""}
                    onChange={(e) => updateSlideField(editingSlideIdx, "buttonLink", e.target.value)}
                    placeholder="e.g. #admissions or /universities"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-800"
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setActiveSlideIdx(editingSlideIdx);
                  setEditingSlideIdx(null);
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 transition-colors cursor-pointer"
              >
                Close & View Preview
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={async () => {
                  const success = await handleSaveAll();
                  if (success) {
                    setEditingSlideIdx(null);
                  }
                }}
                className="px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-all shadow-md flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? "Saving to Database..." : "Save & Update Live Site"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Save Reminder when changes are pending */}
      {hasUnsavedChanges && (
        <div className="fixed bottom-6 right-6 z-40 bg-[#002147] text-white p-4 rounded-2xl shadow-2xl border border-sky-400/40 flex items-center space-x-4 animate-in slide-in-from-bottom duration-200">
          <div>
            <div className="font-bold text-sm text-amber-300 flex items-center space-x-1.5">
              <AlertCircle className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Unsaved Banner Changes</span>
            </div>
            <div className="text-xs text-slate-300">You have edited banners. Click save to publish live.</div>
          </div>
          <button
            type="button"
            onClick={() => handleSaveAll()}
            disabled={saving}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? "Saving..." : "Save Now"}</span>
          </button>
        </div>
      )}
    </div>
  );
}
