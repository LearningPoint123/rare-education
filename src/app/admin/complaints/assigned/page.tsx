"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Bell,
  Building2,
  CheckCircle2,
  Clock,
  Globe,
  Loader2,
  Mail,
  MessageSquareWarning,
  Phone,
  RefreshCw,
  Search,
  Send,
  UserCheck,
  X,
} from "lucide-react";
import {
  ComplaintRecord,
  formatDateTime,
  getPriorityBadgeClass,
  getStatusBadgeClass,
} from "@/lib/complaints/ui";

interface AssignedMetrics {
  total: number;
  assignedCount: number;
  acceptedCount: number;
  inProgressCount: number;
  resolvedCount: number;
}

export default function CountryAssignedComplaintsPanel() {
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [metrics, setMetrics] = useState<AssignedMetrics>({
    total: 0,
    assignedCount: 0,
    acceptedCount: 0,
    inProgressCount: 0,
    resolvedCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [acceptingId, setAcceptingId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    type: "success" | "warning" | "error";
    text: string;
  } | null>(null);

  // Quick Progress Modal
  const [progressTarget, setProgressTarget] = useState<ComplaintRecord | null>(null);
  const [nextStatus, setNextStatus] = useState<"Contacted" | "In Progress" | "Resolved">(
    "Contacted"
  );
  const [progressNote, setProgressNote] = useState("");
  const [updatingProgress, setUpdatingProgress] = useState(false);

  const fetchAssigned = useCallback(async () => {
    const params = new URLSearchParams({ view: "my_assigned" });
    if (statusFilter !== "All") params.set("status", statusFilter);
    if (search.trim()) params.set("search", search.trim());

    const res = await fetch(`/api/complaints?${params.toString()}`, {
      cache: "no-store",
    });
    const data = await res.json();
    return { ok: res.ok, data };
  }, [statusFilter, search]);

  const refreshQueue = useCallback(async () => {
    setRefreshing(true);
    try {
      const { ok, data } = await fetchAssigned();
      if (ok && data.success) {
        setComplaints(data.complaints || []);
        if (data.metrics) setMetrics(data.metrics);
      }
    } catch {
      setBanner({ type: "error", text: "Failed to refresh assigned complaints." });
    } finally {
      setRefreshing(false);
    }
  }, [fetchAssigned]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { ok, data } = await fetchAssigned();
        if (cancelled) return;
        if (ok && data.success) {
          setComplaints(data.complaints || []);
          if (data.metrics) setMetrics(data.metrics);
        } else {
          setBanner({ type: "error", text: data.error || "Unable to load your queue." });
        }
      } catch {
        if (!cancelled) {
          setBanner({ type: "error", text: "Network error loading your queue." });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchAssigned]);

  const handleAccept = async (c: ComplaintRecord) => {
    setAcceptingId(c._id);
    setBanner(null);
    try {
      const res = await fetch(`/api/complaints/${c._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "accept" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setBanner({ type: "error", text: data.error || "Failed to accept complaint." });
      } else {
        const emailInfo = data.emailNotification;
        setBanner({
          type: emailInfo?.sent ? "success" : "warning",
          text: emailInfo?.sent
            ? `${c.complaintId} accepted! Confirmation email sent to ${c.studentEmail}.`
            : `${c.complaintId} accepted! (Student email ${emailInfo?.skipped ? "skipped — configure SMTP" : "failed"}).`,
        });
        window.dispatchEvent(new Event("rare:complaints-updated"));
        await refreshQueue();
      }
    } catch {
      setBanner({ type: "error", text: "Network error accepting complaint." });
    } finally {
      setAcceptingId(null);
    }
  };

  const openProgressModal = (c: ComplaintRecord) => {
    setProgressTarget(c);
    setNextStatus(
      c.status === "Accepted"
        ? "Contacted"
        : c.status === "Contacted"
        ? "In Progress"
        : "Resolved"
    );
    setProgressNote("");
  };

  const handleSaveProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!progressTarget) return;
    setUpdatingProgress(true);
    try {
      const res = await fetch(`/api/complaints/${progressTarget._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_status",
          status: nextStatus,
          note: progressNote.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setBanner({ type: "error", text: data.error || "Failed to update progress." });
      } else {
        const emailInfo = data.emailNotification;
        const emailSuffix = emailInfo?.sent
          ? " Student notified via email."
          : emailInfo?.skipped
          ? " (Student email skipped — SMTP not configured)"
          : emailInfo?.error
          ? ` (Student email failed: ${emailInfo.error})`
          : "";
        setBanner({
          type: "success",
          text: `${progressTarget.complaintId} updated to "${nextStatus}".${emailSuffix}`,
        });
        setProgressTarget(null);
        window.dispatchEvent(new Event("rare:complaints-updated"));
        await refreshQueue();
      }
    } catch {
      setBanner({ type: "error", text: "Network error updating progress." });
    } finally {
      setUpdatingProgress(false);
    }
  };

  const kpis = [
    {
      label: "Total Assigned to Me",
      value: metrics.total,
      key: "All",
      cls: "border-slate-200 bg-white text-slate-900",
    },
    {
      label: "Awaiting My Acceptance",
      value: metrics.assignedCount,
      key: "Assigned",
      cls: "border-amber-200 bg-amber-50/50 text-amber-800",
    },
    {
      label: "Accepted",
      value: metrics.acceptedCount,
      key: "Accepted",
      cls: "border-indigo-200 bg-indigo-50/50 text-indigo-800",
    },
    {
      label: "Contacted / In Progress",
      value: metrics.inProgressCount,
      key: "In Progress",
      cls: "border-blue-200 bg-blue-50/50 text-blue-800",
    },
    {
      label: "Resolved",
      value: metrics.resolvedCount,
      key: "Resolved",
      cls: "border-emerald-200 bg-emerald-50/50 text-emerald-800",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#002147] to-[#0f3460] rounded-2xl p-5 sm:p-6 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-400 text-slate-950">
            <Globe className="w-3.5 h-3.5" />
            COUNTRY &amp; UNIVERSITY SUPPORT PANEL
          </span>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            My Assigned Student Complaints
          </h1>
          <p className="text-xs sm:text-sm text-slate-200">
            Accept assigned complaints, contact the student directly via phone/email, and post resolution updates for the India team.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <Link
            href="/admin/complaints/notifications"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Complaint Alerts</span>
          </Link>
          <button
            type="button"
            onClick={refreshQueue}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/20 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>Refresh Queue</span>
          </button>
        </div>
      </div>

      {banner && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs sm:text-sm font-medium flex items-center justify-between gap-2 ${
            banner.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : banner.type === "warning"
              ? "bg-amber-50 border-amber-200 text-amber-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{banner.text}</span>
          </div>
          <button type="button" onClick={() => setBanner(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {kpis.map((k) => (
          <button
            key={k.label}
            type="button"
            onClick={() => setStatusFilter(k.key)}
            className={`text-left rounded-2xl border p-4 cursor-pointer transition-all ${k.cls} ${
              statusFilter === k.key ? "ring-2 ring-[#2563eb]" : ""
            }`}
          >
            <div className="text-2xl font-bold">{k.value}</div>
            <div className="text-[11px] font-semibold opacity-80 mt-0.5">{k.label}</div>
          </button>
        ))}
      </div>

      {/* Search & Status Pills */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your assigned complaints by Complaint ID, Student Name, Email, Mobile, or Subject..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-900"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["All", "Assigned", "Accepted", "Contacted", "In Progress", "Resolved"].map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                  statusFilter === st
                    ? "bg-[#002147] text-white border-[#002147]"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {st}
              </button>
            )
          )}
        </div>
      </div>

      {/* Assigned Complaint Cards */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 flex flex-col items-center justify-center gap-2 text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin text-[#002147]" />
          <span className="text-xs font-medium">Loading your assigned complaints...</span>
        </div>
      ) : complaints.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
          <MessageSquareWarning className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">
            No assigned complaints in this view
          </h3>
          <p className="text-xs text-slate-500">
            When the India Support team assigns a student complaint to you, it will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {complaints.map((c) => {
            const latestUpdate =
              c.updates && c.updates.length > 0 ? c.updates[c.updates.length - 1] : null;
            return (
              <div
                key={c._id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[#002147]">
                        {c.complaintId}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getStatusBadgeClass(
                          c.status
                        )}`}
                      >
                        {c.status}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${getPriorityBadgeClass(
                          c.priority
                        )}`}
                      >
                        {c.priority}
                      </span>
                      <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                        {c.category}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{c.subject}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{c.description}</p>
                  </div>

                  <div className="text-[11px] text-slate-500 shrink-0 sm:text-right">
                    <div className="flex items-center sm:justify-end gap-1">
                      <Clock className="w-3 h-3" />
                      <span>Assigned: {formatDateTime(c.assignedTo?.assignedAt || c.createdAt)}</span>
                    </div>
                    <div>Updated: {formatDateTime(c.updatedAt)}</div>
                  </div>
                </div>

                {/* Student Contact & India Support Contact Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-200 space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-blue-800">
                      Student Contact Details
                    </div>
                    <div className="font-bold text-slate-900 text-sm">{c.studentName}</div>
                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={`tel:${c.studentPhone}`}
                        className="inline-flex items-center gap-1 font-mono font-bold text-emerald-700 hover:underline"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>{c.studentPhone}</span>
                      </a>
                      <a
                        href={`mailto:${c.studentEmail}`}
                        className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline break-all"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>{c.studentEmail}</span>
                      </a>
                    </div>
                    {(c.studentUniversity || c.studentCountry) && (
                      <div className="text-[11px] text-slate-600 flex items-center gap-1">
                        <Building2 className="w-3 h-3 text-slate-400" />
                        <span>
                          {c.studentUniversity || "University"} ({c.studentCountry || "Abroad"})
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Registered By (India Support Contact)
                    </div>
                    <div className="font-bold text-slate-900">
                      {c.registeredBy?.name || "India Support Team"}
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      {c.registeredBy?.email && (
                        <a
                          href={`mailto:${c.registeredBy.email}`}
                          className="inline-flex items-center gap-1 text-blue-700 hover:underline"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>{c.registeredBy.email}</span>
                        </a>
                      )}
                      {c.registeredBy?.phone && (
                        <a
                          href={`tel:${c.registeredBy.phone}`}
                          className="inline-flex items-center gap-1 font-mono font-semibold text-slate-800 hover:underline"
                        >
                          <Phone className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{c.registeredBy.phone}</span>
                        </a>
                      )}
                    </div>
                    {latestUpdate && (
                      <div className="text-[11px] text-slate-600 truncate">
                        <strong>Latest:</strong> {latestUpdate.note}
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-2">
                    {c.status === "Assigned" && (
                      <button
                        type="button"
                        disabled={acceptingId === c._id}
                        onClick={() => handleAccept(c)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        {acceptingId === c._id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <UserCheck className="w-4 h-4" />
                        )}
                        <span>Accept Complaint &amp; Email Student</span>
                      </button>
                    )}

                    {["Accepted", "Contacted", "In Progress"].includes(c.status) && (
                      <button
                        type="button"
                        onClick={() => openProgressModal(c)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                      >
                        <Activity className="w-4 h-4" />
                        <span>Update Progress / Resolve</span>
                      </button>
                    )}

                    {c.status === "Resolved" && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        Resolved on {formatDateTime(c.resolvedAt)}
                      </span>
                    )}
                  </div>

                  <Link
                    href={`/admin/complaints/${c._id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-800"
                  >
                    <span>Full Details &amp; History</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Progress Update Modal */}
      {progressTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden">
            <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Update Complaint Progress
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {progressTarget.complaintId} • {progressTarget.studentName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProgressTarget(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProgress} className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Status *</label>
                <select
                  value={nextStatus}
                  onChange={(e) =>
                    setNextStatus(
                      e.target.value as "Contacted" | "In Progress" | "Resolved"
                    )
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold"
                >
                  <option value="Contacted">Contacted (Student Spoken With)</option>
                  <option value="In Progress">In Progress (Action Ongoing)</option>
                  <option value="Resolved">Resolved (Issue Solved)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">
                  Progress Update / Resolution Note *
                </label>
                <textarea
                  required
                  rows={4}
                  value={progressNote}
                  onChange={(e) => setProgressNote(e.target.value)}
                  placeholder="Describe your call with the student or action taken with the university/hostel..."
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProgressTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingProgress}
                  className={`px-4 py-2 rounded-xl text-white font-bold cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50 ${
                    nextStatus === "Resolved"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-[#002147] hover:bg-[#001733]"
                  }`}
                >
                  {updatingProgress ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5 text-[#ffdf00]" />
                  )}
                  <span>
                    {updatingProgress
                      ? "Saving..."
                      : nextStatus === "Resolved"
                      ? "Mark Resolved"
                      : "Save Update"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
