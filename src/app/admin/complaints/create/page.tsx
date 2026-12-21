"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Mail,
  MessageSquareWarning,
  Phone,
  Search,
  Send,
  User,
  AlertTriangle,
  Building2,
  ArrowRight,
  RefreshCw,
  Eye,
  Clock,
  Trash2,
  X,
} from "lucide-react";
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUS_ORDER,
  ComplaintPriority,
  ComplaintRecord,
  MongoliaEmployeeOption,
  StudentOption,
  formatDateTime,
  formatEmployeeOptionLabel,
  getPriorityBadgeClass,
  getStatusBadgeClass,
} from "@/lib/complaints/ui";
import { employeeMatchesUniversity } from "@/lib/complaints/universityScope";

interface EmailOutcome {
  sent: boolean;
  skipped?: boolean;
  error?: string;
}

export default function RegisterComplaintPage() {
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [mongoliaEmployees, setMongoliaEmployees] = useState<MongoliaEmployeeOption[]>([]);
  const [universitiesByCountry, setUniversitiesByCountry] = useState<Record<string, string[]>>({});
  const [loadingHelpers, setLoadingHelpers] = useState(true);

  const [studentSearch, setStudentSearch] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [studentCode, setStudentCode] = useState("");
  const [studentName, setStudentName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [studentPhone, setStudentPhone] = useState("");
  const [studentCountry, setStudentCountry] = useState("Mongolia");
  const [studentUniversity, setStudentUniversity] = useState("");

  const [category, setCategory] = useState<string>(COMPLAINT_CATEGORIES[0]);
  const [priority, setPriority] = useState<ComplaintPriority>("Medium");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [assignToEmployeeId, setAssignToEmployeeId] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [registeredComplaints, setRegisteredComplaints] = useState<ComplaintRecord[]>([]);
  const [loadingComplaints, setLoadingComplaints] = useState(true);
  const [listSearch, setListSearch] = useState("");
  const [listStatus, setListStatus] = useState("All");
  const [viewerRole, setViewerRole] = useState<string>("");
  const [deleteTarget, setDeleteTarget] = useState<ComplaintRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [listNotice, setListNotice] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [createdResult, setCreatedResult] = useState<{
    _id: string;
    complaintId: string;
    status: string;
    studentEmail: string;
    emailNotifications?: {
      studentRegistered?: EmailOutcome;
      employeeAssigned?: EmailOutcome | null;
    };
  } | null>(null);

  const loadRegisteredComplaints = useCallback(async () => {
    setLoadingComplaints(true);
    try {
      const res = await fetch("/api/complaints", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setRegisteredComplaints(data.complaints || []);
          if (data.viewerRole) setViewerRole(data.viewerRole);
        }
      }
    } catch {
      // Non-blocking
    } finally {
      setLoadingComplaints(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      try {
        const [helpersRes, listRes] = await Promise.all([
          fetch("/api/complaints/helpers", { cache: "no-store" }),
          fetch("/api/complaints", { cache: "no-store" }),
        ]);
        if (!active) return;
        if (helpersRes.ok) {
          const data = await helpersRes.json();
          if (data.success) {
            setStudents(data.students || []);
            setMongoliaEmployees(data.mongoliaEmployees || []);
            if (data.universitiesByCountry) {
              setUniversitiesByCountry(data.universitiesByCountry);
            }
          }
        }
        if (listRes.ok) {
          const listData = await listRes.json();
          if (listData.success) {
            setRegisteredComplaints(listData.complaints || []);
            if (listData.viewerRole) setViewerRole(listData.viewerRole);
          }
        }
      } catch {
        // Non-blocking
      } finally {
        if (active) {
          setLoadingHelpers(false);
          setLoadingComplaints(false);
        }
      }
    }
    loadInitial();
    return () => {
      active = false;
    };
  }, []);

  const filteredRegisteredComplaints = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    return registeredComplaints.filter((c) => {
      if (listStatus !== "All" && c.status !== listStatus) return false;
      if (!q) return true;
      return (
        c.complaintId.toLowerCase().includes(q) ||
        c.studentName.toLowerCase().includes(q) ||
        c.studentEmail.toLowerCase().includes(q) ||
        c.studentPhone.toLowerCase().includes(q) ||
        (c.studentUniversity || "").toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q) ||
        (c.assignedTo?.name || "").toLowerCase().includes(q)
      );
    });
  }, [registeredComplaints, listSearch, listStatus]);

  const matchingEmployees = useMemo(() => {
    if (!studentUniversity.trim()) return mongoliaEmployees;
    return mongoliaEmployees.filter((emp) =>
      employeeMatchesUniversity(emp, studentUniversity)
    );
  }, [mongoliaEmployees, studentUniversity]);

  const handleUniversityChange = (nextUni: string) => {
    setStudentUniversity(nextUni);
    if (nextUni) {
      for (const [cName, unis] of Object.entries(universitiesByCountry)) {
        if (unis.some((u) => u.toLowerCase() === nextUni.toLowerCase())) {
          setStudentCountry(cName);
          break;
        }
      }
      const nextMatches = mongoliaEmployees.filter((emp) =>
        employeeMatchesUniversity(emp, nextUni)
      );
      if (nextMatches.length === 1) {
        setAssignToEmployeeId(nextMatches[0]._id);
      } else if (
        assignToEmployeeId &&
        !nextMatches.some((e) => e._id === assignToEmployeeId)
      ) {
        setAssignToEmployeeId("");
      }
    }
  };
  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students.slice(0, 8);
    return students
      .filter(
        (s) =>
          s.fullName.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.phone.toLowerCase().includes(q) ||
          s.studentCode.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [students, studentSearch]);

  const handlePickStudent = (s: StudentOption) => {
    setSelectedStudentId(s._id);
    setStudentCode(s.studentCode || "");
    setStudentName(s.fullName || "");
    setStudentEmail(s.email || "");
    setStudentPhone(s.phone || "");
    setStudentCountry(s.country || "Mongolia");
    setStudentUniversity(s.university || "");
    setStudentSearch(s.fullName);
  };

  const clearSelectedStudent = () => {
    setSelectedStudentId("");
    setStudentCode("");
    setStudentName("");
    setStudentEmail("");
    setStudentPhone("");
    setStudentCountry("Mongolia");
    setStudentUniversity("");
    setStudentSearch("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: selectedStudentId || undefined,
          studentCode,
          studentName,
          studentEmail,
          studentPhone,
          studentCountry,
          studentUniversity,
          category,
          priority,
          subject,
          description,
          assignToEmployeeId: assignToEmployeeId || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Failed to register complaint.");
      } else {
        setCreatedResult({
          _id: data.complaint._id,
          complaintId: data.complaint.complaintId,
          status: data.complaint.status,
          studentEmail: data.complaint.studentEmail,
          emailNotifications: data.emailNotifications,
        });
        window.dispatchEvent(new Event("rare:complaints-updated"));
        loadRegisteredComplaints();
      }
    } catch {
      setErrorMsg("Network error while registering complaint.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComplaint = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setListNotice(null);
    try {
      const res = await fetch(`/api/complaints/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setListNotice({ type: "err", text: data.error || "Failed to delete complaint." });
      } else {
        setListNotice({
          type: "ok",
          text: data.message || `Complaint ${deleteTarget.complaintId} deleted.`,
        });
        setDeleteTarget(null);
        window.dispatchEvent(new Event("rare:complaints-updated"));
        await loadRegisteredComplaints();
      }
    } catch {
      setListNotice({ type: "err", text: "Network error deleting complaint." });
    } finally {
      setDeleting(false);
    }
  };

  const handleResetForAnother = () => {
    setCreatedResult(null);
    setErrorMsg("");
    clearSelectedStudent();
    setCategory(COMPLAINT_CATEGORIES[0]);
    setPriority("Medium");
    setSubject("");
    setDescription("");
    setAssignToEmployeeId("");
  };

  if (createdResult) {
    const stuEmail = createdResult.emailNotifications?.studentRegistered;
    const empEmail = createdResult.emailNotifications?.employeeAssigned;

    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl border border-emerald-200 p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                Complaint Registered Successfully
              </span>
              <h1 className="text-xl font-bold text-slate-900 mt-0.5">
                Complaint ID:{" "}
                <span className="font-mono text-[#002147]">{createdResult.complaintId}</span>
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Current Status: <strong>{createdResult.status}</strong>
              </p>
            </div>
          </div>

          <div className="space-y-2.5 bg-slate-50 rounded-xl p-4 border border-slate-200 text-xs">
            <div className="font-bold text-slate-800">Email Notification Status</div>
            <div className="flex items-start gap-2">
              {stuEmail?.sent ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              )}
              <div>
                <span className="font-semibold text-slate-800">
                  Student Confirmation Email ({createdResult.studentEmail}):
                </span>{" "}
                {stuEmail?.sent
                  ? "Delivered automatically."
                  : stuEmail?.skipped
                  ? `Skipped — ${stuEmail.error}`
                  : `Failed — ${stuEmail?.error || "Check SMTP configuration"}`}
              </div>
            </div>

            {empEmail && (
              <div className="flex items-start gap-2">
                {empEmail.sent ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <span className="font-semibold text-slate-800">
                    Mongolia Employee Assignment Email:
                  </span>{" "}
                  {empEmail.sent
                    ? "Delivered automatically."
                    : empEmail.skipped
                    ? `Skipped — ${empEmail.error}`
                    : `Failed — ${empEmail.error || "Check SMTP configuration"}`}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href={`/admin/complaints/${createdResult._id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#002147] hover:bg-[#001733] text-white text-xs font-bold"
            >
              <span>View &amp; Manage Complaint</span>
              <ArrowRight className="w-4 h-4 text-[#ffdf00]" />
            </Link>
            <button
              type="button"
              onClick={handleResetForAnother}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Register Another Complaint
            </button>
            <Link
              href="/admin/complaints"
              className="px-4 py-2.5 rounded-xl text-slate-600 hover:text-slate-900 text-xs font-semibold"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/complaints"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Complaints Dashboard</span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <MessageSquareWarning className="w-6 h-6 text-rose-600" />
            <span>Register Student Complaint (India Support Desk)</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Log student issues received via WhatsApp calls. A unique Complaint ID and confirmation email are generated immediately.
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm font-medium text-rose-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Student Lookup & Details */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <User className="w-4 h-4 text-[#002147]" />
                <span>1. Student Information</span>
              </h2>
              <p className="text-[11px] text-slate-500">
                Search an enrolled student to auto-fill details, or enter details manually below.
              </p>
            </div>
            {selectedStudentId && (
              <button
                type="button"
                onClick={clearSelectedStudent}
                className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer self-start sm:self-auto"
              >
                Clear Selected Student
              </button>
            )}
          </div>

          {/* Quick Enrolled Student Search */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 block">
              Quick Lookup Enrolled Student (Optional)
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder={
                  loadingHelpers
                    ? "Loading enrolled students..."
                    : "Type student name, email, phone, or student code..."
                }
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-900"
              />
            </div>

            {studentSearch.trim().length > 0 && !selectedStudentId && filteredStudents.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 max-h-52 overflow-y-auto shadow-sm">
                {filteredStudents.map((s) => (
                  <button
                    key={s._id}
                    type="button"
                    onClick={() => handlePickStudent(s)}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-blue-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-1 cursor-pointer"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        {s.fullName}{" "}
                        {s.studentCode && (
                          <span className="font-mono text-[10px] text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded ml-1">
                            {s.studentCode}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {s.email} • {s.phone}
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500">
                      {s.country} {s.university ? `• ${s.university}` : ""}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 block">Student Name *</label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-medium"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 block">
                Student Registered Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-medium"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 block">
                Student Contact / WhatsApp Number *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={studentPhone}
                  onChange={(e) => setStudentPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-medium"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 block">
                Student University / Campus *
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                {Object.keys(universitiesByCountry).length > 0 ? (
                  <select
                    required
                    value={studentUniversity}
                    onChange={(e) => handleUniversityChange(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold"
                  >
                    <option value="">-- Select University --</option>
                    {Object.entries(universitiesByCountry).map(([cName, unis]) => (
                      <optgroup key={cName} label={cName}>
                        {unis.map((u) => (
                          <option key={`${cName}-${u}`} value={u}>
                            {u} ({cName})
                          </option>
                        ))}
                      </optgroup>
                    ))}
                    {studentUniversity &&
                      !Object.values(universitiesByCountry)
                        .flat()
                        .some((u) => u.toLowerCase() === studentUniversity.toLowerCase()) && (
                        <option value={studentUniversity}>{studentUniversity}</option>
                      )}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={studentUniversity}
                    onChange={(e) => handleUniversityChange(e.target.value)}
                    placeholder="e.g. Mongolian National University"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-medium"
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Step 2: Complaint Details */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4 text-xs">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <MessageSquareWarning className="w-4 h-4 text-rose-600" />
              <span>2. Complaint Details</span>
            </h2>
            <p className="text-[11px] text-slate-500">
              Capture the exact issue reported by the student on the WhatsApp call.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 block">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold"
              >
                {COMPLAINT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 block">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as ComplaintPriority)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold"
              >
                {COMPLAINT_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-700 block">Complaint Subject *</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Hostel heating & room allocation issue"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-medium"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-700 block">
              Detailed Complaint Description *
            </label>
            <textarea
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the student's problem in detail, including hostel block/room, dates, or urgency shared during the WhatsApp call..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
            />
          </div>
        </div>

        {/* Step 3: Optional Assignment */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4 text-xs">
          <div className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Send className="w-4 h-4 text-amber-600" />
                <span>3. Assign Country / University Employee (Optional Now or Assign Later)</span>
              </h2>
              <p className="text-[11px] text-slate-500">
                Leave unassigned to register as &ldquo;New&rdquo;, or select a Country/University Employee to assign &amp; notify immediately.
              </p>
            </div>
            <Link
              href="/admin/complaints/staff"
              className="text-[11px] font-bold text-blue-700 hover:underline shrink-0"
            >
              Complaint Staff (India &amp; Uni) →
            </Link>
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 block">
              Concerned Country / University Support Employee
            </label>
            <select
              value={assignToEmployeeId}
              onChange={(e) => setAssignToEmployeeId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold"
            >
              <option value="">Leave Unassigned (Register as New)</option>
              {studentUniversity && matchingEmployees.length > 0 ? (
                <>
                  <optgroup label={`Matched for ${studentUniversity}`}>
                    {matchingEmployees.map((emp) => (
                      <option key={emp._id} value={emp._id}>
                        {formatEmployeeOptionLabel(emp)}
                      </option>
                    ))}
                  </optgroup>
                  {mongoliaEmployees.filter(
                    (emp) => !matchingEmployees.some((m) => m._id === emp._id)
                  ).length > 0 && (
                    <optgroup label="All Other Registered Country / University Employees">
                      {mongoliaEmployees
                        .filter(
                          (emp) => !matchingEmployees.some((m) => m._id === emp._id)
                        )
                        .map((emp) => (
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
            <p className="text-[11px] text-slate-500">
              {mongoliaEmployees.length === 0
                ? "No Country / University employees registered yet. Add one in Complaint Staff."
                : studentUniversity && matchingEmployees.length > 0
                ? `${matchingEmployees.length} matched for ${studentUniversity} (showing all ${mongoliaEmployees.length} registered employees).`
                : `Showing all ${mongoliaEmployees.length} registered Country / University employee(s).`}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-[11px] leading-relaxed">
            <strong>Automatic Emails:</strong> Upon submission, an automatic confirmation email with the generated <strong>Complaint ID</strong> will be sent to the student&apos;s email address. If a Mongolia Employee is selected above, they will also receive an assignment email immediately.
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Link
            href="/admin/complaints"
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#002147] hover:bg-[#001733] text-white text-xs font-bold shadow-xs disabled:opacity-50 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Registering Complaint...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#ffdf00]" />
                <span>Register Complaint &amp; Send Email</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* ================================================================= */}
      {/* All Registered Complaints List (Below Registration Form)          */}
      {/* ================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50/50">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                All Registered Student Complaints
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-slate-900 text-white text-[11px] font-semibold tabular-nums">
                {registeredComplaints.length}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Complete list of registered complaints, assigned overseas coordinators, and live resolution status.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[210px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={listSearch}
                onChange={(e) => setListSearch(e.target.value)}
                placeholder="Search ID, student, university..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
              />
            </div>

            <select
              value={listStatus}
              onChange={(e) => setListStatus(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-800"
            >
              <option value="All">All Statuses</option>
              {COMPLAINT_STATUS_ORDER.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={loadRegisteredComplaints}
              disabled={loadingComplaints}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingComplaints ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {listNotice && (
          <div
            className={`mx-5 mt-4 p-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
              listNotice.type === "ok"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-rose-800"
            }`}
          >
            <span>{listNotice.text}</span>
            <button
              type="button"
              onClick={() => setListNotice(null)}
              className="p-0.5 rounded hover:bg-black/5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {loadingComplaints ? (
          <div className="p-10 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-slate-700" />
            <span>Loading registered complaints...</span>
          </div>
        ) : filteredRegisteredComplaints.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">
            {registeredComplaints.length === 0
              ? "No student complaints registered yet."
              : "No complaints match your search or status filter."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                <tr>
                  <th className="py-3 px-4">Complaint ID</th>
                  <th className="py-3 px-4">Student &amp; University</th>
                  <th className="py-3 px-4">Subject &amp; Category</th>
                  <th className="py-3 px-4">Assigned Coordinator</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRegisteredComplaints.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 whitespace-nowrap align-top">
                      <Link
                        href={`/admin/complaints/${c._id}`}
                        className="font-mono font-bold text-[#002147] hover:underline"
                      >
                        {c.complaintId}
                      </Link>
                      <div className="text-[10.5px] text-slate-400 flex items-center gap-1 mt-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatDateTime(c.createdAt)}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-semibold text-slate-900">{c.studentName}</div>
                      <div className="text-[11px] text-slate-500">
                        {c.studentEmail} • {c.studentPhone}
                      </div>
                      {(c.studentUniversity || c.studentCountry) && (
                        <div className="text-[10.5px] text-slate-500 mt-0.5">
                          {c.studentUniversity || "—"}
                          {c.studentCountry ? ` (${c.studentCountry})` : ""}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 align-top max-w-[260px]">
                      <div className="font-semibold text-slate-900 line-clamp-2">
                        {c.subject}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium">
                          {c.category}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${getPriorityBadgeClass(
                            c.priority
                          )}`}
                        >
                          {c.priority}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      {c.assignedTo ? (
                        <div>
                          <div className="font-semibold text-slate-800">
                            {c.assignedTo.name}
                          </div>
                          <div className="text-[10.5px] text-slate-500">
                            {c.assignedTo.email}
                          </div>
                        </div>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[10.5px] font-medium">
                          Unassigned
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap align-top">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${getStatusBadgeClass(
                          c.status
                        )}`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-right align-top">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/complaints/${c._id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-800"
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-600" />
                          <span>View</span>
                        </Link>
                        {viewerRole === "super_admin" && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(c)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Super Admin Delete Complaint Confirmation Modal */}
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
                  This will remove the complaint record, its progress history, and related notifications.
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
