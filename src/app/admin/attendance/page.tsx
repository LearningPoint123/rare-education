"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDestinations } from "@/hooks/useDestinations";
import {
  Calendar,
  CheckCircle2,
  Download,
  Edit3,
  FileSpreadsheet,
  Filter,
  Loader2,
  LogIn,
  LogOut,
  MapPin,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  X,
  XCircle,
  AlertCircle,
  Coffee,
  Briefcase,
  Eye,
  Palmtree,
} from "lucide-react";

type TabMode = "my" | "team" | "leaves" | "monthly";

interface ActorInfo {
  id: string;
  name: string;
  email: string;
  role: string;
  designation: string;
  assignedCountry: string;
  isManager: boolean;
  isSuperAdmin?: boolean;
}

interface PunchLocation {
  address: string;
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  source: "GPS" | "Manual" | "IP" | "";
}

interface AttendanceRecord {
  _id: string;
  userId: string;
  userName: string;
  userEmail: string;
  designation: string;
  assignedCountry: string;
  date: string;
  month: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  workHours: number;
  status: "Present" | "Late" | "Half-Day" | "On Leave" | "Absent" | "Holiday";
  workMode: "Office" | "Remote / WFH" | "University Campus" | "Field Visit";
  isLate: boolean;
  note: string;
  markedBy: string;
  checkInIp?: string;
  checkOutIp?: string;
  checkInLocation?: PunchLocation | null;
  checkOutLocation?: PunchLocation | null;
  leaveRequest?: {
    requested: boolean;
    leaveType: string;
    reason: string;
    approvalStatus: "None" | "Pending" | "Approved" | "Rejected";
    reviewedBy?: string;
  };
}

interface TeamRosterRow {
  userId: string;
  name: string;
  email: string;
  role: string;
  designation: string;
  assignedCountry: string;
  attendanceId: string | null;
  date: string;
  status: string;
  workMode: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  workHours: number;
  note: string;
  markedBy: string;
  checkInIp?: string;
  checkOutIp?: string;
  checkInLocation?: PunchLocation | null;
  checkOutLocation?: PunchLocation | null;
  leaveRequest?: {
    requested: boolean;
    leaveType: string;
    reason: string;
    approvalStatus: string;
  } | null;
}

interface LeaveHistoryRow {
  _id: string;
  userName: string;
  designation: string;
  assignedCountry: string;
  date: string;
  note: string;
  leaveRequest?: {
    requested: boolean;
    leaveType: string;
    reason: string;
    approvalStatus: "None" | "Pending" | "Approved" | "Rejected";
    reviewedBy?: string;
  };
}

interface EmployeeDetailState {
  employee: {
    name: string;
    email: string;
    designation: string;
    assignedCountry: string;
  };
  records: AttendanceRecord[];
  summary: SummaryCounts;
}

interface MonthlyMatrixRow {
  userId: string;
  name: string;
  email: string;
  designation: string;
  assignedCountry: string;
  baseSalary: number;
  paidLeavePerMonth?: number;
  paidLeaveAllowance?: number;
  paidLeaveUsed?: number;
  daysInMonth?: number;
  payableDays?: number;
  attendanceDeduction?: number;
  estimatedNetSalary?: number;
  present: number;
  late: number;
  halfDay: number;
  onLeave: number;
  absent: number;
  totalHours: number;
  attendancePercent: number;
}

interface SummaryCounts {
  present: number;
  late: number;
  halfDay: number;
  onLeave: number;
  absent: number;
  totalHours: number;
  trackedDays: number;
  attendancePercent: number;
}

const STATUS_BADGE: Record<string, string> = {
  Present: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Late: "bg-amber-50 text-amber-800 border-amber-200",
  "Half-Day": "bg-orange-50 text-orange-700 border-orange-200",
  "On Leave": "bg-sky-50 text-sky-700 border-sky-200",
  Absent: "bg-rose-50 text-rose-700 border-rose-200",
  Holiday: "bg-indigo-50 text-indigo-700 border-indigo-200",
  "Not Marked": "bg-slate-100 text-slate-600 border-slate-200",
};

const WORK_MODES = ["Office", "Remote / WFH", "University Campus", "Field Visit"] as const;

function formatISTTime(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return "—";
  }
}

function toISTInputHHMM(iso?: string | null): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    const istMs = d.getTime() + 5.5 * 60 * 60 * 1000;
    return new Date(istMs).toISOString().slice(11, 16);
  } catch {
    return "";
  }
}

function formatDurationSeconds(ms: number): string {
  if (ms <= 0) return "00:00:00";
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const esc = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = "\uFEFF" + [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

async function capturePunchLocation(manualAddress: string): Promise<{
  address: string;
  latitude?: number;
  longitude?: number;
  accuracy?: number;
}> {
  const trimmed = manualAddress.trim();
  if (typeof window === "undefined" || !("geolocation" in navigator)) {
    return { address: trimmed };
  }

  const getPos = (highAccuracy: boolean, timeoutMs: number) =>
    new Promise<GeolocationPosition | null>((resolve) => {
      let settled = false;
      const done = (val: GeolocationPosition | null) => {
        if (!settled) {
          settled = true;
          resolve(val);
        }
      };
      const timer = setTimeout(() => done(null), timeoutMs + 300);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          clearTimeout(timer);
          done(pos);
        },
        () => {
          clearTimeout(timer);
          done(null);
        },
        { enableHighAccuracy: highAccuracy, timeout: timeoutMs, maximumAge: 180000 }
      );
    });

  // Try high-accuracy briefly first, then fallback to fast network/Wi-Fi location for desktop browsers
  const pos = (await getPos(true, 3000)) || (await getPos(false, 4500));
  if (pos) {
    return {
      address: trimmed,
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude,
      accuracy: pos.coords.accuracy,
    };
  }
  return { address: trimmed };
}

function renderLocationBadge(
  loc?: PunchLocation | null,
  labelPrefix?: string,
  fallbackIp?: string
) {
  const address = loc?.address || (fallbackIp ? (fallbackIp === "::1" || fallbackIp === "127.0.0.1" ? "Localhost" : `IP ${fallbackIp}`) : "");
  if (!address) return null;
  const hasCoords = loc && loc.latitude !== null && loc.longitude !== null;
  const mapUrl = hasCoords ? `https://maps.google.com/?q=${loc.latitude},${loc.longitude}` : "";
  return (
    <div className="flex items-center gap-1.5 text-[11px] text-slate-700 max-w-full">
      <MapPin className={`w-3 h-3 shrink-0 ${hasCoords ? "text-emerald-600" : "text-rose-500"}`} />
      <span className="truncate font-medium" title={address}>
        {labelPrefix ? `${labelPrefix}: ` : ""}
        {address}
      </span>
      {loc?.source === "GPS" && (
        <span className="px-1 py-0.2 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-semibold shrink-0">
          GPS
        </span>
      )}
      {hasCoords && (
        <a
          href={mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-1.5 py-0.2 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[9.5px] font-semibold shrink-0"
        >
          Map
        </a>
      )}
    </div>
  );
}

function AdminAttendancePageContent() {
  const searchParams = useSearchParams();
  const initialTabParam = searchParams.get("tab") as TabMode | null;
  const { countries: activeCountries } = useDestinations();

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [todayDate, setTodayDate] = useState<string>(() => {
    const ist = Date.now() + 5.5 * 60 * 60 * 1000;
    return new Date(ist).toISOString().slice(0, 10);
  });
  const [selectedDate, setSelectedDate] = useState<string>(todayDate);
  const [selectedMonth, setSelectedMonth] = useState<string>(todayDate.slice(0, 7));

  const [tab, setTab] = useState<TabMode>(() =>
    initialTabParam && ["my", "team", "leaves", "monthly"].includes(initialTabParam)
      ? initialTabParam
      : "my"
  );
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [actor, setActor] = useState<ActorInfo | null>(null);
  const [myTodayRecord, setMyTodayRecord] = useState<AttendanceRecord | null>(null);
  const [myMonthlyRecords, setMyMonthlyRecords] = useState<AttendanceRecord[]>([]);
  const [myLeaveHistory, setMyLeaveHistory] = useState<LeaveHistoryRow[]>([]);
  const [mySummary, setMySummary] = useState<SummaryCounts>({
    present: 0,
    late: 0,
    halfDay: 0,
    onLeave: 0,
    absent: 0,
    totalHours: 0,
    trackedDays: 0,
    attendancePercent: 0,
  });

  // Manager data
  const [teamMetrics, setTeamMetrics] = useState({
    totalStaff: 0,
    present: 0,
    late: 0,
    halfDay: 0,
    onLeave: 0,
    absent: 0,
    holiday: 0,
    notMarked: 0,
    checkedOut: 0,
    pendingLeaves: 0,
  });
  const [teamRoster, setTeamRoster] = useState<TeamRosterRow[]>([]);
  const [monthlyMatrix, setMonthlyMatrix] = useState<MonthlyMatrixRow[]>([]);
  const [pendingLeaves, setPendingLeaves] = useState<AttendanceRecord[]>([]);
  const [recentLeaves, setRecentLeaves] = useState<LeaveHistoryRow[]>([]);

  // Filters (Manager)
  const [countryFilter, setCountryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Self Check-In inputs
  const [workMode, setWorkMode] = useState<(typeof WORK_MODES)[number]>("Office");
  const [punchNote, setPunchNote] = useState("");
  const [punchLocation, setPunchLocation] = useState("");
  const [detectingLoc, setDetectingLoc] = useState(false);

  // Leave Request Modal
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const [leaveDate, setLeaveDate] = useState(todayDate);
  const [leaveEndDate, setLeaveEndDate] = useState(todayDate);
  const [leaveType, setLeaveType] = useState<"Casual" | "Sick" | "Earned" | "Half-Day" | "Work From Home">("Casual");
  const [leaveReason, setLeaveReason] = useState("");

  // Employee Monthly Detail Modal (Manager View)
  const [detailModal, setDetailModal] = useState<EmployeeDetailState | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Manager Edit Modal
  const [editRow, setEditRow] = useState<TeamRosterRow | null>(null);
  const [editStatus, setEditStatus] = useState<string>("Present");
  const [editWorkMode, setEditWorkMode] = useState<string>("Office");
  const [editInTime, setEditInTime] = useState<string>("09:30");
  const [editOutTime, setEditOutTime] = useState<string>("");
  const [editNote, setEditNote] = useState<string>("");

  // Super Admin Grant Paid Leave Modal
  const [paidLeaveModalOpen, setPaidLeaveModalOpen] = useState(false);
  const [paidLeaveUserId, setPaidLeaveUserId] = useState("");
  const [paidLeaveDate, setPaidLeaveDate] = useState(todayDate);
  const [paidLeaveEndDate, setPaidLeaveEndDate] = useState(todayDate);
  const [paidLeaveType, setPaidLeaveType] = useState<
    "Paid Leave" | "Casual" | "Sick" | "Earned" | "Half-Day" | "Work From Home"
  >("Paid Leave");
  const [paidLeaveReason, setPaidLeaveReason] = useState("");

  // Super Admin Monthly Paid Leave Quota Modal
  const [quotaModalOpen, setQuotaModalOpen] = useState(false);
  const [quotaApplyAll, setQuotaApplyAll] = useState(true);
  const [quotaUserId, setQuotaUserId] = useState("");
  const [quotaDays, setQuotaDays] = useState<number>(1);

  // Live clock tick
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const notify = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchAttendancePayload = useCallback(async () => {
    const wantTeamScope = tab !== "my" || actor?.isManager;
    const params = new URLSearchParams({
      scope: wantTeamScope ? "team" : "self",
      date: selectedDate,
      month: selectedMonth,
      country: countryFilter,
      status: statusFilter,
      search: searchQuery,
    });

    const res = await fetch(`/api/attendance?${params.toString()}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    if (data.success && data.actor?.isManager && !wantTeamScope) {
      const teamParams = new URLSearchParams({
        scope: "team",
        date: selectedDate,
        month: selectedMonth,
        country: countryFilter,
        status: statusFilter,
        search: searchQuery,
      });
      const teamRes = await fetch(`/api/attendance?${teamParams.toString()}`, {
        cache: "no-store",
      });
      if (teamRes.ok) {
        return await teamRes.json();
      }
    }
    return data;
  }, [tab, actor?.isManager, selectedDate, selectedMonth, countryFilter, statusFilter, searchQuery]);

  const applyAttendancePayload = useCallback((data: Record<string, unknown> | null) => {
    if (!data || !data.success) return;
    if (typeof data.todayDate === "string") setTodayDate(data.todayDate);
    if (data.actor) setActor(data.actor as ActorInfo);
    setMyTodayRecord((data.myTodayRecord as AttendanceRecord) || null);
    setMyMonthlyRecords((data.myMonthlyRecords as AttendanceRecord[]) || []);
    setMyLeaveHistory((data.myLeaveHistory as LeaveHistoryRow[]) || []);
    if (data.mySummary) setMySummary(data.mySummary as SummaryCounts);
    if (data.teamMetrics) {
      setTeamMetrics(data.teamMetrics as typeof teamMetrics);
    }
    if (data.teamDailyRoster) setTeamRoster(data.teamDailyRoster as TeamRosterRow[]);
    if (data.monthlyMatrix) setMonthlyMatrix(data.monthlyMatrix as MonthlyMatrixRow[]);
    if (data.pendingLeaves) setPendingLeaves(data.pendingLeaves as AttendanceRecord[]);
    if (data.recentLeaves) setRecentLeaves(data.recentLeaves as LeaveHistoryRow[]);
  }, []);

  const loadAttendance = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const data = await fetchAttendancePayload();
        applyAttendancePayload(data);
      } catch {
        notify("err", "Could not fetch attendance data.");
      } finally {
        setLoading(false);
      }
    },
    [fetchAttendancePayload, applyAttendancePayload]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchAttendancePayload();
        if (!cancelled) applyAttendancePayload(data);
      } catch {
        if (!cancelled) notify("err", "Could not fetch attendance data.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchAttendancePayload, applyAttendancePayload]);

  const handleDetectGpsLocation = async () => {
    setDetectingLoc(true);
    try {
      const loc = await capturePunchLocation("");
      if (loc.latitude !== undefined && loc.longitude !== undefined) {
        const res = await fetch(
          `/api/attendance?geocodeLat=${loc.latitude}&geocodeLng=${loc.longitude}`,
          { cache: "no-store" }
        );
        const data = await res.json();
        const addr =
          data?.success && data.address
            ? data.address
            : `${loc.latitude.toFixed(5)}, ${loc.longitude.toFixed(5)}`;
        setPunchLocation(addr);
        notify("ok", `GPS location detected: ${addr}`);
      } else {
        notify(
          "err",
          "Browser location permission is blocked or unavailable. Please allow Location in site settings or type your location."
        );
      }
    } finally {
      setDetectingLoc(false);
    }
  };

  // Self Check-In
  const handleCheckIn = async () => {
    setBusyAction(true);
    try {
      const locPayload = await capturePunchLocation(punchLocation);
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "check_in",
          workMode,
          note: punchNote,
          location: locPayload,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        notify("err", data.error || "Check-In failed");
      } else {
        setPunchNote("");
        setPunchLocation("");
        const addr = data.record?.checkInLocation?.address;
        notify(
          "ok",
          `Checked In at ${formatISTTime(data.record?.checkInTime)} (${data.record?.status})${
            addr ? ` • ${addr}` : ""
          }`
        );
        await loadAttendance(true);
      }
    } finally {
      setBusyAction(false);
    }
  };

  // Self Check-Out
  const handleCheckOut = async () => {
    setBusyAction(true);
    try {
      const locPayload = await capturePunchLocation(punchLocation);
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "check_out",
          note: punchNote,
          location: locPayload,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        notify("err", data.error || "Check-Out failed");
      } else {
        setPunchNote("");
        setPunchLocation("");
        const addr = data.record?.checkOutLocation?.address;
        notify(
          "ok",
          `Checked Out! Logged ${data.record?.workHours || 0} hrs today${addr ? ` • ${addr}` : ""}.`
        );
        await loadAttendance(true);
      }
    } finally {
      setBusyAction(false);
    }
  };

  // Self Request Leave (single or date range)
  const handleSubmitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction(true);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "request_leave",
          date: leaveDate,
          endDate: leaveEndDate || leaveDate,
          leaveType,
          reason: leaveReason,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        notify("err", data.error || "Failed to submit leave request");
      } else {
        setLeaveModalOpen(false);
        setLeaveReason("");
        const cnt = Number(data.count || 1);
        notify(
          "ok",
          `Leave request (${cnt} day${cnt > 1 ? "s" : ""}) sent to Super Admin for approval. It will appear on attendance once approved.`
        );
        await loadAttendance(true);
      }
    } finally {
      setBusyAction(false);
    }
  };

  // Super Admin: Grant Paid Leave directly
  const handleGrantPaidLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paidLeaveUserId) {
      notify("err", "Please select an employee.");
      return;
    }
    setBusyAction(true);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "admin_grant_paid_leave",
          userId: paidLeaveUserId,
          date: paidLeaveDate,
          endDate: paidLeaveEndDate || paidLeaveDate,
          leaveType: paidLeaveType,
          reason: paidLeaveReason || `${paidLeaveType} granted by Super Admin`,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        notify("err", data.error || "Failed to grant Paid Leave");
      } else {
        setPaidLeaveModalOpen(false);
        setPaidLeaveReason("");
        notify("ok", data.message || "Paid Leave granted successfully.");
        await loadAttendance(true);
      }
    } finally {
      setBusyAction(false);
    }
  };

  // Super Admin: Set Monthly Paid Leave Quota per employee or for all active staff
  const handleSavePaidLeaveQuota = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quotaApplyAll && !quotaUserId) {
      notify("err", "Please select an employee or apply to all active staff.");
      return;
    }
    setBusyAction(true);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "admin_set_paid_leave_quota",
          applyToAll: quotaApplyAll,
          userId: quotaApplyAll ? undefined : quotaUserId,
          paidLeavePerMonth: Math.max(0, Math.min(31, Number(quotaDays) || 0)),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        notify("err", data.error || "Failed to update paid leave quota");
      } else {
        setQuotaModalOpen(false);
        notify("ok", data.message || "Monthly paid leave quota updated.");
        await loadAttendance(true);
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveTodayNote = async () => {
    if (!punchNote.trim()) return;
    setBusyAction(true);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_note", note: punchNote }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPunchNote("");
        notify("ok", "Daily work note saved.");
        await loadAttendance(true);
      } else {
        notify("err", data.error || "Could not save note");
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleViewEmployeeLogs = async (userId: string) => {
    setDetailLoading(true);
    try {
      const res = await fetch(
        `/api/attendance?userId=${encodeURIComponent(userId)}&month=${encodeURIComponent(selectedMonth)}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        setDetailModal({
          employee: data.employee,
          records: data.records || [],
          summary: data.summary,
        });
      } else {
        notify("err", data.error || "Failed to load employee logs");
      }
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCancelLeave = async (id: string) => {
    setBusyAction(true);
    try {
      const res = await fetch(`/api/attendance/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel_leave" }),
      });
      if (res.ok) {
        notify("ok", "Pending leave request cancelled.");
        await loadAttendance(true);
      }
    } finally {
      setBusyAction(false);
    }
  };

  // Manager: 1-Click Status Mark
  const handleQuickMark = async (row: TeamRosterRow, newStatus: string) => {
    setBusyAction(true);
    const isNonWorking =
      newStatus === "Absent" || newStatus === "On Leave" || newStatus === "Holiday";
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "manager_mark",
          userId: row.userId,
          date: selectedDate,
          status: newStatus,
          workMode: row.workMode || "Office",
          checkInTime: isNonWorking
            ? null
            : row.checkInTime || (newStatus === "Late" ? "10:30" : "09:30"),
          checkOutTime: isNonWorking ? null : row.checkOutTime,
          note: row.note || `Marked ${newStatus} by Manager`,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        notify("ok", `${row.name} marked ${newStatus}.`);
        await loadAttendance(true);
      } else {
        notify("err", data.error || "Update failed");
      }
    } finally {
      setBusyAction(false);
    }
  };

  // Manager: Open Edit Modal
  const openEditModal = (row: TeamRosterRow) => {
    const initialStatus = row.status === "Not Marked" ? "Present" : row.status;
    const isNonWorking =
      initialStatus === "Absent" || initialStatus === "On Leave" || initialStatus === "Holiday";
    setEditRow(row);
    setEditStatus(initialStatus);
    setEditWorkMode(row.workMode || "Office");
    setEditInTime(
      isNonWorking ? "" : toISTInputHHMM(row.checkInTime) || (initialStatus === "Late" ? "10:30" : "09:30")
    );
    setEditOutTime(isNonWorking ? "" : toISTInputHHMM(row.checkOutTime) || "");
    setEditNote(row.note || "");
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editRow) return;
    setBusyAction(true);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "manager_mark",
          userId: editRow.userId,
          date: selectedDate,
          status: editStatus,
          workMode: editWorkMode,
          checkInTime: editInTime || null,
          checkOutTime: editOutTime || null,
          note: editNote,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setEditRow(null);
        notify("ok", `Updated attendance for ${editRow.name}.`);
        await loadAttendance(true);
      } else {
        notify("err", data.error || "Failed to save attendance");
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleDeleteRecord = async (attendanceId: string, staffName: string) => {
    if (!confirm(`Reset/delete attendance entry for ${staffName}?`)) return;
    setBusyAction(true);
    try {
      const res = await fetch(`/api/attendance/${attendanceId}`, { method: "DELETE" });
      if (res.ok) {
        notify("ok", `Reset attendance for ${staffName}.`);
        await loadAttendance(true);
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleBulkMarkPresent = async () => {
    const scopeLabel = countryFilter !== "All" ? ` (${countryFilter})` : "";
    if (!confirm(`Mark all unmarked active employees${scopeLabel} as Present for ${selectedDate}?`)) return;
    setBusyAction(true);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "manager_bulk_present",
          date: selectedDate,
          country: countryFilter,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        notify("ok", data.message || "Bulk attendance updated.");
        await loadAttendance(true);
      } else {
        notify("err", data.error || "Bulk update failed");
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleBulkMarkHoliday = async () => {
    const scopeLabel = countryFilter !== "All" ? ` (${countryFilter})` : "";
    if (!confirm(`Mark unmarked active staff${scopeLabel} as Holiday for ${selectedDate}?`)) return;
    setBusyAction(true);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "manager_bulk_holiday",
          date: selectedDate,
          country: countryFilter,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        notify("ok", data.message || "Holiday marked.");
        await loadAttendance(true);
      } else {
        notify("err", data.error || "Holiday mark failed");
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleLeaveDecision = async (id: string, decision: "Approved" | "Rejected") => {
    setBusyAction(true);
    try {
      const res = await fetch(`/api/attendance/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approvalDecision: decision }),
      });
      if (res.ok) {
        notify("ok", `Leave request ${decision.toLowerCase()}.`);
        await loadAttendance(true);
      }
    } finally {
      setBusyAction(false);
    }
  };

  // Calendar builder for My Attendance
  const calendarDays = useMemo(() => {
    const [yrStr, moStr] = selectedMonth.split("-");
    const year = Number(yrStr);
    const monthIdx = Number(moStr) - 1;
    if (!year || monthIdx < 0) return [];
    const totalDays = new Date(year, monthIdx + 1, 0).getDate();
    const firstWeekday = (new Date(year, monthIdx, 1).getDay() + 6) % 7; // Monday = 0
    const recMap = new Map<string, AttendanceRecord>();
    for (const r of myMonthlyRecords) recMap.set(r.date, r);

    const cells: { day: number | null; dateStr: string; record?: AttendanceRecord }[] = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ day: null, dateStr: `empty-${i}` });
    }
    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${yrStr}-${moStr}-${String(d).padStart(2, "0")}`;
      cells.push({ day: d, dateStr, record: recMap.get(dateStr) });
    }
    return cells;
  }, [selectedMonth, myMonthlyRecords]);

  // Live timer if checked in today and not checked out
  const isCheckedIn = Boolean(myTodayRecord?.checkInTime);
  const isCheckedOut = Boolean(myTodayRecord?.checkOutTime);
  const liveElapsedMs =
    isCheckedIn && !isCheckedOut && myTodayRecord?.checkInTime
      ? Math.max(0, nowMs - new Date(myTodayRecord.checkInTime).getTime())
      : 0;

  const liveClockFormatted = useMemo(() => {
    return new Date(nowMs).toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  }, [nowMs]);

  const filterCountries = ["All", ...activeCountries, "India"];

  if (loading && !actor) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-[#002147]" />
        <p className="text-sm font-medium">Loading attendance desk...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-xl border text-xs font-semibold flex items-center gap-2 ${
            toast.type === "ok"
              ? "bg-emerald-950 text-white border-emerald-700"
              : "bg-rose-950 text-white border-rose-700"
          }`}
        >
          {toast.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Top Minimal Executive Header + Segmented Tabs */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-500">
              <span>Staff, Roles &amp; Payroll</span>
              <span className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold tabular-nums">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                IST Live: {liveClockFormatted}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
              Staff Attendance &amp; Leave Desk
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Signed in as <span className="font-medium text-slate-800">{actor?.name}</span> (
              {actor?.designation} • {actor?.assignedCountry})
            </p>
          </div>

          {/* Quick Punch + Segmented Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
            {!isCheckedOut ? (
              !isCheckedIn ? (
                <button
                  type="button"
                  disabled={
                    busyAction ||
                    (myTodayRecord?.status === "On Leave" &&
                      myTodayRecord?.leaveRequest?.approvalStatus === "Approved")
                  }
                  onClick={handleCheckIn}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {busyAction ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <LogIn className="w-3.5 h-3.5" />
                  )}
                  <span>Mark Check-In</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={handleCheckOut}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {busyAction ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <LogOut className="w-3.5 h-3.5" />
                  )}
                  <span>Mark Check-Out</span>
                  <span className="font-mono text-[10.5px] bg-white/15 px-1.5 py-0.2 rounded tabular-nums">
                    {formatDurationSeconds(liveElapsedMs)}
                  </span>
                </button>
              )
            ) : (
              <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium inline-flex items-center gap-1.5 tabular-nums">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Punched ({myTodayRecord?.workHours || 0}h)</span>
              </span>
            )}

            <div className="bg-slate-100/90 p-1 rounded-xl inline-flex flex-wrap items-center gap-1 border border-slate-200/60">
            <button
              type="button"
              onClick={() => setTab("my")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                tab === "my"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>My Attendance</span>
            </button>

            {actor?.isManager && (
              <>
                <button
                  type="button"
                  onClick={() => setTab("team")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                    tab === "team"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Manage Team ({teamMetrics.totalStaff})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTab("leaves")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                    tab === "leaves"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Coffee className="w-3.5 h-3.5" />
                  <span>Leave Approvals</span>
                  {teamMetrics.pendingLeaves > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 border border-amber-200 text-[10px] font-semibold">
                      {teamMetrics.pendingLeaves}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setTab("monthly")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                    tab === "monthly"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Monthly Report</span>
                </button>
              </>
            )}
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: MY ATTENDANCE (PERSONAL CHECK-IN / OUT & CALENDAR) */}
      {/* ======================================================== */}
      {tab === "my" && (
        <div className="space-y-6">
          {/* Today's Punch Card */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Today ({todayDate})
                  </span>
                  <h2 className="text-base sm:text-lg font-semibold text-slate-900">
                    Daily Check-In &amp; Check-Out
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                      myTodayRecord
                        ? STATUS_BADGE[myTodayRecord.status] || STATUS_BADGE["Not Marked"]
                        : STATUS_BADGE["Not Marked"]
                    }`}
                  >
                    {myTodayRecord ? myTodayRecord.status : "Not Checked In Yet"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setLeaveDate(todayDate);
                      setLeaveEndDate(todayDate);
                      setLeaveModalOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                  >
                    + Apply Leave / Half-Day
                  </button>
                </div>
              </div>

              {/* Shift Policy Strip */}
              <div className="px-3.5 py-2.5 rounded-lg bg-slate-50/80 border border-slate-200/70 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                <span>
                  <strong className="font-medium text-slate-800">Shift Timing:</strong> 09:30 AM IST · Grace till 10:15 AM IST
                </span>
                <span>
                  <strong className="font-medium text-slate-800">Full Day:</strong> ≥ 4.0 hrs logged (under 4h flags Half-Day)
                </span>
              </div>

              {/* Punch Status Timeline */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50/60 border border-slate-200/80">
                  <p className="text-[11px] text-slate-500 font-medium">Check-In Time</p>
                  <p className="text-base font-semibold text-slate-900 mt-1 tabular-nums">
                    {formatISTTime(myTodayRecord?.checkInTime)}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {myTodayRecord?.workMode || "Shift: 09:30 AM"}
                  </p>
                  {myTodayRecord?.checkInLocation?.address && (
                    <div className="mt-1">
                      {renderLocationBadge(myTodayRecord.checkInLocation)}
                    </div>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50/60 border border-slate-200/80">
                  <p className="text-[11px] text-slate-500 font-medium">Check-Out Time</p>
                  <p className="text-base font-semibold text-slate-900 mt-1 tabular-nums">
                    {formatISTTime(myTodayRecord?.checkOutTime)}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {isCheckedOut ? "Shift Closed" : isCheckedIn ? "Session Active" : "Pending Check-In"}
                  </p>
                  {myTodayRecord?.checkOutLocation?.address && (
                    <div className="mt-1">
                      {renderLocationBadge(myTodayRecord.checkOutLocation)}
                    </div>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-200/80">
                  <p className="text-[11px] text-blue-700 font-medium">Working Duration</p>
                  <p className="text-base font-semibold text-slate-900 mt-1 font-mono tabular-nums">
                    {isCheckedOut
                      ? `${myTodayRecord?.workHours || 0} hrs`
                      : isCheckedIn
                      ? formatDurationSeconds(liveElapsedMs)
                      : "00:00:00"}
                  </p>
                  <p className="text-[11px] text-blue-600 mt-0.5">
                    {isCheckedIn && !isCheckedOut ? "Live running timer" : "Calculated hours"}
                  </p>
                </div>
              </div>

              {/* Action Controls */}
              {!isCheckedOut ? (
                <div className="space-y-3 pt-1">
                  {!isCheckedIn && (
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1.5">
                        Work Mode / Location
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {WORK_MODES.map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setWorkMode(m)}
                            className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                              workMode === m
                                ? "bg-slate-900 text-white border-slate-900"
                                : "bg-slate-50/70 text-slate-700 border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span>{m}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="relative">
                      <MapPin className="w-3.5 h-3.5 text-rose-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={punchLocation}
                        onChange={(e) => setPunchLocation(e.target.value)}
                        placeholder="Punch Location (auto GPS, or type e.g. Noida Office)..."
                        className="w-full pl-8 pr-20 py-2 bg-slate-50/70 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-slate-400"
                      />
                      <button
                        type="button"
                        disabled={detectingLoc}
                        onClick={handleDetectGpsLocation}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2 py-1 rounded bg-slate-200/80 hover:bg-slate-300 text-slate-700 text-[10.5px] font-medium cursor-pointer disabled:opacity-50"
                        title="Detect browser GPS location"
                      >
                        {detectingLoc ? "Detecting..." : "Detect GPS"}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={punchNote}
                      onChange={(e) => setPunchNote(e.target.value)}
                      placeholder={
                        isCheckedIn
                          ? "Work update or end-of-day note (optional)..."
                          : "Today's morning note / plan (optional)..."
                      }
                      className="w-full px-3.5 py-2 bg-slate-50/70 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-slate-400"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      <span>GPS location &amp; IP are captured automatically when punching.</span>
                    </span>
                    {!isCheckedIn ? (
                      <button
                        type="button"
                        disabled={
                          busyAction ||
                          (myTodayRecord?.status === "On Leave" &&
                            myTodayRecord?.leaveRequest?.approvalStatus === "Approved")
                        }
                        onClick={handleCheckIn}
                        className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {busyAction ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LogIn className="w-3.5 h-3.5" />}
                        <span>Mark Check-In</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        {punchNote.trim() && (
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={handleSaveTodayNote}
                            className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer disabled:opacity-50"
                          >
                            Save Note
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={handleCheckOut}
                          className="px-5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {busyAction ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LogOut className="w-3.5 h-3.5" />}
                          <span>Mark Check-Out</span>
                        </button>
                      </div>
                    )}
                  </div>
                  {myTodayRecord?.note && (
                    <p className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-1.5">
                      <strong className="font-medium text-slate-800">Logged Note:</strong> {myTodayRecord.note}
                    </p>
                  )}
                </div>
              ) : (
                <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Today&apos;s attendance completed ({formatISTTime(myTodayRecord?.checkInTime)} –{" "}
                    {formatISTTime(myTodayRecord?.checkOutTime)} • {myTodayRecord?.workHours} hrs).
                  </span>
                </div>
              )}
            </div>

            {/* Personal Monthly Stats Card */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-semibold text-slate-900">My Monthly Summary</h3>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-lg bg-slate-50/70 border border-slate-200/80">
                  <p className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Present
                  </p>
                  <p className="text-xl font-semibold text-slate-900 mt-1 tabular-nums">{mySummary.present}</p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50/70 border border-slate-200/80">
                  <p className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    Late Marks
                  </p>
                  <p className="text-xl font-semibold text-slate-900 mt-1 tabular-nums">{mySummary.late}</p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50/70 border border-slate-200/80">
                  <p className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                    Half-Days
                  </p>
                  <p className="text-xl font-semibold text-slate-900 mt-1 tabular-nums">{mySummary.halfDay}</p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50/70 border border-slate-200/80">
                  <p className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                    Leave / Absent
                  </p>
                  <p className="text-xl font-semibold text-slate-900 mt-1 tabular-nums">
                    {mySummary.onLeave} / {mySummary.absent}
                  </p>
                </div>
              </div>

              <div className="pt-2.5 border-t border-slate-100 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Total Logged Hours</span>
                  <span className="font-semibold text-slate-900 tabular-nums">{mySummary.totalHours} hrs</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Attendance Rate</span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium tabular-nums">
                    {mySummary.attendancePercent}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Visual Monthly Calendar */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h3 className="text-sm sm:text-base font-semibold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-500" />
                <span>Attendance Calendar ({selectedMonth})</span>
              </h3>
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">Present</span>
                <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">Late</span>
                <span className="px-2 py-0.5 rounded-md bg-orange-50 text-orange-700 border border-orange-200">Half-Day</span>
                <span className="px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200">On Leave</span>
                <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">Holiday</span>
                <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200">Absent</span>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-slate-400 pb-1">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {calendarDays.map((cell) => {
                if (!cell.day) {
                  return <div key={cell.dateStr} className="h-14 sm:h-16 rounded-lg bg-slate-50/40" />;
                }
                const st = cell.record?.status;
                const isToday = cell.dateStr === todayDate;
                return (
                  <div
                    key={cell.dateStr}
                    className={`h-14 sm:h-16 rounded-lg border p-1.5 flex flex-col justify-between text-left transition-colors ${
                      st ? STATUS_BADGE[st] : "bg-white border-slate-200/70 text-slate-600"
                    } ${isToday ? "ring-2 ring-slate-900" : ""}`}
                  >
                    <span className="text-[11px] font-semibold tabular-nums">{cell.day}</span>
                    {st ? (
                      <div className="leading-tight">
                        <span className="block text-[10px] font-medium truncate">{st}</span>
                        {cell.record?.workHours ? (
                          <span className="hidden sm:block text-[9px] opacity-80 tabular-nums">
                            {cell.record.workHours}h
                          </span>
                        ) : null}
                      </div>
                    ) : (
                      <span className="text-[9px] text-slate-300">—</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* My Leave Requests Status Tracker */}
          {myLeaveHistory.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/40">
                <h3 className="text-sm font-semibold text-slate-900">My Leave &amp; WFH Requests</h3>
                <span className="text-[11px] font-medium text-slate-500">
                  Latest {myLeaveHistory.length} request(s)
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {myLeaveHistory.map((lv) => {
                  const st = lv.leaveRequest?.approvalStatus || "Pending";
                  const badgeCls =
                    st === "Approved"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : st === "Rejected"
                      ? "bg-rose-50 text-rose-700 border-rose-200"
                      : "bg-amber-50 text-amber-800 border-amber-200";
                  return (
                    <div
                      key={lv._id}
                      className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-slate-900 tabular-nums">{lv.date}</span>
                          <span className="px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200 text-[10.5px] font-medium">
                            {lv.leaveRequest?.leaveType}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md border text-[10.5px] font-medium ${badgeCls}`}>
                            {st}
                          </span>
                        </div>
                        <p className="text-slate-600">
                          {lv.leaveRequest?.reason || lv.note}
                          {lv.leaveRequest?.reviewedBy ? (
                            <span className="text-slate-400"> • Reviewed by {lv.leaveRequest.reviewedBy}</span>
                          ) : null}
                        </p>
                      </div>
                      {st === "Pending" && (
                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={() => handleCancelLeave(lv._id)}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-medium cursor-pointer self-start sm:self-center shrink-0"
                        >
                          Cancel Request
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Personal History Table */}
          <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200/80 flex items-center justify-between bg-slate-50/40">
              <h3 className="text-sm font-semibold text-slate-900">My Monthly Logs ({selectedMonth})</h3>
              <button
                type="button"
                onClick={() =>
                  downloadCsv(
                    `my-attendance-${selectedMonth}.csv`,
                    ["Date", "Status", "Work Mode", "Check-In", "Check-Out", "Check-In Location", "Check-Out Location", "Hours", "Note"],
                    myMonthlyRecords.map((r) => [
                      r.date,
                      r.status,
                      r.workMode,
                      formatISTTime(r.checkInTime),
                      formatISTTime(r.checkOutTime),
                      r.checkInLocation?.address || "",
                      r.checkOutLocation?.address || "",
                      r.workHours,
                      r.note,
                    ])
                  )
                }
                className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/60 border-b border-slate-200/80">
                  <tr>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Mode</th>
                    <th className="px-4 py-3">Check-In</th>
                    <th className="px-4 py-3">Check-Out</th>
                    <th className="px-4 py-3">Punch Location</th>
                    <th className="px-4 py-3">Hours</th>
                    <th className="px-5 py-3">Note / Leave</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myMonthlyRecords.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-5 py-10 text-center text-slate-400">
                        No attendance logs recorded for {selectedMonth}.
                      </td>
                    </tr>
                  ) : (
                    myMonthlyRecords.map((r) => (
                      <tr key={r._id} className="hover:bg-slate-50/60">
                        <td className="px-5 py-3 font-medium text-slate-900 tabular-nums">{r.date}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full border text-[11px] font-medium ${STATUS_BADGE[r.status]}`}>
                            {r.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{r.workMode}</td>
                        <td className="px-4 py-3 text-slate-700 tabular-nums">{formatISTTime(r.checkInTime)}</td>
                        <td className="px-4 py-3 text-slate-700 tabular-nums">{formatISTTime(r.checkOutTime)}</td>
                        <td className="px-4 py-3 max-w-[200px]">
                          <div className="space-y-0.5">
                            {renderLocationBadge(r.checkInLocation, "In") || (
                              <span className="text-slate-400">—</span>
                            )}
                            {r.checkOutLocation?.address && (
                              <div>{renderLocationBadge(r.checkOutLocation, "Out")}</div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900 tabular-nums">{r.workHours || 0} hrs</td>
                        <td className="px-5 py-3 text-slate-600 max-w-xs truncate">
                          {r.leaveRequest?.requested ? (
                            <span className="inline-flex items-center gap-1.5">
                              <span className="font-medium text-sky-700">
                                {r.leaveRequest.leaveType} ({r.leaveRequest.approvalStatus})
                              </span>
                              <span>— {r.leaveRequest.reason}</span>
                              {r.leaveRequest.approvalStatus === "Pending" && (
                                <button
                                  type="button"
                                  onClick={() => handleCancelLeave(r._id)}
                                  className="text-rose-600 hover:underline font-medium ml-1 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              )}
                            </span>
                          ) : (
                            r.note || "—"
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: TEAM ATTENDANCE MANAGER (ADMIN / HR VIEW)         */}
      {/* ======================================================== */}
      {tab === "team" && actor?.isManager && (
        <div className="space-y-5">
          {/* Team KPI Bar (Minimal Clean Cards) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: "Total Active Staff", val: teamMetrics.totalStaff, dot: "bg-slate-900" },
              { label: "Present", val: teamMetrics.present, dot: "bg-emerald-500" },
              { label: "Late Marks", val: teamMetrics.late, dot: "bg-amber-500" },
              { label: "Half-Day", val: teamMetrics.halfDay, dot: "bg-orange-500" },
              { label: "On Leave", val: teamMetrics.onLeave, dot: "bg-sky-500" },
              { label: "Not Marked", val: teamMetrics.notMarked, dot: "bg-rose-500" },
            ].map((k) => (
              <div
                key={k.label}
                className="bg-white rounded-xl border border-slate-200/80 hover:border-slate-300 transition-colors p-4"
              >
                <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${k.dot}`} />
                  <span className="truncate">{k.label}</span>
                </p>
                <p className="text-2xl font-semibold text-slate-900 mt-1.5 tabular-nums">{k.val}</p>
              </div>
            ))}
          </div>

          {/* Filter & Action Toolbar */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 bg-slate-50/70 border border-slate-200 rounded-lg px-3 py-2">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value);
                    setSelectedMonth(e.target.value.slice(0, 7));
                  }}
                  className="bg-transparent text-xs font-medium text-slate-800 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1.5 bg-slate-50/70 border border-slate-200 rounded-lg px-3 py-2">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={countryFilter}
                  onChange={(e) => setCountryFilter(e.target.value)}
                  className="bg-transparent text-xs font-medium text-slate-800 focus:outline-none"
                >
                  {filterCountries.map((c) => (
                    <option key={c} value={c}>
                      {c === "All" ? "All Countries" : c}
                    </option>
                  ))}
                </select>
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-50/70 border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none"
              >
                {["All", "Present", "Late", "Half-Day", "On Leave", "Absent", "Holiday", "Not Marked"].map((s) => (
                  <option key={s} value={s}>
                    {s === "All" ? "All Statuses" : s}
                  </option>
                ))}
              </select>

              <div className="relative min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search staff name, role..."
                  className="w-full pl-8 pr-3 py-2 bg-slate-50/70 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-slate-400"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {actor?.isSuperAdmin && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const firstEmp = monthlyMatrix[0];
                      setQuotaApplyAll(true);
                      setQuotaUserId(firstEmp?.userId || teamRoster[0]?.userId || "");
                      setQuotaDays(firstEmp?.paidLeavePerMonth ?? 1);
                      setQuotaModalOpen(true);
                    }}
                    className="px-3 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Paid Leave Quota</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPaidLeaveUserId(teamRoster[0]?.userId || monthlyMatrix[0]?.userId || "");
                      setPaidLeaveDate(selectedDate);
                      setPaidLeaveEndDate(selectedDate);
                      setPaidLeaveType("Paid Leave");
                      setPaidLeaveReason("");
                      setPaidLeaveModalOpen(true);
                    }}
                    className="px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Coffee className="w-3.5 h-3.5" />
                    <span>+ Grant Paid Leave</span>
                  </button>
                </>
              )}
              <button
                type="button"
                disabled={busyAction}
                onClick={handleBulkMarkPresent}
                className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Mark Unmarked Present</span>
              </button>
              <button
                type="button"
                disabled={busyAction}
                onClick={handleBulkMarkHoliday}
                className="px-3 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
              >
                <Palmtree className="w-3.5 h-3.5 text-indigo-600" />
                <span>Mark Holiday</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadCsv(
                    `team-attendance-${selectedDate}.csv`,
                    ["Staff", "Email", "Designation", "Country", "Status", "Work Mode", "Check-In", "Check-Out", "Check-In Location", "Check-Out Location", "Hours", "Note"],
                    teamRoster.map((r) => [
                      r.name,
                      r.email,
                      r.designation,
                      r.assignedCountry,
                      r.status,
                      r.workMode,
                      formatISTTime(r.checkInTime),
                      formatISTTime(r.checkOutTime),
                      r.checkInLocation?.address || "",
                      r.checkOutLocation?.address || "",
                      r.workHours,
                      r.note,
                    ])
                  )
                }
                className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Day CSV</span>
              </button>
            </div>
          </div>

          {/* Daily Roster Table */}
          <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200/80 flex items-center justify-between bg-slate-50/40">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-900">Daily Team Roster</h2>
                <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600 tabular-nums">
                  {teamRoster.length} Staff • {selectedDate}
                </span>
              </div>
              <span className="text-[11px] text-slate-500 hidden sm:inline">
                Quick-mark: P (Present), L (Late), HD (Half-Day), AB (Absent)
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/70 border-b border-slate-200/80">
                  <tr>
                    <th className="px-5 py-3">Employee</th>
                    <th className="px-4 py-3">Country / Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Check-In / Out</th>
                    <th className="px-4 py-3">Punch Location</th>
                    <th className="px-4 py-3">Hours / Mode</th>
                    <th className="px-5 py-3 text-right">Quick Mark &amp; Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {teamRoster.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-12 text-center text-slate-400">
                        No matching employees found for the selected filters.
                      </td>
                    </tr>
                  ) : (
                    teamRoster.map((row) => {
                      const inLocEl = renderLocationBadge(row.checkInLocation, "In", row.checkInIp);
                      const outLocEl = renderLocationBadge(row.checkOutLocation, "Out", row.checkOutIp);
                      return (
                      <tr key={row.userId} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold flex items-center justify-center shrink-0">
                              {row.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900 truncate">{row.name}</p>
                              <p className="text-[11px] text-slate-500 truncate">{row.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-slate-800">{row.assignedCountry}</p>
                          <p className="text-[11px] text-slate-500">{row.designation}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`px-2.5 py-0.5 rounded-full border text-[11px] font-medium ${
                              STATUS_BADGE[row.status] || STATUS_BADGE["Not Marked"]
                            }`}
                          >
                            {row.status}
                          </span>
                          {row.markedBy && (
                            <span className="block text-[10px] text-slate-400 mt-0.5">by {row.markedBy}</span>
                          )}
                          {row.leaveRequest?.approvalStatus === "Pending" && (
                            <button
                              type="button"
                              onClick={() => setTab("leaves")}
                              className="mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[10px] font-medium cursor-pointer"
                            >
                              Leave Pending ({row.leaveRequest.leaveType})
                            </button>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-slate-700 tabular-nums">
                          <div>In: <span className="font-medium text-slate-900">{formatISTTime(row.checkInTime)}</span></div>
                          <div>Out: <span className="font-medium text-slate-900">{formatISTTime(row.checkOutTime)}</span></div>
                        </td>
                        <td className="px-4 py-3.5 max-w-[230px]">
                          {inLocEl || outLocEl ? (
                            <div className="space-y-1">
                              {inLocEl}
                              {outLocEl}
                            </div>
                          ) : row.markedBy === "Admin" ? (
                            <span className="text-[11px] text-slate-400">Marked by Admin</span>
                          ) : (
                            <span className="text-[11px] text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-slate-900 tabular-nums">{row.workHours || 0} hrs</div>
                          <div className="text-[11px] text-slate-500">{row.workMode}</div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            {[
                              {
                                code: "P",
                                full: "Present",
                                activeCls: "bg-emerald-600 text-white border-emerald-600 ring-2 ring-emerald-200",
                                idleCls: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-600 hover:text-white",
                              },
                              {
                                code: "L",
                                full: "Late",
                                activeCls: "bg-amber-500 text-white border-amber-500 ring-2 ring-amber-200",
                                idleCls: "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-500 hover:text-white",
                              },
                              {
                                code: "HD",
                                full: "Half-Day",
                                activeCls: "bg-orange-500 text-white border-orange-500 ring-2 ring-orange-200",
                                idleCls: "bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-500 hover:text-white",
                              },
                              {
                                code: "AB",
                                full: "Absent",
                                activeCls: "bg-rose-600 text-white border-rose-600 ring-2 ring-rose-200",
                                idleCls: "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-600 hover:text-white",
                              },
                            ].map((btn) => {
                              const isActive = row.status === btn.full;
                              return (
                                <button
                                  key={btn.code}
                                  type="button"
                                  title={`Mark ${btn.full}`}
                                  disabled={busyAction}
                                  onClick={() => handleQuickMark(row, btn.full)}
                                  className={`w-7 h-7 rounded-lg border text-[11px] font-semibold flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                                    isActive ? btn.activeCls : btn.idleCls
                                  }`}
                                >
                                  {btn.code}
                                </button>
                              );
                            })}

                            <button
                              type="button"
                              title="View monthly punch logs"
                              disabled={detailLoading}
                              onClick={() => handleViewEmployeeLogs(row.userId)}
                              className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center cursor-pointer ml-1 transition-colors shrink-0"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              title="Edit details & timings"
                              onClick={() => openEditModal(row)}
                              className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center cursor-pointer transition-colors shrink-0"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>

                            {row.attendanceId && (
                              <button
                                type="button"
                                title="Reset entry"
                                onClick={() => handleDeleteRecord(row.attendanceId!, row.name)}
                                className="w-7 h-7 rounded-lg border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-600 flex items-center justify-center cursor-pointer transition-colors shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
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
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: PENDING & REVIEWED LEAVE APPROVALS                */}
      {/* ======================================================== */}
      {tab === "leaves" && actor?.isManager && (
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-2 bg-slate-50/40">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-slate-900">Pending Leave &amp; Half-Day Requests</h3>
                <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600">
                  {pendingLeaves.length} pending
                </span>
              </div>
              {actor?.isSuperAdmin && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const firstEmp = monthlyMatrix[0];
                      setQuotaApplyAll(true);
                      setQuotaUserId(firstEmp?.userId || teamRoster[0]?.userId || "");
                      setQuotaDays(firstEmp?.paidLeavePerMonth ?? 1);
                      setQuotaModalOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Paid Leave Quota</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPaidLeaveUserId(teamRoster[0]?.userId || monthlyMatrix[0]?.userId || "");
                      setPaidLeaveDate(selectedDate);
                      setPaidLeaveEndDate(selectedDate);
                      setPaidLeaveType("Paid Leave");
                      setPaidLeaveReason("");
                      setPaidLeaveModalOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Coffee className="w-3.5 h-3.5 text-sky-300" />
                    <span>+ Grant Paid Leave</span>
                  </button>
                </div>
              )}
            </div>

            {pendingLeaves.length === 0 ? (
              <div className="p-10 text-center text-slate-400 text-xs">
                No pending leave requests right now.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {pendingLeaves.map((req) => (
                  <div
                    key={req._id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900 text-sm">{req.userName}</span>
                        <span className="px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200 text-[11px] font-medium">
                          {req.leaveRequest?.leaveType}
                        </span>
                        <span className="text-xs text-slate-500 tabular-nums">
                          Date: <strong className="font-medium text-slate-700">{req.date}</strong>
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {req.designation} • {req.assignedCountry}
                      </p>
                      <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2 mt-1">
                        Reason: {req.leaveRequest?.reason || req.note}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {actor?.isSuperAdmin ? (
                        <>
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => handleLeaveDecision(req._id, "Approved")}
                            className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => handleLeaveDecision(req._id, "Rejected")}
                            className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </>
                      ) : (
                        <span className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-medium">
                          Super Admin approval required
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {recentLeaves.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200/80 flex items-center justify-between bg-slate-50/40">
                <h3 className="text-sm font-semibold text-slate-900">Recent Reviewed Leave Decisions</h3>
                <span className="text-[11px] font-medium text-slate-500">
                  Last {recentLeaves.length} decision(s)
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {recentLeaves.map((rl) => {
                  const approved = rl.leaveRequest?.approvalStatus === "Approved";
                  return (
                    <div
                      key={rl._id}
                      className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-slate-900">{rl.userName}</span>
                          <span className="text-slate-500 tabular-nums">{rl.date}</span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10.5px] font-medium">
                            {rl.leaveRequest?.leaveType}
                          </span>
                        </div>
                        <p className="text-slate-600">{rl.leaveRequest?.reason || rl.note}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {rl.leaveRequest?.reviewedBy && (
                          <span className="text-[11px] text-slate-400">
                            by {rl.leaveRequest.reviewedBy}
                          </span>
                        )}
                        <span
                          className={`px-2.5 py-0.5 rounded-full border text-[11px] font-medium ${
                            approved
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-rose-50 text-rose-700 border-rose-200"
                          }`}
                        >
                          {rl.leaveRequest?.approvalStatus}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 4: MONTHLY REPORT & PAYROLL MATRIX                   */}
      {/* ======================================================== */}
      {tab === "monthly" && actor?.isManager && (
        <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3 bg-slate-50/40">
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-slate-900">
                Monthly Team Attendance &amp; Salary Matrix ({selectedMonth})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Payroll-ready attendance breakdown across all active staff
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {actor?.isSuperAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    const firstEmp = monthlyMatrix[0];
                    setQuotaApplyAll(true);
                    setQuotaUserId(firstEmp?.userId || teamRoster[0]?.userId || "");
                    setQuotaDays(firstEmp?.paidLeavePerMonth ?? 1);
                    setQuotaModalOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Set Paid Leave / Month</span>
                </button>
              )}
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800"
              />
              <button
                type="button"
                onClick={() =>
                  downloadCsv(
                    `monthly-attendance-payroll-${selectedMonth}.csv`,
                    [
                      "Staff",
                      "Email",
                      "Designation",
                      "Country",
                      "Present",
                      "Late",
                      "Half-Day",
                      "Leave",
                      "Absent",
                      "Paid Leave Quota/Mo",
                      "Paid Leave Used",
                      "Payable Days",
                      "Month Days",
                      "Total Hours",
                      "Attendance %",
                      "Base Salary (INR)",
                      "Deductions (INR)",
                      "Est. Attendance Salary (INR)",
                    ],
                    monthlyMatrix.map((m) => [
                      m.name,
                      m.email,
                      m.designation,
                      m.assignedCountry,
                      m.present,
                      m.late,
                      m.halfDay,
                      m.onLeave,
                      m.absent,
                      m.paidLeaveAllowance ?? m.paidLeavePerMonth ?? 0,
                      m.paidLeaveUsed ?? 0,
                      m.payableDays ?? 0,
                      m.daysInMonth ?? 30,
                      m.totalHours,
                      `${m.attendancePercent}%`,
                      m.baseSalary ?? 0,
                      m.attendanceDeduction ?? 0,
                      m.estimatedNetSalary ?? 0,
                    ])
                  )
                }
                className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Monthly CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-200/80">
                <tr>
                  <th className="px-5 py-3">Employee</th>
                  <th className="px-3 py-3">Present</th>
                  <th className="px-3 py-3">Late</th>
                  <th className="px-3 py-3">Half-Day</th>
                  <th className="px-3 py-3">Leave</th>
                  <th className="px-3 py-3">Absent</th>
                  <th className="px-3 py-3">Hours</th>
                  <th className="px-3 py-3">Payable</th>
                  <th className="px-4 py-3">Est. Salary</th>
                  <th className="px-3 py-3">Rate</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {monthlyMatrix.map((m) => (
                  <tr key={m.userId} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{m.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {m.designation} • {m.assignedCountry}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 font-semibold text-emerald-700 tabular-nums">{m.present}</td>
                    <td className="px-3 py-3.5 font-semibold text-amber-700 tabular-nums">{m.late}</td>
                    <td className="px-3 py-3.5 font-semibold text-orange-700 tabular-nums">{m.halfDay}</td>
                    <td className="px-3 py-3.5 font-semibold text-sky-700 tabular-nums">{m.onLeave}</td>
                    <td className="px-3 py-3.5 font-semibold text-rose-700 tabular-nums">{m.absent}</td>
                    <td className="px-3 py-3.5 font-medium text-slate-800 tabular-nums">{m.totalHours}h</td>
                    <td className="px-3 py-3.5 font-medium text-slate-800 tabular-nums">
                      <div>
                        {m.payableDays ?? 0}/{m.daysInMonth ?? 30}d
                      </div>
                      {((m.paidLeaveAllowance || 0) > 0 || (m.paidLeaveUsed || 0) > 0) && (
                        <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-medium">
                          PL: {m.paidLeaveUsed || 0}/{m.paidLeaveAllowance || 0}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 tabular-nums">
                      <p className="font-semibold text-emerald-700">
                        ₹{Number(m.estimatedNetSalary ?? 0).toLocaleString("en-IN")}
                      </p>
                      <p className="text-[10.5px] text-slate-500">
                        Base ₹{Number(m.baseSalary ?? 0).toLocaleString("en-IN")}
                      </p>
                      {((m.paidLeaveAllowance || 0) > 0 || (m.paidLeaveUsed || 0) > 0) && (
                        <p className="text-[10px] text-emerald-700">
                          {m.paidLeaveAllowance || 0} Paid Leave/mo
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-3.5">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium tabular-nums">
                        {m.attendancePercent}%
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={detailLoading}
                        onClick={() => handleViewEmployeeLogs(m.userId)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-medium cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Logs</span>
                      </button>
                      <Link
                        href={`/admin/salaries?staff=${encodeURIComponent(m.name)}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium"
                      >
                        <Briefcase className="w-3 h-3" />
                        <span>Payroll</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 1: APPLY LEAVE / HALF-DAY                          */}
      {/* ======================================================== */}
      {leaveModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#0d2139]">Apply Leave / Half-Day / WFH</h3>
              <button
                type="button"
                onClick={() => setLeaveModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitLeave} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">From Date</label>
                  <input
                    type="date"
                    required
                    value={leaveDate}
                    onChange={(e) => {
                      setLeaveDate(e.target.value);
                      if (!leaveEndDate || leaveEndDate < e.target.value) {
                        setLeaveEndDate(e.target.value);
                      }
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">To Date</label>
                  <input
                    type="date"
                    required
                    min={leaveDate}
                    value={leaveEndDate}
                    onChange={(e) => setLeaveEndDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Request Type</label>
                <select
                  value={leaveType}
                  onChange={(e) =>
                    setLeaveType(
                      e.target.value as "Casual" | "Sick" | "Earned" | "Half-Day" | "Work From Home"
                    )
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                >
                  <option value="Casual">Casual Leave</option>
                  <option value="Sick">Sick Leave</option>
                  <option value="Earned">Earned Leave</option>
                  <option value="Half-Day">Half-Day</option>
                  <option value="Work From Home">Work From Home</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Reason</label>
                <textarea
                  rows={3}
                  required
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  placeholder="Write a brief reason for your request..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setLeaveModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Request</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: MANAGER EDIT ATTENDANCE ENTRY                   */}
      {/* ======================================================== */}
      {editRow && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-[#0d2139]">Edit Attendance</h3>
                <p className="text-xs text-slate-500">
                  {editRow.name} • {selectedDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditRow(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => {
                      const next = e.target.value;
                      setEditStatus(next);
                      if (next === "Absent" || next === "On Leave" || next === "Holiday") {
                        setEditInTime("");
                        setEditOutTime("");
                      } else if (!editInTime) {
                        setEditInTime(next === "Late" ? "10:30" : "09:30");
                      }
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  >
                    {["Present", "Late", "Half-Day", "On Leave", "Absent", "Holiday"].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Work Mode</label>
                  <select
                    value={editWorkMode}
                    onChange={(e) => setEditWorkMode(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  >
                    {WORK_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Check-In (IST)</label>
                  <input
                    type="time"
                    disabled={editStatus === "Absent" || editStatus === "On Leave" || editStatus === "Holiday"}
                    value={editInTime}
                    onChange={(e) => setEditInTime(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Check-Out (IST)</label>
                  <input
                    type="time"
                    disabled={editStatus === "Absent" || editStatus === "On Leave" || editStatus === "Holiday"}
                    value={editOutTime}
                    onChange={(e) => setEditOutTime(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs disabled:opacity-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Manager Note</label>
                <textarea
                  rows={2}
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  placeholder="Optional remark or regularization reason..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditRow(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ======================================================== */}
      {/* MODAL 3: EMPLOYEE MONTHLY LOGS DETAIL (MANAGER VIEW)     */}
      {/* ======================================================== */}
      {detailModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#0d2139]">
                  {detailModal.employee.name} — {selectedMonth} Attendance
                </h3>
                <p className="text-xs text-slate-500">
                  {detailModal.employee.designation} • {detailModal.employee.assignedCountry} •{" "}
                  Present: {detailModal.summary.present}, Late: {detailModal.summary.late}, Hours:{" "}
                  {detailModal.summary.totalHours}h ({detailModal.summary.attendancePercent}%)
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      `${detailModal.employee.name.replace(/\s+/g, "-").toLowerCase()}-${selectedMonth}.csv`,
                      ["Date", "Status", "Mode", "Check-In", "Check-Out", "Check-In Location", "Check-Out Location", "Hours", "Note"],
                      detailModal.records.map((r) => [
                        r.date,
                        r.status,
                        r.workMode,
                        formatISTTime(r.checkInTime),
                        formatISTTime(r.checkOutTime),
                        r.checkInLocation?.address || "",
                        r.checkOutLocation?.address || "",
                        r.workHours,
                        r.note,
                      ])
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDetailModal(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="overflow-y-auto flex-1">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 sticky top-0">
                  <tr>
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Mode</th>
                    <th className="px-4 py-2.5">Check-In</th>
                    <th className="px-4 py-2.5">Check-Out</th>
                    <th className="px-4 py-2.5">Location</th>
                    <th className="px-4 py-2.5">Hours</th>
                    <th className="px-4 py-2.5">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {detailModal.records.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                        No logs recorded for {selectedMonth}.
                      </td>
                    </tr>
                  ) : (
                    detailModal.records.map((r) => (
                      <tr key={r._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-2.5 font-semibold text-slate-900">{r.date}</td>
                        <td className="px-4 py-2.5">
                          <span className={`px-2 py-0.5 rounded-full border text-[10.5px] font-semibold ${STATUS_BADGE[r.status]}`}>
                            {r.status}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-slate-600">{r.workMode}</td>
                        <td className="px-4 py-2.5">{formatISTTime(r.checkInTime)}</td>
                        <td className="px-4 py-2.5">{formatISTTime(r.checkOutTime)}</td>
                        <td className="px-4 py-2.5 max-w-[180px]">
                          <div className="space-y-0.5">
                            {renderLocationBadge(r.checkInLocation, "In") || (
                              <span className="text-slate-400">—</span>
                            )}
                            {r.checkOutLocation?.address && (
                              <div>{renderLocationBadge(r.checkOutLocation, "Out")}</div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-2.5 font-semibold">{r.workHours || 0} hrs</td>
                        <td className="px-4 py-2.5 text-slate-600 max-w-[200px] truncate">{r.note || "—"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 4: SUPER ADMIN GRANT PAID LEAVE                    */}
      {/* ======================================================== */}
      {paidLeaveModalOpen && actor?.isSuperAdmin && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Grant Paid Leave (Super Admin)</h3>
                <p className="text-[11px] text-slate-500">
                  Approved immediately — counts as paid days in attendance &amp; payroll
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPaidLeaveModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGrantPaidLeave} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Employee *</label>
                <select
                  required
                  value={paidLeaveUserId}
                  onChange={(e) => setPaidLeaveUserId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                >
                  <option value="">-- Select Employee --</option>
                  {(monthlyMatrix.length > 0 ? monthlyMatrix : teamRoster).map((emp) => (
                    <option key={emp.userId} value={emp.userId}>
                      {emp.name} ({emp.assignedCountry})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">From Date *</label>
                  <input
                    type="date"
                    required
                    value={paidLeaveDate}
                    onChange={(e) => {
                      setPaidLeaveDate(e.target.value);
                      if (!paidLeaveEndDate || paidLeaveEndDate < e.target.value) {
                        setPaidLeaveEndDate(e.target.value);
                      }
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">To Date *</label>
                  <input
                    type="date"
                    required
                    min={paidLeaveDate}
                    value={paidLeaveEndDate}
                    onChange={(e) => setPaidLeaveEndDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Leave Category</label>
                <select
                  value={paidLeaveType}
                  onChange={(e) =>
                    setPaidLeaveType(
                      e.target.value as
                        | "Paid Leave"
                        | "Casual"
                        | "Sick"
                        | "Earned"
                        | "Half-Day"
                        | "Work From Home"
                    )
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                >
                  <option value="Paid Leave">Paid Leave (Full Pay)</option>
                  <option value="Earned">Earned Leave (Paid)</option>
                  <option value="Casual">Casual Leave (Paid)</option>
                  <option value="Sick">Sick Leave (Paid)</option>
                  <option value="Half-Day">Half-Day</option>
                  <option value="Work From Home">Work From Home</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Reason / Remark</label>
                <textarea
                  rows={2}
                  value={paidLeaveReason}
                  onChange={(e) => setPaidLeaveReason(e.target.value)}
                  placeholder="e.g. Approved annual paid leave..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPaidLeaveModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{busyAction ? "Granting..." : "Grant Paid Leave"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 5: SUPER ADMIN MONTHLY PAID LEAVE QUOTA POLICY     */}
      {/* ======================================================== */}
      {quotaModalOpen && actor?.isSuperAdmin && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Monthly Paid Leave Quota
                </h3>
                <p className="text-[11px] text-slate-500">
                  Set how many chhutti days/month are covered with ₹0 salary deduction
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuotaModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePaidLeaveQuota} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Apply Policy To
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setQuotaApplyAll(true)}
                    className={`px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                      quotaApplyAll
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    All Active Staff
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuotaApplyAll(false);
                      if (!quotaUserId && monthlyMatrix[0]?.userId) {
                        setQuotaUserId(monthlyMatrix[0].userId);
                        setQuotaDays(monthlyMatrix[0].paidLeavePerMonth ?? 1);
                      }
                    }}
                    className={`px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                      !quotaApplyAll
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    Single Employee
                  </button>
                </div>
              </div>

              {!quotaApplyAll && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Select Employee *
                  </label>
                  <select
                    required
                    value={quotaUserId}
                    onChange={(e) => {
                      const uid = e.target.value;
                      setQuotaUserId(uid);
                      const found = monthlyMatrix.find((m) => m.userId === uid);
                      if (found && typeof found.paidLeavePerMonth === "number") {
                        setQuotaDays(found.paidLeavePerMonth);
                      }
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                  >
                    <option value="">-- Select Employee --</option>
                    {monthlyMatrix.map((emp) => (
                      <option key={emp.userId} value={emp.userId}>
                        {emp.name} (Current: {emp.paidLeavePerMonth ?? 0}/mo)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Paid Leaves Allowed Per Month (Days) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  max={31}
                  value={quotaDays}
                  onChange={(e) =>
                    setQuotaDays(Math.max(0, Math.min(31, Number(e.target.value) || 0)))
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900"
                />
                <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                  Example: Setting <strong>1</strong> allows 1 leave/absent day every month with full
                  salary. Only chhuttis above {quotaDays} day(s) will be deducted in payroll.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setQuotaModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{busyAction ? "Saving..." : "Save Paid Leave Policy"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminAttendancePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-slate-500 text-sm">
          Loading attendance workspace...
        </div>
      }
    >
      <AdminAttendancePageContent />
    </Suspense>
  );
}
