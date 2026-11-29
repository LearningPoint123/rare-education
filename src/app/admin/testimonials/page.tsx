"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Star,
  Play,
  Video,
  Plus,
  Search,
  Trash2,
  Edit3,
  Save,
  Upload,
  ExternalLink,
  X,
  ChevronUp,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Users,
  GraduationCap,
  Building2,
  ShieldCheck,
  Eye,
  RefreshCw,
  FileVideo,
  Image as ImageIcon,
  Filter,
  Check,
  Quote,
  Loader2,
  ArrowUpRight,
} from "lucide-react";

interface TestimonialItem {
  _id?: string;
  name?: string;
  title?: string; // University or Organization
  description: string;
  image: string;
  category?: string; // e.g. "1st Year MBBS Student", "Army Officer (Parent Review)", "Managing Director"
  tag?: string; // e.g. "Assam, India", "Patna, Bihar"
  badge?: string; // e.g. "5.0 ★ Verified Student", "5.0 ★ Authorized Partner"
  badgeBg?: string;
  link?: string;
  videoUrl?: string;
  testimonialType?: "student" | "agent" | string;
  order?: number;
  isActive?: boolean;
}

interface SectionData {
  _id?: string;
  sectionKey: string;
  sectionTitle: string;
  linkText?: string;
  linkHref?: string;
  items: TestimonialItem[];
  order?: number;
  isActive?: boolean;
}

const BADGE_PRESETS = [
  { label: "Emerald (Verified Student)", val: "bg-emerald-100 text-emerald-800 border border-emerald-300" },
  { label: "Blue (Authorized Partner)", val: "bg-blue-100 text-blue-900 border border-blue-300" },
  { label: "Amber (Top Story)", val: "bg-amber-100 text-amber-900 border border-amber-300" },
  { label: "Violet (Featured Review)", val: "bg-violet-100 text-violet-900 border border-violet-300" },
];

function extractYouTubeId(url?: string): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/
  );
  return match && match[1] ? match[1] : null;
}

function getEmbedUrl(url: string): string | null {
  if (!url) return null;
  const ytId = extractYouTubeId(url);
  if (ytId) {
    return `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1`;
  }
  const vimeoMatch = url.match(/vimeo\.com\/([0-9]+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`;
  }
  if (
    url.includes(".mp4") ||
    url.includes(".webm") ||
    url.includes("/video/") ||
    url.startsWith("/uploads/")
  ) {
    return url;
  }
  return null;
}

export default function AdminTestimonialsPage() {
  const [studentSection, setStudentSection] = useState<SectionData | null>(null);
  const [agentSection, setAgentSection] = useState<SectionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Tab / Dropdown View: "student" | "agent" (Only Student and Partner)
  const [activeTab, setActiveTab] = useState<"student" | "agent">("student");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "video" | "text" | "active">("all");

  // In-Admin Cinema Video Modal
  const [activeVideo, setActiveVideo] = useState<{
    url: string;
    name: string;
    title: string;
    role: string;
  } | null>(null);

  // Add / Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState<{
    sectionKey: "student_testimonials" | "agent_testimonials";
    itemIndex: number | null;
  } | null>(null);

  const [formType, setFormType] = useState<"student_testimonials" | "agent_testimonials">(
    "student_testimonials"
  );
  const [formName, setFormName] = useState("");
  const [formTitle, setFormTitle] = useState(""); // University / Company
  const [formCategory, setFormCategory] = useState(""); // Role / Sub-title
  const [formTag, setFormTag] = useState(""); // Location / State
  const [formBadge, setFormBadge] = useState("");
  const [formBadgeBg, setFormBadgeBg] = useState(BADGE_PRESETS[0].val);
  const [formDescription, setFormDescription] = useState("");
  const [formImage, setFormImage] = useState("");
  const [formVideoUrl, setFormVideoUrl] = useState("");
  const [formLink, setFormLink] = useState("");
  const [formOrder, setFormOrder] = useState<number>(1);
  const [formIsActive, setFormIsActive] = useState(true);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Fetch all testimonials on mount
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/testimonials");
      const data = await res.json();
      if (data.success) {
        setStudentSection(data.student_testimonials);
        setAgentSection(data.agent_testimonials);
      } else {
        showToast("Failed to load testimonials", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Error loading testimonials data", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Compute counts
  const studentItems = studentSection?.items || [];
  const agentItems = agentSection?.items || [];

  const studentVideoCount = studentItems.filter((i) => i.videoUrl && i.videoUrl.trim() !== "").length;
  const agentVideoCount = agentItems.filter((i) => i.videoUrl && i.videoUrl.trim() !== "").length;
  const totalVideoCount = studentVideoCount + agentVideoCount;
  const totalCount = studentItems.length + agentItems.length;

  // Filtered Items for display
  const currentList = useMemo(() => {
    let list: {
      item: TestimonialItem;
      sectionKey: "student_testimonials" | "agent_testimonials";
      originalIndex: number;
    }[] = [];

    if (activeTab === "student") {
      studentItems.forEach((item, index) => {
        list.push({ item, sectionKey: "student_testimonials", originalIndex: index });
      });
    } else {
      agentItems.forEach((item, index) => {
        list.push({ item, sectionKey: "agent_testimonials", originalIndex: index });
      });
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(({ item }) => {
        return (
          (item.name && item.name.toLowerCase().includes(q)) ||
          (item.title && item.title.toLowerCase().includes(q)) ||
          (item.category && item.category.toLowerCase().includes(q)) ||
          (item.tag && item.tag.toLowerCase().includes(q)) ||
          (item.description && item.description.toLowerCase().includes(q))
        );
      });
    }

    // Quick filter
    if (filterType === "video") {
      list = list.filter(({ item }) => item.videoUrl && item.videoUrl.trim() !== "");
    } else if (filterType === "text") {
      list = list.filter(({ item }) => !item.videoUrl || item.videoUrl.trim() === "");
    } else if (filterType === "active") {
      list = list.filter(({ item }) => item.isActive !== false);
    }

    return list;
  }, [activeTab, studentItems, agentItems, searchQuery, filterType]);

  // Open Create Modal
  const openCreateModal = (preferredType?: "student_testimonials" | "agent_testimonials") => {
    const type = preferredType || (activeTab === "agent" ? "agent_testimonials" : "student_testimonials");
    setEditingTarget(null);
    setFormType(type);
    setFormName("");
    setFormTitle(type === "agent_testimonials" ? "Global Education Consultancy" : "Tashkent Medical Academy");
    setFormCategory(type === "agent_testimonials" ? "Authorized Channel Partner" : "1st Year MBBS Student");
    setFormTag(type === "agent_testimonials" ? "New Delhi, India" : "Assam, India");
    setFormBadge(type === "agent_testimonials" ? "5.0 ★ Authorized Partner" : "5.0 ★ Verified Student");
    setFormBadgeBg(type === "agent_testimonials" ? BADGE_PRESETS[1].val : BADGE_PRESETS[0].val);
    setFormDescription("");
    setFormImage("");
    setFormVideoUrl("");
    setFormLink("");
    const count = type === "agent_testimonials" ? agentItems.length : studentItems.length;
    setFormOrder(count + 1);
    setFormIsActive(true);
    setModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (
    sectionKey: "student_testimonials" | "agent_testimonials",
    originalIndex: number
  ) => {
    const section = sectionKey === "agent_testimonials" ? agentSection : studentSection;
    if (!section || !section.items[originalIndex]) return;

    const it = section.items[originalIndex];
    setEditingTarget({ sectionKey, itemIndex: originalIndex });
    setFormType(sectionKey);
    setFormName(it.name || "");
    setFormTitle(it.title || "");
    setFormCategory(it.category || "");
    setFormTag(it.tag || "");
    setFormBadge(it.badge || "");
    setFormBadgeBg(it.badgeBg || BADGE_PRESETS[0].val);
    setFormDescription(it.description || "");
    setFormImage(it.image || "");
    setFormVideoUrl(it.videoUrl || "");
    setFormLink(it.link || "");
    setFormOrder(it.order ?? originalIndex + 1);
    setFormIsActive(it.isActive !== false);
    setModalOpen(true);
  };

  // Auto-fetch YouTube Thumbnail
  const autoFetchYouTubeThumb = () => {
    if (!formVideoUrl) {
      showToast("Please enter a YouTube video URL first", "error");
      return;
    }
    const id = extractYouTubeId(formVideoUrl);
    if (!id) {
      showToast("Could not extract a valid YouTube video ID", "error");
      return;
    }
    const thumb = `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
    setFormImage(thumb);
    showToast("YouTube thumbnail fetched successfully!");
  };

  // Handle Image Upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "testimonials");
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.url) {
        setFormImage(data.url);
        showToast("Photo uploaded successfully!");
      } else {
        showToast(data.error || "Failed to upload image", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Error uploading image file", "error");
    } finally {
      setUploadingImage(false);
    }
  };

  // Handle Video File Upload
  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingVideo(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "testimonials/videos");
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.url) {
        setFormVideoUrl(data.url);
        showToast("Video file uploaded successfully!");
      } else {
        showToast(data.error || "Failed to upload video", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Error uploading video file", "error");
    } finally {
      setUploadingVideo(false);
    }
  };

  // Save Modal Form (Create or Update)
  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      showToast("Please enter reviewer's name", "error");
      return;
    }
    if (!formDescription.trim()) {
      showToast("Please enter a review description or quote", "error");
      return;
    }

    setSaving(true);
    try {
      const targetSecKey = formType;
      const targetSec = targetSecKey === "agent_testimonials" ? agentSection : studentSection;
      if (!targetSec) throw new Error("Section not initialized");

      const itemPayload: TestimonialItem = {
        name: formName.trim(),
        title: formTitle.trim(),
        category: formCategory.trim(),
        tag: formTag.trim(),
        badge: formBadge.trim(),
        badgeBg: formBadgeBg,
        description: formDescription.trim(),
        image: formImage.trim() || (extractYouTubeId(formVideoUrl) ? `https://img.youtube.com/vi/${extractYouTubeId(formVideoUrl)}/hqdefault.jpg` : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=600&auto=format&fit=crop"),
        videoUrl: formVideoUrl.trim(),
        link: formLink.trim() || formVideoUrl.trim(),
        testimonialType: targetSecKey === "agent_testimonials" ? "agent" : "student",
        order: Number(formOrder) || 1,
        isActive: formIsActive,
      };

      let updatedItems = [...targetSec.items];

      if (editingTarget && editingTarget.sectionKey === targetSecKey && editingTarget.itemIndex !== null) {
        // Updating existing item in same section
        const existingItem = updatedItems[editingTarget.itemIndex];
        itemPayload._id = existingItem._id;
        updatedItems[editingTarget.itemIndex] = itemPayload;
      } else if (editingTarget && editingTarget.sectionKey !== targetSecKey && editingTarget.itemIndex !== null) {
        // Moved from one section to another: Remove from old section, add to new section
        const oldSecKey = editingTarget.sectionKey;
        const oldSec = oldSecKey === "agent_testimonials" ? agentSection : studentSection;
        if (oldSec) {
          const oldItems = [...oldSec.items];
          oldItems.splice(editingTarget.itemIndex, 1);
          await fetch("/api/testimonials", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sectionKey: oldSecKey, items: oldItems }),
          });
        }
        updatedItems.push(itemPayload);
      } else {
        // Create new item
        updatedItems.push(itemPayload);
      }

      // Sort items by order
      updatedItems.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

      const res = await fetch("/api/testimonials", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sectionKey: targetSecKey,
          items: updatedItems,
        }),
      });

      const resData = await res.json();
      if (resData.success) {
        showToast(editingTarget ? "Testimonial updated successfully!" : "New testimonial added successfully!");
        setModalOpen(false);
        fetchData();
      } else {
        showToast(resData.error || "Failed to save testimonial", "error");
      }
    } catch (err: any) {
      console.error(err);
      showToast(err?.message || "Error saving testimonial", "error");
    } finally {
      setSaving(false);
    }
  };

  // Instant Toggle Active / Inactive
  const handleToggleActive = async (
    sectionKey: "student_testimonials" | "agent_testimonials",
    index: number
  ) => {
    const sec = sectionKey === "agent_testimonials" ? agentSection : studentSection;
    if (!sec || !sec.items[index]) return;

    const newItems = [...sec.items];
    const currentActive = newItems[index].isActive !== false;
    newItems[index] = { ...newItems[index], isActive: !currentActive };

    // Optimistic update
    if (sectionKey === "agent_testimonials") {
      setAgentSection({ ...sec, items: newItems });
    } else {
      setStudentSection({ ...sec, items: newItems });
    }

    try {
      await fetch("/api/testimonials", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sectionKey, items: newItems }),
      });
      showToast(`Testimonial ${!currentActive ? "activated" : "deactivated"} on website`);
    } catch {
      showToast("Failed to update status", "error");
      fetchData();
    }
  };

  // Reorder Item (Move Up / Down)
  const handleMoveOrder = async (
    sectionKey: "student_testimonials" | "agent_testimonials",
    index: number,
    direction: "up" | "down"
  ) => {
    const sec = sectionKey === "agent_testimonials" ? agentSection : studentSection;
    if (!sec) return;

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sec.items.length) return;

    const newItems = [...sec.items];
    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;

    // Re-index orders
    newItems.forEach((item, i) => {
      item.order = i + 1;
    });

    if (sectionKey === "agent_testimonials") {
      setAgentSection({ ...sec, items: newItems });
    } else {
      setStudentSection({ ...sec, items: newItems });
    }

    try {
      await fetch("/api/testimonials", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sectionKey, items: newItems }),
      });
      showToast("Order updated successfully");
    } catch {
      showToast("Failed to update order", "error");
      fetchData();
    }
  };

  // Delete Testimonial
  const handleDeleteItem = async (
    sectionKey: "student_testimonials" | "agent_testimonials",
    index: number,
    name?: string
  ) => {
    if (!confirm(`Are you sure you want to delete the testimonial for "${name || "this reviewer"}"?`)) {
      return;
    }

    const sec = sectionKey === "agent_testimonials" ? agentSection : studentSection;
    if (!sec) return;

    const newItems = [...sec.items];
    newItems.splice(index, 1);

    if (sectionKey === "agent_testimonials") {
      setAgentSection({ ...sec, items: newItems });
    } else {
      setStudentSection({ ...sec, items: newItems });
    }

    try {
      const res = await fetch("/api/testimonials", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sectionKey, items: newItems }),
      });
      const data = await res.json();
      if (data.success) {
        showToast("Testimonial deleted successfully");
      } else {
        showToast(data.error || "Failed to delete", "error");
        fetchData();
      }
    } catch {
      showToast("Error deleting testimonial", "error");
      fetchData();
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center space-x-2.5 px-4 py-3 rounded-xl shadow-2xl text-xs font-bold transition-all animate-bounce ${
            toast.type === "success"
              ? "bg-slate-900 text-emerald-400 border border-emerald-500/40"
              : "bg-rose-950 text-rose-200 border border-rose-500/40"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2 mb-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse"></span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-600 inline" />
              <span>Independent Reviews &amp; Video Testimonials Portal</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Testimonials &amp; Partner Reviews
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Dedicated manager for authentic MBBS Student Video Stories, Parent Reviews, and B2B Education Consultant Partners.
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          <button
            onClick={() => fetchData()}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center space-x-1.5 cursor-pointer shadow-2xs"
            title="Refresh list"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-blue-600" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <Link
            href="/#testimonials"
            target="_blank"
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors flex items-center space-x-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-slate-600" />
            <span>Live Student Section</span>
            <ArrowUpRight className="w-3 h-3 text-slate-400" />
          </Link>

          <Link
            href="/#agent-testimonials"
            target="_blank"
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors flex items-center space-x-1.5 cursor-pointer"
          >
            <Users className="w-3.5 h-3.5 text-blue-600" />
            <span>Live Partner Section</span>
            <ArrowUpRight className="w-3 h-3 text-slate-400" />
          </Link>

          <button
            onClick={() => openCreateModal()}
            className="px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#001733] text-white text-xs font-bold transition-all shadow-md hover:shadow-lg flex items-center space-x-2 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#ffdf00]" />
            <span>Add Testimonial</span>
          </button>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Reviews</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">{totalCount}</div>
            <span className="text-[11px] text-slate-500">Across Students &amp; Agents</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
            <Quote className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Student Reviews</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1">{studentItems.length}</div>
            <span className="text-[11px] text-emerald-600/80 font-medium">{studentVideoCount} with video stories</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">Partner Reviews</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-blue-700 mt-1">{agentItems.length}</div>
            <span className="text-[11px] text-blue-600/80 font-medium">{agentVideoCount} with sample videos</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
            <Building2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600">Video Testimonials</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-rose-700 mt-1">{totalVideoCount}</div>
            <span className="text-[11px] text-rose-600/80 font-medium">YouTube &amp; MP4 Videos</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center text-rose-600">
            <Play className="w-6 h-6 fill-rose-600" />
          </div>
        </div>
      </div>

      {/* Main Tabs & Filters Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Main Category Dropdown & Tabs (Only Student and Partner) */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
              <label htmlFor="tab-select" className="text-xs font-bold text-slate-700 whitespace-nowrap flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-blue-600" />
                <span>Type:</span>
              </label>
              <select
                id="tab-select"
                value={activeTab}
                onChange={(e) => setActiveTab(e.target.value as "student" | "agent")}
                className="px-2.5 py-1 text-xs font-bold bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 shadow-2xs cursor-pointer"
              >
                <option value="student">Student ({studentItems.length})</option>
                <option value="agent">Partner ({agentItems.length})</option>
              </select>
            </div>

            {/* Quick Segment Buttons */}
            <div className="flex items-center space-x-1 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setActiveTab("student")}
                className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === "student"
                    ? "bg-[#002147] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Student</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeTab === "student" ? "bg-white/20 text-white" : "bg-slate-200 text-slate-700"}`}>
                  {studentItems.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("agent")}
                className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === "agent"
                    ? "bg-[#002147] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Partner</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeTab === "agent" ? "bg-white/20 text-white" : "bg-slate-200 text-slate-700"}`}>
                  {agentItems.length}
                </span>
              </button>
            </div>
          </div>

          {/* Quick Filter Buttons */}
          <div className="flex items-center space-x-1.5 overflow-x-auto text-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase mr-1 hidden sm:inline">Filter:</span>
            <button
              onClick={() => setFilterType("all")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                filterType === "all" ? "bg-slate-900 text-white" : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              All ({currentList.length})
            </button>
            <button
              onClick={() => setFilterType("video")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer flex items-center space-x-1 ${
                filterType === "video" ? "bg-rose-600 text-white" : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Play className="w-3 h-3 fill-current" />
              <span>With Video</span>
            </button>
            <button
              onClick={() => setFilterType("text")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                filterType === "text" ? "bg-blue-600 text-white" : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              Content Only
            </button>
            <button
              onClick={() => setFilterType("active")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                filterType === "active" ? "bg-emerald-600 text-white" : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              Active Live
            </button>
          </div>
        </div>

        {/* Search input bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by student name, parent, agent, university, state (e.g. TMA, SSMU, Assam, Delhi)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Testimonials Card Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-8 h-8 text-[#002147] animate-spin" />
          <span className="text-xs font-semibold text-slate-600">Loading testimonials...</span>
        </div>
      ) : currentList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center space-y-3">
          <Quote className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No testimonials found</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {searchQuery
              ? `No testimonials matching "${searchQuery}". Try a different keyword.`
              : "No testimonials in this category yet. Click 'Add Testimonial' to create the first one!"}
          </p>
          <button
            onClick={() => openCreateModal()}
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#002147] text-white text-xs font-bold hover:bg-[#001733] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#ffdf00]" />
            <span>Add Testimonial</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {currentList.map(({ item, sectionKey, originalIndex }) => {
            const hasVideo = !!(item.videoUrl && item.videoUrl.trim() !== "");
            const isAgent = sectionKey === "agent_testimonials" || item.testimonialType === "agent";
            const isActive = item.isActive !== false;

            return (
              <div
                key={item._id || `${sectionKey}-${originalIndex}`}
                className={`bg-white rounded-2xl border transition-all duration-200 flex flex-col justify-between overflow-hidden shadow-2xs hover:shadow-md ${
                  isActive ? "border-slate-200 hover:border-slate-300" : "border-slate-200 opacity-60 bg-slate-50/50"
                }`}
              >
                <div>
                  {/* Card Media Preview (16:9 for video or avatar banner) */}
                  {hasVideo ? (
                    <div
                      onClick={() =>
                        setActiveVideo({
                          url: item.videoUrl!,
                          name: item.name || "Testimonial Video",
                          title: item.title || "",
                          role: item.category || "",
                        })
                      }
                      className="relative w-full aspect-video bg-slate-950 overflow-hidden cursor-pointer group"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image || "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop"}
                        alt={item.name || "Video Thumbnail"}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          <Play className="w-5 h-5 fill-white ml-0.5" />
                        </div>
                      </div>
                      <div className="absolute top-2.5 left-2.5">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-600 text-white flex items-center space-x-1 shadow-xs">
                          <Video className="w-3 h-3" />
                          <span>Video Story</span>
                        </span>
                      </div>
                      <div className="absolute top-2.5 right-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            isAgent
                              ? "bg-blue-600 text-white"
                              : "bg-emerald-600 text-white"
                          }`}
                        >
                          {isAgent ? "B2B Partner" : "MBBS Student"}
                        </span>
                      </div>
                      <div className="absolute bottom-2 left-2 right-2 text-white text-[11px] font-medium truncate drop-shadow-xs">
                        ▶ Click to preview video in admin
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-gradient-to-r from-slate-100 to-slate-50 border-b border-slate-100 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="relative w-12 h-12 rounded-full overflow-hidden bg-slate-200 border-2 border-white shadow-xs shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop"}
                            alt={item.name || "Reviewer"}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">{item.name || "Anonymous"}</div>
                          <div className="text-[11px] text-slate-500 truncate max-w-[180px]">{item.title}</div>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          isAgent ? "bg-blue-100 text-blue-800" : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {isAgent ? "B2B Partner" : "Student / Parent"}
                      </span>
                    </div>
                  )}

                  {/* Card Body */}
                  <div className="p-4 sm:p-5 space-y-3">
                    {/* Header info */}
                    <div>
                      {item.badge && (
                        <div className="mb-2">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              item.badgeBg || "bg-emerald-100 text-emerald-800 border border-emerald-300"
                            }`}
                          >
                            {item.badge}
                          </span>
                        </div>
                      )}
                      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <span>{item.name}</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 inline shrink-0" />
                      </h4>
                      {item.title && (
                        <p className="text-xs font-semibold text-slate-700 mt-0.5">
                          {item.title}
                        </p>
                      )}
                      <div className="flex items-center flex-wrap gap-2 text-[11px] text-slate-500 mt-1">
                        {item.category && <span>{item.category}</span>}
                        {item.tag && (
                          <>
                            <span>•</span>
                            <span className="text-slate-600 font-medium">{item.tag}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Star Rating */}
                    <div className="flex items-center space-x-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>

                    {/* Quote text */}
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed italic bg-slate-50/70 p-2.5 rounded-xl border border-slate-100">
                      &ldquo;{item.description}&rdquo;
                    </p>

                    {/* Video URL chip if present */}
                    {hasVideo && (
                      <div className="flex items-center space-x-1.5 text-[11px] text-blue-700 bg-blue-50/80 px-2 py-1 rounded-lg border border-blue-200/50 truncate">
                        <Play className="w-3 h-3 fill-blue-700 shrink-0" />
                        <span className="truncate">{item.videoUrl}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="p-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-1">
                    {/* Active toggle */}
                    <button
                      type="button"
                      onClick={() => handleToggleActive(sectionKey, originalIndex)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
                        isActive
                          ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                          : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                      }`}
                      title={isActive ? "Visible on live site (click to hide)" : "Hidden from site (click to show)"}
                    >
                      {isActive ? "✓ Active" : "✕ Inactive"}
                    </button>

                    {/* Reorder controls */}
                    <button
                      type="button"
                      onClick={() => handleMoveOrder(sectionKey, originalIndex, "up")}
                      className="p-1 rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
                      title="Move Up"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveOrder(sectionKey, originalIndex, "down")}
                      className="p-1 rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
                      title="Move Down"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center space-x-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(sectionKey, originalIndex)}
                      className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer transition-colors"
                      title="Edit Review"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(sectionKey, originalIndex, item.name)}
                      className="p-1.5 rounded-lg bg-white border border-rose-200 hover:bg-rose-50 text-rose-600 cursor-pointer transition-colors"
                      title="Delete Review"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ======================================================== */}
      {/* ADD / EDIT MODAL (Fully Responsive)                      */}
      {/* ======================================================== */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs">
          <div
            className="absolute inset-0"
            onClick={() => setModalOpen(false)}
          />
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 relative z-10 max-h-[92vh] sm:max-h-[90vh] flex flex-col overflow-hidden">
            {/* Fixed Modal Header */}
            <div className="flex items-start sm:items-center justify-between gap-3 p-4 sm:p-6 pb-3.5 sm:pb-4 border-b border-slate-100 shrink-0">
              <div className="flex items-start sm:items-center space-x-2.5 min-w-0">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                  <Quote className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    {editingTarget ? "Edit Testimonial Review" : "Add New Testimonial Review"}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 leading-relaxed">
                    Fill in reviewer details, attach video / photo, and configure visibility on the website.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleSaveModal} className="flex flex-col flex-1 overflow-hidden">
              <div className="overflow-y-auto flex-1 p-4 sm:p-6 space-y-4">
                {/* Review Type Selector (Dropdown: Only Student and Partner) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Testimonial Type *
                  </label>
                  <div className="relative">
                    <select
                      value={formType}
                      onChange={(e) => {
                        const val = e.target.value as "student_testimonials" | "agent_testimonials";
                        setFormType(val);
                        if (!editingTarget) {
                          if (val === "student_testimonials") {
                            setFormBadge("5.0 ★ Verified Student");
                            setFormBadgeBg(BADGE_PRESETS[0].val);
                            setFormTitle("Tashkent Medical Academy");
                            setFormCategory("1st Year MBBS Student");
                            setFormTag("Assam, India");
                          } else {
                            setFormBadge("5.0 ★ Authorized Partner");
                            setFormBadgeBg(BADGE_PRESETS[1].val);
                            setFormTitle("Global Education Consultancy");
                            setFormCategory("Authorized Channel Partner");
                            setFormTag("New Delhi, India");
                          }
                        }
                      }}
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 font-bold cursor-pointer"
                    >
                      <option value="student_testimonials">Student</option>
                      <option value="agent_testimonials">Partner</option>
                    </select>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5 font-medium">
                    {formType === "student_testimonials"
                      ? "Displays in Student & Parent Testimonials (#testimonials) on the website."
                      : "Displays in Education Partner & Agent Testimonials (#agent-testimonials) on the website."}
                  </p>
                </div>

                {/* Reviewer Name & University/Firm */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Reviewer Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rakib Hasan or Adv. Mohammad Tariq"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {formType === "agent_testimonials" ? "Consultancy / Firm / Agency Name" : "University / Medical Institute"}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Samarkand State Medical University (SSMU)"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                    />
                  </div>
                </div>

                {/* Designation & Location */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Designation / Role / Sub-title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 2nd Year MBBS Student or Managing Director"
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Location / State &amp; Country
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Assam, India or Patna, Bihar"
                      value={formTag}
                      onChange={(e) => setFormTag(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                    />
                  </div>
                </div>

                {/* Badge & Badge Color */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Badge Text
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 5.0 ★ Verified Student or 5.0 ★ Authorized Partner"
                      value={formBadge}
                      onChange={(e) => setFormBadge(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Badge Style Preset
                    </label>
                    <select
                      value={formBadgeBg}
                      onChange={(e) => setFormBadgeBg(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                    >
                      {BADGE_PRESETS.map((p) => (
                        <option key={p.val} value={p.val}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Video URL & Auto-fetch Thumb */}
                <div className="p-3 sm:p-3.5 bg-rose-50/50 rounded-2xl border border-rose-200/60 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="text-xs font-bold text-rose-950 flex items-center space-x-1.5">
                      <Video className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      <span>Video Testimonial URL (YouTube / Vimeo / MP4)</span>
                    </label>
                    <label className="px-2.5 py-1.5 sm:py-1 rounded-lg bg-white border border-rose-300 text-[10px] font-bold text-rose-700 hover:bg-rose-100 cursor-pointer transition-colors inline-flex items-center justify-center space-x-1 w-fit">
                      {uploadingVideo ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <FileVideo className="w-3 h-3 text-rose-600" />
                      )}
                      <span>{uploadingVideo ? "Uploading..." : "Upload MP4 File"}</span>
                      <input
                        type="file"
                        accept="video/*"
                        onChange={handleVideoUpload}
                        className="hidden"
                        disabled={uploadingVideo}
                      />
                    </label>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="text"
                      placeholder="https://www.youtube.com/watch?v=... or https://youtube.com/shorts/..."
                      value={formVideoUrl}
                      onChange={(e) => setFormVideoUrl(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-rose-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 text-slate-900"
                    />
                    {formVideoUrl && extractYouTubeId(formVideoUrl) && (
                      <button
                        type="button"
                        onClick={autoFetchYouTubeThumb}
                        className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer shadow-xs flex items-center justify-center space-x-1 shrink-0"
                      >
                        <Sparkles className="w-3 h-3 text-[#ffdf00]" />
                        <span>Fetch Thumb</span>
                      </button>
                    )}
                  </div>
                  <p className="text-[10px] text-rose-700/80 leading-relaxed">
                    Supports YouTube standard watch URLs, short links (youtu.be), YouTube Shorts, and uploaded MP4 videos.
                  </p>
                </div>

                {/* Photo / Thumbnail Upload & URL */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Photo / Video Thumbnail URL
                    </label>
                    <label className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-bold cursor-pointer transition-colors flex items-center space-x-1">
                      {uploadingImage ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Upload className="w-3 h-3 text-slate-600" />
                      )}
                      <span>{uploadingImage ? "Uploading..." : "Upload Photo"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        disabled={uploadingImage}
                      />
                    </label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      placeholder="https://img.youtube.com/vi/... or /uploads/..."
                      value={formImage}
                      onChange={(e) => setFormImage(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 min-w-0"
                    />
                    {formImage && (
                      <div className="relative w-9 h-9 rounded-lg overflow-hidden bg-slate-200 border border-slate-300 shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={formImage} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Review Description Quote */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Review Story / Quote Text *
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Share authentic experience about university facilities, hospital training, Indian mess food, or Rare Education coordinator assistance..."
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 leading-relaxed"
                  />
                </div>

                {/* Row 4: Display Order & Active Checkbox */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <label className="text-xs font-bold text-slate-700">Display Order:</label>
                    <input
                      type="number"
                      min={1}
                      value={formOrder}
                      onChange={(e) => setFormOrder(Number(e.target.value))}
                      className="w-16 px-2.5 py-1 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 text-center font-bold"
                    />
                    <span className="text-[10px] text-slate-400">Lower order appears first</span>
                  </div>

                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formIsActive}
                      onChange={(e) => setFormIsActive(e.target.checked)}
                      className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                    />
                    <span className="text-xs font-bold text-slate-800">Active Status (Visible Live)</span>
                  </label>
                </div>
              </div>

              {/* Sticky Modal Action Footer */}
              <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2 sm:gap-2.5 p-4 sm:px-6 sm:py-4 border-t border-slate-100 bg-slate-50/70 shrink-0">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full sm:w-auto px-5 py-2.5 sm:py-2 rounded-xl bg-[#002147] hover:bg-[#001733] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5 text-[#ffdf00]" />
                      <span>{editingTarget ? "Save Changes" : "Create Testimonial"}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* IN-ADMIN CINEMA VIDEO PREVIEW MODAL (Responsive)         */}
      {/* ======================================================== */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-black/80 backdrop-blur-md animate-fade-in">
          <div
            className="absolute inset-0"
            onClick={() => setActiveVideo(null)}
          />
          <div className="relative z-10 w-full max-w-4xl bg-slate-900 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-slate-800 max-h-[92vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-2.5 p-3 sm:p-4 bg-slate-950/80 border-b border-slate-800 shrink-0">
              <div className="flex items-center space-x-2.5 sm:space-x-3 min-w-0 flex-1">
                <div className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center shrink-0">
                  <Play className="w-4 h-4 fill-white ml-0.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs sm:text-sm font-bold text-white truncate">{activeVideo.name}</h4>
                  <p className="text-[10px] sm:text-xs text-slate-400 truncate">
                    {activeVideo.title} {activeVideo.role ? `• ${activeVideo.role}` : ""}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video preview"
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Video Player */}
            <div className="relative w-full aspect-video bg-black flex items-center justify-center">
              {getEmbedUrl(activeVideo.url) ? (
                getEmbedUrl(activeVideo.url)!.includes(".mp4") ||
                getEmbedUrl(activeVideo.url)!.startsWith("/uploads/") ? (
                  <video
                    src={getEmbedUrl(activeVideo.url)!}
                    controls
                    autoPlay
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <iframe
                    src={getEmbedUrl(activeVideo.url)!}
                    title={activeVideo.name}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                )
              ) : (
                <div className="text-center p-6 sm:p-8 space-y-3">
                  <p className="text-xs sm:text-sm text-slate-400">Could not embed video directly</p>
                  <a
                    href={activeVideo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
                  >
                    <span>Open Video in YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
