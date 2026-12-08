"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  Download,
  Printer,
  QrCode,
  Building2,
  ShieldCheck,
  Plus,
  Loader2,
  FileCheck2,
  Copy,
  Check,
  X,
  ExternalLink,
  Upload,
  Image as ImageIcon,
} from "lucide-react";

interface PaymentRecord {
  _id: string;
  receiptNumber: string;
  amount: number;
  currency: string;
  feeType: string;
  paymentMethod: string;
  transactionId: string;
  slipUrl?: string;
  status: string;
  paymentDate: string;
  notes?: string;
  verifiedBy?: string;
}

interface StudentData {
  _id: string;
  fullName: string;
  passportNumber: string;
  country: string;
  university: string;
  course: string;
  intakeYear: string;
  admissionRefNo: string;
  totalFeesUSD: number;
  totalFeesINR: number;
  paidFeesUSD: number;
  paidFeesINR: number;
  dueFeesUSD: number;
  dueFeesINR: number;
  feeStructure?: {
    tuitionUSD: number;
    hostelUSD: number;
    messUSD: number;
    registrationUSD: number;
    tuitionINR: number;
    hostelINR: number;
    messINR: number;
    registrationINR: number;
  };
  currencyCode?: string;
  liveFeeSummary?: {
    total: number;
    paid: number;
    due: number;
    currency: string;
  } | null;
  liveFeeItems?: Array<{
    itemKey: string;
    yearLabel: string;
    componentName: string;
    payableAmount: number;
    approvedPaid: number;
    remainingBalance: number;
    currency: string;
    status: string;
  }>;
}

export default function StudentFeesPage() {
  const [student, setStudent] = useState<StudentData | null>(null);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Pay Modal State
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"UPI / QR" | "Bank Transfer (NEFT/RTGS)">("UPI / QR");
  const [payAmount, setPayAmount] = useState<number>(50000);
  const [payFeeType, setPayFeeType] = useState("Tuition Fee");
  const [transactionId, setTransactionId] = useState("");
  const [notes, setNotes] = useState("");
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [slipPreview, setSlipPreview] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedBank, setCopiedBank] = useState(false);

  // Print Receipt Modal
  const [receiptToPrint, setReceiptToPrint] = useState<PaymentRecord | null>(null);

  const loadData = async () => {
    try {
      const res = await fetch("/api/student/fees");
      const data = await res.json();
      if (data.success) {
        setStudent(data.student);
        setPayments(data.payments || []);
        const liveItems = data.student?.liveFeeItems || [];
        if (liveItems.length > 0) {
          const defaultItem =
            liveItems.find((it: { remainingBalance: number }) => it.remainingBalance > 0) ||
            liveItems[0];
          setPayFeeType(defaultItem.componentName);
          const amt =
            defaultItem.remainingBalance > 0
              ? defaultItem.remainingBalance
              : defaultItem.payableAmount;
          if (amt > 0) setPayAmount(amt);
        } else {
          const resolvedCurr = (
            data.student?.liveFeeSummary?.currency ||
            data.student?.currencyCode ||
            ((data.student?.country || "").trim().toLowerCase() === "india" ? "INR" : "USD")
          ).toUpperCase();
          const dueAmount =
            data.student?.liveFeeSummary?.due ??
            (resolvedCurr === "INR" ? data.student?.dueFeesINR : data.student?.dueFeesUSD) ??
            0;
          if (dueAmount > 0) {
            setPayAmount(resolvedCurr === "INR" ? Math.min(dueAmount, 50000) : Math.min(dueAmount, 1000));
          }
        }
      }
    } catch {
      // Ignored
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSlipFileChange = (file: File | null) => {
    if (slipPreview) URL.revokeObjectURL(slipPreview);
    setSlipFile(file);
    if (file && file.type.startsWith("image/")) {
      setSlipPreview(URL.createObjectURL(file));
    } else {
      setSlipPreview("");
    }
  };

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setSubmitting(true);

    const activeCurr = (
      student?.liveFeeSummary?.currency ||
      student?.currencyCode ||
      ((student?.country || "").trim().toLowerCase() === "india" ? "INR" : "USD")
    ).toUpperCase();

    try {
      const fd = new FormData();
      fd.append("amount", String(payAmount));
      fd.append("currency", activeCurr);
      fd.append("feeType", payFeeType);
      fd.append("paymentMethod", paymentMethod);
      fd.append("transactionId", transactionId);
      fd.append("notes", notes);
      if (slipFile) {
        fd.append("slip", slipFile);
      }

      const res = await fetch("/api/student/fees", {
        method: "POST",
        body: fd,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Failed to register payment.");
        setSubmitting(false);
        return;
      }

      setSuccessMsg(data.message || "Fee payment recorded successfully!");
      setTransactionId("");
      setNotes("");
      handleSlipFileChange(null);
      setPayModalOpen(false);
      await loadData();
      if (data.payment) {
        setReceiptToPrint(data.payment);
      }
    } catch {
      setErrorMsg("An unexpected error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const copyBankInfo = () => {
    const text = `Account Name: Rare Education Overseas Admissions Pvt Ltd\nAccount No: 50200081928374\nIFSC: HDFC0001234\nBank: HDFC Bank, New Delhi\nUPI ID: rareeducation@icici`;
    navigator.clipboard.writeText(text);
    setCopiedBank(true);
    setTimeout(() => setCopiedBank(false), 2500);
  };

  if (loading || !student) {
    return (
      <div className="p-16 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">
        Loading Fee Schedule...
      </div>
    );
  }

  const curr = (
    student.liveFeeSummary?.currency ||
    student.currencyCode ||
    ((student.country || "").trim().toLowerCase() === "india" ? "INR" : "USD")
  ).toUpperCase();
  const isINR = curr === "INR";
  const fmtCurrency = (v: number, code = curr) =>
    code.toUpperCase() === "INR"
      ? `₹${Number(v || 0).toLocaleString("en-IN")}`
      : `${code.toUpperCase()} ${Number(v || 0).toLocaleString("en-US")}`;

  const fs = student.feeStructure;
  const fsSum = fs
    ? isINR
      ? (fs.tuitionINR || 0) + (fs.hostelINR || 0) + (fs.messINR || 0) + (fs.registrationINR || 0)
      : (fs.tuitionUSD || 0) + (fs.hostelUSD || 0) + (fs.messUSD || 0) + (fs.registrationUSD || 0)
    : 0;
  const totalFee =
    student.liveFeeSummary && student.liveFeeSummary.total > 0
      ? student.liveFeeSummary.total
      : fsSum > 0
      ? fsSum
      : isINR
      ? student.totalFeesINR || 0
      : student.totalFeesUSD || 0;
  const paidFee =
    student.liveFeeSummary && student.liveFeeSummary.total > 0
      ? student.liveFeeSummary.paid
      : isINR
      ? student.paidFeesINR || 0
      : student.paidFeesUSD || 0;
  const dueFee = Math.max(0, totalFee - paidFee);
  const pct = totalFee > 0 ? Math.min(100, Math.round((paidFee / totalFee) * 100)) : 0;

  return (
    <div className="space-y-6">
      {/* Success Notification Alert */}
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-xs animate-in fade-in">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMsg("")}
            className="text-emerald-700 hover:text-emerald-900 font-bold"
          >
            &times;
          </button>
        </div>
      )}

      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
            University Authorized Contractor Billing
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1">
            Student Fee Payment &amp; Ledger
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Passport: <span className="font-mono font-bold text-slate-800">{student.passportNumber}</span> • {student.university}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setErrorMsg("");
            setPayModalOpen(true);
          }}
          className="inline-flex items-center space-x-2 px-5 py-3 rounded-2xl bg-[#002147] hover:bg-[#0c396d] text-white font-extrabold text-xs shadow-md transition-all cursor-pointer shrink-0"
        >
          <CreditCard className="w-4 h-4 text-[#ffdf00]" />
          <span>Pay Fees Online / Upload UTR</span>
        </button>
      </div>

      {/* 2. Three Financial Metric Cards (Dynamic University Currency) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Fee */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Total 1-Year Fee ({curr})
          </span>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
            {fmtCurrency(totalFee)}
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-mono">
            Official University Fee ({student.country})
          </p>
        </div>

        {/* Paid Fee */}
        <div className="bg-white rounded-3xl p-6 border border-emerald-200 bg-gradient-to-br from-white to-emerald-50/40 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block">
              Fees Paid to Date ({curr})
            </span>
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              {pct}% Cleared
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1">
            {fmtCurrency(paidFee)}
          </div>
          <p className="text-[11px] text-emerald-600 mt-1 font-mono">
            Verified by Super Admin
          </p>
        </div>

        {/* Remaining Due */}
        <div className="bg-white rounded-3xl p-6 border border-amber-200 bg-gradient-to-br from-white to-amber-50/40 shadow-xs">
          <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider block">
            Current Outstanding Balance ({curr})
          </span>
          <div className="text-2xl sm:text-3xl font-black text-amber-700 mt-1">
            {fmtCurrency(dueFee)}
          </div>
          <p className="text-[11px] text-amber-800 mt-1 font-mono">
            Remaining payable in {curr}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
          <span>Fee Clearance Progress:</span>
          <span>{pct}% Paid</span>
        </div>
        <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-blue-600 rounded-full transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* 3. Fee Structure Breakdown Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
              <Building2 className="w-4 h-4 text-[#002147]" />
              <span>Official University Fee Component Breakdown ({curr})</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              100% transparent fee items compliant with government university regulations
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {student.liveFeeItems && student.liveFeeItems.length > 0 ? (
            student.liveFeeItems.map((item, idx) => (
              <div key={item.itemKey || idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  {idx + 1}. {item.componentName}
                </span>
                <div className="text-lg font-black text-slate-900 mt-1">
                  {fmtCurrency(item.payableAmount, item.currency || curr)}
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono mt-1">
                  <span className="text-emerald-700">
                    Paid: {fmtCurrency(item.approvedPaid, item.currency || curr)}
                  </span>
                  <span className={item.remainingBalance > 0 ? "text-amber-700" : "text-emerald-700"}>
                    Due: {fmtCurrency(item.remainingBalance, item.currency || curr)}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  1. Tuition Fee (100% English)
                </span>
                <div className="text-lg font-black text-slate-900 mt-1">
                  {fmtCurrency(isINR ? fs?.tuitionINR || 0 : fs?.tuitionUSD || 0)}
                </div>
                <span className="text-[11px] text-slate-500 font-mono">Annual Tuition</span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  2. Hostel Accommodation
                </span>
                <div className="text-lg font-black text-slate-900 mt-1">
                  {fmtCurrency(isINR ? fs?.hostelINR || 0 : fs?.hostelUSD || 0)}
                </div>
                <span className="text-[11px] text-slate-500 font-mono">Annual Hostel</span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  3. Indian Mess
                </span>
                <div className="text-lg font-black text-slate-900 mt-1">
                  {fmtCurrency(isINR ? fs?.messINR || 0 : fs?.messUSD || 0)}
                </div>
                <span className="text-[11px] text-slate-500 font-mono">3 Meals Daily</span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  4. Visa, Medical &amp; Reg.
                </span>
                <div className="text-lg font-black text-slate-900 mt-1">
                  {fmtCurrency(isINR ? fs?.registrationINR || 0 : fs?.registrationUSD || 0)}
                </div>
                <span className="text-[11px] text-slate-500 font-mono">Registration &amp; Docs</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* 4. Payment History & Verified Receipts Table */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
              <FileCheck2 className="w-4 h-4 text-[#002147]" />
              <span>Payment Receipts &amp; Transaction Ledger</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Verified receipts issued for university submission &amp; education loan tax benefits
            </p>
          </div>
          <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
            {payments.length} Transactions Recorded
          </span>
        </div>

        {payments.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No fee payments recorded yet. Click &ldquo;Pay Fees Online&rdquo; to make your first deposit.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-wider bg-slate-50/60">
                  <th className="py-3 px-4">Receipt No</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Fee Component</th>
                  <th className="py-3 px-4">Payment Method</th>
                  <th className="py-3 px-4">Transaction UTR</th>
                  <th className="py-3 px-4">Amount ({curr})</th>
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
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {p.feeType}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {p.paymentMethod}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                      {p.transactionId}
                    </td>
                    <td className="py-3 px-4 font-extrabold text-slate-900 text-sm">
                      {fmtCurrency(p.amount, p.currency || curr)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          p.status === "Verified"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : p.status === "Pending Approval"
                            ? "bg-amber-50 text-amber-800 border border-amber-300"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}
                      >
                        {p.status === "Verified" ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        ) : p.status === "Pending Approval" ? (
                          <Clock className="w-3 h-3 text-amber-600" />
                        ) : (
                          <AlertCircle className="w-3 h-3 text-rose-600" />
                        )}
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
                            className="inline-flex items-center space-x-1 px-2.5 py-1 bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 rounded-lg text-xs font-bold transition-all"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Slip</span>
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setReceiptToPrint(p)}
                          className="inline-flex items-center space-x-1 px-3 py-1 bg-slate-100 hover:bg-[#002147] hover:text-white text-slate-700 rounded-lg text-xs font-bold transition-all cursor-pointer"
                        >
                          <Printer className="w-3 h-3" />
                          <span>Receipt</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 5. Interactive Pay Fees Modal */}
      {payModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-2">
                <CreditCard className="w-5 h-5 text-[#002147]" />
                <h3 className="text-sm font-extrabold text-slate-900">
                  Pay University Fees &amp; Register Deposit
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPayModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs font-sans flex-1">
              {/* Payment Mode Selector Tabs */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("UPI / QR")}
                  className={`py-2 px-3 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                    paymentMethod === "UPI / QR"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Indian UPI / QR Code
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("Bank Transfer (NEFT/RTGS)")}
                  className={`py-2 px-3 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                    paymentMethod === "Bank Transfer (NEFT/RTGS)"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Bank Wire (NEFT/RTGS)
                </button>
              </div>

              {/* Payment Details Box */}
              {paymentMethod === "UPI / QR" ? (
                <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-2xl space-y-3 text-center">
                  <div className="inline-block p-3 bg-white rounded-2xl border border-blue-100 shadow-sm">
                    {/* Stylized QR representation */}
                    <div className="w-36 h-36 mx-auto bg-slate-900 rounded-xl p-2.5 flex flex-col justify-between items-center text-white">
                      <div className="w-full flex justify-between">
                        <div className="w-8 h-8 bg-white rounded-xs p-1">
                          <div className="w-full h-full bg-slate-900 rounded-2xs" />
                        </div>
                        <div className="w-8 h-8 bg-white rounded-xs p-1">
                          <div className="w-full h-full bg-slate-900 rounded-2xs" />
                        </div>
                      </div>
                      <div className="text-[9px] font-black tracking-widest text-[#ffdf00] uppercase">
                        RARE EDUCATION
                      </div>
                      <div className="w-full flex justify-between">
                        <div className="w-8 h-8 bg-white rounded-xs p-1">
                          <div className="w-full h-full bg-slate-900 rounded-2xs" />
                        </div>
                        <QrCode className="w-7 h-7 text-emerald-400" />
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Scan via GPay / PhonePe / Paytm / BHIM
                    </div>
                    <div className="text-[11px] font-mono text-blue-900 mt-0.5">
                      UPI ID: <span className="font-bold">rareeducation@icici</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-slate-900 text-xs">Contractor Bank Details:</span>
                    <button
                      type="button"
                      onClick={copyBankInfo}
                      className="inline-flex items-center space-x-1 text-[11px] font-bold text-blue-700 hover:underline cursor-pointer"
                    >
                      {copiedBank ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedBank ? "Copied!" : "Copy Details"}</span>
                    </button>
                  </div>
                  <div className="text-[11px] space-y-1 text-slate-700 font-mono">
                    <div><span className="text-slate-400">Account: </span>Rare Education Overseas Admissions Pvt Ltd</div>
                    <div><span className="text-slate-400">Bank: </span>HDFC Bank, New Delhi</div>
                    <div><span className="text-slate-400">Account No: </span>50200081928374</div>
                    <div><span className="text-slate-400">IFSC Code: </span>HDFC0001234</div>
                  </div>
                </div>
              )}

              {/* Form Input Fields */}
              <form onSubmit={handlePaySubmit} className="space-y-3.5">
                {errorMsg && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Fee Component:</label>
                    <select
                      value={payFeeType}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPayFeeType(val);
                        const matched = student.liveFeeItems?.find(
                          (it) => it.componentName === val && it.remainingBalance > 0
                        );
                        if (matched && matched.remainingBalance > 0) {
                          setPayAmount(matched.remainingBalance);
                        }
                      }}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                    >
                      {student.liveFeeItems && student.liveFeeItems.length > 0 ? (
                        (() => {
                          const unpaidItems = student.liveFeeItems.filter(
                            (it) => it.remainingBalance > 0
                          );
                          if (unpaidItems.length === 0) {
                            return <option value="">All Fee Components Fully Paid</option>;
                          }
                          return unpaidItems.map((it) => (
                            <option key={it.itemKey} value={it.componentName}>
                              {it.componentName} (Due: {fmtCurrency(it.remainingBalance, it.currency || curr)})
                            </option>
                          ));
                        })()
                      ) : (
                        <>
                          <option value="Tuition Fee">Tuition Fee</option>
                          <option value="Hostel Accommodation">Hostel Accommodation</option>
                          <option value="Indian Mess">Indian Mess</option>
                          <option value="Visa &amp; Registration">Visa &amp; Registration</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">
                      Amount ({isINR ? "INR ₹" : curr}):
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={payAmount}
                      onChange={(e) => setPayAmount(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">
                    Bank UTR / Transaction Reference ID:
                  </label>
                  <input
                    type="text"
                    required
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="e.g. UPI/429104829104 or HDFCN261892019"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                    <span>Upload Payment Screenshot / Receipt (JPG, PNG, WEBP, PDF):</span>
                  </label>
                  <label className="flex flex-col items-center justify-center gap-1.5 border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl p-3.5 cursor-pointer bg-slate-50 text-xs text-slate-700 transition-colors">
                    <Upload className="w-4 h-4 text-blue-600" />
                    <span className="font-semibold text-center">
                      {slipFile ? slipFile.name : "Click to upload payment screenshot or bank receipt"}
                    </span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,.pdf"
                      className="hidden"
                      onChange={(e) => handleSlipFileChange(e.target.files?.[0] || null)}
                    />
                  </label>
                  {slipFile && (
                    <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-blue-50/70 border border-blue-200">
                      <div className="flex items-center gap-2 min-w-0">
                        {slipPreview ? (
                          <img
                            src={slipPreview}
                            alt="Payment Slip Preview"
                            className="w-10 h-10 rounded-lg object-cover border border-blue-200 shrink-0"
                          />
                        ) : (
                          <FileCheck2 className="w-5 h-5 text-blue-600 shrink-0" />
                        )}
                        <span className="text-[11px] font-semibold text-slate-700 truncate">
                          {slipFile.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSlipFileChange(null)}
                        className="text-[11px] font-bold text-rose-600 hover:underline shrink-0 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Notes / Remarks (Optional):</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Paid via father's HDFC account"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                  />
                </div>

                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-[11px] text-amber-900 space-y-1">
                  <p className="font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                    <span>Secure Verification Policy</span>
                  </p>
                  <p className="text-[10.5px] text-amber-800 leading-snug">
                    Your deposit reference will be verified by the Central Accounts Desk within 24 working hours. Once bank realization is verified, your balance will automatically update and the official receipt will be generated.
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setPayModalOpen(false)}
                    className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-bold cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 bg-[#002147] hover:bg-[#0c396d] text-white rounded-xl font-extrabold shadow-md transition-all cursor-pointer flex items-center space-x-1.5 disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#ffdf00]" />
                        <span>Submitting Deposit...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit Deposit for Verification</span>
                        <ArrowRight className="w-4 h-4 text-[#ffdf00]" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 6. Printable Fee Receipt Modal */}
      {receiptToPrint && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
                <FileCheck2 className="w-4 h-4 text-emerald-600" />
                <span>Verified Payment Receipt</span>
              </span>
              <button
                type="button"
                onClick={() => setReceiptToPrint(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Receipt Printable Card */}
            <div className="p-6 space-y-4 text-xs font-sans" id="printable-receipt">
              <div className="text-center border-b border-slate-200 pb-4">
                <h3 className="text-base font-black text-slate-900 tracking-tight">
                  RARE EDUCATION OVERSEAS ADMISSIONS
                </h3>
                <p className="text-[10px] text-slate-500">
                  Authorized Government University Contractor Desk • New Delhi
                </p>
                <div
                  className={`mt-2 inline-block px-3 py-1 rounded-full text-[11px] font-bold border ${
                    receiptToPrint.status === "Verified"
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : receiptToPrint.status === "Pending Approval"
                      ? "bg-amber-50 text-amber-800 border-amber-300"
                      : "bg-rose-50 text-rose-800 border-rose-200"
                  }`}
                >
                  {receiptToPrint.status === "Verified"
                    ? "OFFICIAL FEE PAYMENT RECEIPT (VERIFIED)"
                    : `PAYMENT SUBMISSION ACKNOWLEDGEMENT (${receiptToPrint.status.toUpperCase()})`}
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
                  <span className="font-bold text-slate-900">{student.fullName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Passport Number:</span>
                  <span className="font-mono font-bold text-slate-900">{student.passportNumber}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Target University:</span>
                  <span className="font-semibold text-slate-900">{student.university}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Country:</span>
                  <span className="font-semibold text-slate-900">{student.country}</span>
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
                <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-sm font-black text-slate-900">
                  <span>Amount Paid:</span>
                  <span className="text-emerald-700">
                    {fmtCurrency(receiptToPrint.amount, receiptToPrint.currency || curr)}
                  </span>
                </div>
              </div>

              <div className="text-[10px] text-slate-400 text-center pt-2">
                This is a computer generated payment acknowledgement certified by Rare Education Central Accounts.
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
