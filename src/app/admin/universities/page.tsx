"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Building2,
  Plus,
  Search,
  MapPin,
  Globe,
  DollarSign,
  Users,
  CheckCircle2,
  Trash2,
  Edit3,
  ExternalLink,
  Sparkles,
  Loader2,
  RefreshCw,
  Award,
  Calendar,
  Utensils,
  GraduationCap,
  LayoutList,
  LayoutGrid,
  Filter,
  BookOpen,
  ChevronRight,
  AlertCircle,
  Eye,
  Clock,
  ShieldCheck,
  Layers,
  Upload,
} from "lucide-react";
import NewUniversityModal from "@/components/admin/NewUniversityModal";
import ManageCoursesModal from "@/components/admin/ManageCoursesModal";
import CountryModal, { DestinationCountry } from "@/components/admin/CountryModal";
import CourseModal from "@/components/admin/CourseModal";
import { ICourse } from "@/models/University";

interface AdminUniversity {
  _id: string;
  name: string;
  country: string;
  city: string;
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
  imageUrl: string;
  logoUrl?: string;
  description: string;
  ranking?: string;
  websiteUrl?: string;
  courses?: ICourse[];
  countrySlug?: string;
  createdAt?: string;
}

interface EnrichedCourse extends ICourse {
  universityId: string;
  universityName: string;
  city: string;
  country: string;
  countryFlag: string;
  universityImage?: string;
}

interface UniversityStats {
  totalUniversities: number;
  totalCities: number;
  totalQuotaSeats: number;
  totalFilledSeats: number;
}

type TabType = "countries" | "universities" | "courses";

export default function AdminUniversitiesPage() {
  const [activeTab, setActiveTab] = useState<TabType>("countries");

  // Core Data States
  const [destinations, setDestinations] = useState<DestinationCountry[]>([]);
  const [universities, setUniversities] = useState<AdminUniversity[]>([]);
  const [courses, setCourses] = useState<EnrichedCourse[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [stats, setStats] = useState<UniversityStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // View Mode: 'list' (default) or 'grid'
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");

  // Filters & Search
  const [countrySearch, setCountrySearch] = useState("");
  const [uniSearch, setUniSearch] = useState("");
  const [courseSearch, setCourseSearch] = useState("");

  const [selectedCountryUni, setSelectedCountryUni] = useState("All");
  const [selectedCityUni, setSelectedCityUni] = useState("All");

  const [selectedCountryCourse, setSelectedCountryCourse] = useState("All");
  const [selectedUniversityCourse, setSelectedUniversityCourse] = useState("All");

  // Modal States
  // 1. Country Modal
  const [isCountryModalOpen, setIsCountryModalOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState<DestinationCountry | null>(null);

  // 2. University Modal
  const [isUniModalOpen, setIsUniModalOpen] = useState(false);
  const [editingUniversity, setEditingUniversity] = useState<AdminUniversity | null>(null);
  const [uploadingLogoId, setUploadingLogoId] = useState<string | null>(null);

  const handleQuickLogoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    uni: AdminUniversity
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogoId(uni._id);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "university_logos");
      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok || !uploadData.success) {
        throw new Error(uploadData.error || "Logo upload failed");
      }
      const logoUrl = uploadData.url || uploadData.secure_url || "";
      const saveRes = await fetch(`/api/universities/${uni._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logoUrl }),
      });
      if (!saveRes.ok) {
        throw new Error("Failed to save university logo");
      }
      setUniversities((prev) =>
        prev.map((u) => (u._id === uni._id ? { ...u, logoUrl } : u))
      );
      showToast(`${uni.name} logo updated & synced to homepage!`);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to upload logo");
    } finally {
      setUploadingLogoId(null);
      e.target.value = "";
    }
  };

  // 3. Manage Specific Uni Courses Modal
  const [isManageCoursesModalOpen, setIsManageCoursesModalOpen] = useState(false);
  const [managingCoursesUni, setManagingCoursesUni] = useState<AdminUniversity | null>(null);

  // 4. Global Course Modal
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<(ICourse & { universityId?: string }) | null>(null);
  const [courseDefaultUniId, setCourseDefaultUniId] = useState<string | undefined>(undefined);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Fetch all 3 data sources
  const loadAllData = async () => {
    setLoading(true);
    try {
      const [destRes, uniRes, courseRes] = await Promise.all([
        fetch("/api/destinations", { cache: "no-store" }),
        fetch("/api/universities", { cache: "no-store" }),
        fetch("/api/courses", { cache: "no-store" }),
      ]);

      if (destRes.ok) {
        const destData = await destRes.json();
        setDestinations(destData.destinations || []);
      }

      if (uniRes.ok) {
        const uniData = await uniRes.json();
        setUniversities(uniData.universities || []);
        setCities(uniData.cities || []);
        setStats(uniData.stats || null);
      }

      if (courseRes.ok) {
        const courseData = await courseRes.json();
        setCourses(courseData.courses || []);
      }
    } catch (err) {
      console.error("Failed to load admin data:", err);
      showToast("Error loading data from server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Quick flag lookup map
  const flagMap = useMemo(() => {
    const map: Record<string, string> = {
      Uzbekistan: "🇺🇿",
      Russia: "🇷🇺",
      Kazakhstan: "🇰🇿",
      Kyrgyzstan: "🇰🇬",
      Philippines: "🇵🇭",
      Georgia: "🇬🇪",
      Bangladesh: "🇧🇩",
    };
    destinations.forEach((d) => {
      if (d.country && d.flag) {
        map[d.country] = d.flag;
      }
    });
    return map;
  }, [destinations]);

  // Country counts map
  const universityCountByCountry = useMemo(() => {
    const map: Record<string, number> = {};
    universities.forEach((u) => {
      map[u.country] = (map[u.country] || 0) + 1;
    });
    return map;
  }, [universities]);

  // -------------------------------------------------------------
  // TAB 1: Filtered Countries
  // -------------------------------------------------------------
  const filteredCountries = useMemo(() => {
    const q = countrySearch.toLowerCase().trim();
    if (!q) return destinations;
    return destinations.filter(
      (d) =>
        d.country.toLowerCase().includes(q) ||
        d.slug.toLowerCase().includes(q) ||
        d.tag?.toLowerCase().includes(q) ||
        d.startingFee?.toLowerCase().includes(q)
    );
  }, [destinations, countrySearch]);

  const handleDeleteCountry = async (id?: string, countryName?: string) => {
    if (!id) return;
    if (!confirm(`Are you sure you want to delete "${countryName}" and remove its destination setup?`)) return;

    try {
      const res = await fetch(`/api/destinations/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`Country "${countryName}" deleted successfully.`);
        loadAllData();
      } else {
        showToast(data.error || "Failed to delete country");
      }
    } catch (err) {
      console.error(err);
      showToast("Error deleting country");
    }
  };

  const handleToggleCountryActive = async (country: DestinationCountry) => {
    if (!country._id) return;
    try {
      const res = await fetch(`/api/destinations/${country._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toggleActive: true }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`${country.country} status updated.`);
        loadAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // -------------------------------------------------------------
  // TAB 2: Filtered Universities
  // -------------------------------------------------------------
  const filteredUniversities = useMemo(() => {
    return universities.filter((u) => {
      const matchCountry = selectedCountryUni === "All" || u.country === selectedCountryUni;
      const matchCity = selectedCityUni === "All" || u.city === selectedCityUni;
      const q = uniSearch.toLowerCase().trim();
      const matchSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q) ||
        u.country.toLowerCase().includes(q) ||
        u.description?.toLowerCase().includes(q);

      return matchCountry && matchCity && matchSearch;
    });
  }, [universities, selectedCountryUni, selectedCityUni, uniSearch]);

  const handleDeleteUniversity = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to remove "${name}"?`)) return;

    try {
      const res = await fetch(`/api/universities/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("University removed successfully.");
        loadAllData();
      }
    } catch (err) {
      console.error("Failed to delete university:", err);
      showToast("Error deleting university");
    }
  };

  // -------------------------------------------------------------
  // TAB 3: Filtered Courses
  // -------------------------------------------------------------
  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      const matchCountry = selectedCountryCourse === "All" || c.country === selectedCountryCourse;
      const matchUni = selectedUniversityCourse === "All" || c.universityId === selectedUniversityCourse;
      const q = courseSearch.toLowerCase().trim();
      const matchSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.degree?.toLowerCase().includes(q) ||
        c.code?.toLowerCase().includes(q) ||
        c.universityName?.toLowerCase().includes(q) ||
        c.city?.toLowerCase().includes(q);

      return matchCountry && matchUni && matchSearch;
    });
  }, [courses, selectedCountryCourse, selectedUniversityCourse, courseSearch]);

  const handleDeleteCourse = async (course: EnrichedCourse) => {
    if (!confirm(`Are you sure you want to delete course "${course.name}" from ${course.universityName}?`)) return;

    try {
      const res = await fetch(
        `/api/courses?universityId=${course.universityId}&courseId=${course._id}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`Course "${course.name}" removed successfully.`);
        loadAllData();
      } else {
        showToast(data.error || "Failed to remove course");
      }
    } catch (err) {
      console.error(err);
      showToast("Error deleting course");
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#002147] text-white px-5 py-3 rounded-xl shadow-2xl border border-white/10 flex items-center space-x-2.5 text-xs font-semibold animate-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Executive Top Hero Banner */}
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-[#002147] via-[#092c57] to-[#001733] text-white border border-[#002147] shadow-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center space-x-1.5 px-3 py-0.5 rounded-full text-xs font-bold bg-[#ffdf00]/15 text-[#ffdf00] border border-[#ffdf00]/30">
              <Sparkles className="w-3.5 h-3.5 text-[#ffdf00]" />
              <span>3-Tier Academic Command Center</span>
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs text-emerald-400 font-medium">Session 2026-2027 Live</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Countries, Partner Universities &amp; Courses
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Manage your study abroad ecosystem in one unified place: setup Destination Countries, onboard Government Medical Universities, and configure MBBS &amp; PG Degree Programs with tuition fees.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-300">
            <span className="flex items-center space-x-1.5 bg-white/5 px-2.5 py-1 rounded-md border border-white/10">
              <Globe className="w-3.5 h-3.5 text-sky-400" />
              <strong className="text-white">{destinations.length}</strong>
              <span>Countries</span>
            </span>
            <span className="flex items-center space-x-1.5 bg-white/5 px-2.5 py-1 rounded-md border border-white/10">
              <Building2 className="w-3.5 h-3.5 text-emerald-400" />
              <strong className="text-white">{universities.length}</strong>
              <span>Universities</span>
            </span>
            <span className="flex items-center space-x-1.5 bg-white/5 px-2.5 py-1 rounded-md border border-white/10">
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              <strong className="text-white">{courses.length}</strong>
              <span>Courses</span>
            </span>
            <span className="flex items-center space-x-1.5 bg-white/5 px-2.5 py-1 rounded-md border border-white/10">
              <Users className="w-3.5 h-3.5 text-purple-400" />
              <strong className="text-white">{stats?.totalQuotaSeats || 0}</strong>
              <span>Quota Seats</span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={loadAllData}
            disabled={loading}
            title="Refresh All Data"
            className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all border border-white/15 cursor-pointer shadow-sm hover:scale-105"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-[#ffdf00]" : ""}`} />
          </button>

          <Link
            href="/#universities"
            target="_blank"
            className="inline-flex items-center space-x-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all border border-white/15"
          >
            <span>Live Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          {/* Tab Specific Quick Add Button */}
          {activeTab === "countries" && (
            <button
              onClick={() => {
                setEditingCountry(null);
                setIsCountryModalOpen(true);
              }}
              className="inline-flex items-center space-x-2 px-5 py-3 rounded-xl bg-[#ffdf00] hover:bg-[#ffe633] text-slate-950 text-xs font-extrabold shadow-md shadow-[#ffdf00]/20 transition-all cursor-pointer hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4 text-slate-950 stroke-[3]" />
              <span>Add New Country</span>
            </button>
          )}

          {activeTab === "universities" && (
            <button
              onClick={() => {
                setEditingUniversity(null);
                setIsUniModalOpen(true);
              }}
              className="inline-flex items-center space-x-2 px-5 py-3 rounded-xl bg-[#ffdf00] hover:bg-[#ffe633] text-slate-950 text-xs font-extrabold shadow-md shadow-[#ffdf00]/20 transition-all cursor-pointer hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4 text-slate-950 stroke-[3]" />
              <span>Add University</span>
            </button>
          )}

          {activeTab === "courses" && (
            <button
              onClick={() => {
                setEditingCourse(null);
                setCourseDefaultUniId(universities[0]?._id);
                setIsCourseModalOpen(true);
              }}
              className="inline-flex items-center space-x-2 px-5 py-3 rounded-xl bg-[#ffdf00] hover:bg-[#ffe633] text-slate-950 text-xs font-extrabold shadow-md shadow-[#ffdf00]/20 transition-all cursor-pointer hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4 text-slate-950 stroke-[3]" />
              <span>Add New Course</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Primary 3-Tier Navigation Tabs */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200/90 shadow-xs flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("countries")}
          className={`flex-1 min-w-[200px] flex items-center justify-center space-x-2.5 py-3 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "countries"
              ? "bg-[#002147] text-white shadow-md shadow-[#002147]/20 ring-1 ring-[#002147]"
              : "text-slate-600 hover:text-slate-950 hover:bg-slate-100"
          }`}
        >
          <Globe className={`w-4 h-4 ${activeTab === "countries" ? "text-[#ffdf00]" : "text-slate-400"}`} />
          <span>1. Countries &amp; Destinations</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
              activeTab === "countries" ? "bg-[#ffdf00] text-slate-950" : "bg-slate-200 text-slate-700"
            }`}
          >
            {destinations.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("universities")}
          className={`flex-1 min-w-[200px] flex items-center justify-center space-x-2.5 py-3 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "universities"
              ? "bg-[#002147] text-white shadow-md shadow-[#002147]/20 ring-1 ring-[#002147]"
              : "text-slate-600 hover:text-slate-950 hover:bg-slate-100"
          }`}
        >
          <Building2 className={`w-4 h-4 ${activeTab === "universities" ? "text-[#ffdf00]" : "text-slate-400"}`} />
          <span>2. Partner Universities</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
              activeTab === "universities" ? "bg-[#ffdf00] text-slate-950" : "bg-slate-200 text-slate-700"
            }`}
          >
            {universities.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("courses")}
          className={`flex-1 min-w-[200px] flex items-center justify-center space-x-2.5 py-3 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "courses"
              ? "bg-[#002147] text-white shadow-md shadow-[#002147]/20 ring-1 ring-[#002147]"
              : "text-slate-600 hover:text-slate-950 hover:bg-slate-100"
          }`}
        >
          <BookOpen className={`w-4 h-4 ${activeTab === "courses" ? "text-[#ffdf00]" : "text-slate-400"}`} />
          <span>3. Courses &amp; Programs</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
              activeTab === "courses" ? "bg-[#ffdf00] text-slate-950" : "bg-slate-200 text-slate-700"
            }`}
          >
            {courses.length}
          </span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: COUNTRIES & DESTINATIONS CRUD */}
      {/* ========================================================================= */}
      {activeTab === "countries" && (
        <div className="space-y-6">
          {/* Country Top Controls */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search country name, slug, tag, fee..."
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setEditingCountry(null);
                  setIsCountryModalOpen(true);
                }}
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-[#002147] hover:bg-[#003366] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#ffdf00]" />
                <span>Add Destination Country</span>
              </button>
            </div>
          </div>

          {/* Countries Table / Card Grid */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center space-x-2">
                <Globe className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-extrabold text-slate-900">
                  Configured Abroad Destination Countries ({filteredCountries.length})
                </h2>
              </div>
              <span className="text-[11px] text-slate-500">
                Click Live URL to test destination landing page
              </span>
            </div>

            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center space-y-3">
                <Loader2 className="w-8 h-8 text-[#002147] animate-spin" />
                <p className="text-xs text-slate-500 font-medium">Loading countries &amp; destinations...</p>
              </div>
            ) : filteredCountries.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <Globe className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-slate-700">No destination countries found</p>
                <p className="text-xs text-slate-400">Try adjusting your search query or add a new country.</p>
                <button
                  onClick={() => {
                    setEditingCountry(null);
                    setIsCountryModalOpen(true);
                  }}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#002147] text-white text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5 text-[#ffdf00]" />
                  <span>Create First Country</span>
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-3.5 px-4">Country &amp; Flag</th>
                      <th className="py-3.5 px-4">Live Page URL</th>
                      <th className="py-3.5 px-4">Starting Fee</th>
                      <th className="py-3.5 px-4">Duration &amp; Medium</th>
                      <th className="py-3.5 px-4 text-center">Universities</th>
                      <th className="py-3.5 px-4 text-center">Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                    {filteredCountries.map((c) => {
                      const uniCount = universityCountByCountry[c.country] || 0;
                      return (
                        <tr key={c._id || c.country} className="hover:bg-slate-50/80 transition-colors group">
                          {/* Country */}
                          <td className="py-4 px-4">
                            <div className="flex items-center space-x-3">
                              {c.heroBgImage ? (
                                <div className="relative w-12 h-9 rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                                  <Image
                                    src={c.heroBgImage}
                                    alt={c.country}
                                    fill
                                    unoptimized
                                    className="object-cover"
                                  />
                                </div>
                              ) : (
                                <span className="text-2xl leading-none">{c.flag || "🌐"}</span>
                              )}
                              <div>
                                <span className="font-extrabold text-slate-900 flex items-center gap-1.5 group-hover:text-blue-700 transition-colors">
                                  {c.heroBgImage && <span>{c.flag || "🌐"}</span>}
                                  <span>{c.country}</span>
                                </span>
                                {c.tag && (
                                  <span className="inline-block mt-0.5 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                    {c.tag}
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Slug / Live URL */}
                          <td className="py-4 px-4">
                            <Link
                              href={`/${c.slug}`}
                              target="_blank"
                              className="inline-flex items-center space-x-1.5 text-blue-600 hover:text-blue-800 font-mono text-[11px] bg-blue-50/60 hover:bg-blue-100/60 px-2.5 py-1 rounded-lg border border-blue-200/50 transition-colors"
                            >
                              <span>/{c.slug}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </Link>
                          </td>

                          {/* Starting Fee */}
                          <td className="py-4 px-4 font-bold text-slate-900">
                            {c.startingFee || "N/A"}
                          </td>

                          {/* Duration & Medium */}
                          <td className="py-4 px-4">
                            <div className="space-y-0.5 text-[11px]">
                              <p className="font-semibold text-slate-800 flex items-center space-x-1">
                                <Clock className="w-3 h-3 text-slate-400" />
                                <span>{c.duration || "5+1 Years"}</span>
                              </p>
                              <p className="text-slate-500">{c.medium || "100% English"}</p>
                            </div>
                          </td>

                          {/* Universities Count */}
                          <td className="py-4 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCountryUni(c.country);
                                setActiveTab("universities");
                              }}
                              className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs border border-slate-200 transition-colors cursor-pointer"
                              title={`View ${uniCount} universities in ${c.country}`}
                            >
                              <Building2 className="w-3 h-3 text-slate-500" />
                              <span>{uniCount} Unis</span>
                            </button>
                          </td>

                          {/* Active Status */}
                          <td className="py-4 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleCountryActive(c)}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center space-x-1 cursor-pointer transition-colors ${
                                c.isActive !== false
                                  ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                  : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  c.isActive !== false ? "bg-emerald-500" : "bg-slate-400"
                                }`}
                              />
                              <span>{c.isActive !== false ? "Active" : "Hidden"}</span>
                            </button>
                          </td>

                          {/* Actions */}
                          <td className="py-4 px-4 text-right">
                            <div className="flex items-center justify-end space-x-1.5">
                              <Link
                                href={`/${c.slug}`}
                                target="_blank"
                                title="Preview Page"
                                className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </Link>

                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCountry(c);
                                  setIsCountryModalOpen(true);
                                }}
                                title="Edit Country"
                                className="p-2 text-slate-600 hover:text-[#002147] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteCountry(c._id, c.country)}
                                title="Delete Country"
                                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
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
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: PARTNER UNIVERSITIES CRUD */}
      {/* ========================================================================= */}
      {activeTab === "universities" && (
        <div className="space-y-6">
          {/* Universities Filters & Controls */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search university name, city, country..."
                  value={uniSearch}
                  onChange={(e) => setUniSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Country Filter Dropdown */}
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0 flex items-center space-x-1">
                    <Globe className="w-3.5 h-3.5 text-slate-400" />
                    <span>Country:</span>
                  </span>
                  <select
                    value={selectedCountryUni}
                    onChange={(e) => setSelectedCountryUni(e.target.value)}
                    className="px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-800"
                  >
                    <option value="All">All Countries</option>
                    {destinations.map((d) => (
                      <option key={d.country} value={d.country}>
                        {d.flag} {d.country}
                      </option>
                    ))}
                  </select>
                </div>

                {/* City Filter Dropdown */}
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0 flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>City:</span>
                  </span>
                  <select
                    value={selectedCityUni}
                    onChange={(e) => setSelectedCityUni(e.target.value)}
                    className="px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-800"
                  >
                    <option value="All">All Cities</option>
                    {cities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>

                {/* View Mode Toggle */}
                <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      viewMode === "list" ? "bg-[#002147] text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
                    }`}
                    title="List View"
                  >
                    <LayoutList className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      viewMode === "grid" ? "bg-[#002147] text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
                    }`}
                    title="Grid View"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Add University Button */}
                <button
                  onClick={() => {
                    setEditingUniversity(null);
                    setIsUniModalOpen(true);
                  }}
                  className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#003366] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#ffdf00]" />
                  <span>Add University</span>
                </button>
              </div>
            </div>
          </div>

          {/* Universities List / Grid View */}
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-3 bg-white rounded-2xl border border-slate-200">
              <Loader2 className="w-8 h-8 text-[#002147] animate-spin" />
              <p className="text-xs text-slate-500 font-medium">Loading universities...</p>
            </div>
          ) : filteredUniversities.length === 0 ? (
            <div className="py-16 text-center space-y-3 bg-white rounded-2xl border border-slate-200">
              <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-700">No universities match your filters</p>
              <p className="text-xs text-slate-400">Try clearing filters or search query.</p>
              <button
                onClick={() => {
                  setSelectedCountryUni("All");
                  setSelectedCityUni("All");
                  setUniSearch("");
                }}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
              >
                Reset Filters
              </button>
            </div>
          ) : viewMode === "list" ? (
            /* LIST VIEW */
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-3.5 px-4">University</th>
                      <th className="py-3.5 px-4">Country &amp; City</th>
                      <th className="py-3.5 px-4">Annual Fees</th>
                      <th className="py-3.5 px-4">Quota Seats</th>
                      <th className="py-3.5 px-4 text-center">Courses</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                    {filteredUniversities.map((uni) => {
                      const flag = flagMap[uni.country] || "🌐";
                      const uniCoursesCount = uni.courses?.length || 0;
                      const occupancy = uni.totalQuotaSeats > 0 ? Math.round((uni.filledSeats / uni.totalQuotaSeats) * 100) : 0;

                      return (
                        <tr key={uni._id} className="hover:bg-slate-50/80 transition-colors group">
                          {/* University details */}
                          <td className="py-4 px-4">
                            <div className="flex items-center space-x-3">
                              <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                                <Image
                                  src={uni.imageUrl || "/images/campus.webp"}
                                  alt={uni.name}
                                  fill
                                  unoptimized
                                  sizes="48px"
                                  className="object-cover"
                                />
                              </div>
                              <div>
                                <h3 className="font-extrabold text-slate-900 group-hover:text-blue-700 transition-colors">
                                  {uni.name}
                                </h3>
                                {uni.websiteUrl && (
                                  <a
                                    href={uni.websiteUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center space-x-1 text-blue-600 hover:text-blue-800 text-[10px] font-mono mt-0.5 hover:underline"
                                  >
                                    <span>Official Website</span>
                                    <ExternalLink className="w-2.5 h-2.5" />
                                  </a>
                                )}
                                <div className="flex items-center space-x-2 mt-0.5 text-[11px] text-slate-500">
                                  <span>Est. {uni.establishedYear || "N/A"}</span>
                                  <span>•</span>
                                  {uni.nmcApproved && (
                                    <span className="text-emerald-700 font-semibold">NMC Approved</span>
                                  )}
                                  {uni.indianMessAvailable && (
                                    <>
                                      <span>•</span>
                                      <span className="text-amber-700 font-semibold">Indian Mess</span>
                                    </>
                                  )}
                                </div>
                              {/* Quick University Logo Preview + 1-Click Upload */}
                              <div className="flex items-center space-x-2 mt-1.5">
                                {uni.logoUrl && (
                                  <div className="w-7 h-7 rounded-lg bg-white border border-slate-200 p-0.5 flex items-center justify-center shrink-0">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={uni.logoUrl}
                                      alt={`${uni.name} logo`}
                                      className="w-full h-full object-contain"
                                    />
                                  </div>
                                )}
                                <label className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-blue-50 hover:bg-blue-100 text-[#002147] border border-blue-200 text-[10px] font-bold cursor-pointer transition-colors">
                                  {uploadingLogoId === uni._id ? (
                                    <>
                                      <Loader2 className="w-2.5 h-2.5 animate-spin" />
                                      <span>Uploading...</span>
                                    </>
                                  ) : (
                                    <>
                                      <Upload className="w-2.5 h-2.5" />
                                      <span>{uni.logoUrl ? "Change Logo" : "Upload Logo"}</span>
                                    </>
                                  )}
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    disabled={uploadingLogoId !== null}
                                    onChange={(e) => handleQuickLogoUpload(e, uni)}
                                  />
                                </label>
                              </div>
                            </div>
                          </div>
                        </td>

                          {/* Country & City */}
                          <td className="py-4 px-4">
                            <div className="flex items-center space-x-1.5 font-bold text-slate-800">
                              <span>{flag}</span>
                              <span>{uni.country}</span>
                            </div>
                            <div className="text-[11px] text-slate-500 flex items-center space-x-1 mt-0.5">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              <span>{uni.city}</span>
                            </div>
                          </td>

                          {/* Annual Fees */}
                          <td className="py-4 px-4">
                            <div className="font-extrabold text-slate-900">
                              {uni.tuitionFeePerYear || "N/A"}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              Hostel: {uni.hostelFeePerYear || "N/A"}
                            </div>
                          </td>

                          {/* Quota Seats */}
                          <td className="py-4 px-4 min-w-[150px]">
                            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-800 mb-1">
                              <span>{uni.filledSeats} / {uni.totalQuotaSeats}</span>
                              <span className="text-slate-500">{occupancy}%</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                              <div
                                className="bg-emerald-500 h-1.5 rounded-full"
                                style={{ width: `${Math.min(occupancy, 100)}%` }}
                              />
                            </div>
                          </td>

                          {/* Courses Badge & Quick Manager */}
                          <td className="py-4 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                setManagingCoursesUni(uni);
                                setIsManageCoursesModalOpen(true);
                              }}
                              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 font-extrabold text-xs border border-amber-200 transition-colors cursor-pointer shadow-2xs"
                              title="Manage individual courses of this university"
                            >
                              <BookOpen className="w-3.5 h-3.5 text-amber-600" />
                              <span>{uniCoursesCount} Courses</span>
                            </button>
                          </td>

                          {/* Actions */}
                          <td className="py-4 px-4 text-right">
                            <div className="flex items-center justify-end space-x-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingUniversity(uni);
                                  setIsUniModalOpen(true);
                                }}
                                title="Edit University"
                                className="p-2 text-slate-600 hover:text-[#002147] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteUniversity(uni._id, uni.name)}
                                title="Delete University"
                                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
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
            </div>
          ) : (
            /* GRID VIEW */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredUniversities.map((uni) => {
                const flag = flagMap[uni.country] || "🌐";
                const uniCoursesCount = uni.courses?.length || 0;
                const occupancy = uni.totalQuotaSeats > 0 ? Math.round((uni.filledSeats / uni.totalQuotaSeats) * 100) : 0;

                return (
                  <div
                    key={uni._id}
                    className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {/* Image header */}
                      <div className="relative h-44 w-full bg-slate-100">
                        <Image
                          src={uni.imageUrl || "/images/campus.webp"}
                          alt={uni.name}
                          fill
                          unoptimized
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover"
                        />
                        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-extrabold text-slate-900 shadow-sm flex items-center space-x-1">
                          <span>{flag}</span>
                          <span>{uni.city}, {uni.country}</span>
                        </div>
                        {uni.nmcApproved && (
                          <div className="absolute top-3 right-3 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">
                            NMC Approved
                          </div>
                        )}
                        {uni.logoUrl && (
                          <div className="absolute bottom-3 right-3 w-12 h-12 rounded-xl bg-white/95 border border-slate-200 shadow-md p-1.5 flex items-center justify-center">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={uni.logoUrl}
                              alt={`${uni.name} logo`}
                              className="w-full h-full object-contain"
                            />
                          </div>
                        )}
                      </div>

                      <div className="p-5 space-y-3">
                        <h3 className="font-extrabold text-slate-900 text-sm leading-snug line-clamp-2">
                          {uni.name}
                        </h3>
                        {uni.websiteUrl && (
                          <a
                            href={uni.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-1 text-blue-600 hover:text-blue-800 text-[11px] font-mono hover:underline"
                          >
                            <span>Official Website</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}

                        <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                          <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                            <span className="text-[10px] text-slate-400 block font-semibold">Tuition / Year</span>
                            <span className="font-black text-slate-900">{uni.tuitionFeePerYear}</span>
                          </div>
                          <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                            <span className="text-[10px] text-slate-400 block font-semibold">Hostel / Year</span>
                            <span className="font-bold text-slate-700">{uni.hostelFeePerYear}</span>
                          </div>
                        </div>

                        {/* Quota Progress */}
                        <div className="pt-1">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700 mb-1">
                            <span>Quota: {uni.filledSeats} / {uni.totalQuotaSeats} Seats</span>
                            <span className="text-slate-500">{occupancy}%</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                            <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${Math.min(occupancy, 100)}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setManagingCoursesUni(uni);
                            setIsManageCoursesModalOpen(true);
                          }}
                          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 font-extrabold text-xs border border-amber-200 transition-colors cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5 text-amber-600" />
                          <span>{uniCoursesCount} Courses</span>
                        </button>

                        <label className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#002147] font-bold text-xs border border-blue-200 transition-colors cursor-pointer">
                          {uploadingLogoId === uni._id ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Uploading...</span>
                            </>
                          ) : (
                            <>
                              <Upload className="w-3.5 h-3.5" />
                              <span>{uni.logoUrl ? "Change Logo" : "Upload Logo"}</span>
                            </>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={uploadingLogoId !== null}
                            onChange={(e) => handleQuickLogoUpload(e, uni)}
                          />
                        </label>
                      </div>

                      <div className="flex items-center space-x-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingUniversity(uni);
                            setIsUniModalOpen(true);
                          }}
                          className="p-2 text-slate-600 hover:text-[#002147] hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteUniversity(uni._id, uni.name)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-colors cursor-pointer"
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
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: COURSES & PROGRAMS CRUD */}
      {/* ========================================================================= */}
      {activeTab === "courses" && (
        <div className="space-y-6">
          {/* Courses Filters & Search */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search course name, degree code, university, city..."
                  value={courseSearch}
                  onChange={(e) => setCourseSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Filter by Country */}
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0 flex items-center space-x-1">
                    <Globe className="w-3.5 h-3.5 text-slate-400" />
                    <span>Country:</span>
                  </span>
                  <select
                    value={selectedCountryCourse}
                    onChange={(e) => {
                      setSelectedCountryCourse(e.target.value);
                      setSelectedUniversityCourse("All");
                    }}
                    className="px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-800"
                  >
                    <option value="All">All Countries</option>
                    {destinations.map((d) => (
                      <option key={d.country} value={d.country}>
                        {d.flag} {d.country}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Filter by University */}
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0 flex items-center space-x-1">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>University:</span>
                  </span>
                  <select
                    value={selectedUniversityCourse}
                    onChange={(e) => setSelectedUniversityCourse(e.target.value)}
                    className="max-w-[220px] truncate px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-800"
                  >
                    <option value="All">All Universities</option>
                    {universities
                      .filter((u) => selectedCountryCourse === "All" || u.country === selectedCountryCourse)
                      .map((u) => (
                        <option key={u._id} value={u._id}>
                          {u.name}
                        </option>
                      ))}
                  </select>
                </div>

                {/* Add Course Button */}
                <button
                  type="button"
                  onClick={() => {
                    setEditingCourse(null);
                    setCourseDefaultUniId(
                      selectedUniversityCourse !== "All"
                        ? selectedUniversityCourse
                        : universities[0]?._id
                    );
                    setIsCourseModalOpen(true);
                  }}
                  className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#003366] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#ffdf00]" />
                  <span>Add Course</span>
                </button>
              </div>
            </div>
          </div>

          {/* Courses Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center space-x-2">
                <BookOpen className="w-4 h-4 text-amber-600" />
                <h2 className="text-sm font-extrabold text-slate-900">
                  Affiliated Medical Programs &amp; Courses ({filteredCourses.length})
                </h2>
              </div>
              <span className="text-[11px] text-slate-500">
                Directly synchronized with website Search &amp; Country Landing Pages
              </span>
            </div>

            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center space-y-3">
                <Loader2 className="w-8 h-8 text-[#002147] animate-spin" />
                <p className="text-xs text-slate-500 font-medium">Loading courses...</p>
              </div>
            ) : filteredCourses.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-slate-700">No courses match your criteria</p>
                <p className="text-xs text-slate-400">Add a course or adjust filters.</p>
                <button
                  onClick={() => {
                    setEditingCourse(null);
                    setCourseDefaultUniId(universities[0]?._id);
                    setIsCourseModalOpen(true);
                  }}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#002147] text-white text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5 text-[#ffdf00]" />
                  <span>Add New Course</span>
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-3.5 px-4">Program &amp; Degree</th>
                      <th className="py-3.5 px-4">University &amp; Country</th>
                      <th className="py-3.5 px-4">Tuition Fee</th>
                      <th className="py-3.5 px-4">Duration &amp; Medium</th>
                      <th className="py-3.5 px-4">Seats &amp; Intake</th>
                      <th className="py-3.5 px-4 text-center">Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                    {filteredCourses.map((c) => {
                      return (
                        <tr key={c._id || `${c.universityId}-${c.name}`} className="hover:bg-slate-50/80 transition-colors group">
                          {/* Program & Degree */}
                          <td className="py-4 px-4">
                            <div className="flex items-center space-x-2.5">
                              <span className="w-8 h-8 rounded-lg bg-amber-100 text-amber-900 font-black text-xs flex items-center justify-center shrink-0 border border-amber-200">
                                {c.code || "MD"}
                              </span>
                              <div>
                                <h3 className="font-extrabold text-slate-900 group-hover:text-blue-700 transition-colors">
                                  {c.name}
                                </h3>
                                <p className="text-[11px] text-slate-500 mt-0.5">{c.degree}</p>
                              </div>
                            </div>
                          </td>

                          {/* University & Country */}
                          <td className="py-4 px-4">
                            <div className="font-bold text-slate-900 flex items-center space-x-1.5">
                              <span>{c.countryFlag || "🌐"}</span>
                              <span>{c.universityName}</span>
                            </div>
                            <div className="text-[11px] text-slate-500 flex items-center space-x-1 mt-0.5">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              <span>{c.city}, {c.country}</span>
                            </div>
                          </td>

                          {/* Tuition Fee */}
                          <td className="py-4 px-4">
                            <div className="font-extrabold text-slate-900">{c.tuitionFeePerYear}</div>
                            {c.hostelFeePerYear && (
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                Hostel: {c.hostelFeePerYear}
                              </div>
                            )}
                          </td>

                          {/* Duration & Medium */}
                          <td className="py-4 px-4">
                            <div className="space-y-0.5 text-[11px]">
                              <p className="font-semibold text-slate-800 flex items-center space-x-1">
                                <Clock className="w-3 h-3 text-slate-400" />
                                <span>{c.duration}</span>
                              </p>
                              <p className="text-slate-500">{c.medium}</p>
                            </div>
                          </td>

                          {/* Seats & Intake */}
                          <td className="py-4 px-4">
                            <div className="space-y-0.5 text-[11px]">
                              <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200 inline-block">
                                {c.seats} Quota Seats
                              </span>
                              <p className="text-slate-500">{c.intake}</p>
                            </div>
                          </td>

                          {/* Status */}
                          <td className="py-4 px-4 text-center">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center space-x-1 ${
                                c.isActive !== false
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-slate-200 text-slate-600"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  c.isActive !== false ? "bg-emerald-500" : "bg-slate-400"
                                }`}
                              />
                              <span>{c.isActive !== false ? "Active" : "Closed"}</span>
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="py-4 px-4 text-right">
                            <div className="flex items-center justify-end space-x-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCourse(c);
                                  setCourseDefaultUniId(c.universityId);
                                  setIsCourseModalOpen(true);
                                }}
                                title="Edit Course"
                                className="p-2 text-slate-600 hover:text-[#002147] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteCourse(c)}
                                title="Delete Course"
                                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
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
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODALS */}
      {/* ========================================================================= */}

      {/* 1. Country Destination Modal (Add / Edit) */}
      <CountryModal
        isOpen={isCountryModalOpen}
        onClose={() => setIsCountryModalOpen(false)}
        initialData={editingCountry}
        onSaved={() => {
          setIsCountryModalOpen(false);
          showToast(editingCountry ? "Country updated successfully!" : "New country created successfully!");
          loadAllData();
        }}
      />

      {/* 2. University Modal (Add / Edit) */}
      <NewUniversityModal
        isOpen={isUniModalOpen}
        onClose={() => setIsUniModalOpen(false)}
        initialData={editingUniversity}
        onSaved={() => {
          setIsUniModalOpen(false);
          showToast(editingUniversity ? "University updated successfully!" : "New university added successfully!");
          loadAllData();
        }}
      />

      {/* 3. Manage University Courses Modal */}
      <ManageCoursesModal
        isOpen={isManageCoursesModalOpen}
        onClose={() => setIsManageCoursesModalOpen(false)}
        university={managingCoursesUni}
        onUpdated={() => {
          loadAllData();
        }}
      />

      {/* 4. Global Course Modal (Add / Edit) */}
      <CourseModal
        isOpen={isCourseModalOpen}
        onClose={() => setIsCourseModalOpen(false)}
        initialData={editingCourse}
        universities={universities.map((u) => ({
          _id: u._id,
          name: u.name,
          country: u.country,
          city: u.city,
        }))}
        defaultUniversityId={courseDefaultUniId}
        onSaved={() => {
          setIsCourseModalOpen(false);
          showToast(editingCourse ? "Course updated successfully!" : "New course added successfully!");
          loadAllData();
        }}
      />
    </div>
  );
}
