"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Edit2,
  Loader2,
  Mail,
  MessageSquareWarning,
  Phone,
  Send,
  Trash2,
  User,
  UserCheck,
  AlertCircle,
  Check,
  Building2,
  Calendar,
  Activity,
  X,
} from "lucide-react";
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  ComplaintPriority,
  ComplaintRecord,
  COMPLAINT_STATUS_ORDER,
  ComplaintStatus,
  MongoliaEmployeeOption,
  formatDateTime,
  formatEmployeeOptionLabel,
  getPriorityBadgeClass,
  getStatusBadgeClass,
} from "@/lib/complaints/ui";
import { employeeMatchesUniversity } from "@/lib/complaints/universityScope";

interface Capabilities {
  canViewAll: boolean;
  canRegister: boolean;
  canAssign: boolean;
  canHandleAssigned: boolean;
  viewerRole: "super_admin" | "india_support" | "mongolia_employee";
}

function ComplaintDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const autoOpenEdit = searchParams.get("edit") === "1";
  const complaintIdParam = params?.id || "";

  const [complaint, setComplaint] = useState<ComplaintRecord | null>(null);
  const [caps, setCaps] = useState<Capabilities>({
    canViewAll: false,
    canRegister: false,
    canAssign: false,
    canHandleAssigned: false,
    viewerRole: "mongolia_employee",
  });
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [mongoliaEmployees, setMongoliaEmployees] = useState<MongoliaEmployeeOption[]>([]);
  const [universitiesByCountry, setUniversitiesByCountry] = useState<Record<string, string[]>>({});

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "warning" | "error";
    text: string;
  } | null>(null);

  // Assign Form State
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [assignNote, setAssignNote] = useState("");
  const [assigning, setAssigning] = useState(false);

  // Accept Form State
  const [acceptNote, setAcceptNote] = useState("");
  const [accepting, setAccepting] = useState(false);

  // Progress Update Form State
  const [nextStatus, setNextStatus] = useState<"Contacted" | "In Progress" | "Resolved">(
    "Contacted"
  );
  const [progressNote, setProgressNote] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Edit Complaint Modal State (India Support & Super Admin)
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editStudentName, setEditStudentName] = useState("");
  const [editStudentEmail, setEditStudentEmail] = useState("");
  const [editStudentPhone, setEditStudentPhone] = useState("");
  const [editStudentCountry, setEditStudentCountry] = useState("");
  const [editStudentUniversity, setEditStudentUniversity] = useState("");
  const [editCategory, setEditCategory] = useState<string>(COMPLAINT_CATEGORIES[0]);
  const [editPriority, setEditPriority] = useState<ComplaintPriority>("Medium");
  const [editSubject, setEditSubject] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editNote, setEditNote] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");

  // Super Admin Delete Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!complaintIdParam) return;
    let cancelled = false;

    (async () => {
      try {
        const [compRes, meRes, helpersRes] = await Promise.all([
          fetch(`/api/complaints/${complaintIdParam}`, { cache: "no-store" }),
          fetch("/api/auth/me", { cache: "no-store" }),
          fetch("/api/complaints/helpers", { cache: "no-store" }),
        ]);

        if (cancelled) return;

        const compData = await compRes.json();
        if (cancelled) return;

        if (!compRes.ok || !compData.success) {
          setErrorMsg(compData.error || "Unable to load complaint details.");
          setComplaint(null);
        } else {
          const c: ComplaintRecord = compData.complaint;
          setComplaint(c);
          if (compData.capabilities) setCaps(compData.capabilities);
          if (c.assignedTo?.userId) setSelectedEmployeeId(c.assignedTo.userId);

          if (c.status === "Accepted") setNextStatus("Contacted");
          else if (c.status === "Contacted") setNextStatus("In Progress");
          else if (c.status === "In Progress") setNextStatus("Resolved");

          if (autoOpenEdit && compData.capabilities?.canRegister) {
            setEditStudentName(c.studentName || "");
            setEditStudentEmail(c.studentEmail || "");
            setEditStudentPhone(c.studentPhone || "");
            setEditStudentCountry(c.studentCountry || "Mongolia");
            setEditStudentUniversity(c.studentUniversity || "");
            setEditCategory(c.category || COMPLAINT_CATEGORIES[0]);
            setEditPriority(c.priority || "Medium");
            setEditSubject(c.subject || "");
            setEditDescription(c.description || "");
            setEditNote("");
            setEditError("");
            setEditModalOpen(true);
          }
        }

        if (meRes.ok) {
          const meData = await meRes.json();
          if (!cancelled && meData.user?.id) {
            setCurrentUserId(String(meData.user.id));
          }
        }

        if (helpersRes.ok) {
          const helpersData = await helpersRes.json();
          if (!cancelled && helpersData.success) {
            if (Array.isArray(helpersData.mongoliaEmployees)) {
              setMongoliaEmployees(helpersData.mongoliaEmployees);
            }
            if (helpersData.universitiesByCountry) {
              setUniversitiesByCountry(helpersData.universitiesByCountry);
            }
          }
        }
      } catch {
        if (!cancelled) {
          setErrorMsg("Network error while loading complaint details.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [complaintIdParam, autoOpenEdit]);

  const isAssigneeOrAdmin =
    caps.viewerRole === "super_admin" ||
    (Boolean(currentUserId) &&
      String(complaint?.assignedTo?.userId || "") === currentUserId);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint || !selectedEmployeeId) return;
    setAssigning(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/complaints/${complaint._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "assign",
          employeeId: selectedEmployeeId,
          note: assignNote.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: "error", text: data.error || "Failed to assign complaint." });
      } else {
        setComplaint(data.complaint);
        setAssignNote("");
        window.dispatchEvent(new Event("rare:complaints-updated"));
        const emailInfo = data.emailNotification;
        setFeedback({
          type: emailInfo?.sent ? "success" : "warning",
          text: emailInfo?.sent
            ? "Complaint assigned and notification email sent to Mongolia Employee."
            : `Complaint assigned. Email status: ${emailInfo?.error || "Skipped/Failed"}`,
        });
      }
    } catch {
      setFeedback({ type: "error", text: "Failed to assign complaint." });
    } finally {
      setAssigning(false);
    }
  };

  const handleAccept = async () => {
    if (!complaint) return;
    setAccepting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/complaints/${complaint._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "accept",
          note: acceptNote.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: "error", text: data.error || "Failed to accept complaint." });
      } else {
        setComplaint(data.complaint);
        setAcceptNote("");
        setNextStatus("Contacted");
        window.dispatchEvent(new Event("rare:complaints-updated"));
        const emailInfo = data.emailNotification;
        setFeedback({
          type: emailInfo?.sent ? "success" : "warning",
          text: emailInfo?.sent
            ? "Complaint accepted and confirmation email sent to the student."
            : `Complaint accepted. Email status: ${emailInfo?.error || "Skipped/Failed"}`,
        });
      }
    } catch {
      setFeedback({ type: "error", text: "Failed to accept complaint." });
    } finally {
      setAccepting(false);
    }
  };

  const handleProgressUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint) return;
    setUpdatingStatus(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/complaints/${complaint._id}`, {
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
        setFeedback({ type: "error", text: data.error || "Failed to update complaint." });
      } else {
        setComplaint(data.complaint);
        setProgressNote("");
        window.dispatchEvent(new Event("rare:complaints-updated"));
        if (nextStatus === "Contacted") setNextStatus("In Progress");
        else if (nextStatus === "In Progress") setNextStatus("Resolved");
        const emailInfo = data.emailNotification;
        const emailSuffix = emailInfo?.sent
          ? " Student notified via email."
          : emailInfo?.skipped
          ? " (Student email skipped — SMTP not configured)"
          : emailInfo?.error
          ? ` (Student email failed: ${emailInfo.error})`
          : "";
        setFeedback({
          type: "success",
          text: `Complaint status updated to "${nextStatus}".${emailSuffix}`,
        });
      }
    } catch {
      setFeedback({ type: "error", text: "Failed to update complaint." });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const openEditModal = () => {
    if (!complaint) return;
    setEditStudentName(complaint.studentName || "");
    setEditStudentEmail(complaint.studentEmail || "");
    setEditStudentPhone(complaint.studentPhone || "");
    setEditStudentCountry(complaint.studentCountry || "Mongolia");
    setEditStudentUniversity(complaint.studentUniversity || "");
    setEditCategory(complaint.category || COMPLAINT_CATEGORIES[0]);
    setEditPriority(complaint.priority || "Medium");
    setEditSubject(complaint.subject || "");
    setEditDescription(complaint.description || "");
    setEditNote("");
    setEditError("");
    setEditModalOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint) return;
    setSavingEdit(true);
    setEditError("");
    try {
      const res = await fetch(`/api/complaints/${complaint._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "edit",
          studentName: editStudentName,
          studentEmail: editStudentEmail,
          studentPhone: editStudentPhone,
          studentCountry: editStudentCountry,
          studentUniversity: editStudentUniversity,
          category: editCategory,
          priority: editPriority,
          subject: editSubject,
          description: editDescription,
          editNote,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setEditError(data.error || "Failed to save changes.");
      } else {
        setComplaint(data.complaint);
        setEditModalOpen(false);
        setFeedback({
          type: "success",
          text: data.message || "Complaint details updated.",
        });
      }
    } catch {
      setEditError("Network error while saving changes.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteComplaint = async () => {
    if (!complaint) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/complaints/${complaint._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({
          type: "error",
          text: data.error || "Failed to delete complaint.",
        });
        setDeleteModalOpen(false);
      } else {
        window.dispatchEvent(new Event("rare:complaints-updated"));
        router.push("/admin/complaints");
      }
    } catch {
      setFeedback({ type: "error", text: "Network error while deleting complaint." });
      setDeleteModalOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-16 flex flex-col items-center justify-center gap-2 text-slate-500">
        <Loader2 className="w-7 h-7 animate-spin text-[#002147]" />
        <span className="text-xs font-medium">Loading complaint record...</span>
      </div>
    );
  }

  if (errorMsg || !complaint) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-600 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900">Unable to Access Complaint</h2>
        <p className="text-xs sm:text-sm text-slate-600">{errorMsg || "Complaint not found."}</p>
        <Link
          href="/admin/complaints"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#002147] text-white text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Complaints Dashboard</span>
        </Link>
      </div>
    );
  }

  const currentStepIdx = COMPLAINT_STATUS_ORDER.indexOf(
    complaint.status as ComplaintStatus
  );

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/complaints"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Complaints Dashboard</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold font-mono text-[#002147]">
              {complaint.complaintId}
            </h1>
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadgeClass(
                complaint.status
              )}`}
            >
              {complaint.status}
            </span>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${getPriorityBadgeClass(
                complaint.priority
              )}`}
            >
              {complaint.priority} Priority
            </span>
          </div>
          <p className="text-sm font-semibold text-slate-800 mt-1">{complaint.subject}</p>
        </div>

        <div className="flex flex-col sm:items-end gap-2 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-end">
            {caps.canRegister && (
              <button
                type="button"
                onClick={openEditModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#002147] hover:bg-[#001733] text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5 text-[#ffdf00]" />
                <span>Edit Complaint Details</span>
              </button>
            )}
            {caps.viewerRole === "super_admin" && (
              <button
                type="button"
                onClick={() => setDeleteModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Complaint</span>
              </button>
            )}
          </div>
          <div className="flex items-center sm:justify-end gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>Registered: {formatDateTime(complaint.createdAt)}</span>
          </div>
          <div className="flex items-center sm:justify-end gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>Last Updated: {formatDateTime(complaint.updatedAt)}</span>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs sm:text-sm font-medium flex items-center gap-2 ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : feedback.type === "warning"
              ? "bg-amber-50 border-amber-200 text-amber-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Workflow Stepper */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
          Resolution Workflow Progress
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {COMPLAINT_STATUS_ORDER.map((step, idx) => {
            const done = idx < currentStepIdx || complaint.status === "Resolved";
            const current = idx === currentStepIdx && complaint.status !== "Resolved";
            return (
              <div
                key={step}
                className={`rounded-xl border p-2.5 flex items-center gap-2 text-xs font-semibold ${
                  done
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : current
                    ? "bg-[#002147] border-[#002147] text-white"
                    : "bg-slate-50 border-slate-200 text-slate-400"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                    done
                      ? "bg-emerald-600 text-white"
                      : current
                      ? "bg-[#ffdf00] text-slate-950"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {done ? <Check className="w-3 h-3" /> : idx + 1}
                </span>
                <span className="truncate">{step}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Details & Updates */}
        <div className="lg:col-span-2 space-y-6">
          {/* Student & Complaint Details Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <MessageSquareWarning className="w-4 h-4 text-rose-600" />
                <span>Complaint &amp; Student Details</span>
              </h2>
              {caps.canRegister && (
                <button
                  type="button"
                  onClick={openEditModal}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  <Edit2 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  Student Name
                </div>
                <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>{complaint.studentName}</span>
                </div>
                {complaint.studentCode && (
                  <div className="font-mono text-[11px] text-blue-700">
                    Code: {complaint.studentCode}
                  </div>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  Student Contact Number
                </div>
                <a
                  href={`tel:${complaint.studentPhone}`}
                  className="font-bold text-blue-700 hover:underline text-sm flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{complaint.studentPhone}</span>
                </a>
                <div className="text-[11px] text-slate-500">
                  Category: {complaint.category}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  Student Email
                </div>
                <a
                  href={`mailto:${complaint.studentEmail}`}
                  className="font-semibold text-slate-900 hover:text-blue-700 flex items-center gap-1.5 break-all"
                >
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{complaint.studentEmail}</span>
                </a>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  Campus / Country
                </div>
                <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>
                    {complaint.studentUniversity || "Not specified"} (
                    {complaint.studentCountry || "Mongolia"})
                  </span>
                </div>
                <div className="text-[11px] text-slate-500">
                  Registered by: {complaint.registeredBy?.name || "India Support"}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-700">
                Complaint Description
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
                {complaint.description}
              </div>
            </div>

            {complaint.resolutionSummary && (
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-emerald-700">
                  Final Resolution Summary
                </div>
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-900 whitespace-pre-wrap leading-relaxed">
                  {complaint.resolutionSummary}
                </div>
              </div>
            )}
          </div>

          {/* Progress Updates Timeline */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Activity className="w-4 h-4 text-blue-600" />
              <span>Complaint Progress Updates ({complaint.updates?.length || 0})</span>
            </h2>

            {!complaint.updates || complaint.updates.length === 0 ? (
              <p className="text-xs text-slate-500">No updates recorded yet.</p>
            ) : (
              <div className="space-y-4">
                {[...complaint.updates].reverse().map((upd, i) => (
                  <div
                    key={upd._id || `${upd.createdAt}-${i}`}
                    className="relative pl-6 pb-4 border-l-2 border-slate-200 last:border-l-transparent last:pb-0"
                  >
                    <span className="w-3 h-3 rounded-full bg-[#002147] border-2 border-white shadow-xs absolute -left-[7px] top-1" />
                    <div className="bg-slate-50 rounded-xl border border-slate-200 p-3.5 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(
                              upd.status
                            )}`}
                          >
                            {upd.status}
                          </span>
                          <span className="text-xs font-bold text-slate-900">
                            {upd.updatedByName}
                          </span>
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                            {upd.updatedByRole}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500">
                          {formatDateTime(upd.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
                        {upd.note}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Assignment, Actions & Email Logs */}
        <div className="space-y-6">
          {/* Assigned Mongolia Employee Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <UserCheck className="w-4 h-4 text-emerald-600" />
              <span>Assigned Country / University Employee</span>
            </h2>

            {complaint.assignedTo?.name ? (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                <div className="font-bold text-slate-900 text-sm">
                  {complaint.assignedTo.name}
                </div>
                {(complaint.assignedTo.assignedCountry || complaint.assignedTo.assignedUniversity) && (
                  <div className="text-[11px] font-semibold text-blue-700">
                    {complaint.assignedTo.assignedCountry || "Mongolia"}
                    {complaint.assignedTo.assignedUniversity
                      ? ` • ${complaint.assignedTo.assignedUniversity}`
                      : ""}
                  </div>
                )}
                <a
                  href={`mailto:${complaint.assignedTo.email}`}
                  className="text-blue-700 hover:underline block break-all"
                >
                  {complaint.assignedTo.email}
                </a>
                {complaint.assignedTo.phone && (
                  <a
                    href={`tel:${complaint.assignedTo.phone}`}
                    className="font-mono font-bold text-emerald-700 hover:underline block"
                  >
                    {complaint.assignedTo.phone}
                  </a>
                )}
                <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-200">
                  Assigned: {formatDateTime(complaint.assignedTo.assignedAt)}
                </div>
                {complaint.acceptedAt && (
                  <div className="text-[11px] font-semibold text-emerald-700">
                    Accepted: {formatDateTime(complaint.acceptedAt)}
                  </div>
                )}
                {complaint.contactedAt && (
                  <div className="text-[11px] font-semibold text-sky-700">
                    Student Contacted: {formatDateTime(complaint.contactedAt)}
                  </div>
                )}
                {complaint.resolvedAt && (
                  <div className="text-[11px] font-semibold text-emerald-700">
                    Resolved: {formatDateTime(complaint.resolvedAt)}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                Not yet assigned to a Mongolia Employee.
              </div>
            )}

            {/* India Support Assign / Reassign Form */}
            {caps.canAssign && complaint.status !== "Resolved" && (
              <form onSubmit={handleAssign} className="space-y-3 pt-2 border-t border-slate-100 text-xs">
                <label className="font-bold text-slate-700 block">
                  {complaint.assignedTo
                    ? "Reassign Country / University Employee"
                    : "Assign to Country / University Employee *"}
                </label>
                <select
                  required
                  value={selectedEmployeeId}
                  onChange={(e) => setSelectedEmployeeId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold"
                >
                  <option value="">-- Select Country / University Employee --</option>
                  {(() => {
                    const matched = mongoliaEmployees.filter((emp) =>
                      employeeMatchesUniversity(emp, complaint.studentUniversity)
                    );
                    const others = mongoliaEmployees.filter(
                      (emp) => !matched.some((m) => m._id === emp._id)
                    );
                    if (matched.length > 0 && complaint.studentUniversity) {
                      return (
                        <>
                          <optgroup label={`Matched for ${complaint.studentUniversity}`}>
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
                      );
                    }
                    return mongoliaEmployees.map((emp) => (
                      <option key={emp._id} value={emp._id}>
                        {formatEmployeeOptionLabel(emp)}
                      </option>
                    ));
                  })()}
                </select>
                <input
                  type="text"
                  value={assignNote}
                  onChange={(e) => setAssignNote(e.target.value)}
                  placeholder="Optional note for assignee..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                />
                <button
                  type="submit"
                  disabled={assigning || !selectedEmployeeId}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#002147] hover:bg-[#001733] text-white font-bold disabled:opacity-50 cursor-pointer"
                >
                  {assigning ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5 text-[#ffdf00]" />
                  )}
                  <span>
                    {assigning
                      ? "Assigning..."
                      : complaint.assignedTo
                      ? "Reassign & Notify Employee"
                      : "Assign & Send Email"}
                  </span>
                </button>
              </form>
            )}
          </div>

          {/* Mongolia Employee Acceptance Action */}
          {complaint.status === "Assigned" && isAssigneeOrAdmin && caps.canHandleAssigned && (
            <div className="bg-white rounded-2xl border border-emerald-200 p-5 shadow-xs space-y-3 text-xs">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-600" />
                <span>Step 4: Accept Assigned Complaint</span>
              </h2>
              <p className="text-slate-600 leading-relaxed">
                Accepting this complaint confirms receipt and automatically sends an email to{" "}
                <strong>{complaint.studentEmail}</strong> that action is being taken.
              </p>
              <input
                type="text"
                value={acceptNote}
                onChange={(e) => setAcceptNote(e.target.value)}
                placeholder="Optional acceptance note..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
              />
              <button
                type="button"
                disabled={accepting}
                onClick={handleAccept}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-50 cursor-pointer"
              >
                {accepting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>{accepting ? "Accepting..." : "Accept Complaint & Notify Student"}</span>
              </button>
            </div>
          )}

          {/* Mongolia Employee Progress Update / Resolution Form */}
          {["Accepted", "Contacted", "In Progress"].includes(complaint.status) &&
            isAssigneeOrAdmin &&
            caps.canHandleAssigned && (
              <div className="bg-white rounded-2xl border border-blue-200 p-5 shadow-xs space-y-3 text-xs">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-blue-600" />
                  <span>Update Progress / Resolution</span>
                </h2>
                <form onSubmit={handleProgressUpdate} className="space-y-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 block">New Status *</label>
                    <select
                      value={nextStatus}
                      onChange={(e) =>
                        setNextStatus(
                          e.target.value as "Contacted" | "In Progress" | "Resolved"
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold"
                    >
                      <option value="Contacted">Contacted (Student Spoken With)</option>
                      <option value="In Progress">In Progress (Action Ongoing)</option>
                      <option value="Resolved">Resolved (Issue Solved)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 block">
                      Progress Note / Resolution Details *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={progressNote}
                      onChange={(e) => setProgressNote(e.target.value)}
                      placeholder="Write details of your call with the student, steps taken with the university/hostel, or final resolution..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={updatingStatus}
                    className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-white font-bold disabled:opacity-50 cursor-pointer ${
                      nextStatus === "Resolved"
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : "bg-[#2563eb] hover:bg-blue-700"
                    }`}
                  >
                    {updatingStatus ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    <span>
                      {updatingStatus
                        ? "Updating..."
                        : nextStatus === "Resolved"
                        ? "Mark Complaint as Resolved"
                        : `Save Status: ${nextStatus}`}
                    </span>
                  </button>
                </form>
              </div>
            )}

          {/* Email Notification Audit Log */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3 text-xs">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <Mail className="w-4 h-4 text-slate-600" />
              <span>Automatic Email Notifications</span>
            </h2>

            {!complaint.emailLogs || complaint.emailLogs.length === 0 ? (
              <p className="text-slate-500">No email events logged yet.</p>
            ) : (
              <div className="space-y-2.5">
                {[...complaint.emailLogs].reverse().map((log, idx) => {
                  const eventLabel =
                    log.event === "student_registered"
                      ? "1. Student Registration Email"
                      : log.event === "employee_assigned"
                      ? "2. Mongolia Employee Assignment Email"
                      : log.event === "student_accepted"
                      ? "3. Student Accepted Email"
                      : "4. Student Status Update Email";
                  return (
                    <div
                      key={log._id || `${log.event}-${idx}`}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-800">{eventLabel}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                            log.status === "sent"
                              ? "bg-emerald-100 text-emerald-800"
                              : log.status === "skipped"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {log.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 break-all">To: {log.to}</div>
                      {log.error && (
                        <div className="text-[10px] text-amber-700">{log.error}</div>
                      )}
                      <div className="text-[10px] text-slate-400">
                        {formatDateTime(log.timestamp)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Complaint Modal (India Support & Super Admin) */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
            <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Edit Complaint Details ({complaint.complaintId})
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Update student details, university, priority, subject, or complaint description.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-5 space-y-4 overflow-y-auto text-xs">
              {editError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-medium">
                  {editError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Student Name *</label>
                  <input
                    type="text"
                    required
                    value={editStudentName}
                    onChange={(e) => setEditStudentName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Student Email *</label>
                  <input
                    type="email"
                    required
                    value={editStudentEmail}
                    onChange={(e) => setEditStudentEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Contact Number *</label>
                  <input
                    type="text"
                    required
                    value={editStudentPhone}
                    onChange={(e) => setEditStudentPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-mono font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">University / Campus</label>
                  {Object.keys(universitiesByCountry).length > 0 ? (
                    <select
                      value={editStudentUniversity}
                      onChange={(e) => {
                        const uni = e.target.value;
                        setEditStudentUniversity(uni);
                        for (const [cName, unis] of Object.entries(universitiesByCountry)) {
                          if (unis.some((u) => u.toLowerCase() === uni.toLowerCase())) {
                            setEditStudentCountry(cName);
                            break;
                          }
                        }
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold"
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
                      {editStudentUniversity &&
                        !Object.values(universitiesByCountry)
                          .flat()
                          .some((u) => u.toLowerCase() === editStudentUniversity.toLowerCase()) && (
                          <option value={editStudentUniversity}>{editStudentUniversity}</option>
                        )}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={editStudentUniversity}
                      onChange={(e) => setEditStudentUniversity(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                    />
                  )}
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Category</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold"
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
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value as ComplaintPriority)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold"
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
                  value={editSubject}
                  onChange={(e) => setEditSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Complaint Description *</label>
                <textarea
                  rows={4}
                  required
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">
                  Edit Note / Reason (Optional — recorded in timeline)
                </label>
                <input
                  type="text"
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  placeholder="e.g. Updated student contact number as requested on WhatsApp"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-5 py-2 rounded-xl bg-[#002147] hover:bg-[#001733] text-white font-bold disabled:opacity-50 cursor-pointer inline-flex items-center gap-1.5"
                >
                  {savingEdit ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#ffdf00]" />
                  )}
                  <span>{savingEdit ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Super Admin Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-rose-600 text-white">
              <div>
                <h3 className="text-sm font-bold flex items-center gap-1.5">
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Complaint</span>
                </h3>
                <p className="text-[11px] text-rose-100 font-mono">{complaint.complaintId}</p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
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
                  Student: <span className="font-semibold">{complaint.studentName}</span>
                </p>
                <p className="text-rose-800">Subject: {complaint.subject}</p>
                <p className="text-[11px] text-rose-700 pt-1">
                  This will remove the complaint record, progress timeline, and related
                  notifications. This action cannot be undone.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setDeleteModalOpen(false)}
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

export default function ComplaintDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="p-16 flex items-center justify-center text-slate-500">
          <Loader2 className="w-7 h-7 animate-spin text-[#002147]" />
        </div>
      }
    >
      <ComplaintDetailContent />
    </Suspense>
  );
}
