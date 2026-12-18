"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  MessageSquareWarning,
  Plus,
  Search,
  RefreshCw,
  UserCheck,
  CheckCircle2,
  Clock,
  Send,
  Eye,
  Edit2,
  Phone,
  Mail,
  AlertCircle,
  Loader2,
  X,
  Inbox,
  ShieldCheck,
  ArrowRight,
  Activity,
  Bell,
  Trash2,
} from "lucide-react";
import {
  ComplaintRecord,
  COMPLAINT_STATUS_ORDER,
  MongoliaEmployeeOption,
  formatDateTime,
  formatEmployeeOptionLabel,
  getPriorityBadgeClass,
  getStatusBadgeClass,
} from "@/lib/complaints/ui";
import { employeeMatchesUniversity } from "@/lib/complaints/universityScope";

interface DashboardMetrics {
  total: number;
  newCount: number;
  assignedCount: number;
  acceptedCount: number;
  contactedCount: number;
  inProgressCount: number;
  inProgressOnlyCount: number;
  resolvedCount: number;
}

interface Capabilities {
  canViewAll: boolean;
  canRegister: boolean;
  canAssign: boolean;
  canHandleAssigned: boolean;
  viewerRole: "super_admin" | "india_support" | "mongolia_employee";
}

function ComplaintsDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const viewMode: "all" | "my_assigned" =
    searchParams.get("view") === "my_assigned" ? "my_assigned" : "all";

  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [mongoliaEmployees, setMongoliaEmployees] = useState<MongoliaEmployeeOption[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    total: 0,
    newCount: 0,
    assignedCount: 0,
    acceptedCount: 0,
    contactedCount: 0,
    inProgressCount: 0,
    inProgressOnlyCount: 0,
    resolvedCount: 0,
  });
  const [caps, setCaps] = useState<Capabilities>({
    canViewAll: false,
    canRegister: false,
    canAssign: false,
    canHandleAssigned: false,
    viewerRole: "mongolia_employee",
  });
  const [currentUserId, setCurrentUserId] = useState<string>("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [assignedFilter, setAssignedFilter] = useState<string>("All");
  const [search, setSearch] = useState<string>("");

  const [bannerMsg, setBannerMsg] = useState<{
    type: "success" | "warning" | "error";
    text: string;
  } | null>(null);

  // Inline Assign Modal State
  const [assignModalTarget, setAssignModalTarget] = useState<ComplaintRecord | null>(null);
  const [selectedEmpId, setSelectedEmpId] = useState<string>("");
  const [assignNote, setAssignNote] = useState<string>("");
  const [assignSubmitting, setAssignSubmitting] = useState(false);

  // Quick Accept loading state
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

  // Super Admin Delete Modal State
  const [deleteTarget, setDeleteTarget] = useState<ComplaintRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchComplaintsData = useCallback(async () => {
    const params = new URLSearchParams();
    if (statusFilter !== "All") params.set("status", statusFilter);
    if (search.trim()) params.set("search", search.trim());
    if (assignedFilter !== "All") params.set("assignedTo", assignedFilter);
    if (viewMode === "my_assigned") params.set("view", "my_assigned");

    const res = await fetch(`/api/complaints?${params.toString()}`, {
      cache: "no-store",
    });
    const data = await res.json();
    return { ok: res.ok, data };
  }, [statusFilter, search, assignedFilter, viewMode]);

  const loadComplaints = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      else setRefreshing(true);

      try {
        const { ok, data } = await fetchComplaintsData();
        if (ok && data.success) {
          setComplaints(data.complaints || []);
          if (data.metrics) setMetrics(data.metrics);
          if (data.capabilities) setCaps(data.capabilities);
          if (data.currentUserId) setCurrentUserId(String(data.currentUserId));
        } else {
          setBannerMsg({
            type: "error",
            text: data.error || "Unable to load complaints.",
          });
        }
      } catch {
        setBannerMsg({
          type: "error",
          text: "Network error while loading complaints.",
        });
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [fetchComplaintsData]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { ok, data } = await fetchComplaintsData();
        if (cancelled) return;
        if (ok && data.success) {
          if (data.viewerRole === "mongolia_employee") {
            router.replace("/admin/complaints/assigned");
            return;
          }
          setComplaints(data.complaints || []);
          if (data.metrics) setMetrics(data.metrics);
          if (data.capabilities) setCaps(data.capabilities);
          if (data.currentUserId) setCurrentUserId(String(data.currentUserId));
        } else {
          setBannerMsg({
            type: "error",
            text: data.error || "Unable to load complaints.",
          });
        }
      } catch {
        if (!cancelled) {
          setBannerMsg({
            type: "error",
            text: "Network error while loading complaints.",
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchComplaintsData, router]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/complaints/helpers", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (!cancelled && data.success && Array.isArray(data.mongoliaEmployees)) {
          setMongoliaEmployees(data.mongoliaEmployees);
        }
      } catch {
        // Non-blocking
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const openAssignModal = (complaint: ComplaintRecord) => {
    setAssignModalTarget(complaint);
    const eligible = mongoliaEmployees.filter((emp) =>
      employeeMatchesUniversity(emp, complaint.studentUniversity)
    );
    const preselected =
      complaint.assignedTo?.userId &&
      mongoliaEmployees.some((e) => e._id === complaint.assignedTo?.userId)
        ? complaint.assignedTo.userId
        : eligible[0]?._id || mongoliaEmployees[0]?._id || "";
    setSelectedEmpId(preselected);
    setAssignNote("");
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignModalTarget || !selectedEmpId) return;
    setAssignSubmitting(true);
    try {
      const res = await fetch(`/api/complaints/${assignModalTarget._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "assign",
          employeeId: selectedEmpId,
          note: assignNote.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setBannerMsg({
          type: "error",
          text: data.error || "Failed to assign complaint.",
        });
      } else {
        const emailInfo = data.emailNotification;
        const emailNote = emailInfo?.sent
          ? "Assignment email sent to Mongolia Employee."
          : emailInfo?.skipped
          ? "Complaint assigned (SMTP not configured — email skipped)."
          : "Complaint assigned (email dispatch failed, check SMTP logs).";

        setBannerMsg({
          type: emailInfo?.sent ? "success" : "warning",
          text: `${assignModalTarget.complaintId}: ${emailNote}`,
        });
        setAssignModalTarget(null);
        window.dispatchEvent(new Event("rare:complaints-updated"));
        await loadComplaints(true);
      }
    } catch {
      setBannerMsg({ type: "error", text: "Failed to assign complaint." });
    } finally {
      setAssignSubmitting(false);
    }
  };

  const handleDeleteComplaint = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/complaints/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setBannerMsg({
          type: "error",
          text: data.error || "Failed to delete complaint.",
        });
      } else {
        setBannerMsg({
          type: "success",
          text: data.message || `Complaint ${deleteTarget.complaintId} deleted.`,
        });
        setDeleteTarget(null);
        window.dispatchEvent(new Event("rare:complaints-updated"));
        await loadComplaints(true);
      }
    } catch {
      setBannerMsg({ type: "error", text: "Failed to delete complaint." });
    } finally {
      setDeleting(false);
    }
  };

  const handleQuickAccept = async (complaint: ComplaintRecord) => {
    setAcceptingId(complaint._id);
    try {
      const res = await fetch(`/api/complaints/${complaint._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "accept" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setBannerMsg({
          type: "error",
          text: data.error || "Unable to accept complaint.",
        });
      } else {
        const emailInfo = data.emailNotification;
        const emailNote = emailInfo?.sent
          ? "Acceptance email sent to student."
          : emailInfo?.skipped
          ? "Complaint accepted (SMTP not configured — student email skipped)."
          : "Complaint accepted (student email failed, check SMTP logs).";

        setBannerMsg({
          type: emailInfo?.sent ? "success" : "warning",
          text: `${complaint.complaintId}: ${emailNote}`,
        });
        window.dispatchEvent(new Event("rare:complaints-updated"));
        await loadComplaints(true);
      }
    } catch {
      setBannerMsg({ type: "error", text: "Network error while accepting complaint." });
    } finally {
      setAcceptingId(null);
    }
  };

  const roleBadgeLabel =
    caps.viewerRole === "super_admin"
      ? "Super Admin • Full Monitoring"
      : caps.viewerRole === "india_support"
      ? "India Support Desk • Register & Monitor"
      : "Mongolia Support Desk • Assigned Queue";

  const kpiCards = [
    {
      label: "Total Complaints",
      value: metrics.total,
      statusKey: "All",
      icon: MessageSquareWarning,
      cardClass: "border-slate-200 bg-white",
      iconClass: "bg-[#002147]/10 text-[#002147]",
      valueClass: "text-slate-900",
    },
    {
      label: "New Complaints",
      value: metrics.newCount,
      statusKey: "New",
      icon: Inbox,
      cardClass: "border-rose-200 bg-rose-50/40",
      iconClass: "bg-rose-100 text-rose-700",
      valueClass: "text-rose-700",
    },
    {
      label: "Assigned Complaints",
      value: metrics.assignedCount,
      statusKey: "Assigned",
      icon: Send,
      cardClass: "border-amber-200 bg-amber-50/40",
      iconClass: "bg-amber-100 text-amber-700",
      valueClass: "text-amber-700",
    },
    {
      label: "Accepted Complaints",
      value: metrics.acceptedCount,
      statusKey: "Accepted",
      icon: UserCheck,
      cardClass: "border-indigo-200 bg-indigo-50/40",
      iconClass: "bg-indigo-100 text-indigo-700",
      valueClass: "text-indigo-700",
    },
    {
      label: "In Progress",
      value: metrics.inProgressCount,
      subLabel:
        metrics.contactedCount > 0 ? `${metrics.contactedCount} Contacted` : undefined,
      statusKey: "In Progress",
      icon: Activity,
      cardClass: "border-blue-200 bg-blue-50/40",
      iconClass: "bg-blue-100 text-blue-700",
      valueClass: "text-blue-700",
    },
    {
      label: "Resolved",
      value: metrics.resolvedCount,
      statusKey: "Resolved",
      icon: CheckCircle2,
      cardClass: "border-emerald-200 bg-emerald-50/40",
      iconClass: "bg-emerald-100 text-emerald-700",
      valueClass: "text-emerald-700",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#002147] text-white">
              <ShieldCheck className="w-3.5 h-3.5 text-[#ffdf00]" />
              RARE GLOBAL
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
              {roleBadgeLabel}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Student Complaint Management System
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Track WhatsApp call complaints from India registration through Mongolia assignment, student contact, and resolution.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {caps.canViewAll && caps.canHandleAssigned && (
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => router.replace("/admin/complaints")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === "all"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                All Complaints
              </button>
              <button
                type="button"
                onClick={() => router.replace("/admin/complaints?view=my_assigned")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === "my_assigned"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Assigned to Me
              </button>
            </div>
          )}

          {caps.viewerRole === "super_admin" && (
            <Link
              href="/admin/complaints/staff"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800"
            >
              <UserCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>Complaint Staff (India &amp; Uni)</span>
            </Link>
          )}

          <Link
            href="/admin/complaints/notifications"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-bold text-rose-800"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Complaint Alerts</span>
          </Link>

          {caps.canHandleAssigned && (
            <Link
              href="/admin/complaints/assigned"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-xs font-bold text-amber-900"
            >
              <span>Country / Uni Panel</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}

          <button
            type="button"
            onClick={() => loadComplaints(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          {caps.canRegister && (
            <Link
              href="/admin/complaints/create"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#001733] text-white text-xs font-bold shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4 text-[#ffdf00]" />
              <span>Register New Complaint</span>
            </Link>
          )}
        </div>
      </div>

      {/* Feedback Banner */}
      {bannerMsg && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs sm:text-sm font-medium flex items-center justify-between gap-3 ${
            bannerMsg.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : bannerMsg.type === "warning"
              ? "bg-amber-50 border-amber-200 text-amber-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{bannerMsg.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerMsg(null)}
            className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 6 KPI Dashboard Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          const isSelected = statusFilter === card.statusKey;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => setStatusFilter(card.statusKey)}
              className={`text-left rounded-2xl border p-4 transition-all cursor-pointer hover:shadow-sm ${
                card.cardClass
              } ${isSelected ? "ring-2 ring-[#2563eb]" : ""}`}
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${card.iconClass}`}>
                  <Icon className="w-4 h-4" />
                </div>
                {card.subLabel && (
                  <span className="text-[10px] font-semibold text-sky-700 bg-sky-100 px-1.5 py-0.5 rounded-md">
                    {card.subLabel}
                  </span>
                )}
              </div>
              <div className={`text-2xl font-bold tracking-tight ${card.valueClass}`}>
                {card.value}
              </div>
              <div className="text-[11px] font-semibold text-slate-600 mt-0.5">
                {card.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-xs">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Complaint ID, Student Name, Email, Contact, Subject..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          {caps.canViewAll && viewMode === "all" && (
            <select
              value={assignedFilter}
              onChange={(e) => setAssignedFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="All">All Assignees</option>
              <option value="Unassigned">Unassigned (New)</option>
              {mongoliaEmployees.map((emp) => (
                <option key={emp._id} value={emp._id}>
                  {emp.name} ({emp.assignedCountry || "Mongolia"})
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {["All", ...COMPLAINT_STATUS_ORDER].map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#002147] text-white border-[#002147]"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>
      </div>

      {/* Complaints List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center gap-2 text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin text-[#002147]" />
            <span className="text-xs font-medium">Loading student complaints...</span>
          </div>
        ) : complaints.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <MessageSquareWarning className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-900">No complaints found</h3>
              <p className="text-xs text-slate-500">
                {caps.viewerRole === "mongolia_employee"
                  ? "No complaints are currently assigned to you for the selected filter."
                  : "Try adjusting your filters or register a new student complaint."}
              </p>
            </div>
            {caps.canRegister && (
              <Link
                href="/admin/complaints/create"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#002147] text-white text-xs font-bold"
              >
                <Plus className="w-4 h-4 text-[#ffdf00]" />
                <span>Register New Complaint</span>
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4">Complaint ID</th>
                    <th className="py-3.5 px-4">Student Details</th>
                    <th className="py-3.5 px-4">Issue &amp; Latest Update</th>
                    <th className="py-3.5 px-4">Assigned Mongolia Staff</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Dates</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {complaints.map((c) => {
                    const latestUpdate =
                      c.updates && c.updates.length > 0
                        ? c.updates[c.updates.length - 1]
                        : null;
                    return (
                      <tr key={c._id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 align-top">
                          <Link
                            href={`/admin/complaints/${c._id}`}
                            className="font-mono font-bold text-[#002147] hover:text-blue-600 block"
                          >
                            {c.complaintId}
                          </Link>
                          <span
                            className={`inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border ${getPriorityBadgeClass(
                              c.priority
                            )}`}
                          >
                            {c.priority}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 align-top space-y-0.5">
                          <div className="font-bold text-slate-900">{c.studentName}</div>
                          <div className="text-[11px] text-slate-600 flex items-center gap-1">
                            <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate max-w-[180px]">{c.studentEmail}</span>
                          </div>
                          <div className="text-[11px] text-slate-600 flex items-center gap-1">
                            <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{c.studentPhone}</span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 align-top max-w-[280px]">
                          <div className="font-semibold text-slate-900 line-clamp-1">
                            {c.subject}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                            {latestUpdate ? latestUpdate.note : c.description}
                          </div>
                          <span className="inline-block mt-1 text-[10px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                            {c.category}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 align-top">
                          {c.assignedTo?.name ? (
                            <div className="space-y-0.5">
                              <div className="font-semibold text-slate-900">
                                {c.assignedTo.name}
                              </div>
                              {(c.assignedTo.assignedCountry || c.assignedTo.assignedUniversity) && (
                                <div className="text-[10px] font-semibold text-blue-700">
                                  {c.assignedTo.assignedCountry || "Mongolia"}
                                  {c.assignedTo.assignedUniversity
                                    ? ` • ${c.assignedTo.assignedUniversity}`
                                    : ""}
                                </div>
                              )}
                              <a
                                href={`mailto:${c.assignedTo.email}`}
                                className="text-[11px] text-slate-600 hover:text-blue-700 block truncate max-w-[190px]"
                              >
                                {c.assignedTo.email}
                              </a>
                              {c.assignedTo.phone && (
                                <a
                                  href={`tel:${c.assignedTo.phone}`}
                                  className="text-[11px] font-mono text-emerald-700 hover:underline block"
                                >
                                  {c.assignedTo.phone}
                                </a>
                              )}
                              {c.acceptedAt ? (
                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Accepted
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700">
                                  <Clock className="w-3 h-3" />
                                  Awaiting Acceptance
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-[11px] font-medium text-rose-600 bg-rose-50 px-2 py-1 rounded-lg border border-rose-200 inline-block">
                              Not Assigned
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 align-top">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${getStatusBadgeClass(
                              c.status
                            )}`}
                          >
                            {c.status}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 align-top text-[11px] text-slate-500 whitespace-nowrap space-y-1">
                          <div>
                            <span className="font-semibold text-slate-600">Reg:</span>{" "}
                            {formatDateTime(c.createdAt)}
                          </div>
                          <div>
                            <span className="font-semibold text-slate-600">Upd:</span>{" "}
                            {formatDateTime(c.updatedAt)}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 align-top text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {caps.canAssign && c.status === "New" && (
                              <button
                                type="button"
                                onClick={() => openAssignModal(c)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold cursor-pointer"
                              >
                                <Send className="w-3 h-3" />
                                <span>Assign</span>
                              </button>
                            )}

                            {caps.canHandleAssigned &&
                              c.status === "Assigned" &&
                              (caps.viewerRole === "super_admin" ||
                                String(c.assignedTo?.userId || "") === currentUserId) && (
                              <button
                                type="button"
                                disabled={acceptingId === c._id}
                                onClick={() => handleQuickAccept(c)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer disabled:opacity-50"
                              >
                                {acceptingId === c._id ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <UserCheck className="w-3 h-3" />
                                )}
                                <span>Accept</span>
                              </button>
                            )}

                            {caps.canRegister && (
                              <Link
                                href={`/admin/complaints/${c._id}?edit=1`}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-bold"
                              >
                                <Edit2 className="w-3 h-3" />
                                <span>Edit</span>
                              </Link>
                            )}

                            {caps.viewerRole === "super_admin" && (
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(c)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-bold cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Delete</span>
                              </button>
                            )}

                            <Link
                              href={`/admin/complaints/${c._id}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-[11px] font-bold"
                            >
                              <Eye className="w-3 h-3" />
                              <span>Details</span>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile & Tablet Card View */}
            <div className="lg:hidden divide-y divide-slate-100">
              {complaints.map((c) => {
                const latestUpdate =
                  c.updates && c.updates.length > 0
                    ? c.updates[c.updates.length - 1]
                    : null;
                return (
                  <div key={c._id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/admin/complaints/${c._id}`}
                          className="font-mono text-xs font-bold text-[#002147]"
                        >
                          {c.complaintId}
                        </Link>
                        <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                          {c.subject}
                        </h3>
                      </div>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border shrink-0 ${getStatusBadgeClass(
                          c.status
                        )}`}
                      >
                        {c.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-600 bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <div>
                        <span className="font-semibold text-slate-800">{c.studentName}</span>
                      </div>
                      <div>{c.studentPhone}</div>
                      <div className="truncate">{c.studentEmail}</div>
                      <div>
                        Assigned:{" "}
                        <span className="font-semibold text-slate-800">
                          {c.assignedTo?.name || "Unassigned"}
                        </span>
                      </div>
                    </div>

                    {latestUpdate && (
                      <p className="text-xs text-slate-600 line-clamp-2">
                        <span className="font-semibold text-slate-700">Latest:</span>{" "}
                        {latestUpdate.note}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-slate-400">
                        Updated {formatDateTime(c.updatedAt)}
                      </span>
                      <div className="flex items-center gap-2">
                        {caps.canAssign && c.status === "New" && (
                          <button
                            type="button"
                            onClick={() => openAssignModal(c)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500 text-white text-xs font-bold cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Assign</span>
                          </button>
                        )}
                        {caps.canHandleAssigned &&
                          c.status === "Assigned" &&
                          (caps.viewerRole === "super_admin" ||
                            String(c.assignedTo?.userId || "") === currentUserId) && (
                          <button
                            type="button"
                            disabled={acceptingId === c._id}
                            onClick={() => handleQuickAccept(c)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Accept</span>
                          </button>
                        )}
                        {caps.canRegister && (
                          <Link
                            href={`/admin/complaints/${c._id}?edit=1`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-xs font-bold"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </Link>
                        )}
                        {caps.viewerRole === "super_admin" && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(c)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        )}
                        <Link
                          href={`/admin/complaints/${c._id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#002147] text-white text-xs font-bold"
                        >
                          <span>Open</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Assign Mongolia Employee Modal */}
      {assignModalTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden">
            <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Assign Mongolia Employee
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {assignModalTarget.complaintId} • {assignModalTarget.studentName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAssignModalTarget(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAssignSubmit} className="p-5 space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">
                  Select Country / University Support Employee *
                  {assignModalTarget.studentUniversity && (
                    <span className="block text-[11px] font-medium text-blue-700 mt-0.5">
                      University: {assignModalTarget.studentUniversity}
                    </span>
                  )}
                </label>
                {(() => {
                  if (mongoliaEmployees.length === 0) {
                    return (
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs space-y-2">
                        <div>No Country / University employees registered yet.</div>
                        <Link
                          href="/admin/complaints/staff"
                          className="inline-flex items-center gap-1 font-bold text-[#002147] underline"
                        >
                          Register Complaint Employee Now
                        </Link>
                      </div>
                    );
                  }
                  const matched = mongoliaEmployees.filter((emp) =>
                    employeeMatchesUniversity(emp, assignModalTarget.studentUniversity)
                  );
                  const others = mongoliaEmployees.filter(
                    (emp) => !matched.some((m) => m._id === emp._id)
                  );
                  return (
                    <select
                      required
                      value={selectedEmpId}
                      onChange={(e) => setSelectedEmpId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold"
                    >
                      <option value="">-- Choose Country / University Employee --</option>
                      {matched.length > 0 && assignModalTarget.studentUniversity ? (
                        <>
                          <optgroup label={`Matched for ${assignModalTarget.studentUniversity}`}>
                            {matched.map((emp) => (
                              <option key={emp._id} value={emp._id}>
                                {formatEmployeeOptionLabel(emp)}
                              </option>
                            ))}
                          </optgroup>
                          {others.length > 0 && (
                            <optgroup label="All Other Registered Employees">
                              {others.map((emp) => (
                                <option key={emp._id} value={emp._id}>
                                  {formatEmployeeOptionLabel(emp)}
                                </option>
                              ))}
                            </optgroup>
                          )}
                        </>
                      ) : (
                        mongoliaEmployees.map((emp) => (
                          <option key={emp._id} value={emp._id}>
                            {formatEmployeeOptionLabel(emp)}
                          </option>
                        ))
                      )}
                    </select>
                  );
                })()}
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">
                  Assignment Note (Optional)
                </label>
                <textarea
                  rows={3}
                  value={assignNote}
                  onChange={(e) => setAssignNote(e.target.value)}
                  placeholder="Add context from the student WhatsApp call for the Mongolia representative..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                />
              </div>

              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-[11px]">
                An automatic email notification with the Complaint ID and student details will be sent to the selected Mongolia Employee.
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAssignModalTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assignSubmitting || !selectedEmpId}
                  className="px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#001733] text-white font-bold disabled:opacity-50 cursor-pointer inline-flex items-center gap-1.5"
                >
                  {assignSubmitting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5 text-[#ffdf00]" />
                  )}
                  <span>{assignSubmitting ? "Assigning..." : "Assign & Notify"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Super Admin Delete Complaint Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-rose-600 text-white">
              <div>
                <h3 className="text-sm font-bold flex items-center gap-1.5">
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Complaint</span>
                </h3>
                <p className="text-[11px] text-rose-100 font-mono">
                  {deleteTarget.complaintId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="p-1.5 rounded-lg hover:bg-white/10 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 space-y-1">
                <p className="font-bold">
                  Are you sure you want to permanently delete this complaint?
                </p>
                <p className="text-rose-800">
                  Student: <span className="font-semibold">{deleteTarget.studentName}</span>
                </p>
                <p className="text-rose-800">Subject: {deleteTarget.subject}</p>
                <p className="text-[11px] text-rose-700 pt-1">
                  This will remove the complaint record, its progress history, and its related
                  notifications. This action cannot be undone.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeleteComplaint}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold disabled:opacity-50 cursor-pointer inline-flex items-center gap-1.5"
                >
                  {deleting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  <span>{deleting ? "Deleting..." : "Confirm Delete"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminComplaintsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 flex items-center justify-center text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin text-[#002147]" />
        </div>
      }
    >
      <ComplaintsDashboardContent />
    </Suspense>
  );
}
