"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users,
  GraduationCap,
  Globe,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Search,
  Plus,
  Phone,
  MessageSquare,
  Trash2,
  ExternalLink,
  TrendingUp,
  Award,
  Clock,
  ArrowUpRight,
  RefreshCw,
  Download,
  ChevronDown,
  Building2,
  Calendar,
  Sparkles,
  ChevronRight,
  Filter,
  Check,
  UserCheck,
  Zap,
  RotateCcw,
} from "lucide-react";
import NewLeadModal from "@/components/admin/NewLeadModal";
import ConvertLeadModal from "@/components/admin/ConvertLeadModal";
import { FunnelStage } from "@/models/StudentLead";
import { useDestinations } from "@/hooks/useDestinations";

interface ClientLead {
  _id: string;
  fullName: string;
  phone: string;
  email?: string;
  state: string;
  city: string;
  neetScore: number;
  pcbPercentage: number;
  targetCountry: string;
  targetUniversity: string;
  intakeYear: string;
  stage: FunnelStage;
  counselor: string;
  passportStatus: "Available" | "Applied" | "Not Applied";
  budget?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface LeadStats {
  total: number;
  stages: {
    newInquiry: number;
    counseling: number;
    docsVerified: number;
    admissionLetter: number;
    visaIssued: number;
    enrolled: number;
    closedLost: number;
  };
  countries: Record<string, number>;
  visasAndAdmissions: number;
  activePipeline: number;
}

const DESTINATION_QUOTAS = [
  {
    country: "Uzbekistan",
    flag: "🇺🇿",
    topUni: "Samarkand State & Tashkent Med",
    totalQuota: 730,
    filledQuota: 577,
    avgFees: "$3,400/yr (₹2.8L)",
    slug: "mbbs-in-uzbekistan",
    accent: "bg-blue-600",
    badge: "Most Popular",
  },
  {
    country: "Mongolia",
    flag: "🇲🇳",
    topUni: "Mongolian National & Ikh Zasag",
    totalQuota: 270,
    filledQuota: 145,
    avgFees: "$3,350/yr (₹2.75L)",
    slug: "mbbs-in-mongolia",
    accent: "bg-amber-600",
    badge: "Emerging Medical Hub",
  },
  {
    country: "Philippines",
    flag: "🇵🇭",
    topUni: "AMA School of Medicine",
    totalQuota: 150,
    filledQuota: 120,
    avgFees: "$3,400/yr (₹2.8L)",
    slug: "mbbs-in-philippines",
    accent: "bg-emerald-600",
    badge: "US Curriculum",
  },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const { destinations: activeDestinations } = useDestinations();
  const [leads, setLeads] = useState<ClientLead[]>([]);
  const [stats, setStats] = useState<LeadStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [convertingLead, setConvertingLead] = useState<ClientLead | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [cacheMenuOpen, setCacheMenuOpen] = useState(false);
  const [clearingCache, setClearingCache] = useState<string | null>(null);
  const cacheMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (cacheMenuRef.current && !cacheMenuRef.current.contains(e.target as Node)) {
        setCacheMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const handleClearCache = async (scope: "all" | "cms" | "universities" | "resources" | "browser") => {
    setClearingCache(scope);
    try {
      if (scope === "browser") {
        if (typeof window !== "undefined") {
          window.sessionStorage.clear();
          if ("caches" in window) {
            const keys = await window.caches.keys();
            await Promise.all(keys.map((k) => window.caches.delete(k)));
          }
        }
        router.refresh();
        showToast("Browser & React router cache cleared!");
        setCacheMenuOpen(false);
        return;
      }

      const res = await fetch("/api/admin/clear-cache", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scope }),
      });
      const data = await res.json();
      if (data.success) {
        if (scope === "all" && typeof window !== "undefined") {
          window.sessionStorage.clear();
        }
        router.refresh();
        showToast(data.message || "Cache cleared successfully!");
        setCacheMenuOpen(false);
      } else {
        showToast(data.error || "Failed to clear cache.");
      }
    } catch {
      showToast("Error clearing cache.");
    } finally {
      setClearingCache(null);
    }
  };

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("All");
  const [selectedStage, setSelectedStage] = useState("All");

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/leads");
      if (res.ok) {
        const data = await res.json();
        setLeads(data.leads || []);
        setStats(data.stats || null);
      }
    } catch (err) {
      console.error("Failed to fetch leads:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleStageChange = async (leadId: string, newStage: FunnelStage) => {
    try {
      const res = await fetch("/api/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: leadId, stage: newStage }),
      });
      if (res.ok) {
        showToast(`Lead moved to "${newStage}" stage!`);
        fetchLeads();
      }
    } catch (err) {
      console.error("Failed to update stage:", err);
    }
  };

  const handleDeleteLead = async (leadId: string, name: string) => {
    if (!confirm(`Are you sure you want to delete applicant "${name}"?`)) return;
    try {
      const res = await fetch(`/api/leads?id=${leadId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast(`Applicant "${name}" deleted.`);
        fetchLeads();
      }
    } catch (err) {
      console.error("Failed to delete lead:", err);
    }
  };

  // Filtered Leads
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const matchCountry =
        selectedCountry === "All" || lead.targetCountry === selectedCountry;
      const matchStage =
        selectedStage === "All" || lead.stage === selectedStage;
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        lead.fullName.toLowerCase().includes(q) ||
        lead.phone.toLowerCase().includes(q) ||
        lead.city.toLowerCase().includes(q) ||
        lead.state.toLowerCase().includes(q) ||
        lead.targetUniversity.toLowerCase().includes(q);

      return matchCountry && matchStage && matchSearch;
    });
  }, [leads, selectedCountry, selectedStage, searchQuery]);

  const exportCSV = () => {
    if (leads.length === 0) return;
    const headers = [
      "Full Name",
      "Phone",
      "Email",
      "State",
      "City",
      "NEET Score",
      "PCB %",
      "Target Country",
      "Target University",
      "Stage",
      "Counselor",
      "Passport Status",
      "Budget",
      "Notes",
    ];
    const rows = leads.map((l) => [
      `"${l.fullName}"`,
      `"${l.phone}"`,
      `"${l.email || ""}"`,
      `"${l.state}"`,
      `"${l.city}"`,
      l.neetScore,
      l.pcbPercentage,
      `"${l.targetCountry}"`,
      `"${l.targetUniversity}"`,
      `"${l.stage}"`,
      `"${l.counselor}"`,
      `"${l.passportStatus}"`,
      `"${l.budget || ""}"`,
      `"${(l.notes || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Rare_Abroad_MBBS_Leads_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Leads data exported to CSV successfully.");
  };

  const funnelStages: {
    key: FunnelStage;
    step: number;
    label: string;
    count: number;
    activeColor: string;
  }[] = [
    {
      key: "New Inquiry",
      step: 1,
      label: "New Inquiry",
      count: stats?.stages.newInquiry || 0,
      activeColor: "bg-blue-600 text-white",
    },
    {
      key: "Counseling",
      step: 2,
      label: "Counseling",
      count: stats?.stages.counseling || 0,
      activeColor: "bg-amber-600 text-white",
    },
    {
      key: "Docs Verified",
      step: 3,
      label: "Docs & Apostille",
      count: stats?.stages.docsVerified || 0,
      activeColor: "bg-purple-600 text-white",
    },
    {
      key: "Admission Letter",
      step: 4,
      label: "Admission Letter",
      count: stats?.stages.admissionLetter || 0,
      activeColor: "bg-indigo-600 text-white",
    },
    {
      key: "Visa Issued",
      step: 5,
      label: "Visa Stamped",
      count: stats?.stages.visaIssued || 0,
      activeColor: "bg-emerald-600 text-white",
    },
    {
      key: "Enrolled",
      step: 6,
      label: "Enrolled & Fly Out",
      count: stats?.stages.enrolled || 0,
      activeColor: "bg-teal-600 text-white",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#002147] text-white px-5 py-3 rounded-xl shadow-2xl border border-white/10 flex items-center space-x-2.5 text-xs font-semibold animate-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Oxford Royal Navy Executive Hero Card */}
      <div className="relative rounded-2xl bg-gradient-to-r from-[#002147] via-[#082a54] to-[#001733] text-white p-6 sm:p-8 shadow-sm border border-[#002147]">
        {/* Subtle geometric pattern overlay */}
        <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-10" />
          <div className="absolute -top-12 -right-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-2xl" />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#ffdf00]/15 text-[#ffdf00] border border-[#ffdf00]/30 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-[#ffdf00]" />
                <span>Executive Operations Center</span>
              </span>
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium bg-white/10 text-slate-200 border border-white/15">
                <span>Session: Fall 2026-2027</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Overseas Medical Admissions & CRM Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Direct student enrollment tracker, official university quota manager, and visa documentation pipeline across Uzbekistan, Mongolia &amp; the Philippines.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-300">
              <span className="flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>NMC (MCI) & WHO Recognized</span>
              </span>
              <span className="flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-sky-400" />
                <span>Direct University Quotas</span>
              </span>
              <span className="flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>100% Indian Mess & English Medium</span>
              </span>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={fetchLeads}
              disabled={loading}
              title="Refresh CRM Data"
              className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all border border-white/15 cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin text-[#ffdf00]" : ""}`}
              />
            </button>

            {/* Compact Clear Cache Control */}
            <div className="relative" ref={cacheMenuRef}>
              <button
                type="button"
                onClick={() => setCacheMenuOpen((v) => !v)}
                disabled={!!clearingCache}
                title="Clear Next.js & Browser Cache"
                className="inline-flex items-center space-x-1.5 px-3.5 py-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 text-xs font-bold transition-all border border-emerald-400/30 cursor-pointer shadow-xs"
              >
                {clearingCache ? (
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-300" />
                ) : (
                  <Zap className="w-4 h-4 text-emerald-300" />
                )}
                <span>Clear Cache</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${cacheMenuOpen ? "rotate-180" : ""}`} />
              </button>

              {cacheMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl bg-white text-slate-800 shadow-xl border border-slate-200 py-1.5 z-40">
                  <div className="px-3 py-1.5 border-b border-slate-100">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Quick Cache Purge
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleClearCache("all")}
                    className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-emerald-50 hover:text-emerald-700 flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Zap className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Clear All Site Cache</span>
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 font-bold">
                      Full
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleClearCache("cms")}
                    className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-blue-500" />
                    <span>Homepage, Banners &amp; FAQs</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleClearCache("universities")}
                    className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                  >
                    <Building2 className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Universities &amp; Countries</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleClearCache("resources")}
                    className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Blogs, Events &amp; Gallery</span>
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    type="button"
                    onClick={() => handleClearCache("browser")}
                    className="w-full text-left px-3 py-2 text-xs text-slate-600 hover:bg-rose-50 hover:text-rose-700 flex items-center gap-2 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                    <span>Clear Browser &amp; Router Cache</span>
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={exportCSV}
              className="inline-flex items-center space-x-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all border border-white/15 cursor-pointer shadow-xs"
            >
              <Download className="w-4 h-4 text-slate-300" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center space-x-2 px-5 py-3 rounded-xl bg-[#ffdf00] hover:bg-[#ffe633] text-slate-950 text-xs font-extrabold shadow-md shadow-[#ffdf00]/20 transition-all cursor-pointer hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4 text-slate-950 stroke-[3]" />
              <span>Add Student Lead</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. 4 Executive KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#002147]" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Applicants
            </span>
            <div className="w-10 h-10 rounded-xl bg-[#002147]/5 text-[#002147] flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-black text-slate-900 tracking-tight">
              {stats?.total || leads.length}
            </span>
            <span className="inline-flex items-center text-xs font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md">
              <TrendingUp className="w-3 h-3 mr-0.5" />
              +18.4%
            </span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>Verified Phone & City</span>
            <span className="font-semibold text-slate-700">12 Indian States</span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Active in Pipeline
            </span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-black text-slate-900 tracking-tight">
              {stats?.activePipeline || 0}
            </span>
            <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
              In Progress
            </span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>Counseling & Evaluation</span>
            <span className="font-semibold text-slate-700">Docs Verified</span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Visas & Admissions
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-black text-emerald-700 tracking-tight">
              {stats?.visasAndAdmissions || 0}
            </span>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
              98.2% Visa Rate
            </span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>Admission Letters Issued</span>
            <span className="font-semibold text-slate-700">Visas Stamped</span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-1 bg-purple-600" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Partner Quota Seats
            </span>
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              <Building2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-black text-slate-900 tracking-tight">
              1,115
            </span>
            <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
              79.4% Filled
            </span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>42 Govt Universities</span>
            <span className="font-semibold text-slate-700">7 Countries</span>
          </div>
        </div>
      </div>

      {/* 3. 6-Stage Overseas MBBS Funnel Visualizer */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-[#002147]" />
              <span>Overseas MBBS Admissions Funnel</span>
            </h2>
            <p className="text-xs text-slate-500">
              Interactive applicant pipeline — click any stage to filter student records below.
            </p>
          </div>
          {selectedStage !== "All" && (
            <button
              onClick={() => setSelectedStage("All")}
              className="text-xs font-bold text-[#002147] hover:underline self-start sm:self-auto cursor-pointer"
            >
              Reset Stage Filter (Show All)
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {funnelStages.map((stage) => {
            const isSelected = selectedStage === stage.key;
            return (
              <button
                key={stage.key}
                onClick={() =>
                  setSelectedStage(isSelected ? "All" : stage.key)
                }
                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer relative ${
                  isSelected
                    ? "bg-[#002147] text-white border-[#002147] shadow-sm ring-2 ring-[#002147]/20"
                    : "bg-slate-50/75 border-slate-200/80 hover:bg-white hover:border-slate-300 hover:shadow-xs"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-slate-200/80 text-slate-600"
                    }`}
                  >
                    Step {stage.step}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#ffdf00]" />}
                </div>

                <p
                  className={`text-xs font-bold truncate ${
                    isSelected ? "text-white" : "text-slate-800"
                  }`}
                >
                  {stage.label}
                </p>

                <div className="mt-2 flex items-baseline justify-between">
                  <span
                    className={`text-2xl font-black ${
                      isSelected ? "text-white" : "text-slate-900"
                    }`}
                  >
                    {stage.count}
                  </span>
                  <span
                    className={`text-[11px] font-medium ${
                      isSelected ? "text-slate-300" : "text-slate-400"
                    }`}
                  >
                    {leads.length > 0
                      ? `${Math.round((stage.count / leads.length) * 100)}%`
                      : "0%"}
                  </span>
                </div>

                {/* Progress Mini Bar */}
                <div
                  className={`w-full h-1.5 rounded-full mt-2.5 overflow-hidden ${
                    isSelected ? "bg-white/20" : "bg-slate-200"
                  }`}
                >
                  <div
                    className={`h-full rounded-full ${
                      isSelected ? "bg-[#ffdf00]" : "bg-[#002147]"
                    }`}
                    style={{
                      width: `${
                        leads.length > 0
                          ? Math.min(
                              100,
                              Math.round((stage.count / leads.length) * 100)
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Destination Quota & Seat Matrix (Hidden per user request) */}
      {false && (
        <div id="quotas" className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight flex items-center space-x-2">
                <Globe className="w-4 h-4 text-[#002147]" />
                <span>Destination Quota Allocation & Seat Matrix</span>
              </h2>
              <p className="text-xs text-slate-500">
                Real-time seat distribution across all 7 partner abroad destinations for Indian students.
              </p>
            </div>
            <div className="flex items-center space-x-2.5">
              <Link
                href="/admin/universities"
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#002147] hover:bg-[#0c2e59] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#ffdf00]" />
                <span>Manage & Add Universities</span>
              </Link>
              <span className="hidden sm:inline-flex text-xs font-bold text-[#002147] bg-[#002147]/5 px-2.5 py-1 rounded-md border border-[#002147]/10">
                1,115 Seats (869 Filled)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {DESTINATION_QUOTAS.map((dest) => {
              const percent = Math.round(
                (dest.filledQuota / dest.totalQuota) * 100
              );
              const seatsLeft = dest.totalQuota - dest.filledQuota;
              const isCountrySelected = selectedCountry === dest.country;

              return (
                <div
                  key={dest.country}
                  className={`p-4 rounded-xl border transition-all ${
                    isCountrySelected
                      ? "bg-[#002147]/5 border-[#002147] shadow-xs"
                      : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{dest.flag}</span>
                      <h3 className="text-sm font-bold text-slate-900">
                        {dest.country}
                      </h3>
                    </div>
                    <span className="text-[10px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                      {dest.badge}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 line-clamp-1 mb-3">
                    {dest.topUni}
                  </p>

                  <div className="space-y-1.5 text-xs mb-3">
                    <div className="flex justify-between text-slate-600">
                      <span>Seats Filled:</span>
                      <span className="font-bold text-slate-900">
                        {dest.filledQuota} / {dest.totalQuota} ({percent}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${dest.accent}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] pt-0.5">
                      <span className="text-slate-500">
                        Tuition: <strong className="text-slate-800">{dest.avgFees}</strong>
                      </span>
                      <span className="font-bold text-emerald-600">
                        {seatsLeft} Seats Left
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <button
                      onClick={() =>
                        setSelectedCountry(
                          isCountrySelected ? "All" : dest.country
                        )
                      }
                      className="font-bold text-[#002147] hover:underline cursor-pointer"
                    >
                      {isCountrySelected ? "Showing in CRM ✓" : "Filter Leads →"}
                    </button>
                    <Link
                      href={`/${dest.slug}`}
                      target="_blank"
                      className="text-slate-400 hover:text-slate-700 inline-flex items-center space-x-1"
                    >
                      <span>Page</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. Urgent Intake Notices & Deadlines Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-[#002147] to-slate-900 text-white shadow-xs border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0 border border-amber-500/30">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  Operational Intake Deadlines
                </span>
                <span className="text-[10px] bg-red-500/30 text-red-200 px-2 py-0.5 rounded-full border border-red-500/40 font-semibold">
                  Urgent Notice
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 mt-1">
                • <strong>Uzbekistan &amp; Mongolia:</strong> Ministry of Higher Education invitation telex codes &amp; official university seats open for the upcoming intake. Ensure all student passports &amp; MEA apostilles are uploaded.
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                • <strong>Philippines Medical Desk:</strong> BS-MD direct admission and NMAT guidance active for Manila campuses.
              </p>
            </div>
          </div>
          <div className="shrink-0 flex items-center space-x-2">
            <Link
              href="/admin/blogs"
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white border border-white/20 transition-colors"
            >
              <span>Manage Blogs</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/admin/banners"
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white border border-white/20 transition-colors"
            >
              <span>Hero Banners</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* 6. Student Leads CRM Database */}
      <div id="leads" className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        {/* Table Header & Interactive Filter Bar */}
        <div className="p-5 sm:p-6 border-b border-slate-200 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  Student Leads CRM Database
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#002147]/5 text-[#002147] border border-[#002147]/10">
                  {filteredLeads.length} Students
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage inquiries, evaluate NEET eligibility, change stage, and chat directly via WhatsApp.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative min-w-[260px] sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search student, mobile, city, university..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] transition-all text-slate-900"
              />
            </div>
          </div>

          {/* Destination Tab Pills */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1 flex items-center space-x-1">
              <Filter className="w-3 h-3" />
              <span>Country:</span>
            </span>

            {[
              { id: "All", label: "All Destinations" },
              ...activeDestinations.map((d) => ({
                id: d.country,
                label: `${d.flag ? d.flag + " " : ""}${d.country}`,
              })),
            ].map((tab) => {
              const active = selectedCountry === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedCountry(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-all cursor-pointer ${
                    active
                      ? "bg-[#002147] text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}

            {(selectedCountry !== "All" ||
              selectedStage !== "All" ||
              searchQuery) && (
              <button
                onClick={() => {
                  setSelectedCountry("All");
                  setSelectedStage("All");
                  setSearchQuery("");
                }}
                className="text-xs font-bold text-rose-600 hover:underline shrink-0 ml-2 cursor-pointer"
              >
                Reset All Filters
              </button>
            )}
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3.5">Student Profile</th>
                <th className="px-5 py-3.5">Academic Eligibility</th>
                <th className="px-5 py-3.5">Target Destination & University</th>
                <th className="px-5 py-3.5">Admission Pipeline Stage</th>
                <th className="px-5 py-3.5">Assigned Counselor</th>
                <th className="px-5 py-3.5 text-right">Instant Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#002147]" />
                    <span>Loading student records...</span>
                  </td>
                </tr>
              ) : filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-bold text-slate-700">No student applicants found</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Try adjusting your filters or click "+ Add Student Lead" above.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => {
                  const cleanPhone = lead.phone.replace(/[^0-9]/g, "");
                  const waLink = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                    `Hello ${lead.fullName}, greetings from Rare Education Overseas Admissions. We are following up regarding your MBBS admission application for ${lead.targetCountry}.`
                  )}`;

                  return (
                    <tr
                      key={lead._id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      {/* Student Profile */}
                      <td className="px-5 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-9 h-9 rounded-full bg-[#002147]/10 text-[#002147] font-bold text-xs flex items-center justify-center shrink-0">
                            {lead.fullName.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 text-sm">
                              {lead.fullName}
                            </p>
                            <p className="text-slate-500 text-xs mt-0.5">
                              {lead.phone}
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {lead.city ? `${lead.city}, ` : ""}
                              {lead.state}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Academic Eligibility */}
                      <td className="px-5 py-4">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-1.5">
                            <span className="font-bold text-slate-800">
                              NEET: {lead.neetScore > 0 ? `${lead.neetScore}/720` : "Awaited"}
                            </span>
                            {lead.neetScore >= 164 ? (
                              <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                Qualified
                              </span>
                            ) : lead.neetScore > 0 ? (
                              <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-medium bg-amber-100 text-amber-800">
                                General
                              </span>
                            ) : null}
                          </div>
                          <p className="text-[11px] text-slate-500">
                            12th PCB: <strong>{lead.pcbPercentage ? `${lead.pcbPercentage}%` : "N/A"}</strong>
                          </p>
                          <p className="text-[10px] text-slate-400">
                            Passport: <strong className="text-slate-600">{lead.passportStatus}</strong>
                          </p>
                        </div>
                      </td>

                      {/* Target Destination & University */}
                      <td className="px-5 py-4">
                        <div>
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-md text-xs font-bold bg-[#002147]/5 text-[#002147] border border-[#002147]/10">
                            <span>
                              {lead.targetCountry === "Uzbekistan"
                                ? "🇺🇿"
                                : lead.targetCountry === "Mongolia"
                                ? "🇲🇳"
                                : lead.targetCountry === "Russia"
                                ? "🇷🇺"
                                : lead.targetCountry === "Kazakhstan"
                                ? "🇰🇿"
                                : lead.targetCountry === "Kyrgyzstan"
                                ? "🇰🇬"
                                : lead.targetCountry === "Philippines"
                                ? "🇵🇭"
                                : lead.targetCountry === "Georgia"
                                ? "🇬🇪"
                                : lead.targetCountry === "Bangladesh"
                                ? "🇧🇩"
                                : "🌐"}{" "}
                              {lead.targetCountry}
                            </span>
                          </span>
                          <p className="text-xs font-semibold text-slate-800 mt-1 line-clamp-1">
                            {lead.targetUniversity}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Session: {lead.intakeYear}
                          </p>
                        </div>
                      </td>

                      {/* Funnel Stage (Inline Selector) */}
                      <td className="px-5 py-4">
                        <div className="relative inline-block">
                          <select
                            value={lead.stage}
                            onChange={(e) =>
                              handleStageChange(
                                lead._id,
                                e.target.value as FunnelStage
                              )
                            }
                            className={`appearance-none font-bold text-xs py-1.5 pl-3 pr-8 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#002147]/20 cursor-pointer ${
                              lead.stage === "New Inquiry"
                                ? "bg-blue-50 text-blue-700 border-blue-200"
                                : lead.stage === "Counseling"
                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                : lead.stage === "Docs Verified"
                                ? "bg-purple-50 text-purple-700 border-purple-200"
                                : lead.stage === "Admission Letter"
                                ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                                : lead.stage === "Visa Issued"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : lead.stage === "Enrolled"
                                ? "bg-teal-50 text-teal-700 border-teal-200"
                                : "bg-slate-100 text-slate-600 border-slate-200"
                            }`}
                          >
                            <option value="New Inquiry">1. New Inquiry</option>
                            <option value="Counseling">2. Counseling</option>
                            <option value="Docs Verified">3. Docs Verified</option>
                            <option value="Admission Letter">4. Admission Letter</option>
                            <option value="Visa Issued">5. Visa Issued</option>
                            <option value="Enrolled">6. Enrolled</option>
                            <option value="Closed/Lost">Closed/Lost</option>
                          </select>
                          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
                        </div>

                        {lead.notes && (
                          <p className="text-[11px] text-slate-500 mt-1 line-clamp-1 italic max-w-xs">
                            "{lead.notes}"
                          </p>
                        )}
                      </td>

                      {/* Counselor & Budget */}
                      <td className="px-5 py-4">
                        <div>
                          <p className="font-bold text-slate-800 text-xs">
                            {lead.counselor}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Budget: {lead.budget || "₹20 - ₹25 Lakhs"}
                          </p>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          {/* Convert / Enroll to Student Portal */}
                          <button
                            type="button"
                            onClick={() => setConvertingLead(lead)}
                            title="Convert & Enroll in Student Portal"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white border border-emerald-200 text-xs font-bold transition-all cursor-pointer"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span className="hidden xl:inline">Enroll</span>
                          </button>

                          {/* WhatsApp Direct */}
                          <a
                            href={waLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Chat on WhatsApp"
                            className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700 transition-colors"
                          >
                            <MessageSquare className="w-4 h-4" />
                          </a>

                          {/* Call */}
                          <a
                            href={`tel:${lead.phone}`}
                            title="Direct Phone Call"
                            className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 transition-colors"
                          >
                            <Phone className="w-4 h-4" />
                          </a>

                          {/* Delete */}
                          <button
                            onClick={() =>
                              handleDeleteLead(lead._id, lead.fullName)
                            }
                            title="Delete Lead"
                            className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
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

      {/* New Lead Modal */}
      <NewLeadModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onLeadAdded={() => {
          fetchLeads();
          showToast("New student applicant registered successfully!");
        }}
      />

      {/* Convert Lead to Student Portal Modal */}
      <ConvertLeadModal
        isOpen={Boolean(convertingLead)}
        lead={convertingLead}
        onClose={() => setConvertingLead(null)}
        onSuccess={(msg) => {
          fetchLeads();
          showToast(msg);
        }}
      />
    </div>
  );
}
