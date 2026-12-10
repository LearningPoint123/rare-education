"use client";

import { useState, useEffect, useMemo } from "react";
import {
  ShieldCheck,
  Search,
  Plus,
  CheckCircle2,
  XCircle,
  MessageSquareWarning,
  Loader2,
  Upload,
  FileText,
  ExternalLink,
  RefreshCw,
  BookOpen,
  Clock,
  AlertCircle,
  X,
  Building2,
} from "lucide-react";

interface FeeItem {
  itemKey: string;
  yearNumber: number;
  yearLabel: string;
  componentName: string;
  currency: string;
  payableAmount: number;
  approvedPaid: number;
  pendingApprovalAmount: number;
  remainingBalance: number;
  status: string;
}

interface FeeAccountDoc {
  _id: string;
  studentId: string;
  studentCode: string;
  studentName: string;
  countryName: string;
  universityName: string;
  courseName: string;
  sessionName: string;
  currency: string;
  totalPayable: number;
  totalApprovedPaid: number;
  totalPendingApproval: number;
  remainingBalance: number;
  status: string;
  items: FeeItem[];
}

interface FeeRequestDoc {
  _id: string;
  requestId: string;
  studentCode: string;
  studentName: string;
  countryName: string;
  universityName: string;
  courseName: string;
  sessionName: string;
  yearLabel: string;
  componentName: string;
  totalComponentFee: number;
  previouslyApprovedAmount: number;
  amount: number;
  currency: string;
  paymentDate: string;
  paymentMethod: string;
  transactionRef: string;
  proofStorageKey?: string;
  proofFileName?: string;
  employeeRemarks?: string;
  submittedByName: string;
  status: string;
  approvalRef?: string;
  approvedByName?: string;
  approvedAt?: string;
  rejectionReason?: string;
  clarificationRemarks?: string;
  createdAt: string;
}

interface LedgerDoc {
  _id: string;
  ledgerRef: string;
  requestId: string;
  approvalRef: string;
  studentCode: string;
  studentName: string;
  universityName: string;
  yearNumber: number;
  componentName: string;
  amount: number;
  currency: string;
  transactionRef: string;
  balanceAfter: number;
  approvedByName: string;
  postedAt: string;
}

interface SearchStudentResult {
  _id: string;
  studentCode?: string;
  admissionRefNo: string;
  fullName: string;
  phone: string;
  country: string;
  university: string;
  course: string;
  academicSession?: string;
  feeAccount: FeeAccountDoc | null;
}

const STATUS_BADGE: Record<string, string> = {
  Draft: "bg-slate-100 text-slate-700",
  "Pending Approval": "bg-amber-100 text-amber-800",
  "Under Review": "bg-blue-100 text-blue-800",
  "Clarification Required": "bg-purple-100 text-purple-800",
  Approved: "bg-emerald-100 text-emerald-800",
  Rejected: "bg-rose-100 text-rose-800",
  Reversed: "bg-slate-200 text-slate-800",
};

export default function AdminUniversityFeesPage() {
  const [activeTab, setActiveTab] = useState<
    "requests" | "submit" | "accounts" | "ledger"
  >("requests");
  const [loading, setLoading] = useState(true);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [summary, setSummary] = useState({
    total: 0,
    pendingApproval: 0,
    underReview: 0,
    clarificationRequired: 0,
    approved: 0,
    rejected: 0,
    approvedAmount: 0,
    pendingAmount: 0,
  });
  const [requests, setRequests] = useState<FeeRequestDoc[]>([]);
  const [accounts, setAccounts] = useState<FeeAccountDoc[]>([]);
  const [ledger, setLedger] = useState<LedgerDoc[]>([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Review / Approval Modal (Super Admin)
  const [inspectReq, setInspectReq] = useState<FeeRequestDoc | null>(null);
  const [decisionRemarks, setDecisionRemarks] = useState("");
  const [deciding, setDeciding] = useState(false);
  const [handledDeepLink, setHandledDeepLink] = useState(false);

  const markFeeNotificationsRead = async (ref?: string) => {
    try {
      const res = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify(
          ref
            ? { action: "mark_read_by_ref", ref, path: "/admin/university-fees" }
            : { action: "mark_read_by_ref", path: "/admin/university-fees" }
        ),
      });
      const data = await res.json();
      if (res.ok && data.success && typeof data.unreadCount === "number") {
        window.dispatchEvent(
          new CustomEvent("rare:notifications-updated", {
            detail: { unreadCount: data.unreadCount },
          })
        );
      }
    } catch {
      // Non-blocking
    }
  };

  // Employee Submit Form State
  const [studentQuery, setStudentQuery] = useState("");
  const [searchingStudents, setSearchingStudents] = useState(false);
  const [studentResults, setStudentResults] = useState<SearchStudentResult[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<SearchStudentResult | null>(null);
  const [selectedItemKey, setSelectedItemKey] = useState("");
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState(new Date().toISOString().slice(0, 10));
  const [payMethod, setPayMethod] = useState<"University Online Payment" | "Bank Transfer" | "Other">(
    "University Online Payment"
  );
  const [transactionRef, setTransactionRef] = useState("");
  const [exchangeRate, setExchangeRate] = useState("1");
  const [employeeRemarks, setEmployeeRemarks] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const notify = (text: string, type: "success" | "error" = "success") => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== "All") qs.set("status", statusFilter);
      if (searchQuery.trim()) qs.set("search", searchQuery.trim());
      const res = await fetch(`/api/portal/university-fees/requests?${qs.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (data.success) {
        setIsSuperAdmin(Boolean(data.isSuperAdmin));
        setSummary(data.summary);
        const nextRequests: FeeRequestDoc[] = data.requests || [];
        setRequests(nextRequests);
        setAccounts(data.accounts || []);
        setLedger(data.ledgerEntries || []);

        if (!handledDeepLink && typeof window !== "undefined") {
          const reqIdParam = new URLSearchParams(window.location.search).get("requestId");
          if (reqIdParam) {
            const matched = nextRequests.find(
              (item) => item.requestId.toLowerCase() === reqIdParam.toLowerCase()
            );
            if (matched) {
              setInspectReq(matched);
              setDecisionRemarks("");
              void markFeeNotificationsRead(matched.requestId);
            }
          }
          setHandledDeepLink(true);
        }
      } else {
        notify(data.error || "Failed to load university fee data", "error");
      }
    } catch {
      notify("Network error loading university fees", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void markFeeNotificationsRead();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 180);
    return () => clearTimeout(timer);
  }, [statusFilter, searchQuery]);

  const searchStudents = async (qOverride?: string) => {
    const q = (qOverride !== undefined ? qOverride : studentQuery).trim();
    setSearchingStudents(true);
    try {
      const url = q
        ? `/api/portal/university-fees/requests?listStudents=1&studentSearch=${encodeURIComponent(q)}`
        : `/api/portal/university-fees/requests?listStudents=1`;
      const res = await fetch(url, { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setStudentResults(data.students || []);
      }
    } catch {
      notify("Student search failed", "error");
    } finally {
      setSearchingStudents(false);
    }
  };

  useEffect(() => {
    if (activeTab !== "submit") return;
    const q = studentQuery.trim();
    const timer = setTimeout(() => {
      searchStudents(q);
    }, q ? 180 : 0);
    return () => clearTimeout(timer);
  }, [activeTab, studentQuery]);

  const selectedItem = useMemo(() => {
    if (!selectedStudent?.feeAccount || !selectedItemKey) return null;
    return (
      selectedStudent.feeAccount.items.find((it) => it.itemKey === selectedItemKey) || null
    );
  }, [selectedStudent, selectedItemKey]);

  useEffect(() => {
    if (!selectedItem) return;
    const defaultAmt =
      selectedItem.remainingBalance > 0
        ? selectedItem.remainingBalance
        : selectedItem.payableAmount > 0
        ? selectedItem.payableAmount
        : 0;
    setPayAmount(defaultAmt > 0 ? String(defaultAmt) : "");
  }, [selectedItem]);

  const handleSubmitFeeRequest = async (saveAsDraft: boolean) => {
    if (!selectedStudent || !selectedItem) {
      notify("Please select a student and fee component first.", "error");
      return;
    }
    const cleanAmount = Number(String(payAmount).replace(/,/g, "").trim());
    if (!payAmount || !Number.isFinite(cleanAmount) || cleanAmount <= 0) {
      notify("Please enter a valid positive Payment Amount.", "error");
      return;
    }
    if (!transactionRef.trim()) {
      notify("Please enter the University Transaction ID / UTR.", "error");
      return;
    }
    if (!saveAsDraft && !proofFile) {
      notify("Please upload the official university payment receipt (PDF/JPG/PNG).", "error");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("studentId", selectedStudent._id);
      fd.append("itemKey", selectedItem.itemKey);
      fd.append("amount", String(cleanAmount));
      fd.append("paymentDate", payDate);
      fd.append("paymentMethod", payMethod);
      fd.append("transactionRef", transactionRef.trim());
      fd.append("paymentCurrency", selectedItem.currency || "USD");
      fd.append("exchangeRate", exchangeRate || "1");
      fd.append("employeeRemarks", employeeRemarks);
      fd.append("saveAsDraft", String(saveAsDraft));
      if (proofFile) fd.append("proof", proofFile);

      const res = await fetch("/api/portal/university-fees/requests", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!data.success) {
        notify(data.error || "Failed to submit university fee update", "error");
        return;
      }

      notify(
        saveAsDraft
          ? `Saved draft ${data.request.requestId}`
          : `Submitted ${data.request.requestId} for Super Admin approval!`
      );
      setPayAmount("");
      setTransactionRef("");
      setEmployeeRemarks("");
      setProofFile(null);
      setActiveTab("requests");
      await loadData();
    } catch {
      notify("Error submitting fee update", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecision = async (action: "APPROVE" | "REJECT" | "CLARIFY") => {
    if (!inspectReq) return;
    if ((action === "REJECT" || action === "CLARIFY") && !decisionRemarks.trim()) {
      notify(
        action === "REJECT"
          ? "Rejection reason is mandatory."
          : "Clarification remarks are mandatory.",
        "error"
      );
      return;
    }

    setDeciding(true);
    try {
      const res = await fetch(
        `/api/portal/university-fees/requests/${inspectReq._id}/decision`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, remarks: decisionRemarks }),
        }
      );
      const data = await res.json();
      if (!data.success) {
        notify(data.error || "Decision failed", "error");
        return;
      }

      notify(data.message || `Request ${action}D successfully!`);
      const decidedRequestId = inspectReq.requestId;
      setInspectReq(null);
      setDecisionRemarks("");
      await Promise.all([loadData(), markFeeNotificationsRead(decidedRequestId)]);
    } catch {
      notify("Error processing decision", "error");
    } finally {
      setDeciding(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/80 p-3 sm:p-6 lg:p-8 overflow-x-hidden">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg border text-xs sm:text-sm font-semibold ${
            toast.type === "success"
              ? "bg-emerald-950 text-emerald-50 border-emerald-700"
              : "bg-rose-950 text-rose-50 border-rose-700"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold uppercase tracking-wider mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Direct-to-University Fee Tracking (Separate from Company Collections)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {isSuperAdmin
                ? "University Fee Approval & Ledger Hub"
                : "University Fee Management"}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Record verified direct-to-university payments, review receipts, and post approved amounts atomically to student ledgers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={loadData}
              className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("submit")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#002147] hover:bg-[#00316b] text-white text-xs sm:text-sm font-semibold shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add University Fee Update</span>
            </button>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <p className="text-[11px] font-bold uppercase text-slate-400">Total Requests</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{summary.total}</p>
          </div>
          <div className="bg-white rounded-2xl border border-amber-200 p-4">
            <p className="text-[11px] font-bold uppercase text-amber-700">Pending Approval</p>
            <p className="text-2xl font-extrabold text-amber-600 mt-1">
              {summary.pendingApproval + summary.underReview}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-purple-200 p-4">
            <p className="text-[11px] font-bold uppercase text-purple-700">Clarification</p>
            <p className="text-2xl font-extrabold text-purple-700 mt-1">
              {summary.clarificationRequired}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-emerald-200 p-4">
            <p className="text-[11px] font-bold uppercase text-emerald-700">Approved</p>
            <p className="text-2xl font-extrabold text-emerald-600 mt-1">{summary.approved}</p>
          </div>
          <div className="bg-white rounded-2xl border border-rose-200 p-4">
            <p className="text-[11px] font-bold uppercase text-rose-700">Rejected</p>
            <p className="text-2xl font-extrabold text-rose-600 mt-1">{summary.rejected}</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
          {[
            {
              id: "requests" as const,
              label: isSuperAdmin ? "Approval Queue & Requests" : "My Submitted Requests",
              icon: Clock,
            },
            { id: "submit" as const, label: "Add University Fee Update", icon: Plus },
            { id: "accounts" as const, label: `Student Fee Records (${accounts.length})`, icon: Building2 },
            { id: "ledger" as const, label: `Approved Ledger (${ledger.length})`, icon: BookOpen },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer ${
                  activeTab === t.id
                    ? "bg-[#002147] text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: APPROVAL QUEUE / SUBMITTED REQUESTS */}
        {activeTab === "requests" && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3 justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                {["All", "Pending Approval", "Clarification Required", "Approved", "Rejected", "Draft"].map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                        statusFilter === st
                          ? "bg-[#002147] text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && loadData()}
                  placeholder="Search Request ID, Student, UTR..."
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 flex-1 sm:w-56"
                />
                <button
                  type="button"
                  onClick={loadData}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                >
                  Search
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                    <th className="py-3 px-4">Request ID</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Year &amp; Component</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">UTR / Ref</th>
                    <th className="py-3 px-4">Submitted By</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {requests.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-400">
                        No university fee update requests found.
                      </td>
                    </tr>
                  ) : (
                    requests.map((r) => (
                      <tr key={r._id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-mono font-bold text-[#002147]">
                          {r.requestId}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900">{r.studentName}</p>
                          <p className="text-[11px] text-slate-500 font-mono">
                            {r.studentCode} • {r.universityName}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-800">{r.yearLabel}</p>
                          <p className="text-[11px] text-slate-500">{r.componentName}</p>
                        </td>
                        <td className="py-3 px-4 font-extrabold text-slate-900">
                          {r.currency} {r.amount.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-700">
                          {r.transactionRef}
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-slate-800 font-medium">{r.submittedByName}</p>
                          <p className="text-[10px] text-slate-400">{r.paymentDate}</p>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              STATUS_BADGE[r.status] || "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setInspectReq(r);
                              setDecisionRemarks("");
                              void markFeeNotificationsRead(r.requestId);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#002147] hover:bg-[#00316b] text-white text-[11px] font-semibold cursor-pointer"
                          >
                            {isSuperAdmin && r.status === "Pending Approval"
                              ? "Review & Decide"
                              : "View Details"}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: EMPLOYEE ADD UNIVERSITY FEE UPDATE */}
        {activeTab === "submit" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Step 1: Search & Pick Student */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 h-fit">
              <h2 className="text-sm font-bold text-slate-900">1. Find Registered Student</h2>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={studentQuery}
                  onChange={(e) => setStudentQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && searchStudents()}
                  placeholder="Student ID (RARE-...), Name, Phone..."
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => searchStudents()}
                  disabled={searchingStudents}
                  className="px-3.5 py-2 rounded-xl bg-[#002147] text-white text-xs font-bold cursor-pointer"
                >
                  {searchingStudents ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                </button>
              </div>

              <div className="space-y-2 max-h-80 overflow-y-auto">
                {studentResults.map((st) => {
                  const isPicked = selectedStudent?._id === st._id;
                  return (
                    <button
                      key={st._id}
                      type="button"
                      onClick={() => {
                        setSelectedStudent(st);
                        const firstItem = st.feeAccount?.items?.[0];
                        setSelectedItemKey(firstItem?.itemKey || "");
                      }}
                      className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                        isPicked
                          ? "border-blue-600 bg-blue-50/70"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <p className="text-xs font-bold text-slate-900">
                        {st.fullName}{" "}
                        <span className="font-mono text-blue-700">
                          ({st.studentCode || st.admissionRefNo})
                        </span>
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {st.university} • {st.country}
                      </p>
                      {st.feeAccount ? (
                        <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                          Remaining: {st.feeAccount.currency}{" "}
                          {st.feeAccount.remainingBalance.toLocaleString()}
                        </p>
                      ) : (
                        <p className="text-[11px] text-rose-600 mt-1">
                          No fee structure snapshot attached
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Payment Update Form */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    2. Enter Direct University Payment Details
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Employee submits payment proof; official student balance updates ONLY after Super Admin approval.
                  </p>
                </div>
              </div>

              {!selectedStudent ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  Search and select a student on the left to load their year-wise university fee structure.
                </div>
              ) : !selectedStudent.feeAccount ? (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  This student does not have an attached university fee structure snapshot yet. Register via the Portal Registration Wizard to attach one.
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Auto-fetched Student Summary */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs">
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Student ID</p>
                      <p className="font-mono font-bold text-slate-900">
                        {selectedStudent.feeAccount.studentCode}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">University</p>
                      <p className="font-semibold text-slate-900 truncate">
                        {selectedStudent.feeAccount.universityName}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Approved Paid</p>
                      <p className="font-bold text-emerald-700">
                        {selectedStudent.feeAccount.currency}{" "}
                        {selectedStudent.feeAccount.totalApprovedPaid.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Remaining</p>
                      <p className="font-bold text-rose-700">
                        {selectedStudent.feeAccount.currency}{" "}
                        {selectedStudent.feeAccount.remainingBalance.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Select Year + Component */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Academic Year &amp; Fee Component *
                    </label>
                    <select
                      value={selectedItemKey}
                      onChange={(e) => setSelectedItemKey(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-900 bg-white"
                    >
                      {selectedStudent.feeAccount.items.map((it) => (
                        <option key={it.itemKey} value={it.itemKey}>
                          {it.yearLabel} — {it.componentName} | Total: {it.currency}{" "}
                          {it.payableAmount} | Paid: {it.approvedPaid} | Pending:{" "}
                          {it.pendingApprovalAmount} | Remaining: {it.remainingBalance}
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedItem && (
                    <div className="grid grid-cols-4 gap-2 text-center bg-blue-50/70 border border-blue-200 rounded-xl p-2.5 text-xs">
                      <div>
                        <p className="text-[10px] text-slate-500">Component Fee</p>
                        <p className="font-bold text-slate-900">
                          {selectedItem.currency} {selectedItem.payableAmount.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-emerald-700">Approved Paid</p>
                        <p className="font-bold text-emerald-700">
                          {selectedItem.currency} {selectedItem.approvedPaid.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-amber-700">Pending Approval</p>
                        <p className="font-bold text-amber-700">
                          {selectedItem.currency} {selectedItem.pendingApprovalAmount.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-rose-700">Remaining</p>
                        <p className="font-bold text-rose-700">
                          {selectedItem.currency} {selectedItem.remainingBalance.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Payment Amount ({selectedItem?.currency || "USD"}) *
                      </label>
                      <input
                        type="number"
                        min={1}
                        step="any"
                        value={payAmount}
                        onChange={(e) => setPayAmount(e.target.value)}
                        placeholder="e.g. 1000"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Payment Date *
                      </label>
                      <input
                        type="date"
                        value={payDate}
                        onChange={(e) => setPayDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Payment Method *
                      </label>
                      <select
                        value={payMethod}
                        onChange={(e) => setPayMethod(e.target.value as typeof payMethod)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
                      >
                        <option value="University Online Payment">University Online Payment</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      University Transaction ID / UTR * (Unique)
                    </label>
                    <input
                      type="text"
                      value={transactionRef}
                      onChange={(e) => setTransactionRef(e.target.value)}
                      placeholder="e.g. SWIFT-2027-998812"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      University Payment Receipt Upload (PDF, JPG, PNG — Private Storage) *
                    </label>
                    <label className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl p-4 cursor-pointer bg-slate-50 text-xs text-slate-700">
                      <Upload className="w-4 h-4 text-blue-600" />
                      <span>
                        {proofFile ? `Selected: ${proofFile.name}` : "Click to upload university payment receipt"}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.webp"
                        className="hidden"
                        onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                      />
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Employee Remarks
                    </label>
                    <textarea
                      rows={2}
                      value={employeeRemarks}
                      onChange={(e) => setEmployeeRemarks(e.target.value)}
                      placeholder="Verified student's university payment receipt at office desk..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleSubmitFeeRequest(true)}
                      className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Save as Draft
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleSubmitFeeRequest(false)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#002147] hover:bg-[#00316b] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4" />
                      )}
                      <span>Submit for Super Admin Approval</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: STUDENT FEE ACCOUNTS */}
        {activeTab === "accounts" && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">University &amp; Session</th>
                  <th className="py-3 px-4">Total Payable</th>
                  <th className="py-3 px-4">Approved Paid</th>
                  <th className="py-3 px-4">Pending Approval</th>
                  <th className="py-3 px-4">Remaining Balance</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {accounts.map((acc) => (
                  <tr key={acc._id}>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{acc.studentName}</p>
                      <p className="text-[11px] font-mono text-blue-700">{acc.studentCode}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-800">{acc.universityName}</p>
                      <p className="text-[11px] text-slate-500">
                        {acc.courseName} ({acc.sessionName})
                      </p>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {acc.currency} {acc.totalPayable.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-bold text-emerald-700">
                      {acc.currency} {acc.totalApprovedPaid.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-bold text-amber-700">
                      {acc.currency} {acc.totalPendingApproval.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-extrabold text-rose-700">
                      {acc.currency} {acc.remainingBalance.toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800">
                        {acc.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 4: APPROVED UNIVERSITY LEDGER */}
        {activeTab === "ledger" && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                  <th className="py-3 px-4">Ledger Ref</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Year / Component</th>
                  <th className="py-3 px-4">Approved Amount</th>
                  <th className="py-3 px-4">UTR / Ref</th>
                  <th className="py-3 px-4">Balance After</th>
                  <th className="py-3 px-4">Approved By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledger.map((l) => (
                  <tr key={l._id}>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-700">
                      {l.ledgerRef}
                      <p className="text-[10px] text-slate-400">{l.approvalRef}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{l.studentName}</p>
                      <p className="text-[11px] font-mono text-slate-500">{l.studentCode}</p>
                    </td>
                    <td className="py-3 px-4">
                      Year {l.yearNumber} — {l.componentName}
                    </td>
                    <td className="py-3 px-4 font-extrabold text-emerald-700">
                      {l.currency} {l.amount.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px]">{l.transactionRef}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {l.currency} {l.balanceAfter.toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-800">{l.approvedByName}</p>
                      <p className="text-[10px] text-slate-400">
                        {new Date(l.postedAt).toLocaleString()}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* SUPER ADMIN REVIEW & DECISION MODAL */}
      {inspectReq && (
        <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl border border-slate-200 overflow-hidden my-6">
            <div className="px-6 py-4 bg-[#002147] text-white flex items-center justify-between">
              <div>
                <p className="text-[11px] font-mono font-bold text-[#ffdf00]">
                  {inspectReq.requestId} • {inspectReq.status}
                </p>
                <h3 className="text-base font-bold">
                  University Fee Update Verification
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectReq(null)}
                className="p-1 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">Student</p>
                  <p className="font-bold text-slate-900">{inspectReq.studentName}</p>
                  <p className="font-mono text-[11px] text-blue-700">{inspectReq.studentCode}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">University</p>
                  <p className="font-semibold text-slate-900">{inspectReq.universityName}</p>
                  <p className="text-[11px] text-slate-500">{inspectReq.sessionName}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">Component</p>
                  <p className="font-bold text-slate-900">
                    {inspectReq.yearLabel} — {inspectReq.componentName}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">Claimed Payment</p>
                  <p className="text-base font-extrabold text-emerald-700">
                    {inspectReq.currency} {inspectReq.amount.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">Transaction Ref / UTR</p>
                  <p className="font-mono font-bold text-slate-900">{inspectReq.transactionRef}</p>
                  <p className="text-[10px] text-slate-500">{inspectReq.paymentDate}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">Submitted By</p>
                  <p className="font-semibold text-slate-900">{inspectReq.submittedByName}</p>
                  <p className="text-[10px] text-slate-500">{inspectReq.paymentMethod}</p>
                </div>
              </div>

              {inspectReq.employeeRemarks && (
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-slate-800">
                  <p className="text-[10px] font-bold uppercase text-blue-700">Employee Remarks</p>
                  <p className="mt-0.5">{inspectReq.employeeRemarks}</p>
                </div>
              )}

              {/* Private Receipt Evidence Preview */}
              {inspectReq.proofStorageKey && (
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
                      <FileText className="w-4 h-4 text-blue-600" />
                      <span>University Receipt: {inspectReq.proofFileName}</span>
                    </span>
                    <a
                      href={`/api/portal/files/${inspectReq.proofStorageKey}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 text-white font-semibold"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open Full Receipt</span>
                    </a>
                  </div>
                  {/\.(jpg|jpeg|png|webp)$/i.test(inspectReq.proofFileName || "") && (
                    <img
                      src={`/api/portal/files/${inspectReq.proofStorageKey}`}
                      alt="University Payment Receipt"
                      className="max-h-60 rounded-lg border border-slate-200 mx-auto object-contain bg-white"
                    />
                  )}
                </div>
              )}

              {inspectReq.status === "Approved" && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
                  Approved by {inspectReq.approvedByName} • Approval Ref: {inspectReq.approvalRef}
                </div>
              )}
              {inspectReq.status === "Rejected" && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-semibold">
                  Rejected Reason: {inspectReq.rejectionReason}
                </div>
              )}

              {/* Super Admin Decision Controls */}
              {isSuperAdmin &&
                (inspectReq.status === "Pending Approval" ||
                  inspectReq.status === "Under Review" ||
                  inspectReq.status === "Clarification Required") && (
                  <div className="space-y-3 pt-2 border-t border-slate-200">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Super Admin Verification Remarks (Mandatory for Reject / Clarification)
                      </label>
                      <textarea
                        rows={2}
                        value={decisionRemarks}
                        onChange={(e) => setDecisionRemarks(e.target.value)}
                        placeholder="Enter verification note, rejection reason, or clarification request..."
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={deciding}
                        onClick={() => handleDecision("CLARIFY")}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 font-bold cursor-pointer"
                      >
                        <MessageSquareWarning className="w-4 h-4" />
                        <span>Request Clarification</span>
                      </button>
                      <button
                        type="button"
                        disabled={deciding}
                        onClick={() => handleDecision("REJECT")}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Reject</span>
                      </button>
                      <button
                        type="button"
                        disabled={deciding}
                        onClick={() => handleDecision("APPROVE")}
                        className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                      >
                        {deciding ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                        <span>Approve &amp; Post to Ledger</span>
                      </button>
                    </div>
                  </div>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
