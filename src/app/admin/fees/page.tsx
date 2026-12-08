"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useDestinations } from "@/hooks/useDestinations";
import {
  CreditCard,
  Building2,
  Users,
  Search,
  Filter,
  Plus,
  CheckCircle2,
  AlertCircle,
  Clock,
  Printer,
  Download,
  DollarSign,
  TrendingUp,
  FileText,
  Loader2,
  X,
  ExternalLink,
  ChevronDown,
} from "lucide-react";

interface StudentAccount {
  _id: string;
  fullName: string;
  passportNumber: string;
  country: string;
  university: string;
  course: string;
  intakeYear: string;
  admissionRefNo: string;
  stage: string;
  totalFeesINR: number;
  paidFeesINR: number;
  dueFeesINR: number;
  totalFeesUSD: number;
  paidFeesUSD: number;
  dueFeesUSD: number;
  feeStructure?: {
    tuitionUSD?: number;
    hostelUSD?: number;
    messUSD?: number;
    registrationUSD?: number;
    tuitionINR?: number;
    hostelINR?: number;
    messINR?: number;
    registrationINR?: number;
  };
}

function getStudentFeeInfo(s: StudentAccount) {
  const isINR = (s.country || "").trim().toLowerCase() === "india";
  const curr = isINR ? "INR" : "USD";
  const fs = s.feeStructure;
  const fsSum = fs
    ? isINR
      ? (fs.tuitionINR || 0) + (fs.hostelINR || 0) + (fs.messINR || 0) + (fs.registrationINR || 0)
      : (fs.tuitionUSD || 0) + (fs.hostelUSD || 0) + (fs.messUSD || 0) + (fs.registrationUSD || 0)
    : 0;
  const total = fsSum > 0 ? fsSum : isINR ? s.totalFeesINR || 0 : s.totalFeesUSD || 0;
  const paid = isINR ? s.paidFeesINR || 0 : s.paidFeesUSD || 0;
  const due = Math.max(0, total - paid);
  const fmt = (v: number) =>
    isINR ? `₹${v.toLocaleString("en-IN")}` : `${curr} ${v.toLocaleString("en-US")}`;
  return { isINR, curr, total, paid, due, fmt };
}

function getComponentAmountForStudent(s: StudentAccount | undefined, feeType: string): number {
  if (!s) return 0;
  const info = getStudentFeeInfo(s);
  const fs = s.feeStructure;
  const tuition = info.isINR ? fs?.tuitionINR || 0 : fs?.tuitionUSD || 0;
  const hostel = info.isINR ? fs?.hostelINR || 0 : fs?.hostelUSD || 0;
  const mess = info.isINR ? fs?.messINR || 0 : fs?.messUSD || 0;
  const reg = info.isINR ? fs?.registrationINR || 0 : fs?.registrationUSD || 0;

  if (feeType === "Tuition Fee") return tuition || info.due;
  if (feeType === "Hostel Fee") return hostel || info.due;
  if (feeType === "Mess Fee") return mess || info.due;
  if (feeType === "Hostel & Mess Fee") return hostel + mess || info.due;
  if (feeType === "Visa & Registration") return reg || info.due;
  if (feeType === "Full Annual Package") return info.due || info.total;
  return info.due || info.total;
}

interface PaymentRecord {
  _id: string;
  studentId: string;
  studentName: string;
  passportNumber: string;
  country: string;
  university: string;
  receiptNumber: string;
  amount: number;
  currency: string;
  feeType: string;
  paymentMethod: string;
  transactionId: string;
  slipUrl?: string;
  status: string;
  paymentDate: string;
  verifiedBy?: string;
  notes?: string;
}

export default function AdminFeesPage() {
  const { countries: activeCountries, universitiesByCountry } = useDestinations();
  const filterCountries = ["All", ...activeCountries];
  const [activeTab, setActiveTab] = useState<"students" | "payments">("students");
  const [selectedCountry, setSelectedCountry] = useState("All");
  const [selectedUniversity, setSelectedUniversity] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [metrics, setMetrics] = useState({
    totalStudents: 0,
    totalBilledINR: 0,
    totalCollectedINR: 0,
    totalDueINR: 0,
    totalBilledUSD: 0,
    totalCollectedUSD: 0,
    totalDueUSD: 0,
    pendingApprovalsCount: 0,
  });

  const [students, setStudents] = useState<StudentAccount[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);

  // Modals
  const [recordModalOpen, setRecordModalOpen] = useState(false);
  const [newStudentModalOpen, setNewStudentModalOpen] = useState(false);
  const [receiptToPrint, setReceiptToPrint] = useState<PaymentRecord | null>(null);

  // Form states for manual fee deposit
  const [recordStudentId, setRecordStudentId] = useState("");
  const [recordAmount, setRecordAmount] = useState<number>(50000);
  const [recordFeeType, setRecordFeeType] = useState("Tuition Fee");
  const [recordPaymentMethod, setRecordPaymentMethod] = useState("Bank Transfer (NEFT/RTGS)");
  const [recordTxnId, setRecordTxnId] = useState("");
  const [recordNotes, setRecordNotes] = useState("");
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [formAlert, setFormAlert] = useState<{ type: "success" | "danger"; msg: string } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCountry !== "All") params.append("country", selectedCountry);
      if (selectedUniversity !== "All") params.append("university", selectedUniversity);
      if (search) params.append("search", search);

      const res = await fetch(`/api/admin/fees?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setMetrics(data.metrics);
        setStudents(data.students || []);
        setPayments(data.payments || []);
        if (data.students?.length > 0 && !recordStudentId) {
          setRecordStudentId(data.students[0]._id);
        }
      }
    } catch {
      // Ignored
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 180);
    return () => clearTimeout(timer);
  }, [selectedCountry, selectedUniversity, search]);

  const handleCountryChange = (c: string) => {
    setSelectedCountry(c);
    setSelectedUniversity("All");
  };

  const handleManualDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingPayment(true);
    setFormAlert(null);

    const targetStu = students.find((st) => st._id === recordStudentId);
    const submitCurrency =
      targetStu && (targetStu.country || "").trim().toLowerCase() === "india" ? "INR" : "USD";

    try {
      const res = await fetch("/api/admin/fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: recordStudentId,
          amount: recordAmount,
          currency: submitCurrency,
          feeType: recordFeeType,
          paymentMethod: recordPaymentMethod,
          transactionId: recordTxnId || `OFFLINE-REC-${Date.now()}`,
          notes: recordNotes,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setFormAlert({ type: "danger", msg: data.error || "Failed to record payment" });
        setSubmittingPayment(false);
        return;
      }

      setFormAlert({ type: "success", msg: data.message });
      setRecordTxnId("");
      setRecordNotes("");
      setRecordModalOpen(false);
      await loadData();
    } catch {
      setFormAlert({ type: "danger", msg: "Server connection failed" });
    } finally {
      setSubmittingPayment(false);
    }
  };

  const handleApprovePayment = async (paymentId: string, status: "Verified" | "Rejected") => {
    try {
      const res = await fetch("/api/admin/fees", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_payment_status",
          paymentId,
          status,
        }),
      });
      const data = await res.json();
      if (data.success) {
        await loadData();
      }
    } catch {
      alert("Error updating payment status");
    }
  };

  const availableUnis =
    selectedCountry === "All"
      ? ["All", ...Object.values(universitiesByCountry).flat()]
      : ["All", ...(universitiesByCountry[selectedCountry] || [])];

  return (
    <div className="space-y-6">
      {/* 1. Top Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
            Accounts &amp; Revenue Ledger
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-1 flex items-center space-x-2.5">
            <CreditCard className="w-6 h-6 text-[#002147]" />
            <span>Fees &amp; Student Accounts Portal</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-normal mt-0.5">
            Manage tuition fees, hostel installments, verified bank deposits, and receipts across all universities.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            type="button"
            onClick={() => {
              setFormAlert(null);
              setRecordModalOpen(true);
            }}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#ffdf00]" />
            <span>Record Fee Deposit</span>
          </button>
        </div>
      </div>

      {/* 2. Global Metric Cards (Dynamic University Currency — Zero Hardcoded INR) */}
      {(() => {
        const allINR =
          students.length > 0 &&
          students.every((s) => (s.country || "").trim().toLowerCase() === "india");
        const kpiCurr = allINR ? "INR" : "USD";
        const totalBilled = students.reduce((sum, s) => sum + getStudentFeeInfo(s).total, 0);
        const totalCollected = students.reduce((sum, s) => sum + getStudentFeeInfo(s).paid, 0);
        const totalDue = Math.max(0, totalBilled - totalCollected);
        const collectionPct =
          totalBilled > 0 ? Math.min(100, Math.round((totalCollected / totalBilled) * 100)) : 0;
        const fmtKpi = (v: number) =>
          allINR ? `₹${v.toLocaleString("en-IN")}` : `${kpiCurr} ${v.toLocaleString("en-US")}`;

        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Billed */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold uppercase tracking-wider">
                  Total Billed ({kpiCurr})
                </span>
                <Building2 className="w-4 h-4 text-slate-400" />
              </div>
              <div className="text-2xl font-bold text-slate-900 mt-2">{fmtKpi(totalBilled)}</div>
              <div className="text-[11px] text-slate-500 mt-1 font-mono">
                1-Year Packages Across {students.length} Student{students.length === 1 ? "" : "s"}
              </div>
            </div>

            {/* Total Collected */}
            <div className="bg-white p-5 rounded-2xl border border-emerald-200 bg-emerald-50/20 shadow-xs">
              <div className="flex items-center justify-between text-emerald-800">
                <span className="text-xs font-bold uppercase tracking-wider">
                  Total Collected ({kpiCurr})
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-bold text-emerald-700 mt-2">
                {fmtKpi(totalCollected)}
              </div>
              <div className="text-[11px] text-emerald-600 mt-1 font-mono">
                Verified University Payments
              </div>
            </div>

            {/* Total Due */}
            <div className="bg-white p-5 rounded-2xl border border-amber-200 bg-amber-50/20 shadow-xs">
              <div className="flex items-center justify-between text-amber-900">
                <span className="text-xs font-bold uppercase tracking-wider">
                  Outstanding Dues ({kpiCurr})
                </span>
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-bold text-amber-700 mt-2">{fmtKpi(totalDue)}</div>
              <div className="text-[11px] text-amber-700 mt-1 font-mono">Remaining Balance Due</div>
            </div>

            {/* Collection Efficiency */}
            <div className="bg-white p-5 rounded-2xl border border-blue-200 bg-blue-50/20 shadow-xs">
              <div className="flex items-center justify-between text-blue-900">
                <span className="text-xs font-bold uppercase tracking-wider">Collection Rate</span>
                <TrendingUp className="w-4 h-4 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-blue-700 mt-2">{collectionPct}%</div>
              <div className="text-[11px] text-blue-600 mt-1">Zero hidden fee compliance</div>
            </div>
          </div>
        );
      })()}

      {/* 3. Filters Bar (Country & University) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        {/* Country Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0 mr-1">
            Country:
          </span>
          {filterCountries.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => handleCountryChange(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                selectedCountry === c
                  ? "bg-[#002147] text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* University Selector & Search */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="space-y-1">
            <label className="font-bold text-slate-600">Select University:</label>
            <select
              value={selectedUniversity}
              onChange={(e) => setSelectedUniversity(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
            >
              {availableUnis.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label className="font-bold text-slate-600">Search Students / Receipts:</label>
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && loadData()}
                placeholder="Search by student name, passport number, ref no..."
                className="w-full pl-9 pr-20 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <button
                type="button"
                onClick={loadData}
                className="absolute right-1.5 top-1 px-3 py-1 bg-[#002147] text-white rounded-lg text-xs font-bold cursor-pointer"
              >
                Search
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Tab Navigation Bar */}
      <div className="flex items-center space-x-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab("students")}
          className={`pb-3 px-4 font-bold text-xs transition-colors border-b-2 cursor-pointer ${
            activeTab === "students"
              ? "border-[#002147] text-[#002147]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <span>Student Fee Ledgers ({students.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("payments")}
          className={`pb-3 px-4 font-bold text-xs transition-colors border-b-2 cursor-pointer ${
            activeTab === "payments"
              ? "border-[#002147] text-[#002147]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <span>Payment Transactions &amp; Receipts ({payments.length})</span>
        </button>
      </div>

      {/* 5. Tab Content */}
      {loading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#002147] mb-2" />
          <span className="text-xs text-slate-500">Loading Accounts Data...</span>
        </div>
      ) : activeTab === "students" ? (
        /* Student Ledgers Table */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-wider bg-slate-50/60">
                  <th className="py-3 px-4">Student &amp; Passport</th>
                  <th className="py-3 px-4">Country &amp; University</th>
                  <th className="py-3 px-4">Total Fee</th>
                  <th className="py-3 px-4">Paid</th>
                  <th className="py-3 px-4">Due Balance</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((s) => {
                  const { isINR, total, paid, due, fmt } = getStudentFeeInfo(s);
                  return (
                  <tr key={s._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{s.fullName}</div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        Passport: <span className="font-bold text-blue-700">{s.passportNumber}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">{s.admissionRefNo}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{s.university}</div>
                      <div className="text-[10px] text-slate-500">{s.country} • {s.intakeYear}</div>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {fmt(total)}
                    </td>
                    <td className="py-3 px-4 font-bold text-emerald-700">
                      {fmt(paid)}
                    </td>
                    <td className="py-3 px-4 font-bold text-amber-700">
                      {fmt(due)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setRecordStudentId(s._id);
                          setRecordAmount(due > 0 ? due : isINR ? 50000 : 500);
                          setRecordModalOpen(true);
                        }}
                        className="px-3 py-1 bg-slate-100 hover:bg-[#002147] hover:text-white text-slate-700 rounded-lg text-xs font-bold transition-all cursor-pointer"
                      >
                        + Add Deposit
                      </button>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Transactions & Receipts Table */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-wider bg-slate-50/60">
                  <th className="py-3 px-4">Receipt Number</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Student &amp; University</th>
                  <th className="py-3 px-4">Component &amp; Mode</th>
                  <th className="py-3 px-4">Transaction UTR</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-blue-700">
                      {p.receiptNumber}
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      {p.paymentDate}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{p.studentName}</div>
                      <div className="text-[10px] text-slate-500">{p.university}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{p.feeType}</div>
                      <div className="text-[10px] text-slate-500">{p.paymentMethod}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-600">
                      {p.transactionId}
                    </td>
                    <td className="py-3 px-4 font-bold text-emerald-700 text-sm">
                      {p.currency?.toUpperCase() === "INR" && (p.country || "").trim().toLowerCase() === "india"
                        ? `₹${(p.amount || 0).toLocaleString("en-IN")}`
                        : `${(p.currency && p.currency !== "INR" ? p.currency : "USD").toUpperCase()} ${(p.amount || 0).toLocaleString("en-US")}`}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          p.status === "Verified"
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>{p.status}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {p.slipUrl && (
                          <a
                            href={p.slipUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1 bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 rounded-lg text-xs font-bold transition-all"
                          >
                            View Slip
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setReceiptToPrint(p)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-[#002147] hover:text-white text-slate-700 rounded-lg text-xs font-bold transition-all cursor-pointer"
                        >
                          Print Receipt
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. Modal: Record Fee Deposit */}
      {recordModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <CreditCard className="w-4 h-4 text-[#002147]" />
                <span>Record Student Fee Payment</span>
              </h3>
              <button
                type="button"
                onClick={() => setRecordModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleManualDeposit} className="p-6 space-y-4 text-xs font-sans">
              {formAlert && (
                <div
                  className={`p-3 rounded-xl border text-xs font-semibold ${
                    formAlert.type === "success"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : "bg-rose-50 border-rose-200 text-rose-800"
                  }`}
                >
                  {formAlert.msg}
                </div>
              )}

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Select Student:</label>
                <select
                  required
                  value={recordStudentId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setRecordStudentId(nextId);
                    const nextStu = students.find((st) => st._id === nextId);
                    const autoAmt = getComponentAmountForStudent(nextStu, recordFeeType);
                    if (autoAmt > 0) setRecordAmount(autoAmt);
                  }}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                >
                  {students.map((s) => {
                    const info = getStudentFeeInfo(s);
                    return (
                      <option key={s._id} value={s._id}>
                        {s.fullName} ({s.passportNumber}) — {s.university} (Due: {info.fmt(info.due)})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Fee Component:</label>
                  {(() => {
                    const sel = students.find((st) => st._id === recordStudentId);
                    const info = sel ? getStudentFeeInfo(sel) : null;
                    const fs = sel?.feeStructure;
                    const tuition = info ? (info.isINR ? fs?.tuitionINR || 0 : fs?.tuitionUSD || 0) : 0;
                    const hostel = info ? (info.isINR ? fs?.hostelINR || 0 : fs?.hostelUSD || 0) : 0;
                    const mess = info ? (info.isINR ? fs?.messINR || 0 : fs?.messUSD || 0) : 0;
                    const reg = info ? (info.isINR ? fs?.registrationINR || 0 : fs?.registrationUSD || 0) : 0;
                    const f = (v: number) => (info ? info.fmt(v) : String(v));
                    return (
                      <select
                        value={recordFeeType}
                        onChange={(e) => {
                          const nextComp = e.target.value;
                          setRecordFeeType(nextComp);
                          const autoAmt = getComponentAmountForStudent(sel, nextComp);
                          if (autoAmt > 0) setRecordAmount(autoAmt);
                        }}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                      >
                        <option value="Tuition Fee">Tuition Fee ({f(tuition)})</option>
                        <option value="Hostel Fee">Hostel Fee ({f(hostel)})</option>
                        <option value="Mess Fee">Mess Fee ({f(mess)})</option>
                        <option value="Hostel & Mess Fee">Hostel &amp; Mess Fee ({f(hostel + mess)})</option>
                        <option value="Visa & Registration">Visa &amp; Registration ({f(reg)})</option>
                        <option value="Full Annual Package">
                          Full Annual Package (Due: {info ? info.fmt(info.due) : "0"})
                        </option>
                        <option value="Installment 1">Installment 1 (Custom)</option>
                        <option value="Installment 2">Installment 2 (Custom)</option>
                      </select>
                    );
                  })()}
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Amount ({(() => {
                      const sel = students.find((st) => st._id === recordStudentId);
                      return sel && (sel.country || "").trim().toLowerCase() === "india" ? "INR ₹" : "USD";
                    })()}):
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={recordAmount}
                    onChange={(e) => setRecordAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Payment Mode:</label>
                  <select
                    value={recordPaymentMethod}
                    onChange={(e) => setRecordPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                  >
                    <option value="Bank Transfer (NEFT/RTGS)">Bank Transfer (NEFT/RTGS)</option>
                    <option value="UPI / QR">UPI / QR Code</option>
                    <option value="Cash / Desk">Cash / Desk Voucher</option>
                    <option value="Card">Card</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Bank UTR / Txn ID:</label>
                  <input
                    type="text"
                    required
                    value={recordTxnId}
                    onChange={(e) => setRecordTxnId(e.target.value)}
                    placeholder="e.g. HDFCN261892019"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Notes / Remarks:</label>
                <input
                  type="text"
                  value={recordNotes}
                  onChange={(e) => setRecordNotes(e.target.value)}
                  placeholder="Optional notes or depositor bank info"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRecordModalOpen(false)}
                  className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-xl font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingPayment}
                  className="px-5 py-2 bg-[#002147] hover:bg-[#0c396d] text-white rounded-xl font-bold shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {submittingPayment ? "Registering..." : "Record Fee Deposit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. Modal: Printable Receipt */}
      {receiptToPrint && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Official Receipt Preview</span>
              <button
                type="button"
                onClick={() => setReceiptToPrint(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs font-sans">
              <div className="text-center border-b border-slate-200 pb-3">
                <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
                  RARE EDUCATION OVERSEAS ADMISSIONS
                </h3>
                <p className="text-[10px] text-slate-500">
                  Authorized Government University Contractor Desk • New Delhi
                </p>
                <div className="mt-2 inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200">
                  OFFICIAL FEE PAYMENT RECEIPT
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-400 block">Receipt Number:</span>
                  <span className="font-mono font-bold text-slate-900">{receiptToPrint.receiptNumber}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Payment Date:</span>
                  <span className="font-semibold text-slate-900">{receiptToPrint.paymentDate}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Student Name:</span>
                  <span className="font-bold text-slate-900">{receiptToPrint.studentName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Passport Number:</span>
                  <span className="font-mono font-bold text-slate-900">{receiptToPrint.passportNumber}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Target University:</span>
                  <span className="font-semibold text-slate-900">{receiptToPrint.university}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Country:</span>
                  <span className="font-semibold text-slate-900">{receiptToPrint.country}</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                <div className="flex justify-between font-semibold text-slate-700">
                  <span>Fee Component:</span>
                  <span className="text-slate-900 font-bold">{receiptToPrint.feeType}</span>
                </div>
                <div className="flex justify-between font-semibold text-slate-700">
                  <span>Payment Mode:</span>
                  <span>{receiptToPrint.paymentMethod}</span>
                </div>
                <div className="flex justify-between font-semibold text-slate-700">
                  <span>Transaction UTR:</span>
                  <span className="font-mono text-[10px] text-slate-600">{receiptToPrint.transactionId}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-sm font-bold text-slate-900">
                  <span>Amount Paid:</span>
                  <span className="text-emerald-700">
                    {receiptToPrint.currency?.toUpperCase() === "INR" &&
                    (receiptToPrint.country || "").trim().toLowerCase() === "india"
                      ? `₹${(receiptToPrint.amount || 0).toLocaleString("en-IN")} INR`
                      : `${(receiptToPrint.currency && receiptToPrint.currency !== "INR" ? receiptToPrint.currency : "USD").toUpperCase()} ${(receiptToPrint.amount || 0).toLocaleString("en-US")}`}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end space-x-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 bg-[#002147] text-white rounded-xl font-bold text-xs flex items-center space-x-1.5 cursor-pointer shadow-xs"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
