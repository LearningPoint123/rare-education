"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Users,
  Globe,
  CheckCircle2,
  Loader2,
  Search,
  Plus,
  Phone,
  MessageSquare,
  Trash2,
  ExternalLink,
  ArrowRight,
  ArrowUpRight,
  RefreshCw,
  Download,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Building2,
  Calendar,
  Sparkles,
  Filter,
  Check,
  UserCheck,
  Zap,
  RotateCcw,
  GraduationCap,
  Briefcase,
  BookOpen,
  MessageSquareWarning,
  Inbox,
  Plane,
  Stamp,
  Receipt,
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

interface PortalOverview {
  universitiesTotal: number;
  countriesTotal: number;
  studentsTotal: number;
  hrEmployeesTotal: number;
  complaintStaffTotal: number;
  employeesTotal: number;
  blogsTotal: number;
  enquiriesTotal: number;
  unreadAlerts: number;
  complaintsTotal: number;
  complaintsOpen: number;
  lettersTotal?: number;
  invoicesTotal?: number;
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
  const [overview, setOverview] = useState<PortalOverview | null>(null);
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
  const [leadPage, setLeadPage] = useState(1);
  const [leadsPerPage, setLeadsPerPage] = useState(15);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/leads");
      if (res.ok) {
        const data = await res.json();
        setLeads(data.leads || []);
        setStats(data.stats || null);
        setOverview(data.overview || null);
      }
    } catch (err) {
      console.error("Failed to fetch leads:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/leads");
        if (res.ok && !cancelled) {
          const data = await res.json();
          setLeads(data.leads || []);
          setStats(data.stats || null);
          setOverview(data.overview || null);
        }
      } catch (err) {
        console.error("Failed to fetch leads:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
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

  const totalLeadPages = Math.max(1, Math.ceil(filteredLeads.length / leadsPerPage));
  const safeLeadPage = Math.min(leadPage, totalLeadPages);
  const leadStartIdx = (safeLeadPage - 1) * leadsPerPage;
  const paginatedLeads = filteredLeads.slice(leadStartIdx, leadStartIdx + leadsPerPage);

  const goToLeadPage = (pageNum: number) => {
    const next = Math.max(1, Math.min(pageNum, totalLeadPages));
    setLeadPage(next);
    if (typeof document !== "undefined") {
      document.getElementById("leads")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const exportCSV = () => {
    const listToExport = filteredLeads;
    if (listToExport.length === 0) {
      showToast("No student enquiries available to export.");
      return;
    }

    const csvCell = (val: unknown) => {
      const str = String(val ?? "").replace(/\r?\n/g, " ").trim();
      return `"${str.replace(/"/g, '""')}"`;
    };

    const headers = [
      "Full Name",
      "Phone",
      "Email",
      "State",
      "City",
      "NEET Score",
      "12th PCB %",
      "Target Country",
      "Target University",
      "Intake Session",
      "Pipeline Stage",
      "Assigned Counselor",
      "Passport Status",
      "Budget",
      "Notes / Enquiry Message",
      "Enquiry Date",
    ];

    const rows = listToExport.map((l) => [
      csvCell(l.fullName),
      csvCell(l.phone),
      csvCell(l.email || ""),
      csvCell(l.state),
      csvCell(l.city),
      csvCell(l.neetScore > 0 ? l.neetScore : "Awaited"),
      csvCell(l.pcbPercentage > 0 ? `${l.pcbPercentage}%` : "N/A"),
      csvCell(l.targetCountry),
      csvCell(l.targetUniversity),
      csvCell(l.intakeYear || "2026-2027"),
      csvCell(l.stage),
      csvCell(l.counselor),
      csvCell(l.passportStatus),
      csvCell(l.budget || ""),
      csvCell(l.notes || ""),
      csvCell(
        l.createdAt
          ? new Date(l.createdAt).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : ""
      ),
    ]);

    const csvText = [headers.map(csvCell).join(","), ...rows.map((r) => r.join(","))].join(
      "\r\n"
    );
    const blob = new Blob(["\uFEFF" + csvText], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Rare_Student_Enquiries_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${listToExport.length} student enquiry record(s) to CSV.`);
  };

  const funnelStages: {
    key: FunnelStage;
    step: number;
    label: string;
    count: number;
    activeCardCls: string;
    stepBadgeCls: string;
    barCls: string;
  }[] = [
    {
      key: "New Inquiry",
      step: 1,
      label: "New Inquiry",
      count: stats?.stages.newInquiry || 0,
      activeCardCls: "bg-blue-50/85 border-blue-400 ring-2 ring-blue-500/15 shadow-xs",
      stepBadgeCls: "bg-blue-100/80 text-blue-700 border-blue-200",
      barCls: "bg-blue-600",
    },
    {
      key: "Counseling",
      step: 2,
      label: "Counseling",
      count: stats?.stages.counseling || 0,
      activeCardCls: "bg-amber-50/85 border-amber-400 ring-2 ring-amber-500/15 shadow-xs",
      stepBadgeCls: "bg-amber-100/80 text-amber-700 border-amber-200",
      barCls: "bg-amber-500",
    },
    {
      key: "Docs Verified",
      step: 3,
      label: "Docs & Apostille",
      count: stats?.stages.docsVerified || 0,
      activeCardCls: "bg-purple-50/85 border-purple-400 ring-2 ring-purple-500/15 shadow-xs",
      stepBadgeCls: "bg-purple-100/80 text-purple-700 border-purple-200",
      barCls: "bg-purple-600",
    },
    {
      key: "Admission Letter",
      step: 4,
      label: "Admission Letter",
      count: stats?.stages.admissionLetter || 0,
      activeCardCls: "bg-indigo-50/85 border-indigo-400 ring-2 ring-indigo-500/15 shadow-xs",
      stepBadgeCls: "bg-indigo-100/80 text-indigo-700 border-indigo-200",
      barCls: "bg-indigo-600",
    },
    {
      key: "Visa Issued",
      step: 5,
      label: "Visa Stamped",
      count: stats?.stages.visaIssued || 0,
      activeCardCls: "bg-emerald-50/85 border-emerald-400 ring-2 ring-emerald-500/15 shadow-xs",
      stepBadgeCls: "bg-emerald-100/80 text-emerald-700 border-emerald-200",
      barCls: "bg-emerald-600",
    },
    {
      key: "Enrolled",
      step: 6,
      label: "Enrolled & Fly Out",
      count: stats?.stages.enrolled || 0,
      activeCardCls: "bg-teal-50/85 border-teal-400 ring-2 ring-teal-500/15 shadow-xs",
      stepBadgeCls: "bg-teal-100/80 text-teal-700 border-teal-200",
      barCls: "bg-teal-600",
    },
  ];

  const overviewCards = [
    {
      href: "/admin/universities",
      title: "Partner Universities",
      value: overview ? overview.universitiesTotal : "—",
      pill: overview ? `${overview.countriesTotal} Countries` : "Active",
      pillCls: "text-indigo-600",
      subtitle: "Active MBBS Destinations",
      actionText: "Manage",
      cardCls: "bg-gradient-to-br from-white via-white to-indigo-50/90 border-indigo-200/75 hover:border-indigo-300",
      iconBgCls: "bg-indigo-100/80 text-indigo-600 border-indigo-200/70 group-hover:bg-indigo-200/70",
      waveColor: "#818cf8",
      Icon: Building2,
    },
    {
      href: "/admin/students",
      title: "Total Students",
      value: overview ? overview.studentsTotal : "—",
      pill: "Enrolled",
      pillCls: "text-emerald-600",
      subtitle: "Student Portal Accounts",
      actionText: "View Directory",
      cardCls: "bg-gradient-to-br from-white via-white to-emerald-50/90 border-emerald-200/75 hover:border-emerald-300",
      iconBgCls: "bg-emerald-100/80 text-emerald-600 border-emerald-200/70 group-hover:bg-emerald-200/70",
      waveColor: "#34d399",
      Icon: GraduationCap,
    },
    {
      href: "/admin/employees",
      title: "Total Employees",
      value: overview ? overview.employeesTotal : "—",
      pill: overview
        ? `${overview.hrEmployeesTotal}+${overview.complaintStaffTotal} Staff`
        : "Staff",
      pillCls: "text-sky-600",
      subtitle: "Team & Complaint Desk",
      actionText: "Manage Staff",
      cardCls: "bg-gradient-to-br from-white via-white to-sky-50/90 border-sky-200/75 hover:border-sky-300",
      iconBgCls: "bg-sky-100/80 text-sky-600 border-sky-200/70 group-hover:bg-sky-200/70",
      waveColor: "#38bdf8",
      Icon: Briefcase,
    },
    {
      href: "/admin#leads",
      title: "Student Enquiries",
      value: overview ? overview.enquiriesTotal : stats?.total || leads.length,
      pill: stats ? `+${stats.stages.newInquiry} New` : "Leads",
      pillCls: "text-emerald-600",
      subtitle: overview
        ? `${overview.unreadAlerts} Unread Inquiry Alerts`
        : "Website & CRM Leads",
      actionText: "View Table",
      cardCls: "bg-gradient-to-br from-white via-white to-rose-50/90 border-rose-200/75 hover:border-rose-300",
      iconBgCls: "bg-rose-100/80 text-rose-600 border-rose-200/70 group-hover:bg-rose-200/70",
      waveColor: "#fb7185",
      Icon: Inbox,
    },
    {
      href: "/admin/blogs",
      title: "Blog Articles",
      value: overview ? overview.blogsTotal : "—",
      pill: "Published",
      pillCls: "text-amber-600",
      subtitle: "MBBS Guides & News",
      actionText: "Manage Blogs",
      cardCls: "bg-gradient-to-br from-white via-white to-amber-50/90 border-amber-200/75 hover:border-amber-300",
      iconBgCls: "bg-amber-100/80 text-amber-600 border-amber-200/70 group-hover:bg-amber-200/70",
      waveColor: "#fbbf24",
      Icon: BookOpen,
    },
    {
      href: "/admin/complaints",
      title: "Student Complaints",
      value: overview ? overview.complaintsTotal : "—",
      pill: overview ? `${overview.complaintsOpen} Open` : "Support",
      pillCls:
        overview && overview.complaintsOpen > 0
          ? "text-rose-600"
          : "text-emerald-600",
      subtitle: "India & University Desk",
      actionText: "Open Desk",
      cardCls:
        overview && overview.complaintsOpen > 0
          ? "bg-gradient-to-br from-white via-white to-rose-50/90 border-rose-200/75 hover:border-rose-300"
          : "bg-gradient-to-br from-white via-white to-violet-50/90 border-violet-200/75 hover:border-violet-300",
      iconBgCls:
        overview && overview.complaintsOpen > 0
          ? "bg-rose-100/80 text-rose-600 border-rose-200/70 group-hover:bg-rose-200/70"
          : "bg-violet-100/80 text-violet-600 border-violet-200/70 group-hover:bg-violet-200/70",
      waveColor: overview && overview.complaintsOpen > 0 ? "#fb7185" : "#a78bfa",
      Icon: MessageSquareWarning,
    },
    {
      href: "/admin/reports",
      title: "Official Letters",
      value: overview?.lettersTotal !== undefined ? overview.lettersTotal : "—",
      pill: "Offer / MOU",
      pillCls: "text-cyan-700",
      subtitle: "Issued Admission Letters",
      actionText: "View History",
      cardCls: "bg-gradient-to-br from-white via-white to-cyan-50/90 border-cyan-200/75 hover:border-cyan-300",
      iconBgCls: "bg-cyan-100/80 text-cyan-600 border-cyan-200/70 group-hover:bg-cyan-200/70",
      waveColor: "#22d3ee",
      Icon: Stamp,
    },
    {
      href: "/admin/invoices",
      title: "Invoices & Billing",
      value: overview?.invoicesTotal !== undefined ? overview.invoicesTotal : "—",
      pill: "Receipts",
      pillCls: "text-teal-700",
      subtitle: "Generated Invoices",
      actionText: "Open Billing",
      cardCls: "bg-gradient-to-br from-white via-white to-teal-50/90 border-teal-200/75 hover:border-teal-300",
      iconBgCls: "bg-teal-100/80 text-teal-600 border-teal-200/70 group-hover:bg-teal-200/70",
      waveColor: "#2dd4bf",
      Icon: Receipt,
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

      {/* 1. Sky-Gradient Executive Operations Hero */}
      <div className="admin-hero-banner relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#f3f8ff] via-[#e4f0ff] to-[#cfe4ff] border border-sky-200/80 p-5 sm:p-7 shadow-xs">
        {/* Decorative Sky World Dots + Flight Trail + Doctor Portrait on Right */}
        <div className="pointer-events-none select-none absolute inset-0 overflow-hidden">
          <svg
            viewBox="0 0 600 220"
            className="hidden md:block absolute right-0 top-0 h-full w-[62%] text-sky-400/20"
            fill="none"
          >
            <ellipse cx="380" cy="115" rx="185" ry="90" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
            <ellipse cx="380" cy="115" rx="125" ry="58" stroke="currentColor" strokeWidth="1" strokeDasharray="3 5" />
            <path d="M120 140 Q 260 40 390 70" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="5 5" />
            <circle cx="120" cy="140" r="3" fill="#0ea5e9" fillOpacity="0.45" />
            <circle cx="390" cy="70" r="3" fill="#0ea5e9" fillOpacity="0.45" />
          </svg>
          <div className="admin-hero-plane hidden lg:flex items-center justify-center absolute right-52 xl:right-60 top-8 w-10 h-10 rounded-full bg-white/60 backdrop-blur-xs border border-white/80 text-sky-700/80 shadow-2xs rotate-12">
            <Plane className="w-5 h-5" />
          </div>
          <div className="hidden lg:block absolute right-0 bottom-0 top-0 w-48 xl:w-56">
            <Image
              src="/images/admissions-counselor.webp"
              alt="Rare Education Admissions Desk"
              fill
              sizes="224px"
              className="object-cover object-top"
            />
            <div className="admin-hero-blend-x absolute inset-0 bg-gradient-to-r from-[#cfe4ff] via-[#cfe4ff]/35 to-transparent" />
            <div className="admin-hero-blend-y absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#cfe4ff]/70 to-transparent" />
          </div>
        </div>

        <div className="relative z-10 flex flex-col gap-5">
          {/* Top Bar: Session Badge + Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1 rounded-full bg-white/95 backdrop-blur-xs border border-white text-[11px] font-medium text-slate-600 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Executive Operations Center</span>
              <span className="text-slate-300">•</span>
              <span className="font-semibold text-slate-800">Session: Fall 2026–2027</span>
            </div>

            {/* Quick Header Actions */}
            <div className="flex flex-wrap items-center gap-2 shrink-0 lg:mr-48 xl:mr-56">
              <button
                onClick={fetchLeads}
                disabled={loading}
                title="Refresh CRM Data"
                className="p-2 bg-white/90 hover:bg-white text-slate-600 hover:text-slate-900 rounded-xl transition-colors border border-white shadow-2xs cursor-pointer"
              >
                <RefreshCw
                  className={`w-4 h-4 ${loading ? "animate-spin text-slate-900" : ""}`}
                />
              </button>

              {/* Compact Clear Cache Control */}
              <div className="relative" ref={cacheMenuRef}>
                <button
                  type="button"
                  onClick={() => setCacheMenuOpen((v) => !v)}
                  disabled={!!clearingCache}
                  title="Clear Next.js & Browser Cache"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/90 hover:bg-white text-slate-700 text-xs font-medium transition-colors border border-white shadow-2xs cursor-pointer"
                >
                  {clearingCache ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                  ) : (
                    <Zap className="w-3.5 h-3.5 text-emerald-600" />
                  )}
                  <span>Clear Cache</span>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${cacheMenuOpen ? "rotate-180" : ""}`} />
                </button>

                {cacheMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-xl bg-white text-slate-800 shadow-lg border border-slate-200 py-1.5 z-40">
                    <div className="px-3 py-1.5 border-b border-slate-100">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Quick Cache Purge
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleClearCache("all")}
                      className="w-full text-left px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 hover:text-emerald-700 flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Zap className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Clear All Site Cache</span>
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold">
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
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0071E3] hover:bg-[#005bb8] text-white text-xs font-medium shadow-xs transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-cyan-300" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          <div className="space-y-2.5 max-w-2xl">
            <h1 className="text-xl sm:text-[26px] font-bold tracking-tight text-slate-900">
              Overseas Medical Admissions &amp; CRM Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Direct student enrollment tracker, official university quota manager, and visa documentation pipeline across Uzbekistan, Mongolia &amp; the Philippines.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-medium text-slate-700">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 text-emerald-700 border border-emerald-200/80 shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>NMC (MCI) &amp; WHO Recognized</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 text-sky-700 border border-sky-200/80 shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                <span>Direct University Quotas</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 text-amber-700 border border-amber-200/80 shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span>100% Indian Mess &amp; English Medium</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Soft Pastel Wave Portal Overview Cards (4 per row: 4 + 4) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {overviewCards.map((card) => {
          const IconComponent = card.Icon;
          return (
            <Link
              key={card.title}
              href={card.href}
              className={`${card.cardCls} admin-kpi-card h-full relative overflow-hidden p-3.5 rounded-2xl border shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group flex flex-col justify-between`}
            >
              {/* Soft Decorative Curve Wave (Positioned cleanly above bottom action row) */}
              <svg
                viewBox="0 0 180 76"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none select-none absolute bottom-5 right-0 w-32 h-14 opacity-50 group-hover:opacity-70 transition-opacity"
              >
                <defs>
                  <linearGradient id={`wave-grad-${card.title.replace(/[^a-zA-Z0-9]+/g, "-")}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={card.waveColor} stopOpacity="0.28" />
                    <stop offset="100%" stopColor={card.waveColor} stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M8 66 C 40 66, 54 34, 88 42 C 122 50, 138 14, 176 20 L176 74 L8 74 Z"
                  fill={`url(#wave-grad-${card.title.replace(/[^a-zA-Z0-9]+/g, "-")})`}
                />
                <path
                  d="M8 66 C 40 66, 54 34, 88 42 C 122 50, 138 14, 176 20"
                  stroke={card.waveColor}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>

              <div className="relative z-10">
                <div
                  className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-colors ${card.iconBgCls}`}
                >
                  <IconComponent className="w-4 h-4" />
                </div>

                <div className="mt-2 space-y-0.5">
                  <span className="text-[12px] font-medium text-slate-600 block truncate">
                    {card.title}
                  </span>
                  <div className="flex items-baseline gap-2 flex-nowrap">
                    <span className="text-[26px] font-bold text-slate-900 tracking-tight kpi-val tabular-nums leading-none">
                      {card.value}
                    </span>
                    <span
                      className={`text-[11px] font-semibold tabular-nums whitespace-nowrap ${card.pillCls}`}
                    >
                      ↑ {card.pill}
                    </span>
                  </div>
                </div>
              </div>

              <div className="relative z-10 mt-2.5 flex items-center justify-between gap-2 text-[10.5px]">
                <span className="text-slate-500 font-medium truncate">{card.subtitle}</span>
                <span className="font-semibold text-slate-800 group-hover:text-slate-950 inline-flex items-center gap-0.5 shrink-0 whitespace-nowrap transition-colors">
                  <span>{card.actionText}</span>
                  <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* 3. 6-Stage Overseas MBBS Funnel Visualizer */}
      <div className="bg-white/95 p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 border border-sky-200/80 flex items-center justify-center shrink-0">
              <Filter className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
                Overseas MBBS Admissions Funnel
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Click any stage to filter student records below.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            {selectedStage !== "All" && (
              <button
                onClick={() => {
                  setSelectedStage("All");
                  setLeadPage(1);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 cursor-pointer transition-colors"
              >
                <span>Reset Filter</span>
              </button>
            )}
            <span className="inline-flex items-center px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-600">
              This Session
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 lg:gap-2">
          {funnelStages.map((stage, stageIdx) => {
            const isSelected = selectedStage === stage.key;
            const pct =
              leads.length > 0
                ? Math.min(100, Math.round((stage.count / leads.length) * 100))
                : 0;
            return (
              <div key={stage.key} className="relative flex items-stretch">
                <button
                  onClick={() => {
                    setSelectedStage(isSelected ? "All" : stage.key);
                    setLeadPage(1);
                  }}
                  className={`admin-funnel-card w-full text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer relative group flex flex-col justify-between ${
                    isSelected
                      ? `${stage.activeCardCls} admin-funnel-card-active`
                      : "bg-[#f8fbff] border-slate-200/80 hover:bg-white hover:border-sky-300 hover:shadow-xs"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider ${
                          isSelected
                            ? stage.stepBadgeCls + " px-2 py-0.5 rounded-full border"
                            : "text-slate-400"
                        }`}
                      >
                        Step {stage.step}
                      </span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-slate-700" />}
                    </div>

                    <p className="text-xs font-semibold text-slate-800 truncate">
                      {stage.label}
                    </p>
                  </div>

                  <div>
                    <div className="mt-3 flex items-baseline justify-between">
                      <span className="text-2xl font-bold text-slate-900 kpi-val tabular-nums leading-none">
                        {stage.count}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                        {pct}%
                      </span>
                    </div>

                    {/* Progress Mini Bar */}
                    <div className="admin-funnel-track w-full h-1.5 rounded-full mt-2.5 overflow-hidden bg-slate-200/80">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${stage.barCls}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </button>

                {stageIdx < funnelStages.length - 1 && (
                  <ChevronRight className="hidden lg:block w-3.5 h-3.5 text-slate-300 shrink-0 self-center -mr-2.5 ml-0.5 z-10 pointer-events-none" />
                )}
              </div>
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
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#0071E3] hover:bg-[#005bb8] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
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

      {/* 5. Minimal Intake Notices Bar */}
      <div className="admin-deadlines-banner bg-gradient-to-r from-amber-50/70 via-white to-white rounded-2xl border border-amber-200/80 p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-100/90 text-amber-700 border border-amber-200 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  Operational Intake Deadlines
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  Active
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-white/90 border border-slate-200/80 px-3 py-2 text-xs text-slate-600 leading-relaxed">
                  <strong className="font-semibold text-slate-900 block mb-0.5">
                    Uzbekistan &amp; Mongolia
                  </strong>
                  Ministry invitation telex codes &amp; official university seats open — ensure student passports &amp; MEA apostilles are uploaded.
                </div>
                <div className="rounded-xl bg-white/90 border border-slate-200/80 px-3 py-2 text-xs text-slate-600 leading-relaxed">
                  <strong className="font-semibold text-slate-900 block mb-0.5">
                    Philippines Medical Desk
                  </strong>
                  BS-MD direct admission and NMAT guidance active for Manila campuses.
                </div>
              </div>
            </div>
          </div>
          <div className="shrink-0 flex flex-wrap items-center gap-2">
            <Link
              href="/admin/blogs"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 border border-slate-200 shadow-2xs transition-colors"
            >
              <span>Manage Blogs</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
            </Link>
            <Link
              href="/admin/banners"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 border border-slate-200 shadow-2xs transition-colors"
            >
              <span>Hero Banners</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
            </Link>
          </div>
        </div>
      </div>

      {/* 6. Student Leads CRM Database */}
      <div id="leads" className="bg-white/95 rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Table Header & Interactive Filter Bar */}
        <div className="p-5 border-b border-slate-200/80 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-semibold text-slate-900 tracking-tight">
                  Student Leads CRM Database
                </h2>
                <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600 tabular-nums">
                  {filteredLeads.length} Students
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage inquiries, evaluate NEET eligibility, update pipeline stage, and contact via WhatsApp.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative min-w-[260px] sm:w-80">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search student, mobile, city, university..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setLeadPage(1);
                }}
                className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition-colors text-slate-900 placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* Destination Tab Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
            <span className="text-[11px] font-medium text-slate-400 shrink-0 mr-1 flex items-center gap-1">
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
                  onClick={() => {
                    setSelectedCountry(tab.id);
                    setLeadPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0071E3] text-white"
                      : "bg-slate-100/80 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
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
                  setLeadPage(1);
                }}
                className="text-xs font-medium text-rose-600 hover:underline shrink-0 ml-2 cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/60 text-[11px] font-medium text-slate-500">
                <th className="px-5 py-3">Student</th>
                <th className="px-5 py-3">Eligibility</th>
                <th className="px-5 py-3">Destination & University</th>
                <th className="px-5 py-3">Pipeline Stage</th>
                <th className="px-5 py-3">Counselor</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-slate-700" />
                    <span>Loading student records...</span>
                  </td>
                </tr>
              ) : filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    <Users className="w-7 h-7 text-slate-300 mx-auto mb-2" />
                    <p className="font-medium text-slate-700">No student applicants found</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Try adjusting your filters to see matching records.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedLeads.map((lead) => {
                  const cleanPhone = lead.phone.replace(/[^0-9]/g, "");
                  const waLink = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                    `Hello ${lead.fullName}, greetings from Rare Education Overseas Admissions. We are following up regarding your MBBS admission application for ${lead.targetCountry}.`
                  )}`;

                  return (
                    <tr
                      key={lead._id}
                      className="hover:bg-slate-50/60 transition-colors"
                    >
                      {/* Student Profile */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-semibold text-xs flex items-center justify-center shrink-0">
                            {lead.fullName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 text-xs sm:text-sm">
                              {lead.fullName}
                            </p>
                            <p className="text-slate-500 text-xs mt-0.5 tabular-nums">
                              {lead.phone}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {lead.city ? `${lead.city}, ` : ""}
                              {lead.state}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Academic Eligibility */}
                      <td className="px-5 py-3.5">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-medium text-slate-800">
                              NEET: {lead.neetScore > 0 ? `${lead.neetScore}/720` : "Awaited"}
                            </span>
                            {lead.neetScore >= 164 ? (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-50 text-emerald-700">
                                Qualified
                              </span>
                            ) : lead.neetScore > 0 ? (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-700">
                                General
                              </span>
                            ) : null}
                          </div>
                          <p className="text-[11px] text-slate-500">
                            12th PCB: <span className="font-medium text-slate-700">{lead.pcbPercentage ? `${lead.pcbPercentage}%` : "N/A"}</span>
                          </p>
                          <p className="text-[10px] text-slate-400">
                            Passport: <span className="font-medium text-slate-600">{lead.passportStatus}</span>
                          </p>
                        </div>
                      </td>

                      {/* Target Destination & University */}
                      <td className="px-5 py-3.5">
                        <div>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700">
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
                          <p className="text-xs font-medium text-slate-800 mt-1 line-clamp-1">
                            {lead.targetUniversity}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Session: {lead.intakeYear}
                          </p>
                        </div>
                      </td>

                      {/* Funnel Stage (Inline Selector) */}
                      <td className="px-5 py-3.5">
                        <div className="relative inline-block">
                          <select
                            value={lead.stage}
                            onChange={(e) =>
                              handleStageChange(
                                lead._id,
                                e.target.value as FunnelStage
                              )
                            }
                            className={`appearance-none font-medium text-xs py-1 pl-2.5 pr-7 rounded-md border focus:outline-none focus:ring-2 focus:ring-slate-900/10 cursor-pointer ${
                              lead.stage === "New Inquiry"
                                ? "bg-blue-50/70 text-blue-700 border-blue-200/80"
                                : lead.stage === "Counseling"
                                ? "bg-amber-50/70 text-amber-700 border-amber-200/80"
                                : lead.stage === "Docs Verified"
                                ? "bg-purple-50/70 text-purple-700 border-purple-200/80"
                                : lead.stage === "Admission Letter"
                                ? "bg-indigo-50/70 text-indigo-700 border-indigo-200/80"
                                : lead.stage === "Visa Issued"
                                ? "bg-emerald-50/70 text-emerald-700 border-emerald-200/80"
                                : lead.stage === "Enrolled"
                                ? "bg-teal-50/70 text-teal-700 border-teal-200/80"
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
                          <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2 top-2 pointer-events-none" />
                        </div>

                        {lead.notes && (
                          <p className="text-[11px] text-slate-400 mt-1 line-clamp-1 italic max-w-xs">
                            &ldquo;{lead.notes}&rdquo;
                          </p>
                        )}
                      </td>

                      {/* Counselor & Budget */}
                      <td className="px-5 py-3.5">
                        <div>
                          <p className="font-medium text-slate-800 text-xs">
                            {lead.counselor}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {lead.budget || "₹20 - ₹25 Lakhs"}
                          </p>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Convert / Enroll to Student Portal */}
                          <button
                            type="button"
                            onClick={() => setConvertingLead(lead)}
                            title="Convert & Enroll in Student Portal"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#0071E3] hover:bg-[#005bb8] text-white text-[11px] font-medium transition-colors cursor-pointer mr-1"
                          >
                            <UserCheck className="w-3 h-3" />
                            <span className="hidden xl:inline">Enroll</span>
                          </button>

                          {/* WhatsApp Direct */}
                          <a
                            href={waLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Chat on WhatsApp"
                            className="p-1.5 rounded-md text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                          >
                            <MessageSquare className="w-4 h-4" />
                          </a>

                          {/* Call */}
                          <a
                            href={`tel:${lead.phone}`}
                            title="Direct Phone Call"
                            className="p-1.5 rounded-md text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          >
                            <Phone className="w-4 h-4" />
                          </a>

                          {/* Delete */}
                          <button
                            onClick={() =>
                              handleDeleteLead(lead._id, lead.fullName)
                            }
                            title="Delete Lead"
                            className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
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

        {/* CRM Pagination Footer */}
        {!loading && filteredLeads.length > 0 && (
          <div className="px-5 py-3.5 border-t border-slate-200/80 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span>
                Showing{" "}
                <span className="font-semibold text-slate-900 tabular-nums">
                  {leadStartIdx + 1}–{Math.min(leadStartIdx + leadsPerPage, filteredLeads.length)}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-900 tabular-nums">
                  {filteredLeads.length}
                </span>{" "}
                students
                {totalLeadPages > 1 && (
                  <span className="text-slate-400">
                    {" "}
                    • Page {safeLeadPage} of {totalLeadPages}
                  </span>
                )}
              </span>

              <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                <span>Rows:</span>
                <select
                  value={leadsPerPage}
                  onChange={(e) => {
                    setLeadsPerPage(Number(e.target.value));
                    setLeadPage(1);
                  }}
                  className="px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 cursor-pointer"
                >
                  <option value={10}>10</option>
                  <option value={15}>15</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </label>
            </div>

            {totalLeadPages > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => goToLeadPage(safeLeadPage - 1)}
                  disabled={safeLeadPage <= 1}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>

                {Array.from({ length: totalLeadPages }, (_, i) => i + 1)
                  .filter(
                    (pageNum) =>
                      pageNum === 1 ||
                      pageNum === totalLeadPages ||
                      Math.abs(pageNum - safeLeadPage) <= 1
                  )
                  .reduce<Array<number | "ellipsis">>((acc, pageNum, idx, arr) => {
                    if (idx > 0 && pageNum - arr[idx - 1] > 1) {
                      acc.push("ellipsis");
                    }
                    acc.push(pageNum);
                    return acc;
                  }, [])
                  .map((item, idx) =>
                    item === "ellipsis" ? (
                      <span
                        key={`lead-ellipsis-${idx}`}
                        className="px-1.5 text-xs text-slate-400 select-none"
                      >
                        …
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => goToLeadPage(item)}
                        className={`min-w-[30px] h-8 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                          item === safeLeadPage
                            ? "bg-[#0071E3] text-white shadow-2xs"
                            : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200"
                        }`}
                      >
                        {item}
                      </button>
                    )
                  )}

                <button
                  type="button"
                  onClick={() => goToLeadPage(safeLeadPage + 1)}
                  disabled={safeLeadPage >= totalLeadPages}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-colors"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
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
