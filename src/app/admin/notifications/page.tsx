"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  Info,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  GraduationCap,
  Phone,
  MessageSquare,
  Trash2,
  Search,
  Sparkles,
  UserCheck,
  Check,
  Clock,
  XCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const ITEMS_PER_PAGE = 15;

interface Notification {
  _id: string;
  title: string;
  message: string;
  type: string;
  link?: string;
  lead_id?: string;
  is_read: boolean;
  read_at?: string;
  createdAt: string;
}

function broadcastUnreadCount(unreadCount: number) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("rare:notifications-updated", { detail: { unreadCount } })
    );
  }
}

export default function NotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [readCount, setReadCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [leadCount, setLeadCount] = useState(0);
  const [tab, setTab] = useState<"all" | "inquiries" | "unread" | "read">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [deletingAll, setDeletingAll] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const applyCountsFromResponse = (data: {
    unreadCount?: number;
    readCount?: number;
    totalCount?: number;
    leadCount?: number;
  }) => {
    if (typeof data.unreadCount === "number") {
      setUnreadCount(data.unreadCount);
      broadcastUnreadCount(data.unreadCount);
    }
    if (typeof data.readCount === "number") setReadCount(data.readCount);
    if (typeof data.totalCount === "number") setTotalCount(data.totalCount);
    if (typeof data.leadCount === "number") setLeadCount(data.leadCount);
  };

  const applyLoadedNotifications = (data: {
    success?: boolean;
    notifications?: Notification[];
    unreadCount?: number;
    readCount?: number;
    totalCount?: number;
    leadCount?: number;
  }) => {
    if (data.success && Array.isArray(data.notifications)) {
      setNotifications(data.notifications);
      const validIdSet = new Set(data.notifications.map((n: Notification) => n._id));
      setSelectedIds((prev) => prev.filter((id) => validIdSet.has(id)));
      const computedUnread = data.notifications.filter((n: Notification) => !n.is_read).length;
      const computedRead = data.notifications.filter((n: Notification) => n.is_read).length;
      const nextUnread = typeof data.unreadCount === "number" ? data.unreadCount : computedUnread;
      setUnreadCount(nextUnread);
      setReadCount(typeof data.readCount === "number" ? data.readCount : computedRead);
      setTotalCount(typeof data.totalCount === "number" ? data.totalCount : data.notifications.length);
      setLeadCount(data.leadCount || 0);
      broadcastUnreadCount(nextUnread);
    }
  };

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      const data = await res.json();
      applyLoadedNotifications(data);
    } catch (err) {
      console.error("Failed to load notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/notifications", { cache: "no-store" });
        const data = await res.json();
        if (!cancelled) applyLoadedNotifications(data);
      } catch (err) {
        console.error("Failed to load notifications:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSyncLeads = async () => {
    setSyncing(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync_leads" }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage(data.message || "Inquiries synchronized successfully.");
        await loadNotifications();
      }
    } catch (err) {
      console.error("Sync error:", err);
    } finally {
      setSyncing(false);
      setTimeout(() => setStatusMessage(null), 4000);
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      const res = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ action: "mark_all_read" }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const nowIso = new Date().toISOString();
        setNotifications((prev) =>
          prev.map((n) => (n.is_read ? n : { ...n, is_read: true, read_at: nowIso }))
        );
        applyCountsFromResponse(data);
        setStatusMessage("All notifications marked as read.");
        setTimeout(() => setStatusMessage(null), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setMarkingAll(false);
    }
  };

  const handleMarkRead = async (id: string, keepalive = false) => {
    const target = notifications.find((n) => n._id === id);
    if (target?.is_read) return;
    setBusyId(id);
    try {
      const res = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        keepalive,
        body: JSON.stringify({ action: "mark_read", id }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const readAt = data.notification?.read_at || new Date().toISOString();
        setNotifications((prev) =>
          prev.map((n) => (n._id === id ? { ...n, is_read: true, read_at: readAt } : n))
        );
        if (typeof data.unreadCount === "number") {
          applyCountsFromResponse(data);
        } else {
          setUnreadCount((prev) => {
            const next = Math.max(0, prev - 1);
            broadcastUnreadCount(next);
            return next;
          });
          setReadCount((prev) => prev + 1);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkUnread = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ action: "mark_unread", id }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNotifications((prev) =>
          prev.map((n) => (n._id === id ? { ...n, is_read: false, read_at: undefined } : n))
        );
        if (typeof data.unreadCount === "number") {
          applyCountsFromResponse(data);
        } else {
          setUnreadCount((prev) => {
            const next = prev + 1;
            broadcastUnreadCount(next);
            return next;
          });
          setReadCount((prev) => Math.max(0, prev - 1));
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    const target = notifications.find((n) => n._id === id);
    setBusyId(id);
    try {
      const res = await fetch(`/api/notifications?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        cache: "no-store",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNotifications((prev) => prev.filter((n) => n._id !== id));
        setSelectedIds((prev) => prev.filter((item) => item !== id));
        if (typeof data.unreadCount === "number") {
          applyCountsFromResponse(data);
        } else if (target && !target.is_read) {
          setUnreadCount((prev) => {
            const next = Math.max(0, prev - 1);
            broadcastUnreadCount(next);
            return next;
          });
        }
        setStatusMessage("Notification deleted.");
        setTimeout(() => setStatusMessage(null), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} selected notification(s)?`)) {
      return;
    }
    setBulkDeleting(true);
    try {
      const res = await fetch("/api/notifications", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ action: "delete_selected", ids: selectedIds }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const deletedSet = new Set(selectedIds);
        setNotifications((prev) => prev.filter((n) => !deletedSet.has(n._id)));
        setSelectedIds([]);
        applyCountsFromResponse(data);
        setStatusMessage(data.message || "Selected notifications deleted.");
        setTimeout(() => setStatusMessage(null), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBulkDeleting(false);
    }
  };

  const handleLeaveDecisionFromNotif = async (
    notif: Notification,
    decision: "Approved" | "Rejected"
  ) => {
    if (!notif.lead_id) return;
    setBusyId(notif._id);
    try {
      const res = await fetch(`/api/attendance/${notif.lead_id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approvalDecision: decision }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMessage(`Leave request ${decision.toLowerCase()} successfully.`);
        await loadNotifications();
      } else {
        setStatusMessage(data.error || "Could not update leave request.");
      }
    } catch {
      setStatusMessage("Network error updating leave request.");
    } finally {
      setBusyId(null);
      setTimeout(() => setStatusMessage(null), 4000);
    }
  };

  const handleDeleteAll = async () => {
    if (!window.confirm("Are you sure you want to delete ALL notifications? This cannot be undone.")) {
      return;
    }
    setDeletingAll(true);
    try {
      const res = await fetch("/api/notifications?deleteAll=true", {
        method: "DELETE",
        cache: "no-store",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNotifications([]);
        setSelectedIds([]);
        applyCountsFromResponse(data);
        setStatusMessage(data.message || "All notifications deleted.");
        setTimeout(() => setStatusMessage(null), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDeletingAll(false);
    }
  };

  const handleClearRead = async () => {
    if (!window.confirm("Are you sure you want to delete all read notifications?")) return;
    try {
      const res = await fetch("/api/notifications?clearRead=true", {
        method: "DELETE",
        cache: "no-store",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await loadNotifications();
        setStatusMessage("Cleared all read notifications.");
        setTimeout(() => setStatusMessage(null), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Helper to extract phone number from message
  const extractPhone = (msg: string): string | null => {
    const match = msg.match(/(\+91\s?\d{5}\s?\d{5}|\+?\d{10,13})/);
    return match ? match[0] : null;
  };

  // Helper to extract clean digits for WhatsApp
  const cleanPhoneForWhatsApp = (raw: string): string => {
    const digits = raw.replace(/[^0-9]/g, "");
    if (digits.length === 10) return `91${digits}`;
    return digits;
  };

  const isLeadNotification = (item: Notification) => {
    return (
      item.type === "lead" ||
      item.type === "inquiry" ||
      item.title.toLowerCase().includes("inquiry") ||
      item.title.toLowerCase().includes("lead")
    );
  };

  const filtered = notifications.filter((n) => {
    if (tab === "unread" && n.is_read) return false;
    if (tab === "read" && !n.is_read) return false;
    if (tab === "inquiries" && !isLeadNotification(n)) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = n.title.toLowerCase().includes(q);
      const matchMsg = n.message.toLowerCase().includes(q);
      return matchTitle || matchMsg;
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedNotifications = filtered.slice(startIdx, startIdx + ITEMS_PER_PAGE);

  const allVisibleSelected =
    paginatedNotifications.length > 0 &&
    paginatedNotifications.every((n) => selectedIds.includes(n._id));

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAllVisible = () => {
    const visibleIds = paginatedNotifications.map((n) => n._id);
    if (allVisibleSelected) {
      const visibleSet = new Set(visibleIds);
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const goToPage = (pageNum: number) => {
    const next = Math.max(1, Math.min(pageNum, totalPages));
    setCurrentPage(next);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const getIcon = (type: string, isLead: boolean) => {
    if (isLead) {
      return <GraduationCap className="w-5 h-5 text-blue-600" />;
    }
    switch (type) {
      case "success":
      case "approved":
        return <CheckCircle2 className="w-5 h-5 text-emerald-600" />;
      case "warning":
        return <AlertTriangle className="w-5 h-5 text-amber-600" />;
      case "danger":
      case "rejected":
        return <AlertTriangle className="w-5 h-5 text-rose-600" />;
      default:
        return <Info className="w-5 h-5 text-blue-600" />;
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2.5 mb-1.5">
            <div className="w-8 h-8 rounded-lg bg-blue-500/15 text-blue-600 flex items-center justify-center border border-blue-500/30">
              <Bell className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              COMMUNICATION &amp; ENQUIRY DESK
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            Notifications &amp; Website Inquiries
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time notifications for student admission inquiries from the Contact Us page, lead forms, and system operations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleSyncLeads}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-bold border border-blue-200 shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
            title="Scan and synchronize all student leads from website"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
            <span>{syncing ? "Syncing..." : "Sync Inquiries"}</span>
          </button>

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              disabled={markingAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold border border-slate-200 shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <CheckCheck className="w-4 h-4 text-emerald-600" />
              <span>{markingAll ? "Marking..." : "Mark All Read"}</span>
            </button>
          )}

          {(totalCount > 0 || notifications.length > 0) && (
            <button
              onClick={handleDeleteAll}
              disabled={deletingAll || bulkDeleting}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold border border-rose-200 shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
              title="Delete all notifications"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{deletingAll ? "Deleting..." : "Delete All"}</span>
            </button>
          )}

          <button
            onClick={loadNotifications}
            className="p-2 text-slate-500 hover:text-slate-800 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Status banner */}
      {statusMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold px-4 py-3 rounded-xl flex items-center gap-2 animate-fade-in">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-2xs">
          <div className="text-xs text-slate-500 font-medium">Total Notifications</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{totalCount || notifications.length}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Across all events</div>
        </div>

        <div className="bg-white border border-blue-200 p-4 rounded-2xl shadow-2xs">
          <div className="text-xs text-blue-600 font-medium flex items-center gap-1">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Website Inquiries</span>
          </div>
          <div className="text-2xl font-bold text-blue-700 mt-1">{leadCount}</div>
          <div className="text-[11px] text-blue-500 mt-0.5">Contact page &amp; lead forms</div>
        </div>

        <div className="bg-white border border-rose-200 p-4 rounded-2xl shadow-2xs">
          <div className="text-xs text-rose-600 font-medium flex items-center gap-1">
            <Bell className="w-3.5 h-3.5" />
            <span>Unread Alerts</span>
          </div>
          <div className="text-2xl font-bold text-rose-600 mt-1">{unreadCount}</div>
          <div className="text-[11px] text-rose-500 mt-0.5">Requires review</div>
        </div>

        <div className="bg-white border border-emerald-200 p-4 rounded-2xl shadow-2xs">
          <div className="text-xs text-emerald-600 font-medium flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Auto-Sync Status</span>
          </div>
          <div className="text-base font-bold text-emerald-700 mt-1.5 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Live Active</span>
          </div>
          <div className="text-[11px] text-emerald-600/80 mt-0.5">Auto-captures all leads</div>
        </div>
      </div>

      {/* Filter Tabs and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => {
              setTab("all");
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              tab === "all"
                ? "bg-[#002147] text-white shadow-xs"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            All ({totalCount || notifications.length})
          </button>
          <button
            onClick={() => {
              setTab("inquiries");
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              tab === "inquiries"
                ? "bg-blue-600 text-white shadow-xs"
                : "bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200"
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Inquiries ({leadCount})</span>
          </button>
          <button
            onClick={() => {
              setTab("unread");
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              tab === "unread"
                ? "bg-rose-600 text-white shadow-xs"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            Unread ({unreadCount})
          </button>
          <button
            onClick={() => {
              setTab("read");
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              tab === "read"
                ? "bg-[#002147] text-white shadow-xs"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            Read ({readCount})
          </button>
        </div>

        {/* Search & Bulk Clear Read */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search notifications..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <button
            onClick={handleClearRead}
            className="text-[11px] font-semibold text-slate-500 hover:text-rose-600 px-2.5 py-1.5 rounded-lg hover:bg-rose-50 transition-colors shrink-0 cursor-pointer"
            title="Delete all read notifications"
          >
            Clear Read
          </button>
        </div>
      </div>

      {/* Bulk Selection Bar */}
      {!loading && filtered.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-2xs">
          <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={allVisibleSelected}
              onChange={toggleSelectAllVisible}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
            />
            <span>
              {allVisibleSelected
                ? `Deselect Page (${paginatedNotifications.length})`
                : `Select Page (${paginatedNotifications.length})`}
            </span>
          </label>

          <div className="flex flex-wrap items-center gap-2">
            {selectedIds.length > 0 && (
              <>
                <span className="text-xs font-medium text-slate-500">
                  {selectedIds.length} selected
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-2.5 py-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={handleDeleteSelected}
                  disabled={bulkDeleting || deletingAll}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>
                    {bulkDeleting ? "Deleting..." : `Delete Selected (${selectedIds.length})`}
                  </span>
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Notification Cards List */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-16 text-center text-slate-400">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
            <p className="text-xs">Loading notifications &amp; inquiries...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center text-slate-500 shadow-2xs space-y-2">
            <Bell className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="font-semibold text-slate-800 text-sm">No notifications found in this view</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {searchQuery
                ? `No notifications matched "${searchQuery}". Try a different keyword.`
                : "You are all caught up! New inquiries submitted from the website will automatically appear here."}
            </p>
            {tab !== "all" && (
              <button
                onClick={() => {
                  setTab("all");
                  setSearchQuery("");
                  setCurrentPage(1);
                }}
                className="text-xs font-bold text-blue-600 hover:underline mt-2 inline-block cursor-pointer"
              >
                View all notifications
              </button>
            )}
          </div>
        ) : (
          paginatedNotifications.map((item) => {
            const isLead = isLeadNotification(item);
            const rawPhone = extractPhone(item.message);
            const waPhone = rawPhone ? cleanPhoneForWhatsApp(rawPhone) : null;
            const isSelected = selectedIds.includes(item._id);

            return (
              <div
                key={item._id}
                className={`p-4 sm:p-5 rounded-2xl border transition-all duration-200 ${
                  isSelected
                    ? "ring-2 ring-rose-500/30 border-rose-300 bg-rose-50/20 shadow-xs"
                    : !item.is_read
                    ? isLead
                      ? "bg-blue-50/40 border-l-4 border-l-blue-600 border-y border-r border-slate-200 shadow-xs"
                      : "bg-blue-50/20 border-l-4 border-l-blue-500 border-y border-r border-slate-200 shadow-xs"
                    : "bg-white border-slate-200 hover:bg-slate-50/80 shadow-2xs"
                }`}
              >
                <div className="flex items-start gap-3 sm:gap-4">
                  {/* Selection Checkbox */}
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelect(item._id)}
                    aria-label={`Select notification: ${item.title}`}
                    className="mt-2.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer shrink-0"
                  />

                  {/* Category Icon */}
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border shadow-2xs ${
                      isLead
                        ? "bg-blue-100/70 border-blue-200 text-blue-600"
                        : "bg-white border-slate-200"
                    }`}
                  >
                    {getIcon(item.type, isLead)}
                  </div>

                  {/* Body */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                          {item.title}
                        </h3>
                        {isLead && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 border border-blue-200">
                            <Sparkles className="w-2.5 h-2.5 text-blue-600" />
                            <span>Website Lead</span>
                          </span>
                        )}
                        {item.type === "leave_request" && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                            <span>Leave Request</span>
                          </span>
                        )}
                        {!item.is_read && (
                          <span className="inline-block w-2 h-2 rounded-full bg-rose-500" title="Unread" />
                        )}
                      </div>

                      <span className="text-[11px] text-slate-400 shrink-0 font-medium flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>
                          {new Date(item.createdAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed font-dm-sans">
                      {item.message}
                    </p>

                    {/* Action Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5 mt-3 pt-3 border-t border-slate-100">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Student profile / details / university fees link */}
                        {item.link ? (
                          <Link
                            href={item.link}
                            onClick={async (e) => {
                              if (!item.is_read) {
                                e.preventDefault();
                                await handleMarkRead(item._id, true);
                                router.push(item.link!);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-[#002147] hover:bg-[#0c396d] text-white transition-colors shadow-2xs"
                          >
                            <UserCheck className="w-3.5 h-3.5 text-[#ffdf00]" />
                            <span>
                              {item.link.startsWith("/admin/university-fees")
                                ? "Open University Fees"
                                : item.link.includes("/admin/attendance")
                                ? "Open Leave Approvals"
                                : "View in Directory"}
                            </span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        ) : null}

                        {/* Quick Approve / Reject directly on Leave Request Notifications */}
                        {item.type === "leave_request" && item.lead_id && !item.is_read && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === item._id}
                              onClick={() => handleLeaveDecisionFromNotif(item, "Approved")}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve Leave</span>
                            </button>
                            <button
                              type="button"
                              disabled={busyId === item._id}
                              onClick={() => handleLeaveDecisionFromNotif(item, "Rejected")}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          </>
                        )}

                        {/* WhatsApp Contact Button */}
                        {isLead && waPhone && (
                          <a
                            href={`https://wa.me/${waPhone}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors shadow-2xs"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-white" />
                            <span>WhatsApp Student</span>
                          </a>
                        )}

                        {/* Direct Phone Call Button */}
                        {isLead && rawPhone && (
                          <a
                            href={`tel:${rawPhone.replace(/\s+/g, "")}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors"
                          >
                            <Phone className="w-3.5 h-3.5 text-blue-600" />
                            <span>Call</span>
                          </a>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {!item.is_read ? (
                          <button
                            onClick={() => handleMarkRead(item._id)}
                            disabled={busyId === item._id}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors cursor-pointer px-2.5 py-1 rounded-lg disabled:opacity-50"
                          >
                            <Check className="w-3 h-3" />
                            <span>{busyId === item._id ? "Updating..." : "Mark as read"}</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => handleMarkUnread(item._id)}
                            disabled={busyId === item._id}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-slate-700 bg-emerald-50 hover:bg-slate-100 border border-emerald-200 hover:border-slate-200 transition-colors cursor-pointer px-2.5 py-1 rounded-lg disabled:opacity-50"
                            title="Click to mark back as unread"
                          >
                            <CheckCheck className="w-3 h-3" />
                            <span>{busyId === item._id ? "Updating..." : "Read • Mark unread"}</span>
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(item._id)}
                          disabled={busyId === item._id || bulkDeleting || deletingAll}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer disabled:opacity-50"
                          title="Delete notification"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination Bar (15 Items Per Page) */}
      {!loading && filtered.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-2xs">
          <p className="text-xs text-slate-500 font-medium">
            Showing{" "}
            <span className="font-semibold text-slate-900">
              {startIdx + 1}–{Math.min(startIdx + ITEMS_PER_PAGE, filtered.length)}
            </span>{" "}
            of <span className="font-semibold text-slate-900">{filtered.length}</span> notifications
            {totalPages > 1 && (
              <span className="text-slate-400"> • Page {safePage} of {totalPages}</span>
            )}
          </p>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => goToPage(safePage - 1)}
                disabled={safePage <= 1}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(
                  (pageNum) =>
                    pageNum === 1 ||
                    pageNum === totalPages ||
                    Math.abs(pageNum - safePage) <= 1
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
                      key={`ellipsis-${idx}`}
                      className="px-1.5 text-xs text-slate-400 select-none"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => goToPage(item)}
                      className={`min-w-[30px] h-8 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        item === safePage
                          ? "bg-[#002147] text-white shadow-2xs"
                          : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200"
                      }`}
                    >
                      {item}
                    </button>
                  )
                )}

              <button
                type="button"
                onClick={() => goToPage(safePage + 1)}
                disabled={safePage >= totalPages}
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
  );
}
