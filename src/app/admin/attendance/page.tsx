"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDestinations } from "@/hooks/useDestinations";
import {
  Calendar,
  CheckCircle2,
  Clock,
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
}

interface MonthlyMatrixRow {
  userId: string;
  name: string;
  email: string;
  designation: string;
  assignedCountry: string;
  baseSalary: number;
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
  const csv = [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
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

  const [tab, setTab] = useState<TabMode>("my");
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [actor, setActor] = useState<ActorInfo | null>(null);
  const [myTodayRecord, setMyTodayRecord] = useState<AttendanceRecord | null>(null);
  const [myMonthlyRecords, setMyMonthlyRecords] = useState<AttendanceRecord[]>([]);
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
    notMarked: 0,
    checkedOut: 0,
    pendingLeaves: 0,
  });
  const [teamRoster, setTeamRoster] = useState<TeamRosterRow[]>([]);
  const [monthlyMatrix, setMonthlyMatrix] = useState<MonthlyMatrixRow[]>([]);
  const [pendingLeaves, setPendingLeaves] = useState<AttendanceRecord[]>([]);

  // Filters (Manager)
  const [countryFilter, setCountryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Self Check-In inputs
  const [workMode, setWorkMode] = useState<(typeof WORK_MODES)[number]>("Office");
  const [punchNote, setPunchNote] = useState("");

  // Leave Request Modal
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const [leaveDate, setLeaveDate] = useState(todayDate);
  const [leaveType, setLeaveType] = useState<"Casual" | "Sick" | "Earned" | "Half-Day" | "Work From Home">("Casual");
  const [leaveReason, setLeaveReason] = useState("");

  // Manager Edit Modal
  const [editRow, setEditRow] = useState<TeamRosterRow | null>(null);
  const [editStatus, setEditStatus] = useState<string>("Present");
  const [editWorkMode, setEditWorkMode] = useState<string>("Office");
  const [editInTime, setEditInTime] = useState<string>("09:30");
  const [editOutTime, setEditOutTime] = useState<string>("");
  const [editNote, setEditNote] = useState<string>("");

  // Live clock tick
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const notify = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const loadAttendance = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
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
        if (!res.ok) {
          setLoading(false);
          return;
        }
        const data = await res.json();
        if (data.success) {
          if (data.todayDate) setTodayDate(data.todayDate);
          setActor(data.actor);
          setMyTodayRecord(data.myTodayRecord || null);
          setMyMonthlyRecords(data.myMonthlyRecords || []);
          if (data.mySummary) setMySummary(data.mySummary);

          // If initial load turned out to be manager and URL asked for team tab
          if (data.actor?.isManager && !wantTeamScope) {
            // Refetch once with team scope so badge counts populate right away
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
              const teamData = await teamRes.json();
              if (teamData.teamMetrics) setTeamMetrics(teamData.teamMetrics);
              if (teamData.teamDailyRoster) setTeamRoster(teamData.teamDailyRoster);
              if (teamData.monthlyMatrix) setMonthlyMatrix(teamData.monthlyMatrix);
              if (teamData.pendingLeaves) setPendingLeaves(teamData.pendingLeaves);
            }
          } else {
            if (data.teamMetrics) setTeamMetrics(data.teamMetrics);
            if (data.teamDailyRoster) setTeamRoster(data.teamDailyRoster);
            if (data.monthlyMatrix) setMonthlyMatrix(data.monthlyMatrix);
            if (data.pendingLeaves) setPendingLeaves(data.pendingLeaves);
          }
        }
      } catch {
        notify("err", "Could not fetch attendance data.");
      } finally {
        setLoading(false);
      }
    },
    [tab, actor?.isManager, selectedDate, selectedMonth, countryFilter, statusFilter, searchQuery]
  );

  useEffect(() => {
    if (initialTabParam && ["my", "team", "leaves", "monthly"].includes(initialTabParam)) {
      setTab(initialTabParam);
    }
  }, [initialTabParam]);

  useEffect(() => {
    loadAttendance();
  }, [loadAttendance]);

  // Self Check-In
  const handleCheckIn = async () => {
    setBusyAction(true);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "check_in", workMode, note: punchNote }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        notify("err", data.error || "Check-In failed");
      } else {
        setPunchNote("");
        notify("ok", `Checked In at ${formatISTTime(data.record?.checkInTime)} (${data.record?.status})`);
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
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "check_out", note: punchNote }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        notify("err", data.error || "Check-Out failed");
      } else {
        setPunchNote("");
        notify("ok", `Checked Out! Logged ${data.record?.workHours || 0} hrs today.`);
        await loadAttendance(true);
      }
    } finally {
      setBusyAction(false);
    }
  };

  // Self Request Leave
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
        notify("ok", "Leave request submitted for approval.");
        await loadAttendance(true);
      }
    } finally {
      setBusyAction(false);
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
          checkInTime: newStatus === "Absent" || newStatus === "On Leave" ? null : row.checkInTime || "09:30",
          checkOutTime: row.checkOutTime,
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
    setEditRow(row);
    setEditStatus(row.status === "Not Marked" ? "Present" : row.status);
    setEditWorkMode(row.workMode || "Office");
    setEditInTime(toISTInputHHMM(row.checkInTime) || "09:30");
    setEditOutTime(toISTInputHHMM(row.checkOutTime) || "");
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
    if (!confirm(`Mark all unmarked active employees as Present for ${selectedDate}?`)) return;
    setBusyAction(true);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "manager_bulk_present", date: selectedDate }),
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

      {/* Top Executive Banner + Tabs */}
      <div className="bg-gradient-to-r from-[#0d2139] via-[#002147] to-[#13469c] rounded-2xl p-5 sm:p-6 text-white shadow-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-[11px] font-medium text-amber-300">
            <Clock className="w-3.5 h-3.5" />
            <span>IST Live Time: {liveClockFormatted}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold !text-white tracking-tight">
            Staff Attendance &amp; Leave Desk
          </h1>
          <p className="text-xs text-slate-200">
            Signed in as <strong className="text-white">{actor?.name}</strong> ({actor?.designation} • {actor?.assignedCountry})
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setTab("my")}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              tab === "my"
                ? "bg-white text-[#0d2139] shadow-md"
                : "bg-white/10 text-white hover:bg-white/20 border border-white/15"
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>My Attendance</span>
          </button>

          {actor?.isManager && (
            <>
              <button
                onClick={() => setTab("team")}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  tab === "team"
                    ? "bg-white text-[#0d2139] shadow-md"
                    : "bg-white/10 text-white hover:bg-white/20 border border-white/15"
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Manage Team ({teamMetrics.totalStaff})</span>
              </button>

              <button
                onClick={() => setTab("leaves")}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  tab === "leaves"
                    ? "bg-white text-[#0d2139] shadow-md"
                    : "bg-white/10 text-white hover:bg-white/20 border border-white/15"
                }`}
              >
                <Coffee className="w-4 h-4" />
                <span>Leave Approvals</span>
                {teamMetrics.pendingLeaves > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-bold">
                    {teamMetrics.pendingLeaves}
                  </span>
                )}
              </button>

              <button
                onClick={() => setTab("monthly")}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  tab === "monthly"
                    ? "bg-white text-[#0d2139] shadow-md"
                    : "bg-white/10 text-white hover:bg-white/20 border border-white/15"
                }`}
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Monthly Report</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: MY ATTENDANCE (PERSONAL CHECK-IN / OUT & CALENDAR) */}
      {/* ======================================================== */}
      {tab === "my" && (
        <div className="space-y-6">
          {/* Today's Punch Card */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Today ({todayDate})
                  </span>
                  <h2 className="text-lg font-bold text-[#0d2139]">Daily Check-In &amp; Check-Out</h2>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold border ${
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
                      setLeaveModalOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 transition-colors cursor-pointer"
                  >
                    + Apply Leave / Half-Day
                  </button>
                </div>
              </div>

              {/* Punch Status Timeline */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-[11px] text-slate-500 font-medium">Check-In Time</p>
                  <p className="text-base font-bold text-[#0d2139] mt-0.5">
                    {formatISTTime(myTodayRecord?.checkInTime)}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {myTodayRecord?.workMode || "Shift: 09:30 AM"}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-[11px] text-slate-500 font-medium">Check-Out Time</p>
                  <p className="text-base font-bold text-[#0d2139] mt-0.5">
                    {formatISTTime(myTodayRecord?.checkOutTime)}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {isCheckedOut ? "Shift Closed" : isCheckedIn ? "Session Active" : "Pending Check-In"}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200">
                  <p className="text-[11px] text-blue-700 font-medium">Today Working Duration</p>
                  <p className="text-base font-bold text-[#0d2139] mt-0.5 font-mono">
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
                      <label className="block text-xs font-medium text-slate-600 mb-1.5">
                        Work Mode / Location
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {WORK_MODES.map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setWorkMode(m)}
                            className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                              workMode === m
                                ? "bg-[#0d2139] text-white border-[#0d2139]"
                                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span>{m}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={punchNote}
                      onChange={(e) => setPunchNote(e.target.value)}
                      placeholder={
                        isCheckedIn
                          ? "End-of-day work summary note (optional)..."
                          : "Today's morning note / plan (optional)..."
                      }
                      className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:bg-white focus:border-[#0d2139]"
                    />
                    {!isCheckedIn ? (
                      <button
                        type="button"
                        disabled={busyAction || myTodayRecord?.status === "On Leave"}
                        onClick={handleCheckIn}
                        className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                      >
                        {busyAction ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                        <span>Mark Check-In</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busyAction}
                        onClick={handleCheckOut}
                        className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                      >
                        {busyAction ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
                        <span>Mark Check-Out</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Today&apos;s attendance completed ({formatISTTime(myTodayRecord?.checkInTime)} –{" "}
                    {formatISTTime(myTodayRecord?.checkOutTime)} • {myTodayRecord?.workHours} hrs).
                  </span>
                </div>
              )}
            </div>

            {/* Personal Monthly Stats Card */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0d2139]">My Monthly Summary</h3>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                  <p className="text-[11px] text-emerald-700 font-medium">Present</p>
                  <p className="text-xl font-bold text-emerald-900">{mySummary.present}</p>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-100">
                  <p className="text-[11px] text-amber-700 font-medium">Late Marks</p>
                  <p className="text-xl font-bold text-amber-900">{mySummary.late}</p>
                </div>
                <div className="p-3 rounded-xl bg-orange-50 border border-orange-100">
                  <p className="text-[11px] text-orange-700 font-medium">Half-Days</p>
                  <p className="text-xl font-bold text-orange-900">{mySummary.halfDay}</p>
                </div>
                <div className="p-3 rounded-xl bg-sky-50 border border-sky-100">
                  <p className="text-[11px] text-sky-700 font-medium">Leaves / Absent</p>
                  <p className="text-xl font-bold text-sky-900">
                    {mySummary.onLeave} / {mySummary.absent}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-600 font-medium">Total Logged Hours:</span>
                <span className="font-bold text-[#0d2139]">{mySummary.totalHours} hrs</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600 font-medium">Attendance Rate:</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                  {mySummary.attendancePercent}%
                </span>
              </div>
            </div>
          </div>

          {/* Visual Monthly Calendar */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#0d2139] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#13469c]" />
                <span>Attendance Calendar ({selectedMonth})</span>
              </h3>
              <div className="flex flex-wrap gap-2 text-[11px]">
                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">Present</span>
                <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">Late</span>
                <span className="px-2 py-0.5 rounded bg-orange-50 text-orange-700 border border-orange-200">Half-Day</span>
                <span className="px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200">On Leave</span>
                <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">Absent</span>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-slate-500 pb-1">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {calendarDays.map((cell) => {
                if (!cell.day) {
                  return <div key={cell.dateStr} className="h-14 sm:h-16 rounded-xl bg-slate-50/40" />;
                }
                const st = cell.record?.status;
                const isToday = cell.dateStr === todayDate;
                return (
                  <div
                    key={cell.dateStr}
                    className={`h-14 sm:h-16 rounded-xl border p-1.5 flex flex-col justify-between text-left transition-all ${
                      st ? STATUS_BADGE[st] : "bg-white border-slate-100 text-slate-600"
                    } ${isToday ? "ring-2 ring-[#0d2139]" : ""}`}
                  >
                    <span className="text-[11px] font-bold">{cell.day}</span>
                    {st ? (
                      <div className="leading-tight">
                        <span className="block text-[10px] font-semibold truncate">{st}</span>
                        {cell.record?.workHours ? (
                          <span className="hidden sm:block text-[9px] opacity-80">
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

          {/* Personal History Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0d2139]">My Monthly Logs ({selectedMonth})</h3>
              <button
                type="button"
                onClick={() =>
                  downloadCsv(
                    `my-attendance-${selectedMonth}.csv`,
                    ["Date", "Status", "Work Mode", "Check-In", "Check-Out", "Hours", "Note"],
                    myMonthlyRecords.map((r) => [
                      r.date,
                      r.status,
                      r.workMode,
                      formatISTTime(r.checkInTime),
                      formatISTTime(r.checkOutTime),
                      r.workHours,
                      r.note,
                    ])
                  )
                }
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Mode</th>
                    <th className="px-4 py-3">Check-In</th>
                    <th className="px-4 py-3">Check-Out</th>
                    <th className="px-4 py-3">Hours</th>
                    <th className="px-4 py-3">Note / Leave</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myMonthlyRecords.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                        No attendance logs recorded for {selectedMonth}.
                      </td>
                    </tr>
                  ) : (
                    myMonthlyRecords.map((r) => (
                      <tr key={r._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-semibold text-slate-800">{r.date}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full border text-[11px] font-semibold ${STATUS_BADGE[r.status]}`}>
                            {r.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{r.workMode}</td>
                        <td className="px-4 py-3 text-slate-700">{formatISTTime(r.checkInTime)}</td>
                        <td className="px-4 py-3 text-slate-700">{formatISTTime(r.checkOutTime)}</td>
                        <td className="px-4 py-3 font-semibold text-[#0d2139]">{r.workHours || 0} hrs</td>
                        <td className="px-4 py-3 text-slate-600 max-w-xs truncate">
                          {r.leaveRequest?.requested ? (
                            <span className="inline-flex items-center gap-1.5">
                              <span className="font-semibold text-sky-700">
                                {r.leaveRequest.leaveType} ({r.leaveRequest.approvalStatus})
                              </span>
                              <span>— {r.leaveRequest.reason}</span>
                              {r.leaveRequest.approvalStatus === "Pending" && (
                                <button
                                  type="button"
                                  onClick={() => handleCancelLeave(r._id)}
                                  className="text-rose-600 hover:underline font-semibold ml-1 cursor-pointer"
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
          {/* Team KPI Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: "Total Active Staff", val: teamMetrics.totalStaff, cls: "bg-white border-slate-200 text-[#0d2139]" },
              { label: "Present", val: teamMetrics.present, cls: "bg-emerald-50 border-emerald-200 text-emerald-800" },
              { label: "Late Marks", val: teamMetrics.late, cls: "bg-amber-50 border-amber-200 text-amber-800" },
              { label: "Half-Day", val: teamMetrics.halfDay, cls: "bg-orange-50 border-orange-200 text-orange-800" },
              { label: "On Leave", val: teamMetrics.onLeave, cls: "bg-sky-50 border-sky-200 text-sky-800" },
              { label: "Not Marked", val: teamMetrics.notMarked, cls: "bg-rose-50 border-rose-200 text-rose-800" },
            ].map((k) => (
              <div key={k.label} className={`rounded-2xl border p-4 shadow-xs ${k.cls}`}>
                <p className="text-[11px] font-medium opacity-80">{k.label}</p>
                <p className="text-2xl font-bold mt-1">{k.val}</p>
              </div>
            ))}
          </div>

          {/* Filter & Action Toolbar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value);
                    setSelectedMonth(e.target.value.slice(0, 7));
                  }}
                  className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <Filter className="w-3.5 h-3.5 text-slate-500" />
                <select
                  value={countryFilter}
                  onChange={(e) => setCountryFilter(e.target.value)}
                  className="bg-transparent text-xs font-medium text-slate-800 focus:outline-hidden"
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
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:outline-hidden"
              >
                {["All", "Present", "Late", "Half-Day", "On Leave", "Absent", "Not Marked"].map((s) => (
                  <option key={s} value={s}>
                    {s === "All" ? "All Statuses" : s}
                  </option>
                ))}
              </select>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search staff name, role..."
                  className="pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:bg-white focus:border-[#0d2139]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={busyAction}
                onClick={handleBulkMarkPresent}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Mark Unmarked Present</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadCsv(
                    `team-attendance-${selectedDate}.csv`,
                    ["Staff", "Email", "Designation", "Country", "Status", "Work Mode", "Check-In", "Check-Out", "Hours", "Note"],
                    teamRoster.map((r) => [
                      r.name,
                      r.email,
                      r.designation,
                      r.assignedCountry,
                      r.status,
                      r.workMode,
                      formatISTTime(r.checkInTime),
                      formatISTTime(r.checkOutTime),
                      r.workHours,
                      r.note,
                    ])
                  )
                }
                className="px-3.5 py-2 rounded-xl bg-[#0d2139] hover:bg-[#153456] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Day CSV</span>
              </button>
            </div>
          </div>

          {/* Daily Roster Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Country / Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Check-In / Out</th>
                    <th className="px-4 py-3">Hours / Mode</th>
                    <th className="px-4 py-3 text-right">Quick Mark &amp; Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {teamRoster.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                        No matching employees found for the selected filters.
                      </td>
                    </tr>
                  ) : (
                    teamRoster.map((row) => (
                      <tr key={row.userId} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-[#0d2139] text-white text-xs font-bold flex items-center justify-center shrink-0">
                              {row.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900">{row.name}</p>
                              <p className="text-[11px] text-slate-500">{row.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-800">{row.assignedCountry}</p>
                          <p className="text-[11px] text-slate-500">{row.designation}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${
                              STATUS_BADGE[row.status] || STATUS_BADGE["Not Marked"]
                            }`}
                          >
                            {row.status}
                          </span>
                          {row.markedBy && (
                            <span className="block text-[10px] text-slate-400 mt-0.5">by {row.markedBy}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          <div>In: <strong>{formatISTTime(row.checkInTime)}</strong></div>
                          <div>Out: <strong>{formatISTTime(row.checkOutTime)}</strong></div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-[#0d2139]">{row.workHours || 0} hrs</div>
                          <div className="text-[11px] text-slate-500">{row.workMode}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            {[
                              {
                                code: "P",
                                full: "Present",
                                activeCls:
                                  "bg-emerald-600 text-white border-emerald-600 ring-2 ring-emerald-300 ring-offset-1 shadow-md scale-105",
                                idleCls:
                                  "bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 hover:shadow-xs",
                              },
                              {
                                code: "L",
                                full: "Late",
                                activeCls:
                                  "bg-amber-500 text-white border-amber-500 ring-2 ring-amber-300 ring-offset-1 shadow-md scale-105",
                                idleCls:
                                  "bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-500 hover:text-white hover:border-amber-500 hover:shadow-xs",
                              },
                              {
                                code: "HD",
                                full: "Half-Day",
                                activeCls:
                                  "bg-orange-500 text-white border-orange-500 ring-2 ring-orange-300 ring-offset-1 shadow-md scale-105",
                                idleCls:
                                  "bg-orange-50 text-orange-700 border-orange-300 hover:bg-orange-500 hover:text-white hover:border-orange-500 hover:shadow-xs",
                              },
                              {
                                code: "AB",
                                full: "Absent",
                                activeCls:
                                  "bg-rose-600 text-white border-rose-600 ring-2 ring-rose-300 ring-offset-1 shadow-md scale-105",
                                idleCls:
                                  "bg-rose-50 text-rose-700 border-rose-300 hover:bg-rose-600 hover:text-white hover:border-rose-600 hover:shadow-xs",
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
                                  className={`w-8 h-8 rounded-full border text-[11px] font-bold flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                                    isActive ? btn.activeCls : btn.idleCls
                                  }`}
                                >
                                  {btn.code}
                                </button>
                              );
                            })}

                            <button
                              type="button"
                              title="Edit details & timings"
                              onClick={() => openEditModal(row)}
                              className="w-8 h-8 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer ml-1 transition-colors shrink-0"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>

                            {row.attendanceId && (
                              <button
                                type="button"
                                title="Reset entry"
                                onClick={() => handleDeleteRecord(row.attendanceId!, row.name)}
                                className="w-8 h-8 rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center cursor-pointer transition-colors shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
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
      {/* TAB 3: PENDING LEAVE APPROVALS                           */}
      {/* ======================================================== */}
      {tab === "leaves" && actor?.isManager && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-base font-bold text-[#0d2139]">Pending Leave &amp; Half-Day Requests</h3>
            <span className="text-xs font-semibold text-slate-500">
              {pendingLeaves.length} pending request(s)
            </span>
          </div>

          {pendingLeaves.length === 0 ? (
            <div className="p-10 text-center text-slate-400 text-sm">
              No pending leave requests right now.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {pendingLeaves.map((req) => (
                <div
                  key={req._id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{req.userName}</span>
                      <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-[11px] font-semibold">
                        {req.leaveRequest?.leaveType}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        Date: <strong className="text-slate-700">{req.date}</strong>
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      {req.designation} • {req.assignedCountry}
                    </p>
                    <p className="text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 mt-1">
                      Reason: {req.leaveRequest?.reason || req.note}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={() => handleLeaveDecision(req._id, "Approved")}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={() => handleLeaveDecision(req._id, "Rejected")}
                      className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 4: MONTHLY REPORT & PAYROLL MATRIX                   */}
      {/* ======================================================== */}
      {tab === "monthly" && actor?.isManager && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#0d2139]">Monthly Team Attendance Matrix</h3>
              <p className="text-xs text-slate-500">
                Payroll-ready attendance breakdown across all active staff
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
              />
              <button
                type="button"
                onClick={() =>
                  downloadCsv(
                    `monthly-attendance-${selectedMonth}.csv`,
                    ["Staff", "Email", "Country", "Present", "Late", "Half-Day", "Leave", "Absent", "Total Hours", "Attendance %"],
                    monthlyMatrix.map((m) => [
                      m.name,
                      m.email,
                      m.assignedCountry,
                      m.present,
                      m.late,
                      m.halfDay,
                      m.onLeave,
                      m.absent,
                      m.totalHours,
                      `${m.attendancePercent}%`,
                    ])
                  )
                }
                className="px-3.5 py-2 rounded-xl bg-[#0d2139] hover:bg-[#153456] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Monthly CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Present</th>
                  <th className="px-4 py-3">Late</th>
                  <th className="px-4 py-3">Half-Day</th>
                  <th className="px-4 py-3">On Leave</th>
                  <th className="px-4 py-3">Absent</th>
                  <th className="px-4 py-3">Total Hours</th>
                  <th className="px-4 py-3">Rate</th>
                  <th className="px-4 py-3 text-right">Payroll</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {monthlyMatrix.map((m) => (
                  <tr key={m.userId} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{m.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {m.designation} • {m.assignedCountry}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-700">{m.present}</td>
                    <td className="px-4 py-3 font-bold text-amber-700">{m.late}</td>
                    <td className="px-4 py-3 font-bold text-orange-700">{m.halfDay}</td>
                    <td className="px-4 py-3 font-bold text-sky-700">{m.onLeave}</td>
                    <td className="px-4 py-3 font-bold text-rose-700">{m.absent}</td>
                    <td className="px-4 py-3 font-semibold text-[#0d2139]">{m.totalHours}h</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-800 font-bold">
                        {m.attendancePercent}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/salaries?staff=${encodeURIComponent(m.name)}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold"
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
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={leaveDate}
                  onChange={(e) => setLeaveDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Request Type</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value as any)}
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
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="px-4 py-2 rounded-xl bg-[#0d2139] hover:bg-[#153456] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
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
                    onChange={(e) => setEditStatus(e.target.value)}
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
                    value={editInTime}
                    onChange={(e) => setEditInTime(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Check-Out (IST)</label>
                  <input
                    type="time"
                    value={editOutTime}
                    onChange={(e) => setEditOutTime(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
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
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="px-4 py-2 rounded-xl bg-[#0d2139] hover:bg-[#153456] text-white text-xs font-semibold cursor-pointer"
                >
                  Save Changes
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
