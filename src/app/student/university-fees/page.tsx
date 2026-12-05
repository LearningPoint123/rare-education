"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Layers,
  Wallet,
  Clock,
  CheckCircle2,
  XCircle,
  Lock,
  ExternalLink,
  Loader2,
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
  Upload,
  PlusCircle,
} from "lucide-react";

interface FeeItem {
  itemKey: string;
  yearNumber: number;
  yearLabel: string;
  componentName: string;
  currency: string;
  isCompulsory: boolean;
  paymentFrequency: string;
  payableAmount: number;
  approvedPaid: number;
  pendingApprovalAmount: number;
  remainingBalance: number;
  status: string;
}

interface FeeAccount {
  studentCode: string;
  studentName: string;
  countryName: string;
  universityName: string;
  courseName: string;
  sessionName: string;
  durationYears: number;
  currency: string;
  totalPayable: number;
  totalApprovedPaid: number;
  totalPendingApproval: number;
  remainingBalance: number;
  status: string;
  items: FeeItem[];
}

interface FeeRequest {
  _id: string;
  requestId: string;
  yearLabel: string;
  componentName: string;
  amount: number;
  currency: string;
  paymentDate: string;
  transactionRef: string;
  status: string;
  approvalRef?: string;
  approvedByName?: string;
  approvedAt?: string;
  rejectionReason?: string;
  proofStorageKey?: string;
}

export default function StudentUniversityFeesPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const [feeAccount, setFeeAccount] = useState<FeeAccount | null>(null);
  const [requests, setRequests] = useState<{
    all: FeeRequest[];
    pending: FeeRequest[];
    approved: FeeRequest[];
    rejected: FeeRequest[];
  }>({ all: [], pending: [], approved: [], rejected: [] });

  const [activeTab, setActiveTab] = useState<
    "submit" | "structure" | "account" | "pending" | "approved" | "rejected" | "password"
  >("structure");

  // Student Payment Proof Submission State
  const [selectedItemKey, setSelectedItemKey] = useState("");
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [payMethod, setPayMethod] = useState<"University Online Payment" | "Bank Transfer" | "Other">(
    "University Online Payment"
  );
  const [payUtr, setPayUtr] = useState("");
  const [payRemarks, setPayRemarks] = useState("");
  const [payFile, setPayFile] = useState<File | null>(null);
  const [submittingProof, setSubmittingProof] = useState(false);
  const [proofMsg, setProofMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwdMsg, setPwdMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [changingPwd, setChangingPwd] = useState(false);

  const loadPortalData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/student/university-fees", { cache: "no-store" });
      if (res.status === 401) {
        window.location.href = "/student/login";
        return;
      }
      const data = await res.json();
      if (!data.success) {
        setError(data.error || "Failed to load fee account");
        return;
      }
      setMustChangePassword(Boolean(data.mustChangePassword));
      if (data.mustChangePassword) setActiveTab("password");
      setFeeAccount(data.feeAccount || null);
      if (data.feeAccount?.items?.length && !selectedItemKey) {
        const firstUnpaid =
          data.feeAccount.items.find(
            (it: FeeItem) => it.remainingBalance - (it.pendingApprovalAmount || 0) > 0
          ) || data.feeAccount.items[0];
        if (firstUnpaid) setSelectedItemKey(firstUnpaid.itemKey);
      }
      setRequests(data.requests || { all: [], pending: [], approved: [], rejected: [] });
    } catch {
      setError("Network error loading your university fee account.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get("submit") === "1") setActiveTab("submit");
    }
    loadPortalData();
  }, []);

  const handleSubmitPaymentProof = async (e: React.FormEvent) => {
    e.preventDefault();
    setProofMsg(null);
    if (!selectedItemKey) {
      setProofMsg({ type: "err", text: "Please select a fee component." });
      return;
    }
    if (!payAmount || Number(payAmount) <= 0) {
      setProofMsg({ type: "err", text: "Please enter a valid payment amount." });
      return;
    }
    if (!payUtr.trim()) {
      setProofMsg({ type: "err", text: "Please enter your UTR / Transaction Reference Number." });
      return;
    }
    if (!payFile) {
      setProofMsg({ type: "err", text: "Please upload your payment receipt image or PDF." });
      return;
    }

    setSubmittingProof(true);
    try {
      const fd = new FormData();
      fd.append("itemKey", selectedItemKey);
      fd.append("amount", String(Number(payAmount)));
      fd.append("paymentDate", payDate);
      fd.append("paymentMethod", payMethod);
      fd.append("transactionRef", payUtr.trim());
      fd.append("remarks", payRemarks.trim());
      fd.append("proof", payFile);

      const res = await fetch("/api/student/university-fees", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!data.success) {
        setProofMsg({ type: "err", text: data.error || "Failed to submit payment proof." });
        return;
      }
      setProofMsg({
        type: "ok",
        text: data.message || "Payment proof submitted for Super Admin approval!",
      });
      setPayAmount("");
      setPayUtr("");
      setPayRemarks("");
      setPayFile(null);
      await loadPortalData();
      setActiveTab("pending");
    } catch {
      setProofMsg({ type: "err", text: "Network error submitting payment proof." });
    } finally {
      setSubmittingProof(false);
    }
  };

  const groupedByYear = useMemo(() => {
    const map = new Map<number, { yearLabel: string; items: FeeItem[]; yearTotal: number }>();
    if (!feeAccount?.items) return [];
    for (const item of feeAccount.items) {
      const cur = map.get(item.yearNumber) || {
        yearLabel: item.yearLabel || `Year ${item.yearNumber}`,
        items: [],
        yearTotal: 0,
      };
      cur.items.push(item);
      cur.yearTotal += item.payableAmount;
      map.set(item.yearNumber, cur);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([yearNumber, data]) => ({ yearNumber, ...data }));
  }, [feeAccount]);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    setChangingPwd(true);
    try {
      const res = await fetch("/api/student/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!data.success) {
        setPwdMsg({ type: "err", text: data.error || "Password update failed." });
        return;
      }
      setPwdMsg({ type: "ok", text: "Password updated securely!" });
      setMustChangePassword(false);
      setCurrentPassword("");
      setNewPassword("");
    } catch {
      setPwdMsg({ type: "err", text: "Network error." });
    } finally {
      setChangingPwd(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#002147]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-3 sm:p-6 lg:p-8 font-dm-sans overflow-x-hidden">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/student"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#002147] mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Student Dashboard</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#002147]">
              My University Fee Account
            </h1>
            {feeAccount && (
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {feeAccount.studentName} (<span className="font-mono font-bold">{feeAccount.studentCode}</span>) •{" "}
                {feeAccount.universityName} ({feeAccount.courseName} — {feeAccount.sessionName})
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("submit")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ffdf00] hover:bg-[#ffe73b] text-slate-950 text-xs font-extrabold shadow-sm cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Update Paid Fee (UTR / Receipt)</span>
            </button>
            <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Direct University Fee Ledger</span>
            </div>
          </div>
        </div>

        {mustChangePassword && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm font-semibold flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>
              Security Notice: You are signed in with a temporary password. Please update your password below before continuing.
            </span>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            {error}
          </div>
        )}

        {/* KPI Cards */}
        {feeAccount && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <p className="text-[11px] font-bold uppercase text-slate-400">Total University Fee</p>
              <p className="text-xl sm:text-2xl font-extrabold text-[#002147] mt-1">
                {feeAccount.currency} {feeAccount.totalPayable.toLocaleString()}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-emerald-200 p-4">
              <p className="text-[11px] font-bold uppercase text-emerald-700">Approved Paid</p>
              <p className="text-xl sm:text-2xl font-extrabold text-emerald-600 mt-1">
                {feeAccount.currency} {feeAccount.totalApprovedPaid.toLocaleString()}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-amber-200 p-4">
              <p className="text-[11px] font-bold uppercase text-amber-700">Pending Approval</p>
              <p className="text-xl sm:text-2xl font-extrabold text-amber-600 mt-1">
                {feeAccount.currency} {feeAccount.totalPendingApproval.toLocaleString()}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">Not counted until Super Admin approves</p>
            </div>
            <div className="bg-white rounded-2xl border border-rose-200 p-4">
              <p className="text-[11px] font-bold uppercase text-rose-700">Remaining Balance</p>
              <p className="text-xl sm:text-2xl font-extrabold text-rose-600 mt-1">
                {feeAccount.currency} {feeAccount.remainingBalance.toLocaleString()}
              </p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
          {[
            { id: "submit" as const, label: "Submit Payment Proof", icon: Upload },
            { id: "structure" as const, label: "Year-Wise Fee Structure", icon: Layers },
            { id: "account" as const, label: "My Fee Account", icon: Wallet },
            { id: "pending" as const, label: `Pending Approval (${requests.pending.length})`, icon: Clock },
            { id: "approved" as const, label: `Approved Payments (${requests.approved.length})`, icon: CheckCircle2 },
            { id: "rejected" as const, label: `Rejected (${requests.rejected.length})`, icon: XCircle },
            { id: "password" as const, label: "Change Password", icon: Lock },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  activeTab === t.id
                    ? "bg-[#002147] text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 0: SUBMIT PAYMENT PROOF (UTR & RECEIPT IMAGE/PDF) */}
        {activeTab === "submit" && (
          <form
            onSubmit={handleSubmitPaymentProof}
            className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 max-w-2xl space-y-4 text-xs shadow-xs"
          >
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-[#002147] flex items-center gap-2">
                <Upload className="w-4 h-4 text-blue-600" />
                <span>Submit University Fee Payment Proof (For Super Admin Approval)</span>
              </h2>
              <p className="text-slate-500 text-xs mt-1">
                Upload your online/offline university fee payment UTR number and receipt image/PDF. Once Super Admin verifies &amp; approves it, your Paid &amp; Remaining Balance will automatically update.
              </p>
            </div>

            {proofMsg && (
              <div
                className={`p-3 rounded-xl font-semibold border ${
                  proofMsg.type === "ok"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-rose-50 border-rose-200 text-rose-700"
                }`}
              >
                {proofMsg.text}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-slate-700 block">Select Year &amp; Fee Component *</label>
                <select
                  required
                  value={selectedItemKey}
                  onChange={(e) => setSelectedItemKey(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold"
                >
                  <option value="">Select Fee Component</option>
                  {(feeAccount?.items || []).map((it) => {
                    const avail = Math.max(0, it.remainingBalance - (it.pendingApprovalAmount || 0));
                    return (
                      <option key={it.itemKey} value={it.itemKey} disabled={avail <= 0}>
                        {it.yearLabel} — {it.componentName} (Remaining: {it.currency} {avail.toLocaleString()})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">
                  Amount Paid ({feeAccount?.currency || "USD"}) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  step="any"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  placeholder="e.g. 500"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">
                  UTR / Transaction Reference Number *
                </label>
                <input
                  type="text"
                  required
                  value={payUtr}
                  onChange={(e) => setPayUtr(e.target.value.toUpperCase())}
                  placeholder="e.g. UTR1234567890"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-mono font-bold uppercase"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Payment Date *</label>
                <input
                  type="date"
                  required
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Payment Method *</label>
                <select
                  value={payMethod}
                  onChange={(e) =>
                    setPayMethod(
                      e.target.value as "University Online Payment" | "Bank Transfer" | "Other"
                    )
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold"
                >
                  <option value="University Online Payment">University Online Payment</option>
                  <option value="Bank Transfer">Bank Transfer / Wire / SWIFT</option>
                  <option value="Other">Offline / Cash Receipt / Other</option>
                </select>
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-slate-700 block">
                  Upload Payment Receipt Image / PDF *
                </label>
                <input
                  type="file"
                  required
                  accept="image/*,application/pdf"
                  onChange={(e) => setPayFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 rounded-xl border border-dashed border-blue-300 bg-blue-50/40 text-slate-700 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#002147] file:text-white file:text-xs file:font-bold cursor-pointer"
                />
                {payFile && (
                  <p className="text-[11px] text-emerald-700 font-semibold">
                    Selected: {payFile.name} ({Math.round(payFile.size / 1024)} KB)
                  </p>
                )}
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-slate-700 block">Remarks / Note (Optional)</label>
                <input
                  type="text"
                  value={payRemarks}
                  onChange={(e) => setPayRemarks(e.target.value)}
                  placeholder="e.g. Paid via SBI Wire Transfer for Year 1 Tuition"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submittingProof}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white font-extrabold text-xs inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shadow-sm"
            >
              {submittingProof ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-[#ffdf00]" />
              )}
              <span>{submittingProof ? "Submitting..." : "Submit for Super Admin Approval"}</span>
            </button>
          </form>
        )}

        {/* TAB 1: YEAR-WISE FEE STRUCTURE */}
        {activeTab === "structure" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {groupedByYear.length === 0 ? (
              <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-xs">
                No year-wise university fee structure snapshot is attached to your account yet.
              </div>
            ) : (
              groupedByYear.map((yr) => (
                <div key={yr.yearNumber} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <h3 className="text-sm font-extrabold text-[#002147] flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-blue-600" />
                      <span>{yr.yearLabel}</span>
                    </h3>
                    <span className="text-sm font-extrabold text-slate-900">
                      {feeAccount?.currency} {yr.yearTotal.toLocaleString()}
                    </span>
                  </div>
                  <div className="space-y-2 text-xs">
                    {yr.items.map((it) => (
                      <div key={it.itemKey} className="flex items-center justify-between py-1">
                        <div>
                          <span className="font-semibold text-slate-800">{it.componentName}</span>
                          <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                            {it.isCompulsory ? "Compulsory" : "Optional"}
                          </span>
                        </div>
                        <span className="font-bold text-slate-900">
                          {it.currency} {it.payableAmount.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: COMPONENT-WISE MY FEE ACCOUNT */}
        {activeTab === "account" && feeAccount && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                  <th className="py-3 px-4">Year</th>
                  <th className="py-3 px-4">Fee Component</th>
                  <th className="py-3 px-4">Total Payable</th>
                  <th className="py-3 px-4">Approved Paid</th>
                  <th className="py-3 px-4">Pending Approval</th>
                  <th className="py-3 px-4">Remaining</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {feeAccount.items.map((it) => (
                  <tr key={it.itemKey}>
                    <td className="py-3 px-4 font-bold text-slate-700">{it.yearLabel}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{it.componentName}</td>
                    <td className="py-3 px-4 font-bold">{it.currency} {it.payableAmount.toLocaleString()}</td>
                    <td className="py-3 px-4 font-bold text-emerald-700">{it.currency} {it.approvedPaid.toLocaleString()}</td>
                    <td className="py-3 px-4 font-bold text-amber-700">{it.currency} {it.pendingApprovalAmount.toLocaleString()}</td>
                    <td className="py-3 px-4 font-extrabold text-rose-700">{it.currency} {it.remainingBalance.toLocaleString()}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                        {it.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TABS 3, 4, 5: PAYMENT HISTORY LISTS */}
        {(activeTab === "pending" || activeTab === "approved" || activeTab === "rejected") && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                  <th className="py-3 px-4">Request ID</th>
                  <th className="py-3 px-4">Year &amp; Component</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Payment Date</th>
                  <th className="py-3 px-4">Transaction Ref</th>
                  <th className="py-3 px-4">Status / Note</th>
                  <th className="py-3 px-4 text-right">Evidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests[activeTab].length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400">
                      No {activeTab} university payment records found.
                    </td>
                  </tr>
                ) : (
                  requests[activeTab].map((r) => (
                    <tr key={r._id}>
                      <td className="py-3 px-4 font-mono font-bold text-[#002147]">{r.requestId}</td>
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        {r.yearLabel} — {r.componentName}
                      </td>
                      <td className="py-3 px-4 font-extrabold text-slate-900">
                        {r.currency} {r.amount.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-slate-600">{r.paymentDate}</td>
                      <td className="py-3 px-4 font-mono text-[11px]">{r.transactionRef}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800">
                          {r.status}
                        </span>
                        {r.approvalRef && (
                          <p className="text-[10px] text-emerald-700 mt-0.5">
                            Ref: {r.approvalRef} ({r.approvedByName})
                          </p>
                        )}
                        {r.rejectionReason && (
                          <p className="text-[10px] text-rose-600 mt-0.5">{r.rejectionReason}</p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {r.proofStorageKey && (
                          <a
                            href={`/api/portal/files/${r.proofStorageKey}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Receipt</span>
                          </a>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 6: CHANGE PASSWORD */}
        {activeTab === "password" && (
          <form
            onSubmit={handlePasswordChange}
            className="bg-white rounded-2xl border border-slate-200 p-6 max-w-md space-y-4"
          >
            <h2 className="text-base font-bold text-slate-900">Change Student Account Password</h2>
            {pwdMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-semibold ${
                  pwdMsg.type === "ok"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-rose-50 text-rose-700 border border-rose-200"
                }`}
              >
                {pwdMsg.text}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Current / Temporary Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                New Password (min 6 characters)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={changingPwd}
              className="w-full py-2.5 rounded-xl bg-[#002147] hover:bg-[#00316b] text-white text-xs font-bold cursor-pointer"
            >
              {changingPwd ? "Updating..." : "Update Password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
