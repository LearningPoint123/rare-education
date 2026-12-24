"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Building2,
  Check,
  CheckCheck,
  Clock,
  Loader2,
  MessageSquareWarning,
  RefreshCw,
} from "lucide-react";
import { formatDateTime } from "@/lib/complaints/ui";

interface ComplaintNotificationItem {
  _id: string;
  complaintMongoId: string;
  complaintId: string;
  studentName: string;
  studentUniversity: string;
  eventType: "registered" | "assigned" | "accepted" | "contacted" | "in_progress" | "resolved";
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  createdAt: string;
}

function broadcastComplaintNotifCount(unreadCount: number) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("rare:complaint-notifications-updated", {
        detail: { unreadCount },
      })
    );
  }
}

function getEventBadgeStyle(eventType: string): { label: string; cls: string } {
  switch (eventType) {
    case "registered":
      return { label: "New Registered", cls: "bg-rose-50 text-rose-700 border-rose-200" };
    case "assigned":
      return { label: "Assigned", cls: "bg-amber-50 text-amber-800 border-amber-200" };
    case "accepted":
      return { label: "Accepted", cls: "bg-indigo-50 text-indigo-700 border-indigo-200" };
    case "contacted":
      return { label: "Student Contacted", cls: "bg-sky-50 text-sky-700 border-sky-200" };
    case "in_progress":
      return { label: "In Progress", cls: "bg-blue-50 text-blue-700 border-blue-200" };
    case "resolved":
      return { label: "Resolved", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" };
    default:
      return { label: "Update", cls: "bg-slate-100 text-slate-700 border-slate-200" };
  }
}

export default function ComplaintNotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<ComplaintNotificationItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [readCount, setReadCount] = useState(0);
  const [viewerRole, setViewerRole] = useState<string>("india_support");
  const [tab, setTab] = useState<"all" | "unread" | "read">("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);

  const fetchNotifications = useCallback(async () => {
    const res = await fetch(`/api/complaints/notifications?filter=${tab}`, {
      cache: "no-store",
    });
    const data = await res.json();
    return { ok: res.ok, data };
  }, [tab]);

  const reload = useCallback(async () => {
    setRefreshing(true);
    try {
      const { ok, data } = await fetchNotifications();
      if (ok && data.success) {
        setNotifications(data.notifications || []);
        setTotalCount(data.totalCount || 0);
        setUnreadCount(data.unreadCount || 0);
        setReadCount(data.readCount || 0);
        if (data.viewerRole) setViewerRole(data.viewerRole);
        broadcastComplaintNotifCount(data.unreadCount || 0);
      }
    } finally {
      setRefreshing(false);
    }
  }, [fetchNotifications]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { ok, data } = await fetchNotifications();
        if (cancelled) return;
        if (ok && data.success) {
          setNotifications(data.notifications || []);
          setTotalCount(data.totalCount || 0);
          setUnreadCount(data.unreadCount || 0);
          setReadCount(data.readCount || 0);
          if (data.viewerRole) setViewerRole(data.viewerRole);
          broadcastComplaintNotifCount(data.unreadCount || 0);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchNotifications]);

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      const res = await fetch("/api/complaints/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mark_all_read" }),
      });
      if (res.ok) {
        await reload();
      }
    } finally {
      setMarkingAll(false);
    }
  };

  const handleToggleRead = async (item: ComplaintNotificationItem) => {
    const res = await fetch("/api/complaints/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: item.isRead ? "mark_unread" : "mark_read",
        id: item._id,
      }),
    });
    if (res.ok) {
      await reload();
    }
  };

  const handleOpenComplaint = async (item: ComplaintNotificationItem) => {
    if (!item.isRead) {
      fetch("/api/complaints/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mark_read", id: item._id }),
      })
        .then((r) => r.json())
        .then((d) => {
          if (typeof d.unreadCount === "number") {
            broadcastComplaintNotifCount(d.unreadCount);
          }
        })
        .catch(() => {});
    }
    router.push(item.link || `/admin/complaints/${item.complaintMongoId}`);
  };

  const backHref =
    viewerRole === "mongolia_employee"
      ? "/admin/complaints/assigned"
      : "/admin/complaints";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Complaints Panel</span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Bell className="w-6 h-6 text-rose-600" />
            <span>Complaint Notifications Center</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Dedicated real-time alerts exclusively for Student Complaints (separate from website inquiries &amp; fee approvals).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={reload}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          {unreadCount > 0 && (
            <button
              type="button"
              disabled={markingAll}
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#001733] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              <CheckCheck className="w-4 h-4 text-[#ffdf00]" />
              <span>{markingAll ? "Marking..." : "Mark All Read"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Summary & Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* All Complaint Alerts */}
        <button
          type="button"
          onClick={() => setTab("all")}
          className={`group text-left rounded-2xl border p-4 sm:p-5 cursor-pointer transition-all duration-200 flex items-center justify-between gap-4 ${
            tab === "all"
              ? "bg-blue-50/80 border-blue-400 shadow-xs ring-2 ring-blue-500/15"
              : "bg-white border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/60"
          }`}
        >
          <div className="space-y-1 min-w-0">
            <div
              className={`text-xs font-semibold uppercase tracking-wider ${
                tab === "all" ? "text-[#002147]" : "text-slate-500"
              }`}
            >
              All Complaint Alerts
            </div>
            <div
              className={`text-2xl sm:text-3xl font-bold tracking-tight kpi-val ${
                tab === "all" ? "text-[#002147]" : "text-slate-900"
              }`}
            >
              {totalCount}
            </div>
            <div
              className={`text-[11px] font-medium ${
                tab === "all" ? "text-blue-700/80" : "text-slate-400"
              }`}
            >
              Total complaint feed
            </div>
          </div>
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border transition-colors ${
              tab === "all"
                ? "bg-blue-100/80 border-blue-200 text-[#002147]"
                : "bg-slate-50 border-slate-200 text-[#002147] group-hover:bg-slate-100"
            }`}
          >
            <Bell className="w-5 h-5" />
          </div>
        </button>

        {/* Unread Alerts */}
        <button
          type="button"
          onClick={() => setTab("unread")}
          className={`group text-left rounded-2xl border p-4 sm:p-5 cursor-pointer transition-all duration-200 flex items-center justify-between gap-4 ${
            tab === "unread"
              ? "bg-rose-50/90 border-rose-400 shadow-xs ring-2 ring-rose-500/15"
              : "bg-white border-rose-200/70 hover:border-rose-300 hover:bg-rose-50/35"
          }`}
        >
          <div className="space-y-1 min-w-0">
            <div
              className={`text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 ${
                tab === "unread" ? "text-rose-700" : "text-rose-600"
              }`}
            >
              {unreadCount > 0 && (
                <span className="w-2 h-2 rounded-full shrink-0 bg-rose-500 animate-pulse" />
              )}
              <span>Unread Alerts</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold tracking-tight kpi-val text-rose-700">
              {unreadCount}
            </div>
            <div
              className={`text-[11px] font-medium ${
                tab === "unread" ? "text-rose-600" : "text-rose-500/85"
              }`}
            >
              Needs attention
            </div>
          </div>
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border transition-colors ${
              tab === "unread"
                ? "bg-rose-100 border-rose-200 text-rose-700"
                : "bg-rose-50 border-rose-200 text-rose-600 group-hover:bg-rose-100"
            }`}
          >
            <MessageSquareWarning className="w-5 h-5" />
          </div>
        </button>

        {/* Read Alerts */}
        <button
          type="button"
          onClick={() => setTab("read")}
          className={`group text-left rounded-2xl border p-4 sm:p-5 cursor-pointer transition-all duration-200 flex items-center justify-between gap-4 ${
            tab === "read"
              ? "bg-emerald-50/90 border-emerald-400 shadow-xs ring-2 ring-emerald-500/15"
              : "bg-white border-emerald-200/70 hover:border-emerald-300 hover:bg-emerald-50/35"
          }`}
        >
          <div className="space-y-1 min-w-0">
            <div
              className={`text-xs font-semibold uppercase tracking-wider ${
                tab === "read" ? "text-emerald-800" : "text-emerald-700"
              }`}
            >
              Read Alerts
            </div>
            <div className="text-2xl sm:text-3xl font-bold tracking-tight kpi-val text-emerald-700">
              {readCount}
            </div>
            <div
              className={`text-[11px] font-medium ${
                tab === "read" ? "text-emerald-700" : "text-emerald-600/85"
              }`}
            >
              Already reviewed
            </div>
          </div>
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border transition-colors ${
              tab === "read"
                ? "bg-emerald-100 border-emerald-200 text-emerald-700"
                : "bg-emerald-50 border-emerald-200 text-emerald-600 group-hover:bg-emerald-100"
            }`}
          >
            <CheckCheck className="w-5 h-5" />
          </div>
        </button>
      </div>

      {/* Notification Feed */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center gap-2 text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin text-[#002147]" />
            <span className="text-xs font-medium">Loading complaint alerts...</span>
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <MessageSquareWarning className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-900">
              No complaint notifications
            </h3>
            <p className="text-xs text-slate-500">
              Alerts for your permitted complaints will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200/70">
            {notifications.map((item) => {
              const badge = getEventBadgeStyle(item.eventType);
              return (
                <div
                  key={item._id}
                  className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors border-l-4 ${
                    item.isRead
                      ? "bg-emerald-50/40 hover:bg-emerald-50/70 border-l-emerald-500"
                      : "bg-rose-50/80 hover:bg-rose-50 border-l-rose-600"
                  }`}
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          item.isRead
                            ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                            : "bg-rose-600 text-white border-rose-600"
                        }`}
                      >
                        {!item.isRead && (
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                        )}
                        <span>{item.isRead ? "Read" : "Unread"}</span>
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#002147]">
                        {item.complaintId}
                      </span>
                      {item.studentUniversity && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-white/80 border border-slate-200/80 px-2 py-0.5 rounded">
                          <Building2 className="w-3 h-3" />
                          {item.studentUniversity}
                        </span>
                      )}
                    </div>

                    <div className="text-sm font-bold text-slate-900">{item.title}</div>
                    <p className="text-xs text-slate-600">{item.message}</p>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{formatDateTime(item.createdAt)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleRead(item)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer inline-flex items-center gap-1 transition-colors ${
                        item.isRead
                          ? "bg-white hover:bg-slate-100 border-slate-200 text-slate-600"
                          : "bg-white hover:bg-rose-100/70 border-rose-200 text-rose-700"
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{item.isRead ? "Mark Unread" : "Mark Read"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenComplaint(item)}
                      className="px-3.5 py-1.5 rounded-xl bg-[#002147] hover:bg-[#001733] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                    >
                      <span>Open Complaint</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#ffdf00]" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
