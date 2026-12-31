"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  LayoutGrid,
  Plus,
  Trash2,
  Edit2,
  Save,
  RotateCcw,
  ExternalLink,
  CheckCircle2,
  Loader2,
  Sparkles,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Layers,
  GraduationCap,
  Building2,
  Newspaper,
  HeartHandshake,
  CheckSquare,
  Compass,
  AlertCircle,
  X,
  MessageSquareQuote,
  Star,
  Play,
  Video,
  Users,
  Upload,
  Image as ImageIcon,
  FileVideo,
  Camera,
  List,
  ChevronLeft,
  ChevronRight,
  FileText,
} from "lucide-react";
import {
  resolveWhyChooseSlug,
  slugifyPromiseText,
} from "@/data/whyChooseUsPages";
import { resolveStudentLifeHref } from "@/data/studentLifePages";
import { resolveClinicalSlug } from "@/data/clinicalTrainingPages";
import { resolveAdmissionStepSlug } from "@/data/admissionStepPages";
import { resolveNewsUpdateSlug, slugifyNewsUpdate } from "@/data/newsUpdatesData";
import NewUniversityModal from "@/components/admin/NewUniversityModal";

interface SectionCard {
  _id?: string;
  title?: string;
  name?: string;
  description: string;
  image: string;
  tag?: string;
  badge?: string;
  badgeBg?: string;
  date?: string;
  category?: string;
  categoryColor?: string;
  step?: string;
  link?: string;
  slug?: string;
  detailSummary?: string;
  detailBody?: string;
  detailHighlights?: string[];
  detailStats?: { value: string; label: string }[];
  videoUrl?: string;
  testimonialType?: "student" | "agent";
  order?: number;
  isActive?: boolean;
}

interface PartnerPageMeta {
  heroBadge?: string;
  heroSubtitle?: string;
  stat2Value?: string;
  stat2Label?: string;
  stat3Value?: string;
  stat3Label?: string;
  bannerTitle?: string;
  bannerDescription?: string;
  directoryBadge?: string;
  directoryTitle?: string;
  directorySubtitle?: string;
  selectionBadge?: string;
  selectionTitle?: string;
  selectionSubtitle?: string;
  ctaBadge?: string;
  ctaTitle?: string;
  ctaDescription?: string;
  highlightsHeading?: string;
  backLinkLabel?: string;
  relatedHeading?: string;
  sidebarBadge?: string;
  sidebarTitle?: string;
  sidebarDescription?: string;
  sidebarCtaLabel?: string;
  sidebarCtaHref?: string;
}

interface SectionData {
  _id?: string;
  sectionKey: string;
  sectionTitle: string;
  linkText?: string;
  linkHref?: string;
  pageMeta?: PartnerPageMeta;
  items: SectionCard[];
  order?: number;
  isActive?: boolean;
}

const SECTION_TABS = [
  { key: "why_choose_us", label: "Why Choose Us", icon: HeartHandshake, badge: "Promises" },
  { key: "clinical_training", label: "Clinical & Licensing", icon: GraduationCap, badge: "Training" },
  { key: "top_universities", label: "Top Universities", icon: Building2, badge: "Universities" },
  { key: "partner_universities", label: "Partner Universities Page", icon: Building2, badge: "Partners CMS" },
  { key: "news_updates", label: "News & Updates Page", icon: Newspaper, badge: "Updates" },
  { key: "latest_news", label: "News & Announcements", icon: Newspaper, badge: "News" },
  { key: "explore_campuses", label: "Explore Campuses", icon: Compass, badge: "Campuses" },
  { key: "admission_process", label: "Admission Steps", icon: CheckSquare, badge: "Process" },
  { key: "student_life", label: "Student Life", icon: Sparkles, badge: "Life" },
];

export default function HomepageSectionsCMSPage() {
  const [sections, setSections] = useState<SectionData[]>([]);
  const [activeKey, setActiveKey] = useState<string>("why_choose_us");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Active Section State
  const [currentSection, setCurrentSection] = useState<SectionData | null>(null);

  // Card Modal State
  const tabsScrollRef = useRef<HTMLDivElement | null>(null);
  const scrollTabs = (direction: "left" | "right") => {
    if (!tabsScrollRef.current) return;
    tabsScrollRef.current.scrollBy({
      left: direction === "left" ? -260 : 260,
      behavior: "smooth",
    });
  };
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCardIndex, setEditingCardIndex] = useState<number | null>(null);
  const [cardForm, setCardForm] = useState<SectionCard>({
    title: "",
    name: "",
    description: "",
    image: "",
    tag: "",
    badge: "",
    badgeBg: "bg-[#ffdf00] text-slate-950",
    date: "",
    category: "",
    categoryColor: "text-blue-700",
    step: "",
    link: "",
    slug: "",
    detailSummary: "",
    detailBody: "",
    detailHighlights: [],
    detailStats: [],
  });

  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingCardIndex, setUploadingCardIndex] = useState<number | null>(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [adminFilter, setAdminFilter] = useState<"all" | "student" | "agent" | "video" | "text">("all");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");

  // Live Universities Synced from /admin/universities (Single Source of Truth)
  interface SyncedUniversityItem {
    _id: string;
    name: string;
    country: string;
    city: string;
    description: string;
    imageUrl: string;
    logoUrl?: string;
    tuitionFeePerYear: string;
    hostelFeePerYear: string;
    courseDuration: string;
    establishedYear: number;
    totalQuotaSeats: number;
    filledSeats: number;
    nmcApproved: boolean;
    whoRecognized: boolean;
    mediumOfInstruction: string;
    indianMessAvailable: boolean;
    ranking?: string;
    universityType?: string;
    hospitalBeds?: string;
    accreditations?: string[];
    features?: string[];
    websiteUrl?: string;
    countrySlug?: string;
    displayOrder?: number;
    isActive?: boolean;
  }
  const [syncedUniversities, setSyncedUniversities] = useState<SyncedUniversityItem[]>([]);
  const [loadingUniversities, setLoadingUniversities] = useState(false);
  const [uniModalOpen, setUniModalOpen] = useState(false);
  const [editingSyncedUni, setEditingSyncedUni] = useState<SyncedUniversityItem | null>(null);

  const fetchSyncedUniversities = async () => {
    setLoadingUniversities(true);
    try {
      const res = await fetch("/api/universities", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const list = (data.universities || []) as SyncedUniversityItem[];
        list.sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
        setSyncedUniversities(list);
      }
    } catch {
      // Ignore transient errors
    } finally {
      setLoadingUniversities(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", `homepage_${activeKey}`);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCardForm((prev) => ({ ...prev, image: data.url || data.secure_url || "" }));
      } else {
        alert(data.error || "Image upload failed");
      }
    } catch {
      alert("Image upload failed");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDirectCardImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, cardIndex: number) => {
    const file = e.target.files?.[0];
    if (!file || !currentSection) return;
    setUploadingCardIndex(cardIndex);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", `homepage_${activeKey}`);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const imageUrl = data.url || data.secure_url || "";
        const updatedItems = [...currentSection.items];
        updatedItems[cardIndex] = {
          ...updatedItems[cardIndex],
          image: imageUrl,
        };
        const updatedSection = { ...currentSection, items: updatedItems };
        setCurrentSection(updatedSection);
        await persistSection(updatedSection);
      } else {
        alert(data.error || "Image upload failed");
      }
    } catch {
      alert("Image upload failed");
    } finally {
      setUploadingCardIndex(null);
      e.target.value = "";
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingVideo(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "testimonials_video");
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const vidUrl = data.url || data.secure_url || "";
        setCardForm((prev) => ({
          ...prev,
          videoUrl: vidUrl,
          link: prev.link || vidUrl,
        }));
      } else {
        alert(data.error || "Video upload failed");
      }
    } catch {
      alert("Video upload failed");
    } finally {
      setUploadingVideo(false);
    }
  };

  const autoFetchYouTubeThumb = (urlToInspect?: string) => {
    const targetUrl = urlToInspect || cardForm.videoUrl || cardForm.link || "";
    const match = targetUrl.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/
    );
    if (match && match[1]) {
      const thumb = `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;
      setCardForm((prev) => ({ ...prev, image: thumb }));
    }
  };

  const fetchSections = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/home-sections");
      if (res.ok) {
        const data = await res.json();
        setSections(data.sections || []);
        const paramSection =
          typeof window !== "undefined"
            ? new URLSearchParams(window.location.search).get("section")
            : null;
        const targetKey =
          paramSection && SECTION_TABS.some((t) => t.key === paramSection)
            ? paramSection
            : activeKey;
        if (targetKey !== activeKey) {
          setActiveKey(targetKey);
        }
        const found = (data.sections || []).find((s: SectionData) => s.sectionKey === targetKey);
        if (found) {
          setCurrentSection(JSON.parse(JSON.stringify(found)));
        }
      }
    } catch (err: any) {
      setError(err.message || "Failed to load sections");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSections();
    fetchSyncedUniversities();

    const syncFromQuery = () => {
      const param = new URLSearchParams(window.location.search).get("section");
      if (param && SECTION_TABS.some((t) => t.key === param)) {
        setActiveKey(param);
      }
    };
    const handleCustomSectionSelect = (e: Event) => {
      const key = (e as CustomEvent<string>).detail;
      if (key && SECTION_TABS.some((t) => t.key === key)) {
        setActiveKey(key);
      }
    };

    window.addEventListener("popstate", syncFromQuery);
    window.addEventListener("cms-select-section", handleCustomSectionSelect);
    return () => {
      window.removeEventListener("popstate", syncFromQuery);
      window.removeEventListener("cms-select-section", handleCustomSectionSelect);
    };
  }, []);

  useEffect(() => {
    const found = sections.find((s) => s.sectionKey === activeKey);
    if (found) {
      setCurrentSection(JSON.parse(JSON.stringify(found)));
    }
  }, [activeKey, sections]);

  const persistSection = async (sectionToSave: SectionData) => {
    setSaving(true);
    setSaveSuccess(false);
    setError(null);
    try {
      const res = await fetch("/api/home-sections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sectionToSave),
      });

      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 4000);
        setSections((prev) =>
          prev.map((s) => (s.sectionKey === sectionToSave.sectionKey ? sectionToSave : s))
        );
      } else {
        const errData = await res.json();
        setError(errData.error || "Failed to save section");
      }
    } catch (err: any) {
      setError(err.message || "Network error while saving");
    } finally {
      setSaving(false);
    }
  };

  const normalizeCardOrders = (items: SectionCard[]): SectionCard[] =>
    items.map((item, idx) => ({ ...item, order: idx }));

  const handleSaveCurrentSection = async () => {
    if (!currentSection) return;
    await persistSection({
      ...currentSection,
      items: normalizeCardOrders(currentSection.items),
    });
  };

  // Card Ordering (Step Up/Down + Direct Position Selector)
  const moveCard = async (index: number, direction: "up" | "down") => {
    if (!currentSection) return;
    const newItems = [...currentSection.items];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newItems.length) return;

    const temp = newItems[index];
    newItems[index] = newItems[targetIdx];
    newItems[targetIdx] = temp;

    const updatedSection = {
      ...currentSection,
      items: normalizeCardOrders(newItems),
    };
    setCurrentSection(updatedSection);
    await persistSection(updatedSection);
  };

  const setCardPosition = async (fromIndex: number, targetOneBased: number) => {
    if (!currentSection) return;
    const newItems = [...currentSection.items];
    const targetIdx = Math.max(0, Math.min(targetOneBased - 1, newItems.length - 1));
    if (targetIdx === fromIndex) return;

    const [moved] = newItems.splice(fromIndex, 1);
    newItems.splice(targetIdx, 0, moved);

    const updatedSection = {
      ...currentSection,
      items: normalizeCardOrders(newItems),
    };
    setCurrentSection(updatedSection);
    await persistSection(updatedSection);
  };

  // Card Deletion
  const deleteCard = async (index: number) => {
    if (!currentSection) return;
    if (!confirm("Are you sure you want to remove this card?")) return;
    const newItems = normalizeCardOrders(
      currentSection.items.filter((_, idx) => idx !== index)
    );
    const updatedSection = {
      ...currentSection,
      items: newItems,
    };
    setCurrentSection(updatedSection);
    await persistSection(updatedSection);
  };

  // Open Modal for Add
  const openAddModal = () => {
    setEditingCardIndex(null);
    if (activeKey === "student_testimonials") {
      setCardForm({
        name: "",
        title: "",
        description: "",
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800&auto=format&fit=crop",
        tag: "Patna, Bihar",
        badge: "5.0 ★ Verified Student",
        badgeBg: "bg-emerald-100 text-emerald-800 border-emerald-300",
        date: "",
        category: "3rd Year MD Physician",
        categoryColor: "",
        step: "",
        link: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        testimonialType: "student",
        order: currentSection?.items?.length ?? 0,
      });
    } else {
      setCardForm({
        title: "",
        name: "",
        description: "",
        image:
          activeKey === "partner_universities"
            ? ""
            : "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop",
        tag: activeKey === "partner_universities" ? "shield" : "FEATURE",
        badge: "NEW",
        badgeBg: "bg-[#ffdf00] text-slate-950",
        date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
        category: "Admissions 2026",
        categoryColor: "text-blue-700",
        step: `STEP 0${(currentSection?.items?.length || 0) + 1}`,
        link:
          activeKey === "why_choose_us"
            ? "/why-rare-education/"
            : activeKey === "clinical_training"
            ? "/clinical-training/"
            : activeKey === "admission_process"
            ? "/admission-process/"
            : activeKey === "student_life"
            ? "/student-life/"
            : activeKey === "news_updates"
            ? "/news-updates/"
            : activeKey === "partner_universities"
            ? "/nmc-guidelines"
            : "#",
        slug: "",
        detailSummary: "",
        detailBody: "",
        detailHighlights: [],
        detailStats: [],
        order: currentSection?.items?.length ?? 0,
        isActive: true,
      });
    }
    setModalOpen(true);
  };

  // Open Modal for Edit
  const openEditModal = (index: number) => {
    if (!currentSection) return;
    const item = currentSection.items[index];
    setEditingCardIndex(index);
    setCardForm({ ...item, order: index });
    setModalOpen(true);
  };

  // Save Card from Modal
  const saveCardModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentSection) return;

    const newItems = [...currentSection.items];
    const resolvedTitle =
      activeKey === "student_testimonials"
        ? cardForm.title || "Premier Government Medical University"
        : cardForm.title || cardForm.name || "Card Title";

    let nextSlug = (cardForm.slug || "").trim();
    let nextLink = (cardForm.link || "").trim();

    if (activeKey === "why_choose_us") {
      nextSlug = nextSlug
        ? slugifyPromiseText(nextSlug)
        : resolveWhyChooseSlug({ ...cardForm, title: resolvedTitle });
      if (
        !nextLink ||
        nextLink === "#" ||
        nextLink === "#why-rare-education" ||
        nextLink === "/why-rare-education/"
      ) {
        nextLink = `/why-rare-education/${nextSlug}`;
      }
    } else if (activeKey === "clinical_training") {
      nextSlug = nextSlug
        ? slugifyPromiseText(nextSlug)
        : resolveClinicalSlug({ ...cardForm, title: resolvedTitle });
      if (
        !nextLink ||
        nextLink === "#" ||
        nextLink === "#licensing" ||
        nextLink === "/clinical-training/"
      ) {
        nextLink = `/clinical-training/${nextSlug}`;
      }
    } else if (activeKey === "admission_process") {
      nextSlug = nextSlug
        ? slugifyPromiseText(nextSlug)
        : resolveAdmissionStepSlug({ ...cardForm, title: resolvedTitle });
      if (
        !nextLink ||
        nextLink === "#" ||
        nextLink === "#admissions" ||
        nextLink === "#admissions-guide" ||
        nextLink === "/admission-process/"
      ) {
        nextLink = `/admission-process/${nextSlug}`;
      }
    } else if (activeKey === "student_life") {
      if (
        !nextLink ||
        nextLink === "#" ||
        nextLink === "#student-experience" ||
        nextLink === "/student-life/"
      ) {
        nextLink = resolveStudentLifeHref(resolvedTitle, "");
      }
    } else if (activeKey === "news_updates") {
      nextSlug = nextSlug
        ? slugifyNewsUpdate(nextSlug)
        : resolveNewsUpdateSlug({ ...cardForm, title: resolvedTitle });
      if (
        !nextLink ||
        nextLink === "#" ||
        nextLink.startsWith("/news-updates")
      ) {
        nextLink = `/news-updates/${nextSlug}`;
      }
    }

    const cardData: SectionCard = {
      ...cardForm,
      slug: nextSlug || cardForm.slug || "",
      link: nextLink || cardForm.link || "",
      detailHighlights: (cardForm.detailHighlights || [])
        .map((h) => h.trim())
        .filter(Boolean),
      detailStats: (cardForm.detailStats || [])
        .filter((s) => s && (s.value?.trim() || s.label?.trim()))
        .map((s) => ({
          value: (s.value || "").trim(),
          label: (s.label || "").trim(),
        })),
      title: resolvedTitle,
      name:
        activeKey === "student_testimonials"
          ? cardForm.name || "Indian Medical Student"
          : cardForm.name || cardForm.title || "Card Title",
    };

    if (editingCardIndex !== null) {
      newItems[editingCardIndex] = cardData;
      const desiredIdx =
        typeof cardForm.order === "number"
          ? Math.max(0, Math.min(cardForm.order, newItems.length - 1))
          : editingCardIndex;
      if (desiredIdx !== editingCardIndex) {
        const [moved] = newItems.splice(editingCardIndex, 1);
        newItems.splice(desiredIdx, 0, moved);
      }
    } else {
      const insertIdx =
        typeof cardForm.order === "number"
          ? Math.max(0, Math.min(cardForm.order, newItems.length))
          : newItems.length;
      newItems.splice(insertIdx, 0, cardData);
    }

    const updatedSection = {
      ...currentSection,
      items: normalizeCardOrders(newItems),
    };
    setCurrentSection(updatedSection);
    setModalOpen(false);
    await persistSection(updatedSection);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2.5">
            <LayoutGrid className="w-5 h-5 text-[#002147]" />
            <span>Homepage Dynamic Sections CMS</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-normal mt-1 leading-relaxed">
            Manage titles, links, badges, cards, and ordering for all interactive slider sections on the Rare Education portal.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
          >
            <span>View Live Site</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </Link>

          <button
            type="button"
            onClick={handleSaveCurrentSection}
            disabled={saving}
            className="inline-flex items-center space-x-2 px-5 py-2 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#ffdf00]" />
            ) : (
              <Save className="w-4 h-4 text-[#ffdf00]" />
            )}
            <span>{saving ? "Saving..." : "Save Section"}</span>
          </button>
        </div>
      </div>

      {/* Save Success Alert */}
      {saveSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center space-x-2 shadow-2xs animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            Changes saved successfully! The homepage cache has been automatically revalidated and is now live.
          </span>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold flex items-center space-x-2 shadow-2xs">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Testimonials Hub Callout */}
      <div className="bg-gradient-to-r from-[#002147] via-slate-900 to-blue-950 text-white p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md border border-blue-900/40">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-300 flex items-center justify-center shrink-0 border border-blue-400/30">
            <MessageSquareQuote className="w-5 h-5 text-sky-300" />
          </div>
          <div>
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>Managing Student &amp; B2B Partner Testimonials?</span>
              <span className="px-2 py-0.2 rounded-full text-[10px] bg-sky-400/20 text-sky-200 border border-sky-400/30 font-medium">
                Dedicated Portal
              </span>
            </div>
            <p className="text-[11px] text-slate-300 mt-0.5">
              MBBS Student video stories, parent reviews, and B2B agent testimonials are now managed in their own dedicated portal.
            </p>
          </div>
        </div>
        <Link
          href="/admin/testimonials"
          className="px-4 py-2 rounded-xl bg-[#ffdf00] hover:bg-amber-300 text-slate-950 text-xs font-bold transition-all shadow-xs flex items-center space-x-1.5 shrink-0"
        >
          <span>Go to Testimonials Hub</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* 2. Section Selector Tabs with Left/Right Scroll Arrows */}
      <div className="relative flex items-center gap-2">
        <button
          type="button"
          onClick={() => scrollTabs("left")}
          aria-label="Scroll sections left"
          className="shrink-0 w-9 h-9 rounded-xl bg-white hover:bg-[#002147] text-slate-700 hover:text-white border border-slate-200 shadow-xs flex items-center justify-center transition-all cursor-pointer active:scale-95"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div
          ref={tabsScrollRef}
          className="flex flex-1 min-w-0 overflow-x-auto pb-1 gap-2 scrollbar-none scroll-smooth"
        >
          {SECTION_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeKey === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveKey(tab.key)}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? "bg-[#002147] text-white shadow-xs"
                    : "bg-white text-slate-700 hover:bg-slate-50 border border-slate-200/80"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-[#ffdf00]" : "text-slate-400"}`} />
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                    isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollTabs("right")}
          aria-label="Scroll sections right"
          className="shrink-0 w-9 h-9 rounded-xl bg-white hover:bg-[#002147] text-slate-700 hover:text-white border border-slate-200 shadow-xs flex items-center justify-center transition-all cursor-pointer active:scale-95"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* 3. Active Section Editor Card */}
      {loading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#002147] mb-2" />
          <span className="text-xs text-slate-500">Loading section data from database...</span>
        </div>
      ) : !currentSection ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center space-y-2">
          <AlertCircle className="w-8 h-8 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">Section Not Initialized</h3>
          <p className="text-xs text-slate-500">Click below to load default content for this section.</p>
          <button
            onClick={fetchSections}
            className="px-4 py-2 bg-[#002147] text-white text-xs font-semibold rounded-xl"
          >
            Reload Content
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Section Meta Settings (Title, Link) */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
              <Layers className="w-4 h-4 text-[#002147]" />
              <span>Section Heading &amp; Navigation Header</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-1">
                <label className="text-xs font-semibold text-slate-700">Section Title Displayed on Webpage:</label>
                <input
                  type="text"
                  value={currentSection.sectionTitle || ""}
                  onChange={(e) =>
                    setCurrentSection({ ...currentSection, sectionTitle: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
                  placeholder="e.g. Why Aspiring Doctors Choose Rare Education"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Top Header Link Text:</label>
                <input
                  type="text"
                  value={currentSection.linkText || ""}
                  onChange={(e) =>
                    setCurrentSection({ ...currentSection, linkText: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
                  placeholder="e.g. Our student promises"
                />
              </div>

              <div className="md:col-span-2 space-y-1">
                <label className="text-xs font-semibold text-slate-700">Header Link URL (Anchor or Page Path):</label>
                <input
                  type="text"
                  value={currentSection.linkHref || ""}
                  onChange={(e) =>
                    setCurrentSection({ ...currentSection, linkHref: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
                  placeholder="e.g. #why-rare-education or /blog"
                />
              </div>

              <div className="flex items-center space-x-3 pt-6">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={currentSection.isActive !== false}
                    onChange={(e) =>
                      setCurrentSection({ ...currentSection, isActive: e.target.checked })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#002147]" />
                </label>
                <span className="text-xs font-semibold text-slate-700">
                  {currentSection.isActive !== false ? "Section is Visible on Website" : "Section is Hidden"}
                </span>
              </div>
            </div>
          </div>

          {/* Partner Universities Page Extra CMS Fields */}
          {activeKey === "partner_universities" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                    <Building2 className="w-4 h-4 text-[#002147]" />
                    <span>/our-partners-university Page Copy, Banners &amp; Headings</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Edit every badge, heading, guarantee banner, and CTA text shown on /our-partners-university. University cards are synced live from{" "}
                    <Link href="/admin/universities" className="font-semibold text-[#002147] underline">
                      CMS → Countries &amp; Universities
                    </Link>
                    .
                  </p>
                </div>
                <Link
                  href="/our-partners-university"
                  target="_blank"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#002147] shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>View Live Page</span>
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Hero Badge Pill:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.heroBadge || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), heroBadge: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                    placeholder="OFFICIAL AUTHORIZED ADMISSION CONTRACTOR"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Stat #2 Value / Label:</label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={currentSection.pageMeta?.stat2Value || ""}
                        onChange={(e) =>
                          setCurrentSection({
                            ...currentSection,
                            pageMeta: { ...(currentSection.pageMeta || {}), stat2Value: e.target.value },
                          })
                        }
                        className="w-20 px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                        placeholder="100%"
                      />
                      <input
                        type="text"
                        value={currentSection.pageMeta?.stat2Label || ""}
                        onChange={(e) =>
                          setCurrentSection({
                            ...currentSection,
                            pageMeta: { ...(currentSection.pageMeta || {}), stat2Label: e.target.value },
                          })
                        }
                        className="flex-1 min-w-0 px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                        placeholder="NMC & WHO Recognized"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Stat #3 Value / Label:</label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={currentSection.pageMeta?.stat3Value || ""}
                        onChange={(e) =>
                          setCurrentSection({
                            ...currentSection,
                            pageMeta: { ...(currentSection.pageMeta || {}), stat3Value: e.target.value },
                          })
                        }
                        className="w-20 px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                        placeholder="5,000+"
                      />
                      <input
                        type="text"
                        value={currentSection.pageMeta?.stat3Label || ""}
                        onChange={(e) =>
                          setCurrentSection({
                            ...currentSection,
                            pageMeta: { ...(currentSection.pageMeta || {}), stat3Label: e.target.value },
                          })
                        }
                        className="flex-1 min-w-0 px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                        placeholder="Doctors Placed"
                      />
                    </div>
                  </div>
                </div>

                <div className="md:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Hero Description (use {"{countries}"} to auto-insert active DB countries):
                  </label>
                  <textarea
                    rows={2}
                    value={currentSection.pageMeta?.heroSubtitle || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), heroSubtitle: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Guarantee Banner Title:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.bannerTitle || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), bannerTitle: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Guarantee Banner Description:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.bannerDescription || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), bannerDescription: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Universities Directory Badge:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.directoryBadge || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), directoryBadge: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Universities Directory Heading:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.directoryTitle || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), directoryTitle: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="md:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Universities Directory Subtitle:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.directorySubtitle || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), directorySubtitle: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Selection Section Badge:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.selectionBadge || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), selectionBadge: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Selection Section Heading:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.selectionTitle || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), selectionTitle: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="md:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Selection Section Subtitle:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.selectionSubtitle || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), selectionSubtitle: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Bottom CTA Badge:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.ctaBadge || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), ctaBadge: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Bottom CTA Title:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.ctaTitle || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), ctaTitle: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="md:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Bottom CTA Description:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.ctaDescription || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), ctaDescription: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>
              </div>
            </div>
          )}

          {/* News & Updates Page Extra CMS Fields */}
          {activeKey === "news_updates" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                    <Newspaper className="w-4 h-4 text-[#002147]" />
                    <span>/news-updates Page Copy, Section Headings &amp; CTA</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Customize the hero banner, card grid headings, and bottom counselling CTA displayed on{" "}
                    <Link href="/news-updates" target="_blank" className="font-semibold text-[#002147] underline">
                      /news-updates
                    </Link>
                    . Use the Cards Manager below to add, edit, reorder, or hide update cards &amp; their single detail pages.
                  </p>
                </div>
                <Link
                  href="/news-updates"
                  target="_blank"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#002147] shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>View Live Page</span>
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Hero Badge Pill:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.heroBadge || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), heroBadge: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                    placeholder="OFFICIAL ANNOUNCEMENTS & CIRCULARS"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Directory Badge Pill:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.directoryBadge || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), directoryBadge: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                    placeholder="LIVE ADMIN-MANAGED UPDATES"
                  />
                </div>

                <div className="md:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Hero Intro Subtitle:</label>
                  <textarea
                    rows={2}
                    value={currentSection.pageMeta?.heroSubtitle || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), heroSubtitle: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Updates Grid Heading:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.directoryTitle || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), directoryTitle: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Bottom CTA Badge:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.ctaBadge || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), ctaBadge: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="md:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Updates Grid Subtitle:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.directorySubtitle || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), directorySubtitle: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Bottom CTA Title:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.ctaTitle || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), ctaTitle: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Bottom CTA Description:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.ctaDescription || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), ctaDescription: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="md:col-span-2 pt-3 mt-1 border-t border-slate-100">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#002147]">
                    Single Detail Page (/news-updates/[slug]) Headings &amp; Counseling Sidebar
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Highlights Section Heading:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.highlightsHeading || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), highlightsHeading: e.target.value },
                      })
                    }
                    placeholder="Key Highlights & Official Takeaways"
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Related Updates Heading:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.relatedHeading || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), relatedHeading: e.target.value },
                      })
                    }
                    placeholder="More Recent Updates"
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Back Link Text:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.backLinkLabel || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), backLinkLabel: e.target.value },
                      })
                    }
                    placeholder="Back to All News & Updates"
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Sidebar Badge Pill:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.sidebarBadge || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), sidebarBadge: e.target.value },
                      })
                    }
                    placeholder="Direct Counseling Desk"
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Sidebar Heading:</label>
                  <input
                    type="text"
                    value={currentSection.pageMeta?.sidebarTitle || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), sidebarTitle: e.target.value },
                      })
                    }
                    placeholder="Verify This Update With Our Advisors"
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Sidebar CTA Button Text &amp; Link:</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={currentSection.pageMeta?.sidebarCtaLabel || ""}
                      onChange={(e) =>
                        setCurrentSection({
                          ...currentSection,
                          pageMeta: { ...(currentSection.pageMeta || {}), sidebarCtaLabel: e.target.value },
                        })
                      }
                      placeholder="Reserve 2026–27 Seat"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                    />
                    <input
                      type="text"
                      value={currentSection.pageMeta?.sidebarCtaHref || ""}
                      onChange={(e) =>
                        setCurrentSection({
                          ...currentSection,
                          pageMeta: { ...(currentSection.pageMeta || {}), sidebarCtaHref: e.target.value },
                        })
                      }
                      placeholder="/admissions"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono"
                    />
                  </div>
                </div>

                <div className="md:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Sidebar Description:</label>
                  <textarea
                    rows={2}
                    value={currentSection.pageMeta?.sidebarDescription || ""}
                    onChange={(e) =>
                      setCurrentSection({
                        ...currentSection,
                        pageMeta: { ...(currentSection.pageMeta || {}), sidebarDescription: e.target.value },
                      })
                    }
                    placeholder="Get verified seat availability, direct government university fee structures, and official admission letters for the 2026–27 MBBS intake."
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Cards / Items Manager (Synced Live from /admin/universities when activeKey === "top_universities") */}
          {activeKey === "top_universities" ? (
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                    <Building2 className="w-4 h-4 text-[#002147]" />
                    <span>Live Synced Universities ({syncedUniversities.length} Universities)</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Single source of truth: Yeh same universities Homepage (&ldquo;Our Top Medical Universities for Studying Abroad&rdquo;),{" "}
                    <Link href="/our-partners-university" target="_blank" className="underline font-semibold text-[#002147]">
                      /our-partners-university
                    </Link>
                    , aur Country pages par dikhti hain. Yahan ya{" "}
                    <Link href="/admin/universities" className="underline font-semibold text-[#002147]">
                      CMS → Countries &amp; Universities
                    </Link>{" "}
                    se edit karne par sab jagah ek saath update hota hai.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    href="/admin/universities"
                    className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Full Universities CMS</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSyncedUni(null);
                      setUniModalOpen(true);
                    }}
                    className="inline-flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-2xs transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Add University</span>
                  </button>
                </div>
              </div>

              {loadingUniversities ? (
                <div className="py-12 text-center">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#002147] mb-2" />
                  <p className="text-xs text-slate-500">Loading live universities...</p>
                </div>
              ) : syncedUniversities.length === 0 ? (
                <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                  <Building2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-slate-700">No universities found in database</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {syncedUniversities.map((uni) => {
                    const uniSlug =
                      (uni.name || "")
                        .toLowerCase()
                        .replace(/\(.*?\)/g, "")
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/^-+|-+$/g, "");
                    return (
                      <div
                        key={uni._id}
                        className={`rounded-xl border overflow-hidden flex flex-col justify-between transition-all ${
                          uni.isActive === false
                            ? "border-slate-200 bg-slate-100/70 opacity-65"
                            : "border-slate-200 bg-slate-50/60 hover:bg-white hover:shadow-md"
                        }`}
                      >
                        <div>
                          <div className="relative h-32 w-full bg-slate-200 overflow-hidden">
                            <Image
                              src={uni.imageUrl || "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800"}
                              alt={uni.name}
                              fill
                              unoptimized
                              className="object-cover"
                              sizes="(max-width: 768px) 100vw, 33vw"
                            />
                            <div className="absolute top-2 left-2 flex items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded bg-[#002147]/90 text-white text-[10px] font-bold">
                                #{uni.displayOrder ?? 0} · {uni.country}
                              </span>
                              {uni.isActive === false && (
                                <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold">
                                  Hidden
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="p-3.5 space-y-1.5">
                            <h3 className="text-xs font-bold text-slate-900 line-clamp-1">{uni.name}</h3>
                            <p className="text-[11px] text-slate-500 font-medium">{uni.city}, {uni.country}</p>
                            <p className="text-[11px] text-slate-600 line-clamp-3 leading-relaxed">
                              {uni.description}
                            </p>
                          </div>
                        </div>

                        <div className="px-3.5 py-2.5 bg-white border-t border-slate-200/80 flex items-center justify-between gap-2">
                          <Link
                            href={`/university/${uniSlug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:underline"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>View Live</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSyncedUni(uni);
                              setUniModalOpen(true);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#002147] hover:bg-[#0c396d] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Edit University</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-[#002147]" />
                  <span>
                    {activeKey === "news_updates"
                      ? `News & Updates Cards (${currentSection.items.length} Updates)`
                      : `Slider Items & Content (${currentSection.items.length} Items)`}
                  </span>
                </h2>
                <span className="text-xs text-slate-500 font-normal">
                  {activeKey === "news_updates"
                    ? "Manage all /news-updates cards. Set exact card order (#1, #2, #3...), upload images, or edit full detail pages."
                    : "Manage all slider items for this section. Reorder, upload pictures, or edit details."}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* View Mode Switcher: List vs Grid */}
                <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      viewMode === "list"
                        ? "bg-[#002147] text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                    title="Switch to List View"
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>List View</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      viewMode === "grid"
                        ? "bg-[#002147] text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                    title="Switch to Grid View"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Grid View</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={openAddModal}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-2xs transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add New Card</span>
                </button>
              </div>
            </div>

            {/* Filter Bar for Testimonials */}
            {activeKey === "student_testimonials" && (
              <div className="flex flex-wrap items-center gap-2 p-2.5 bg-slate-100/80 border border-slate-200 rounded-xl mb-3">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-2">Filter View:</span>
                {[
                  { key: "all", label: `All Reviews (${currentSection.items.length})` },
                  {
                    key: "student",
                    label: `🎓 Students & Parents (${
                      currentSection.items.filter((i) => i.testimonialType !== "agent").length
                    })`,
                  },
                  {
                    key: "agent",
                    label: `🤝 Agent Partners (${
                      currentSection.items.filter((i) => i.testimonialType === "agent").length
                    })`,
                  },
                  {
                    key: "video",
                    label: `▶ With Video (${
                      currentSection.items.filter((i) => Boolean(i.videoUrl || (i.link && (i.link.includes("youtube") || i.link.includes("youtu.be"))))).length
                    })`,
                  },
                  {
                    key: "text",
                    label: `📝 Content Only (${
                      currentSection.items.filter((i) => !Boolean(i.videoUrl || (i.link && (i.link.includes("youtube") || i.link.includes("youtu.be"))))).length
                    })`,
                  },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setAdminFilter(tab.key as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      adminFilter === tab.key
                        ? "bg-[#002147] text-white shadow-xs"
                        : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            {/* Render Items: List View or Grid View */}
            {(() => {
              const filteredItems = currentSection.items.filter((card) => {
                if (activeKey !== "student_testimonials") return true;
                if (adminFilter === "student") return card.testimonialType !== "agent";
                if (adminFilter === "agent") return card.testimonialType === "agent";
                if (adminFilter === "video") return Boolean(card.videoUrl || (card.link && (card.link.includes("youtube") || card.link.includes("youtu.be"))));
                if (adminFilter === "text") return !Boolean(card.videoUrl || (card.link && (card.link.includes("youtube") || card.link.includes("youtu.be"))));
                return true;
              });

              if (filteredItems.length === 0) {
                return (
                  <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                    <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-slate-700">No items found in this section</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Click "+ Add New Card" to add an item.</p>
                  </div>
                );
              }

              if (viewMode === "list") {
                return (
                  <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white shadow-2xs">
                    <table className="w-full text-left text-xs text-slate-700 border-collapse">
                      <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                        <tr>
                          <th scope="col" className="py-3 px-3 text-center w-16"># Order</th>
                          <th scope="col" className="py-3 px-3 w-28">Image</th>
                          <th scope="col" className="py-3 px-4 min-w-[200px]">Title &amp; Badge</th>
                          <th scope="col" className="py-3 px-4 min-w-[260px]">Description &amp; Details</th>
                          <th scope="col" className="py-3 px-4 text-right w-44">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredItems.map((card) => {
                          const idx = currentSection.items.indexOf(card);
                          const hasVid = Boolean(card.videoUrl || (card.link && (card.link.includes("youtube") || card.link.includes("youtu.be"))));

                          return (
                            <tr key={idx} className="hover:bg-slate-50/80 transition-colors group">
                              {/* 1. Order Dropdown & Reorder Arrows */}
                              <td className="py-3 px-3 text-center align-middle">
                                <div className="flex flex-col items-center justify-center gap-1.5">
                                  <select
                                    aria-label={`Set position for card ${idx + 1}`}
                                    value={idx + 1}
                                    onChange={(e) => setCardPosition(idx, Number(e.target.value))}
                                    className="px-2 py-1 rounded-lg bg-[#002147] text-white font-bold text-[11px] cursor-pointer focus:outline-hidden shadow-xs"
                                    title="Select card position"
                                  >
                                    {currentSection.items.map((_, posIdx) => (
                                      <option key={posIdx} value={posIdx + 1}>
                                        #{posIdx + 1}
                                      </option>
                                    ))}
                                  </select>
                                  <div className="flex items-center gap-0.5">
                                    <button
                                      type="button"
                                      onClick={() => moveCard(idx, "up")}
                                      disabled={idx === 0}
                                      title="Move Item Up"
                                      className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-200 disabled:opacity-20 cursor-pointer transition-colors"
                                    >
                                      <ArrowUp className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => moveCard(idx, "down")}
                                      disabled={idx === currentSection.items.length - 1}
                                      title="Move Item Down"
                                      className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-200 disabled:opacity-20 cursor-pointer transition-colors"
                                    >
                                      <ArrowDown className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              </td>

                              {/* 2. Thumbnail with Quick Upload */}
                              <td className="py-3 px-3 align-middle">
                                <div className="relative w-24 h-16 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shadow-2xs group/img shrink-0">
                                  <Image
                                    src={card.image || "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800"}
                                    alt={card.title || card.name || "Item image"}
                                    fill
                                    className="object-cover"
                                    sizes="96px"
                                  />
                                  {hasVid && (
                                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center pointer-events-none">
                                      <Play className="w-3.5 h-3.5 fill-rose-600 text-rose-600" />
                                    </div>
                                  )}
                                  <label
                                    className="absolute inset-0 bg-black/60 text-white text-[9px] font-bold opacity-0 group-hover/img:opacity-100 flex flex-col items-center justify-center cursor-pointer transition-opacity"
                                    title="Click to Change Image"
                                  >
                                    {uploadingCardIndex === idx ? (
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                      <>
                                        <Camera className="w-3.5 h-3.5 mb-0.5" />
                                        <span>Upload</span>
                                      </>
                                    )}
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      disabled={uploadingCardIndex !== null}
                                      onChange={(e) => handleDirectCardImageUpload(e, idx)}
                                    />
                                  </label>
                                </div>
                              </td>

                              {/* 3. Title & Badge */}
                              <td className="py-3 px-4 align-middle">
                                <div className="space-y-1">
                                  {(card.tag || card.badge || card.step) && (
                                    <span className="inline-block bg-[#ffdf00] text-slate-950 font-bold text-[9px] tracking-wider uppercase px-2 py-0.5 rounded-sm shadow-2xs">
                                      {card.tag || card.badge || card.step}
                                    </span>
                                  )}
                                  <h4 className="text-xs font-bold text-slate-900 leading-snug line-clamp-2">
                                    {card.title || card.name || "Untitled Item"}
                                  </h4>
                                  {card.title && card.name && card.title !== card.name && (
                                    <p className="text-[10px] font-semibold text-[#002147] line-clamp-1">
                                      {card.name}
                                    </p>
                                  )}
                                  {card.link && (
                                    <div className="flex items-center space-x-1 text-[10px] text-blue-600 font-medium truncate max-w-xs">
                                      <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                                      <span className="truncate">{card.link}</span>
                                    </div>
                                  )}
                                </div>
                              </td>

                              {/* 4. Description & Details */}
                              <td className="py-3 px-4 align-middle">
                                <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                                  {card.description}
                                </p>
                                <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px] text-slate-400 font-medium">
                                  {card.date && <span>📅 {card.date}</span>}
                                  {card.category && <span>🏷️ {card.category}</span>}
                                  {card.testimonialType && (
                                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-100 text-slate-700">
                                      {card.testimonialType === "agent" ? "🤝 Agent Partner" : "🎓 Student"}
                                    </span>
                                  )}
                                </div>
                              </td>

                              {/* 5. Actions */}
                              <td className="py-3 px-4 text-right align-middle">
                                <div className="inline-flex items-center justify-end space-x-1.5">
                                  {/* Direct Photo Upload */}
                                  <label
                                    className="px-2 py-1 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer flex items-center space-x-1"
                                    title="Upload / Change Image"
                                  >
                                    {uploadingCardIndex === idx ? (
                                      <>
                                        <Loader2 className="w-3 h-3 animate-spin text-[#002147]" />
                                        <span>Uploading...</span>
                                      </>
                                    ) : (
                                      <>
                                        <Camera className="w-3 h-3 text-[#002147]" />
                                        <span>Photo</span>
                                      </>
                                    )}
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      disabled={uploadingCardIndex !== null}
                                      onChange={(e) => handleDirectCardImageUpload(e, idx)}
                                    />
                                  </label>

                                  {/* Edit Button */}
                                  <button
                                    type="button"
                                    onClick={() => openEditModal(idx)}
                                    className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer flex items-center space-x-1"
                                  >
                                    <Edit2 className="w-3 h-3 text-[#002147]" />
                                    <span>Edit</span>
                                  </button>

                                  {/* Delete Button */}
                                  <button
                                    type="button"
                                    onClick={() => deleteCard(idx)}
                                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                    title="Delete Item"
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
                );
              }

              // Otherwise render Grid View
              return (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-2">
                  {filteredItems.map((card) => {
                    const idx = currentSection.items.indexOf(card);
                    const hasVid = Boolean(card.videoUrl || (card.link && (card.link.includes("youtube") || card.link.includes("youtu.be"))));

                    return (
                      <div
                        key={idx}
                        className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50 flex flex-col justify-between group shadow-2xs relative"
                      >
                        {/* Card Order Position Selector */}
                        <select
                          aria-label={`Set position for card ${idx + 1}`}
                          value={idx + 1}
                          onChange={(e) => setCardPosition(idx, Number(e.target.value))}
                          title="Choose card position"
                          className="absolute top-2 right-2 z-20 px-2 py-1 rounded-lg bg-slate-900/90 hover:bg-[#002147] backdrop-blur-xs text-white text-[11px] font-bold cursor-pointer border border-white/20 shadow-xs focus:outline-hidden"
                        >
                          {currentSection.items.map((_, posIdx) => (
                            <option key={posIdx} value={posIdx + 1}>
                              Pos #{posIdx + 1}
                            </option>
                          ))}
                        </select>

                        <div>
                          {/* Thumbnail */}
                          <div className="relative h-40 w-full overflow-hidden bg-slate-200 group/thumb">
                            <Image
                              src={card.image || "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800"}
                              alt={card.title || card.name || "Card image"}
                              fill
                              className="object-cover"
                              sizes="(max-width: 640px) 100vw, 25vw"
                            />
                            {(card.tag || card.badge || card.step) && (
                              <span className="absolute top-2 left-2 bg-[#ffdf00] text-slate-950 font-bold text-[9px] tracking-wider uppercase px-2 py-0.5 rounded-sm z-10 shadow-xs">
                                {card.tag || card.badge || card.step}
                              </span>
                            )}

                            {/* Quick Change / Upload Image Button */}
                            <label
                              className="absolute bottom-2 right-2 z-10 px-2.5 py-1 bg-white/95 hover:bg-white text-slate-900 rounded-lg shadow-md border border-slate-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all hover:scale-105 active:scale-95 backdrop-blur-xs"
                              title="Upload new photo for this card"
                            >
                              {uploadingCardIndex === idx ? (
                                <>
                                  <Loader2 className="w-3 h-3 animate-spin text-[#002147]" />
                                  <span>Uploading...</span>
                                </>
                              ) : (
                                <>
                                  <Camera className="w-3 h-3 text-[#002147]" />
                                  <span>Upload Image</span>
                                </>
                              )}
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                disabled={uploadingCardIndex !== null}
                                onChange={(e) => handleDirectCardImageUpload(e, idx)}
                              />
                            </label>

                            {/* Video Overlay Indicator */}
                            {hasVid && (
                              <div className="absolute inset-0 bg-black/30 flex items-center justify-center pointer-events-none">
                                <span className="w-9 h-9 rounded-full bg-rose-600/90 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                  <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Content Preview */}
                          <div className="p-4 space-y-1.5">
                            {activeKey === "student_testimonials" && (
                              <div className="flex items-center justify-between gap-1 mb-1">
                                <div className="flex items-center space-x-0.5">
                                  {[...Array(5)].map((_, i) => (
                                    <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                                  ))}
                                </div>

                                <div className="flex items-center space-x-1">
                                  {card.testimonialType === "agent" ? (
                                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 text-blue-800 flex items-center gap-0.5">
                                      <Users className="w-2.5 h-2.5" />
                                      <span>Agent Partner</span>
                                    </span>
                                  ) : (
                                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-0.5">
                                      <GraduationCap className="w-2.5 h-2.5" />
                                      <span>Student</span>
                                    </span>
                                  )}

                                  {card.videoUrl && (
                                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-100 text-rose-800 flex items-center gap-0.5">
                                      <Play className="w-2 h-2 fill-rose-600" />
                                      <span>Video</span>
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}
                            <h3 className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug">
                              {card.name || card.title || "Untitled Card"}
                            </h3>
                            {card.title && card.name && (
                              <p className="text-[10px] font-semibold text-[#002147] line-clamp-1">
                                {card.title}
                              </p>
                            )}
                            <p className="text-[11px] text-slate-600 line-clamp-3 leading-relaxed">
                              {activeKey === "student_testimonials" ? `“${card.description}”` : card.description}
                            </p>
                            {activeKey === "student_testimonials" && (card.category || card.tag) && (
                              <div className="text-[10px] text-slate-500 font-semibold pt-1 truncate">
                                {card.testimonialType === "agent" ? "🤝" : "🎓"} {card.category || ""} {card.tag ? `• ${card.tag}` : ""}
                              </div>
                            )}
                            {activeKey === "student_testimonials" && (card.videoUrl || card.link) && (
                              <div className="text-[10px] text-slate-400 font-medium pt-0.5 truncate flex items-center gap-1">
                                <Video className="w-3 h-3 text-rose-500 shrink-0" />
                                <span className="truncate">{card.videoUrl || card.link}</span>
                              </div>
                            )}
                            {card.date && (
                              <div className="text-[10px] text-slate-400 font-semibold pt-1">
                                📅 {card.date} {card.category ? `• ${card.category}` : ""}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Card Footer Actions */}
                        <div className="p-3 bg-white border-t border-slate-200/80 flex items-center justify-between">
                          <div className="flex items-center space-x-1">
                            <button
                              type="button"
                              onClick={() => moveCard(idx, "up")}
                              disabled={idx === 0}
                              title="Move Card Left/Earlier"
                              className="p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5 rotate-[-90deg]" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveCard(idx, "down")}
                              disabled={idx === currentSection.items.length - 1}
                              title="Move Card Right/Later"
                              className="p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5 rotate-[-90deg]" />
                            </button>
                          </div>

                          <div className="flex items-center space-x-1.5">
                            {card.link && card.link.startsWith("/") && (
                              <Link
                                href={card.link}
                                target="_blank"
                                className="px-2 py-1 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors flex items-center space-x-1"
                                title="View live single page"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>View</span>
                              </Link>
                            )}
                            <button
                              type="button"
                              onClick={() => openEditModal(idx)}
                              className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer flex items-center space-x-1"
                            >
                              <Edit2 className="w-3 h-3 text-[#002147]" />
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => deleteCard(idx)}
                              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title="Delete Card"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
          )}
        </div>
      )}

      {/* Synced University Editor Modal (Directly updates /admin/universities DB) */}
      <NewUniversityModal
        isOpen={uniModalOpen}
        onClose={() => {
          setUniModalOpen(false);
          setEditingSyncedUni(null);
        }}
        onSaved={() => {
          fetchSyncedUniversities();
        }}
        initialData={editingSyncedUni}
      />

      {/* 4. Edit/Add Card Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92dvh] flex flex-col overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 my-auto">
            <div className="shrink-0 flex items-center justify-between px-4 py-3.5 sm:p-5 border-b border-slate-200 bg-slate-50">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center space-x-2 min-w-0">
                <Edit2 className="w-4 h-4 text-[#002147] shrink-0" />
                <span className="truncate">
                  {activeKey === "news_updates"
                    ? editingCardIndex !== null
                      ? "Edit News & Update Card"
                      : "Add News & Update Card"
                    : editingCardIndex !== null
                    ? "Edit Slider Card"
                    : "Add New Slider Card"}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={saveCardModal} className="flex flex-col min-h-0 flex-1 text-xs font-sans">
              <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-4">
              {/* Prominent Card Order / Position Selector (Add & Edit, All Sections) */}
              {(() => {
                const maxPositions =
                  editingCardIndex !== null
                    ? Math.max(currentSection?.items.length || 1, 1)
                    : (currentSection?.items.length || 0) + 1;
                const currentOrderIdx =
                  typeof cardForm.order === "number"
                    ? Math.max(0, Math.min(cardForm.order, maxPositions - 1))
                    : maxPositions - 1;
                return (
                  <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div>
                      <span className="block text-xs font-bold text-[#002147]">
                        Card Order / Display Position
                      </span>
                      <span className="block text-[10px] text-slate-600">
                        Set exactly where this card appears (#1 = first card, #{maxPositions} = last).
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        aria-label="Card Display Position"
                        value={currentOrderIdx}
                        onChange={(e) =>
                          setCardForm({ ...cardForm, order: Number(e.target.value) })
                        }
                        className="px-3 py-1.5 border border-indigo-200 rounded-lg bg-white text-[#002147] font-bold text-xs focus:outline-hidden focus:ring-2 focus:ring-[#002147] cursor-pointer"
                      >
                        {Array.from({ length: maxPositions }).map((_, posIdx) => (
                          <option key={posIdx} value={posIdx}>
                            Position #{posIdx + 1}
                            {posIdx === 0
                              ? " (First)"
                              : posIdx === maxPositions - 1
                              ? " (Last)"
                              : ""}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={1}
                        max={maxPositions}
                        value={currentOrderIdx + 1}
                        onChange={(e) => {
                          const parsed = parseInt(e.target.value, 10);
                          if (!Number.isNaN(parsed)) {
                            const clampedIdx = Math.max(
                              0,
                              Math.min(parsed - 1, maxPositions - 1)
                            );
                            setCardForm({ ...cardForm, order: clampedIdx });
                          }
                        }}
                        title="Type position number"
                        className="w-16 px-2.5 py-1.5 border border-indigo-200 rounded-lg bg-white text-[#002147] font-bold text-xs text-center focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
                      />
                    </div>
                  </div>
                );
              })()}

              {activeKey === "student_testimonials" ? (
                <>
                  {/* Testimonial Type Toggle */}
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <label className="block text-xs font-bold text-slate-800 mb-2">
                      Testimonial Category:
                    </label>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          name="testimonialCategory"
                          value="student"
                          checked={cardForm.testimonialType !== "agent"}
                          onChange={() =>
                            setCardForm({
                              ...cardForm,
                              testimonialType: "student",
                              badge: cardForm.badge || "5.0 ★ Verified Student",
                            })
                          }
                          className="w-4 h-4 accent-[#002147] cursor-pointer"
                        />
                        <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                          <GraduationCap className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Student Video Testimonial</span>
                        </span>
                      </label>

                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          name="testimonialCategory"
                          value="agent"
                          checked={cardForm.testimonialType === "agent"}
                          onChange={() =>
                            setCardForm({
                              ...cardForm,
                              testimonialType: "agent",
                              badge: "5.0 ★ Authorized Partner",
                            })
                          }
                          className="w-4 h-4 accent-[#002147] cursor-pointer"
                        />
                        <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-blue-600" />
                          <span>Agent / Education Partner</span>
                        </span>
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">
                        {cardForm.testimonialType === "agent" ? "Agent / Partner Full Name:" : "Student Full Name:"}
                      </label>
                      <input
                        type="text"
                        required
                        value={cardForm.name || ""}
                        onChange={(e) => setCardForm({ ...cardForm, name: e.target.value })}
                        placeholder={cardForm.testimonialType === "agent" ? "e.g. Mr. Rameshwar Singhania" : "e.g. Dr. Amanullah Khan"}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">
                        {cardForm.testimonialType === "agent" ? "Consultancy / Agency Name:" : "University & Country:"}
                      </label>
                      <input
                        type="text"
                        required
                        value={cardForm.title || ""}
                        onChange={(e) => setCardForm({ ...cardForm, title: e.target.value })}
                        placeholder={cardForm.testimonialType === "agent" ? "e.g. MedOverseas Admissions, New Delhi" : "e.g. Tashkent Medical Academy, Uzbekistan"}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">
                        {cardForm.testimonialType === "agent" ? "Partnership Role / Experience:" : "Batch / Degree Year:"}
                      </label>
                      <input
                        type="text"
                        value={cardForm.category || ""}
                        onChange={(e) => setCardForm({ ...cardForm, category: e.target.value })}
                        placeholder={cardForm.testimonialType === "agent" ? "e.g. Authorized Channel Partner (8+ Years)" : "e.g. 5th Year MD Physician"}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">
                        {cardForm.testimonialType === "agent" ? "Office Location (City, State):" : "Home City / State:"}
                      </label>
                      <input
                        type="text"
                        value={cardForm.tag || ""}
                        onChange={(e) => setCardForm({ ...cardForm, tag: e.target.value })}
                        placeholder={cardForm.testimonialType === "agent" ? "e.g. Connaught Place, New Delhi" : "e.g. Guwahati, Assam"}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
                      />
                    </div>
                  </div>

                  {/* Video Testimonial Link & Upload Field */}
                  <div className="space-y-2 p-3.5 rounded-xl bg-rose-50/70 border border-rose-200">
                    <label className="font-bold text-rose-950 flex flex-wrap items-center justify-between gap-1">
                      <span className="flex items-center gap-1.5 text-xs">
                        <Play className="w-3.5 h-3.5 fill-rose-600 text-rose-600 shrink-0" />
                        <span>Video Testimonial URL (YouTube, Vimeo, MP4):</span>
                      </span>
                      <span className="text-[10px] text-rose-700 font-semibold">Video Pop-up Player</span>
                    </label>
                    <input
                      type="text"
                      value={cardForm.videoUrl || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCardForm((prev) => ({ ...prev, videoUrl: val, link: prev.link || val }));
                      }}
                      placeholder="e.g. https://www.youtube.com/watch?v=... or https://youtube.com/shorts/... or .mp4"
                      className="w-full px-3 py-2 border border-rose-200 rounded-xl bg-white text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-rose-500 font-mono text-[11px]"
                    />

                    {/* Video Actions: Upload File & Auto Fetch YouTube Thumb */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <label className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-white border border-rose-300 hover:border-rose-500 text-rose-900 text-[11px] font-bold cursor-pointer transition-colors shadow-2xs">
                        {uploadingVideo ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-600" />
                            <span>Uploading video...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-3.5 h-3.5 text-rose-600" />
                            <span>Upload MP4 / WebM File</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="video/mp4,video/webm,video/*"
                          onChange={handleVideoUpload}
                          className="hidden"
                          disabled={uploadingVideo}
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => autoFetchYouTubeThumb()}
                        className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-900 text-[11px] font-bold transition-colors cursor-pointer"
                        title="Auto-fetch video thumbnail from YouTube URL"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        <span>Use YouTube Thumbnail</span>
                      </button>
                    </div>

                    <p className="text-[10px] text-rose-700/80">
                      Paste YouTube video URL, YouTube Shorts, or upload an MP4 video file. If left empty, this testimonial will be displayed as a prestigious written review.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Rating / Verification Badge:</label>
                      <input
                        type="text"
                        value={cardForm.badge || ""}
                        onChange={(e) => setCardForm({ ...cardForm, badge: e.target.value })}
                        placeholder={cardForm.testimonialType === "agent" ? "e.g. 5.0 ★ Authorized Partner" : "e.g. 5.0 ★ Verified Student"}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Website Link to Testimonial Video:</label>
                      <input
                        type="text"
                        value={cardForm.link || ""}
                        onChange={(e) => setCardForm({ ...cardForm, link: e.target.value })}
                        placeholder="e.g. https://youtube.com/... or #testimonials"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
                      />
                    </div>
                  </div>

                  {/* Photo / Thumbnail Upload Field */}
                  <div className="space-y-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <ImageIcon className="w-3.5 h-3.5 text-[#002147] shrink-0" />
                        <span>{cardForm.testimonialType === "agent" ? "Agent / Partner Photo or Banner:" : "Student Photo or Video Cover Banner:"}</span>
                      </label>
                      <span className="text-[10px] text-slate-500 font-medium">JPG, PNG, WEBP</span>
                    </div>

                    {cardForm.image && (
                      <div className="relative h-28 w-28 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group">
                        <Image
                          src={cardForm.image}
                          alt="Photo Preview"
                          fill
                          className="object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setCardForm((prev) => ({ ...prev, image: "" }))}
                          className="absolute top-1.5 right-1.5 p-1 bg-black/60 hover:bg-black/80 text-white rounded-md text-xs transition-colors cursor-pointer"
                          title="Remove image"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        required
                        value={cardForm.image || ""}
                        onChange={(e) => setCardForm({ ...cardForm, image: e.target.value })}
                        placeholder="https://... or /uploads/..."
                        className="min-w-0 flex-1 w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147] text-xs font-mono"
                      />
                      <label className="inline-flex items-center justify-center space-x-1.5 px-3 py-2 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-bold cursor-pointer transition-colors shrink-0 shadow-2xs">
                        {uploadingImage ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                            <span>Uploading...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-3.5 h-3.5 text-white" />
                            <span>Upload Photo</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                          disabled={uploadingImage}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">
                      {cardForm.testimonialType === "agent" ? "Partner Review & Feedback Quote:" : "Student Testimonial Quote / Review:"}
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={cardForm.description || ""}
                      onChange={(e) => setCardForm({ ...cardForm, description: e.target.value })}
                      placeholder={
                        cardForm.testimonialType === "agent"
                          ? "Enter agent feedback, contractor reliability, admission speed, student hostel remarks..."
                          : "Enter student experience, hostel amenities, clinical training feedback..."
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Card Title / Heading:</label>
                    <input
                      type="text"
                      required
                      value={cardForm.title || cardForm.name || ""}
                      onChange={(e) => setCardForm({ ...cardForm, title: e.target.value, name: e.target.value })}
                      placeholder="e.g. 100% Indian Managed Hostels"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Badge / Tag (Yellow badge):</label>
                      <input
                        type="text"
                        value={cardForm.tag || cardForm.badge || cardForm.step || ""}
                        onChange={(e) =>
                          setCardForm({
                            ...cardForm,
                            tag: e.target.value,
                            badge: e.target.value,
                            step: e.target.value,
                          })
                        }
                        placeholder="e.g. GOVT CONTRACTOR or STEP 01"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Card Link (URL / Anchor):</label>
                      <input
                        type="text"
                        value={cardForm.link || ""}
                        onChange={(e) => setCardForm({ ...cardForm, link: e.target.value })}
                        placeholder="e.g. #why-rare-education"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
                      />
                    </div>
                  </div>

                  {/* Card Image Upload & URL */}
                  <div className="space-y-2 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4 text-[#002147] shrink-0" />
                        <span>Card Image / Photo:</span>
                      </label>
                      <span className="text-[10px] text-slate-500 font-medium">PNG, JPG, WEBP, GIF</span>
                    </div>

                    {/* Image Preview Container */}
                    {cardForm.image ? (
                      <div className="relative h-36 w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group shadow-2xs">
                        <Image
                          src={cardForm.image}
                          alt="Card Image Preview"
                          fill
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <label className="px-3 py-1.5 rounded-lg bg-white/95 text-slate-900 text-xs font-bold shadow-md cursor-pointer hover:bg-white flex items-center gap-1 transition-transform active:scale-95">
                            <Upload className="w-3.5 h-3.5 text-[#002147]" />
                            <span>Change Photo</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageUpload}
                              className="hidden"
                              disabled={uploadingImage}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => setCardForm((prev) => ({ ...prev, image: "" }))}
                            className="px-3 py-1.5 rounded-lg bg-rose-600/95 text-white text-xs font-bold shadow-md hover:bg-rose-700 flex items-center gap-1 transition-transform active:scale-95 cursor-pointer"
                            title="Remove Photo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/60 text-white text-[10px] backdrop-blur-xs font-mono truncate max-w-[80%]">
                          {cardForm.image}
                        </span>
                      </div>
                    ) : (
                      <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center bg-white hover:border-[#002147]/50 transition-colors">
                        <div className="w-10 h-10 rounded-full bg-blue-50 text-[#002147] flex items-center justify-center mx-auto mb-2">
                          <ImageIcon className="w-5 h-5" />
                        </div>
                        <p className="text-xs font-semibold text-slate-700">Select or upload an image file</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Upload a high-quality picture for this slider card</p>
                        <div className="mt-3">
                          <label className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-bold cursor-pointer transition-colors shadow-xs">
                            {uploadingImage ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>Uploading...</span>
                              </>
                            ) : (
                              <>
                                <Upload className="w-3.5 h-3.5" />
                                <span>Upload from Computer</span>
                              </>
                            )}
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageUpload}
                              className="hidden"
                              disabled={uploadingImage}
                            />
                          </label>
                        </div>
                      </div>
                    )}

                    {/* Manual URL Input Option */}
                    <div className="pt-1">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                        <div className="relative flex-1 min-w-0">
                          <input
                            type="text"
                            required={activeKey !== "partner_universities"}
                            value={cardForm.image || ""}
                            onChange={(e) => setCardForm({ ...cardForm, image: e.target.value })}
                            placeholder="Or paste external image URL (e.g. https://...)"
                            className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147] text-xs font-mono"
                          />
                        </div>
                        <label className="inline-flex items-center justify-center space-x-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold cursor-pointer transition-colors shrink-0">
                          {uploadingImage ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#002147]" />
                          ) : (
                            <Upload className="w-3.5 h-3.5 text-[#002147]" />
                          )}
                          <span>Browse File</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                            disabled={uploadingImage}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Description / Paragraph:</label>
                    <textarea
                      required
                      rows={3}
                      value={cardForm.description || ""}
                      onChange={(e) => setCardForm({ ...cardForm, description: e.target.value })}
                      placeholder="Enter detailed description displayed in the slider card..."
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
                    />
                  </div>

                  {/* Single-Page Details Editor for Why Choose Us, Clinical Training, Admission Steps, Student Life & News Updates */}
                  {(activeKey === "why_choose_us" ||
                    activeKey === "clinical_training" ||
                    activeKey === "admission_process" ||
                    activeKey === "student_life" ||
                    activeKey === "news_updates") && (
                    <div className="space-y-3 p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/90">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#002147] flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-blue-700" />
                          <span>Single Page Details (Full Dedicated Page Content)</span>
                        </span>
                        {(activeKey === "why_choose_us" ||
                          activeKey === "clinical_training" ||
                          activeKey === "admission_process" ||
                          activeKey === "news_updates") && (
                          <button
                            type="button"
                            onClick={() => {
                              const autoSlug = slugifyPromiseText(
                                cardForm.title || cardForm.step || cardForm.tag || "detail-page"
                              );
                              const basePrefix =
                                activeKey === "clinical_training"
                                  ? "/clinical-training/"
                                  : activeKey === "admission_process"
                                  ? "/admission-process/"
                                  : activeKey === "news_updates"
                                  ? "/news-updates/"
                                  : "/why-rare-education/";
                              setCardForm((prev) => ({
                                ...prev,
                                slug: autoSlug,
                                link: `${basePrefix}${autoSlug}`,
                              }));
                            }}
                            className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-[#002147] hover:bg-blue-100 cursor-pointer"
                          >
                            Auto-Generate URL
                          </button>
                        )}
                      </div>

                      {(activeKey === "why_choose_us" ||
                        activeKey === "clinical_training" ||
                        activeKey === "admission_process" ||
                        activeKey === "news_updates") && (
                        <div className="space-y-1">
                          <label className="text-[11px] font-semibold text-slate-700">
                            Single Page URL Slug (auto-created if left blank):
                          </label>
                          <input
                            type="text"
                            value={cardForm.slug || ""}
                            onChange={(e) => {
                              const clean = e.target.value;
                              const basePrefix =
                                activeKey === "clinical_training"
                                  ? "/clinical-training/"
                                  : activeKey === "admission_process"
                                  ? "/admission-process/"
                                  : activeKey === "news_updates"
                                  ? "/news-updates/"
                                  : "/why-rare-education/";
                              setCardForm((prev) => ({
                                ...prev,
                                slug: clean,
                                link: clean.trim()
                                  ? `${basePrefix}${slugifyPromiseText(clean)}`
                                  : prev.link,
                              }));
                            }}
                            placeholder={
                              activeKey === "clinical_training"
                                ? "e.g. from-admission-to-licensure"
                                : activeKey === "admission_process"
                                ? "e.g. step-1-apply-online"
                                : activeKey === "news_updates"
                                ? "e.g. direct-government-mbbs-admissions-2026-27"
                                : "e.g. official-contractor-uzbek-universities"
                            }
                            className="w-full px-3 py-2 border border-blue-200 rounded-xl bg-white text-slate-900 font-mono text-[11px]"
                          />
                          <p className="text-[10px] text-blue-800/80">
                            Live Page URL:{" "}
                            <span className="font-mono font-semibold">
                              {activeKey === "clinical_training"
                                ? "/clinical-training/"
                                : activeKey === "admission_process"
                                ? "/admission-process/"
                                : activeKey === "news_updates"
                                ? "/news-updates/"
                                : "/why-rare-education/"}
                              {cardForm.slug
                                ? slugifyPromiseText(cardForm.slug)
                                : activeKey === "clinical_training"
                                ? resolveClinicalSlug(cardForm)
                                : activeKey === "admission_process"
                                ? resolveAdmissionStepSlug(cardForm)
                                : activeKey === "news_updates"
                                ? resolveNewsUpdateSlug(cardForm)
                                : resolveWhyChooseSlug(cardForm)}
                            </span>
                          </p>
                        </div>
                      )}

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-700">
                          Hero Intro Summary (Single Page Sub-heading):
                        </label>
                        <textarea
                          rows={2}
                          value={cardForm.detailSummary || ""}
                          onChange={(e) =>
                            setCardForm({ ...cardForm, detailSummary: e.target.value })
                          }
                          placeholder="Extended summary shown at the top of the dedicated detail page..."
                          className="w-full px-3 py-2 border border-blue-200 rounded-xl bg-white text-slate-900 text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-700">
                          Detailed Page Content (Separate paragraphs with a blank line):
                        </label>
                        <textarea
                          rows={4}
                          value={cardForm.detailBody || ""}
                          onChange={(e) =>
                            setCardForm({ ...cardForm, detailBody: e.target.value })
                          }
                          placeholder="Write complete details about this promise, process, university guarantees, facilities..."
                          className="w-full px-3 py-2 border border-blue-200 rounded-xl bg-white text-slate-900 text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-700">
                          Key Assurances / Bullet Points (1 point per line):
                        </label>
                        <textarea
                          rows={4}
                          value={(cardForm.detailHighlights || []).join("\n")}
                          onChange={(e) =>
                            setCardForm({
                              ...cardForm,
                              detailHighlights: e.target.value.split("\n"),
                            })
                          }
                          placeholder={"Direct signed contracts with government universities\nZero hidden fees or middlemen\n100% NMC FMGL 2021 compliant"}
                          className="w-full px-3 py-2 border border-blue-200 rounded-xl bg-white text-slate-900 text-xs"
                        />
                      </div>

                      {activeKey === "news_updates" && (
                        <div className="space-y-2 pt-2 border-t border-blue-200/70">
                          <div className="flex items-center justify-between gap-2">
                            <label className="text-[11px] font-semibold text-slate-700">
                              Hero Key Stats Boxes (up to 3 metric cards on detail page):
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                setCardForm((prev) => ({
                                  ...prev,
                                  detailStats: [
                                    ...(prev.detailStats || []),
                                    { value: "", label: "" },
                                  ],
                                }))
                              }
                              className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-[#002147] hover:bg-blue-100 cursor-pointer"
                            >
                              + Add Stat Box
                            </button>
                          </div>

                          {(cardForm.detailStats || []).length === 0 ? (
                            <p className="text-[10px] text-slate-500 italic">
                              No stat boxes configured for this update. Click &ldquo;+ Add Stat Box&rdquo; to display metric cards in the hero section.
                            </p>
                          ) : (
                            <div className="space-y-2">
                              {(cardForm.detailStats || []).map((stat, statIdx) => (
                                <div key={statIdx} className="grid grid-cols-12 gap-2 items-center">
                                  <input
                                    type="text"
                                    value={stat.value || ""}
                                    onChange={(e) => {
                                      const nextStats = [...(cardForm.detailStats || [])];
                                      nextStats[statIdx] = { ...nextStats[statIdx], value: e.target.value };
                                      setCardForm({ ...cardForm, detailStats: nextStats });
                                    }}
                                    placeholder="e.g. 48–72 Hrs"
                                    className="col-span-5 px-2.5 py-1.5 border border-blue-200 rounded-lg bg-white text-slate-900 text-xs font-semibold"
                                  />
                                  <input
                                    type="text"
                                    value={stat.label || ""}
                                    onChange={(e) => {
                                      const nextStats = [...(cardForm.detailStats || [])];
                                      nextStats[statIdx] = { ...nextStats[statIdx], label: e.target.value };
                                      setCardForm({ ...cardForm, detailStats: nextStats });
                                    }}
                                    placeholder="e.g. Offer Letter Turnaround"
                                    className="col-span-6 px-2.5 py-1.5 border border-blue-200 rounded-lg bg-white text-slate-900 text-xs"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const nextStats = (cardForm.detailStats || []).filter((_, i) => i !== statIdx);
                                      setCardForm({ ...cardForm, detailStats: nextStats });
                                    }}
                                    className="col-span-1 p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg flex items-center justify-center cursor-pointer"
                                    title="Remove Stat"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Extra news metadata if in news tab */}
                  {(activeKey === "latest_news" || activeKey === "news_updates") && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-100">
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Date Display:</label>
                        <input
                          type="text"
                          value={cardForm.date || ""}
                          onChange={(e) => setCardForm({ ...cardForm, date: e.target.value })}
                          placeholder="e.g. 19 Nov 2026"
                          className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Category Tag:</label>
                        <input
                          type="text"
                          value={cardForm.category || ""}
                          onChange={(e) => setCardForm({ ...cardForm, category: e.target.value })}
                          placeholder="e.g. University Partnerships"
                          className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                        />
                      </div>
                    </div>
                  )}
                </>
              )}
              </div>

              <div className="shrink-0 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 px-4 py-3 sm:px-6 sm:py-4 border-t border-slate-200 bg-slate-50/90">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 sm:py-2 text-slate-700 hover:bg-slate-200/70 rounded-xl font-semibold cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 sm:py-2 bg-[#002147] hover:bg-[#0c396d] text-white rounded-xl font-bold shadow-xs cursor-pointer text-center"
                >
                  Apply Card
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
