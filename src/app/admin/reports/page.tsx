"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  Search,
  Filter,
  Download,
  Calendar,
  ExternalLink,
  Trash2,
  Printer,
  CheckCircle2,
  Clock,
  ShieldCheck,
  GraduationCap,
  Handshake,
  RefreshCw,
  PlusCircle,
  CreditCard,
  DollarSign,
  Users,
  Building2,
  Utensils,
  TrendingUp,
  Receipt,
  FileSpreadsheet,
} from "lucide-react";

export default function AdminReportsPage() {
  const [activeTab, setActiveTab] = useState<
    "admissions" | "fees" | "salaries" | "kitchen" | "letters"
  >("admissions");

  // Loading states
  const [loading, setLoading] = useState(true);

  // Data states
  const [admissionsData, setAdmissionsData] = useState<any[]>([]);
  const [admissionsStats, setAdmissionsStats] = useState<any>({});
  
  const [feesStudents, setFeesStudents] = useState<any[]>([]);
  const [feesPayments, setFeesPayments] = useState<any[]>([]);
  const [feesMetrics, setFeesMetrics] = useState<any>({});

  const [salariesData, setSalariesData] = useState<any[]>([]);
  const [salariesMetrics, setSalariesMetrics] = useState<any>({});

  const [purchasesData, setPurchasesData] = useState<any[]>([]);
  const [purchasesTotal, setPurchasesTotal] = useState(0);

  const [lettersData, setLettersData] = useState<any[]>([]);
  const [lettersStats, setLettersStats] = useState<any>({});

  // Filter states
  const [search, setSearch] = useState("");
  const [filterCountry, setFilterCountry] = useState("All");

  const loadReportData = async () => {
    setLoading(true);
    try {
      if (activeTab === "admissions") {
        const res = await fetch("/api/admin/students");
        const data = await res.json();
        if (data.success) {
          setAdmissionsData(data.students || []);
          setAdmissionsStats(data.stats || {});
        }
      } else if (activeTab === "fees") {
        const [uniRes, legacyRes] = await Promise.all([
          fetch("/api/portal/university-fees/requests", { cache: "no-store" }),
          fetch("/api/admin/fees", { cache: "no-store" }),
        ]);
        const uniData = uniRes.ok ? await uniRes.json() : { success: false };
        const legacyData = legacyRes.ok ? await legacyRes.json() : { success: false };

        const uniRequests: any[] = uniData.success && Array.isArray(uniData.requests) ? uniData.requests : [];
        const uniAccounts: any[] = uniData.success && Array.isArray(uniData.accounts) ? uniData.accounts : [];
        const legacyPayments: any[] = legacyData.success && Array.isArray(legacyData.payments) ? legacyData.payments : [];

        // Normalize University Fee Requests into unified payment rows
        const normalizedUniPayments = uniRequests.map((r) => ({
          _id: r._id,
          receiptNumber: r.approvalRef || r.requestId,
          studentName: r.studentName,
          passportNumber: r.studentCode || "",
          university: r.universityName,
          country: r.countryName,
          feeType: `${r.yearLabel || "Year 1"} — ${r.componentName || "University Fee"}`,
          paymentMethod: r.paymentMethod || "University Online Payment",
          transactionId: r.transactionRef || "—",
          amount: Number(r.amount || 0),
          currency: (r.currency || "USD").toUpperCase(),
          status: r.status || "Pending Approval",
          paymentDate: r.paymentDate || (r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-GB") : "—"),
          proofStorageKey: r.proofStorageKey || "",
          submittedByName: r.submittedByName || "",
          source: "university_fee",
        }));

        // Avoid duplicate UTRs if a legacy payment shares the same transactionId
        const uniUtrSet = new Set(
          normalizedUniPayments.map((p) => String(p.transactionId || "").toUpperCase()).filter(Boolean)
        );
        const normalizedLegacy = legacyPayments
          .filter((lp) => !uniUtrSet.has(String(lp.transactionId || "").toUpperCase()))
          .map((lp) => ({
            ...lp,
            currency:
              lp.currency && lp.currency !== "INR"
                ? lp.currency.toUpperCase()
                : (lp.country || "").trim().toLowerCase() === "india"
                ? "INR"
                : "USD",
            source: "legacy_fee",
          }));

        setFeesStudents(legacyData.students || []);
        setFeesPayments([...normalizedUniPayments, ...normalizedLegacy]);

        // Compute accurate 1-year USD metrics from University Fee Accounts & Requests
        const totalBilledUSD = uniAccounts.reduce((s, a) => s + Number(a?.totalPayable || 0), 0);
        const totalCollectedUSD = uniAccounts.reduce((s, a) => s + Number(a?.totalApprovedPaid || 0), 0);
        const totalDueUSD = Math.max(0, totalBilledUSD - totalCollectedUSD);
        const pendingApprovalsCount = uniRequests.filter(
          (r) =>
            r.status === "Pending Approval" ||
            r.status === "Under Review" ||
            r.status === "Clarification Required"
        ).length;

        setFeesMetrics({
          currency: uniAccounts[0]?.currency || "USD",
          totalBilledUSD: totalBilledUSD || legacyData.metrics?.totalBilledUSD || 0,
          totalCollectedUSD: totalCollectedUSD || legacyData.metrics?.totalCollectedUSD || 0,
          totalDueUSD: totalBilledUSD > 0 ? totalDueUSD : legacyData.metrics?.totalDueUSD || 0,
          pendingApprovalsCount,
          totalTransactions: normalizedUniPayments.length + normalizedLegacy.length,
        });
      } else if (activeTab === "salaries") {
        const res = await fetch("/api/admin/salaries");
        const data = await res.json();
        if (data.success) {
          setSalariesData(data.salaries || []);
          setSalariesMetrics(data.metrics || {});
        }
      } else if (activeTab === "kitchen") {
        const res = await fetch("/api/inventory/purchases");
        const data = await res.json();
        if (data.success) {
          setPurchasesData(data.purchases || []);
          setPurchasesTotal(data.total || 0);
        }
      } else if (activeTab === "letters") {
        const res = await fetch("/api/admin/letters");
        const data = await res.json();
        if (data.success) {
          setLettersData(data.data || []);
          setLettersStats(data.stats || {});
        }
      }
    } catch (err) {
      console.error("Failed to load report data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReportData();
  }, [activeTab]);

  // Export CSV Handler
  const handleExportCSV = () => {
    const today = new Date().toISOString().split("T")[0];
    let headers: string[] = [];
    let rows: string[][] = [];
    let filename = `Rare_Education_Report_${today}.csv`;

    if (activeTab === "admissions") {
      filename = `Rare_Education_Admissions_Report_${today}.csv`;
      headers = [
        "Full Name",
        "Passport Number",
        "Ref Number",
        "Country",
        "University",
        "Course",
        "Enrollment Stage",
        "Phone",
        "Email",
        "Total Fees INR",
        "Paid Fees INR",
        "Due Fees INR",
      ];
      rows = admissionsData.map((s) => [
        `"${s.fullName}"`,
        `"${s.passportNumber}"`,
        `"${s.admissionRefNo || ""}"`,
        `"${s.country}"`,
        `"${s.university}"`,
        `"${s.course}"`,
        `"${s.stage}"`,
        `"${s.phone}"`,
        `"${s.email}"`,
        `"${s.totalFeesINR || 0}"`,
        `"${s.paidFeesINR || 0}"`,
        `"${s.dueFeesINR || 0}"`,
      ]);
    } else if (activeTab === "fees") {
      filename = `Rare_Education_Fees_Ledger_Report_${today}.csv`;
      headers = [
        "Receipt Number",
        "Student Name",
        "Passport",
        "Country",
        "University",
        "Fee Type",
        "Payment Method",
        "Transaction UTR",
        "Amount",
        "Currency",
        "Status",
        "Payment Date",
        "Verified By",
      ];
      rows = feesPayments.map((p) => [
        `"${p.receiptNumber}"`,
        `"${p.studentName}"`,
        `"${p.passportNumber}"`,
        `"${p.country}"`,
        `"${p.university}"`,
        `"${p.feeType}"`,
        `"${p.paymentMethod}"`,
        `"${p.transactionId}"`,
        `"${p.amount}"`,
        `"${p.currency}"`,
        `"${p.status}"`,
        `"${p.paymentDate}"`,
        `"${p.verifiedBy || ""}"`,
      ]);
    } else if (activeTab === "salaries") {
      filename = `Rare_Education_Staff_Payroll_Report_${today}.csv`;
      headers = [
        "Staff Name",
        "Role",
        "Country",
        "University",
        "Month",
        "Base Salary",
        "Commission",
        "Deductions",
        "Net Salary INR",
        "Status",
        "Payment Mode",
        "Reference No",
      ];
      rows = salariesData.map((s) => [
        `"${s.staffName}"`,
        `"${s.role}"`,
        `"${s.country}"`,
        `"${s.university}"`,
        `"${s.month} ${s.year}"`,
        `"${s.baseSalary}"`,
        `"${s.commission}"`,
        `"${s.deductions}"`,
        `"${s.netSalary}"`,
        `"${s.status}"`,
        `"${s.paymentMode}"`,
        `"${s.referenceNo || ""}"`,
      ]);
    } else if (activeTab === "kitchen") {
      filename = `Rare_Education_Hostel_Kitchen_Purchases_${today}.csv`;
      headers = [
        "Purchase Number",
        "Supplier",
        "Invoice Bill",
        "Purchase Date",
        "Items Count",
        "Grand Total",
        "Payment Status",
      ];
      rows = purchasesData.map((p) => [
        `"${p.purchaseNumber}"`,
        `"${p.supplierName}"`,
        `"${p.invoiceNumber}"`,
        `"${p.purchaseDate}"`,
        `"${p.items?.length || 0}"`,
        `"${p.grandTotal}"`,
        `"${p.paymentStatus}"`,
      ]);
    } else if (activeTab === "letters") {
      filename = `Rare_Education_Official_Documents_Registry_${today}.csv`;
      headers = [
        "Ref Number",
        "Recipient Name",
        "Document Type",
        "Passport / Reg",
        "Program / Mandate",
        "Issue Date",
        "Status",
        "Generated By",
      ];
      rows = lettersData.map((l) => [
        `"${l.refNumber}"`,
        `"${l.recipientName}"`,
        `"${l.letterType}"`,
        `"${l.passportOrReg || ""}"`,
        `"${l.courseOrSubject || ""}"`,
        `"${l.issueDate}"`,
        `"${l.status}"`,
        `"${l.createdBy || "Super Admin"}"`,
      ]);
    }

    if (rows.length === 0) {
      alert("No data available to export.");
      return;
    }

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
              Executive Business Intelligence
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs text-slate-500 font-mono">Fiscal Year 2026-27</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1">
            Institutional Reports &amp; Financial Audits
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time enrollment funnels, fee collection ledgers, staff payroll, hostel mess expenditures &amp; official document registries.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadReportData}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-blue-600" : ""}`} />
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white font-extrabold text-xs shadow-md transition-all cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#ffdf00]" />
            <span>Export Official CSV</span>
          </button>
        </div>
      </div>

      {/* Report Module Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200 text-xs font-bold">
        <button
          onClick={() => setActiveTab("admissions")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "admissions"
              ? "bg-[#002147] text-white shadow-xs"
              : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
          }`}
        >
          <GraduationCap className="w-4 h-4 text-[#ffdf00]" />
          <span>1. Student Admissions &amp; Enrolments</span>
        </button>

        <button
          onClick={() => setActiveTab("fees")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "fees"
              ? "bg-[#002147] text-white shadow-xs"
              : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
          }`}
        >
          <CreditCard className="w-4 h-4 text-emerald-400" />
          <span>2. University Fees &amp; Ledger Audit</span>
        </button>

        <button
          onClick={() => setActiveTab("salaries")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "salaries"
              ? "bg-[#002147] text-white shadow-xs"
              : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
          }`}
        >
          <Users className="w-4 h-4 text-amber-400" />
          <span>3. Staff Payroll &amp; Salaries</span>
        </button>

        <button
          onClick={() => setActiveTab("kitchen")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "kitchen"
              ? "bg-[#002147] text-white shadow-xs"
              : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
          }`}
        >
          <Utensils className="w-4 h-4 text-rose-400" />
          <span>4. Hostel Mess &amp; Kitchen Purchases</span>
        </button>

        <button
          onClick={() => setActiveTab("letters")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "letters"
              ? "bg-[#002147] text-white shadow-xs"
              : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
          }`}
        >
          <FileText className="w-4 h-4 text-cyan-400" />
          <span>5. Official Documents Registry</span>
        </button>
      </div>

      {/* ========================================================
          TAB 1: ADMISSIONS REPORT
          ======================================================== */}
      {activeTab === "admissions" && (
        <div className="space-y-6">
          {/* Summary Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Total Enrolled Students</span>
              <div className="text-2xl font-black text-slate-900 mt-1">{admissionsStats.total || admissionsData.length}</div>
              <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Active in portal registry</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Enrolled &amp; Studying</span>
              <div className="text-2xl font-black text-emerald-700 mt-1">{admissionsStats.enrolled || 0}</div>
              <p className="text-[11px] text-slate-500 mt-0.5">Attending university classes</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Visa Approved</span>
              <div className="text-2xl font-black text-blue-700 mt-1">{admissionsStats.visaApproved || 0}</div>
              <p className="text-[11px] text-slate-500 mt-0.5">Ready for flight departure</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Admission Letter Issued</span>
              <div className="text-2xl font-black text-purple-700 mt-1">{admissionsStats.letterIssued || 0}</div>
              <p className="text-[11px] text-slate-500 mt-0.5">Under visa documentation</p>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-xs">
                Official Student Admissions &amp; Enrolments Repository
              </h3>
              <span className="text-[11px] text-slate-500 font-mono">{admissionsData.length} Records</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Student Profile</th>
                    <th className="py-3 px-4">Ref Number</th>
                    <th className="py-3 px-4">Destination &amp; College</th>
                    <th className="py-3 px-4">Course Program</th>
                    <th className="py-3 px-4">Current Stage</th>
                    <th className="py-3 px-4 text-right">Fee Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr><td colSpan={6} className="py-10 text-center text-slate-400">Loading admissions...</td></tr>
                  ) : admissionsData.length === 0 ? (
                    <tr><td colSpan={6} className="py-10 text-center text-slate-400">No student records found.</td></tr>
                  ) : (
                    admissionsData.map((s) => (
                      <tr key={s._id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900">{s.fullName}</p>
                          <p className="text-[10px] text-slate-500 font-mono">Passport: {s.passportNumber} • {s.phone}</p>
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-blue-700">{s.admissionRefNo || "—"}</td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-900">{s.university}</p>
                          <p className="text-[10px] text-slate-500">{s.country}</p>
                        </td>
                        <td className="py-3 px-4 text-slate-700 max-w-xs truncate">{s.course}</td>
                        <td className="py-3 px-4">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {s.stage}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {(() => {
                            const curr = (
                              s.liveFeeSummary?.currency ||
                              s.currencyCode ||
                              ((s.country || "").trim().toLowerCase() === "india" ? "INR" : "USD")
                            ).toUpperCase();
                            const isINR = curr === "INR";
                            const paid =
                              s.liveFeeSummary?.paid ??
                              (isINR ? s.paidFeesINR || 0 : s.paidFeesUSD || 0);
                            const due =
                              s.liveFeeSummary?.due ??
                              (isINR ? s.dueFeesINR || 0 : s.dueFeesUSD || 0);
                            const fmt = (v: number) =>
                              isINR ? `₹${v.toLocaleString("en-IN")}` : `${curr} ${v.toLocaleString("en-US")}`;
                            return (
                              <>
                                <p className="font-bold text-slate-900">{fmt(paid)} Paid</p>
                                <p className="text-[10px] text-amber-700 font-semibold">Due: {fmt(due)}</p>
                              </>
                            );
                          })()}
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

      {/* ========================================================
          TAB 2: FEES & LEDGER REPORT
          ======================================================== */}
      {activeTab === "fees" && (
        <div className="space-y-6">
          {/* Summary Metric Cards (Dynamic University Currency — Zero Hardcoded INR) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase">
                Total 1-Year Billed ({feesMetrics.currency || "USD"})
              </span>
              <div className="text-2xl font-black text-slate-900 mt-1">
                {feesMetrics.currency || "USD"} {(feesMetrics.totalBilledUSD || 0).toLocaleString()}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">Active student fee accounts</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-2xs">
              <span className="text-[10px] font-bold text-emerald-700 uppercase">
                Approved Collected ({feesMetrics.currency || "USD"})
              </span>
              <div className="text-2xl font-black text-emerald-700 mt-1">
                {feesMetrics.currency || "USD"} {(feesMetrics.totalCollectedUSD || 0).toLocaleString()}
              </div>
              <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Verified by Super Admin</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-2xs">
              <span className="text-[10px] font-bold text-amber-800 uppercase">
                Outstanding Dues ({feesMetrics.currency || "USD"})
              </span>
              <div className="text-2xl font-black text-amber-700 mt-1">
                {feesMetrics.currency || "USD"} {(feesMetrics.totalDueUSD || 0).toLocaleString()}
              </div>
              <p className="text-[11px] text-amber-700 font-semibold mt-0.5">Remaining 1-year balance</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-purple-200 shadow-2xs">
              <span className="text-[10px] font-bold text-purple-700 uppercase">Pending Approvals</span>
              <div className="text-2xl font-black text-purple-700 mt-1">
                {feesMetrics.pendingApprovalsCount || 0}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">Awaiting Super Admin review</p>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-xs">
                All Student Fee Payments, University Ledger &amp; Bank UTR Register
              </h3>
              <span className="text-[11px] text-slate-500 font-mono">{feesPayments.length} Payment Transactions</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Ref / Receipt</th>
                    <th className="py-3 px-4">Student &amp; University</th>
                    <th className="py-3 px-4">Component &amp; Method</th>
                    <th className="py-3 px-4">Transaction UTR</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Date &amp; Proof</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr><td colSpan={7} className="py-10 text-center text-slate-400">Loading fee records...</td></tr>
                  ) : feesPayments.length === 0 ? (
                    <tr><td colSpan={7} className="py-10 text-center text-slate-400">No payment records found.</td></tr>
                  ) : (
                    feesPayments.map((p) => (
                      <tr key={p._id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-mono font-bold text-blue-700">{p.receiptNumber}</td>
                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900">{p.studentName}</p>
                          <p className="text-[10px] text-slate-500 font-mono">
                            {p.passportNumber ? `${p.passportNumber} • ` : ""}{p.university}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-800">{p.feeType}</p>
                          <p className="text-[10px] text-slate-500">{p.paymentMethod}</p>
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-600">{p.transactionId}</td>
                        <td className="py-3 px-4 font-extrabold text-slate-900 text-sm whitespace-nowrap">
                          {p.currency === "INR" ? `₹${(p.amount || 0).toLocaleString("en-IN")}` : `${p.currency || "USD"} ${(p.amount || 0).toLocaleString("en-US")}`}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            p.status === "Approved" || p.status === "Verified"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : p.status === "Rejected"
                              ? "bg-rose-50 text-rose-700 border border-rose-200"
                              : "bg-amber-50 text-amber-700 border border-amber-300"
                          }`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="text-slate-700 font-medium">{p.paymentDate}</div>
                          {p.proofStorageKey && (
                            <a
                              href={`/api/portal/files/${p.proofStorageKey}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 hover:underline mt-0.5"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>View Receipt</span>
                            </a>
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

      {/* ========================================================
          TAB 3: SALARIES REPORT
          ======================================================== */}
      {activeTab === "salaries" && (
        <div className="space-y-6">
          {/* Summary Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Total Staff &amp; Coordinators</span>
              <div className="text-2xl font-black text-slate-900 mt-1">{salariesMetrics.totalStaff || salariesData.length}</div>
              <p className="text-[11px] text-slate-500 mt-0.5">On-ground staff &amp; wardens</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Monthly Payroll Outflow</span>
              <div className="text-2xl font-black text-slate-900 mt-1">₹{(salariesMetrics.totalPayroll || 0).toLocaleString()}</div>
              <p className="text-[11px] text-slate-500 mt-0.5">Stipends + Performance</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Disbursed / Paid</span>
              <div className="text-2xl font-black text-emerald-700 mt-1">₹{(salariesMetrics.totalPaid || 0).toLocaleString()}</div>
              <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Bank realized</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Pending Processing</span>
              <div className="text-2xl font-black text-amber-700 mt-1">₹{(salariesMetrics.totalPending || 0).toLocaleString()}</div>
              <p className="text-[11px] text-amber-700 font-semibold mt-0.5">Due for payout</p>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-xs">
                Staff Payroll &amp; Local Coordinator Compensation Registry
              </h3>
              <span className="text-[11px] text-slate-500 font-mono">{salariesData.length} Staff Entries</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Staff Member</th>
                    <th className="py-3 px-4">Location / University</th>
                    <th className="py-3 px-4">Period</th>
                    <th className="py-3 px-4">Base &amp; Commission</th>
                    <th className="py-3 px-4">Net Salary</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Payment Ref</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr><td colSpan={7} className="py-10 text-center text-slate-400">Loading payroll...</td></tr>
                  ) : salariesData.length === 0 ? (
                    <tr><td colSpan={7} className="py-10 text-center text-slate-400">No staff salary records found.</td></tr>
                  ) : (
                    salariesData.map((s) => (
                      <tr key={s._id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900">{s.staffName}</p>
                          <p className="text-[10px] text-slate-500">{s.role} • {s.phone}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-900">{s.university}</p>
                          <p className="text-[10px] text-slate-500">{s.country}</p>
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-700">{s.month} {s.year}</td>
                        <td className="py-3 px-4">
                          <p className="text-slate-800">Base: ₹{(s.baseSalary || 0).toLocaleString()}</p>
                          <p className="text-[10px] text-emerald-600 font-semibold">+₹{(s.commission || 0).toLocaleString()} Comm.</p>
                        </td>
                        <td className="py-3 px-4 font-black text-slate-900 text-sm">
                          ₹{(s.netSalary || 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            s.status === "Paid" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-amber-50 text-amber-700 border border-amber-300"
                          }`}>
                            {s.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-[10px] text-slate-500">{s.referenceNo || "Pending UTR"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 4: KITCHEN PURCHASES REPORT
          ======================================================== */}
      {activeTab === "kitchen" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Total Purchase Orders</span>
              <div className="text-2xl font-black text-slate-900 mt-1">{purchasesTotal}</div>
              <p className="text-[11px] text-slate-500 mt-0.5">Hostel mess procurement</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Total Procurement Value</span>
              <div className="text-2xl font-black text-emerald-700 mt-1">
                ₹{purchasesData.reduce((acc, p) => acc + (p.grandTotal || 0), 0).toLocaleString()}
              </div>
              <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Food rations &amp; kitchen essentials</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Active Suppliers</span>
              <div className="text-2xl font-black text-blue-700 mt-1">
                {new Set(purchasesData.map((p) => p.supplierName)).size}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">Wholesale vendors in Tashkent/Samarkand</p>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-xs">
                Hostel Indian Mess Kitchen Purchase Inward Register
              </h3>
              <span className="text-[11px] text-slate-500 font-mono">{purchasesData.length} Orders</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Purchase No</th>
                    <th className="py-3 px-4">Vendor / Supplier</th>
                    <th className="py-3 px-4">Invoice Bill</th>
                    <th className="py-3 px-4">Purchase Date</th>
                    <th className="py-3 px-4">Items Count</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr><td colSpan={7} className="py-10 text-center text-slate-400">Loading purchases...</td></tr>
                  ) : purchasesData.length === 0 ? (
                    <tr><td colSpan={7} className="py-10 text-center text-slate-400">No kitchen purchase records found.</td></tr>
                  ) : (
                    purchasesData.map((p) => (
                      <tr key={p._id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-mono font-bold text-blue-700">{p.purchaseNumber}</td>
                        <td className="py-3 px-4 font-semibold text-slate-900">{p.supplierName}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">{p.invoiceNumber}</td>
                        <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{p.purchaseDate}</td>
                        <td className="py-3 px-4 text-slate-700">{p.items?.length || 0} line items</td>
                        <td className="py-3 px-4 font-black text-slate-900 text-sm">₹{p.grandTotal?.toLocaleString()}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            p.paymentStatus === "Paid" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-amber-50 text-amber-700 border border-amber-300"
                          }`}>
                            {p.paymentStatus}
                          </span>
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

      {/* ========================================================
          TAB 5: OFFICIAL LETTERS & AGREEMENTS
          ======================================================== */}
      {activeTab === "letters" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Total Issued Documents</span>
              <div className="text-2xl font-black text-slate-900 mt-1">{lettersStats.totalDocs || lettersData.length}</div>
              <p className="text-[11px] text-slate-500 mt-0.5">Government stamped letters</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Admission Letters</span>
              <div className="text-2xl font-black text-emerald-700 mt-1">{lettersStats.admissions || 0}</div>
              <p className="text-[11px] text-slate-500 mt-0.5">Fresh &amp; Transfer students</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase">B2B Partner Charters</span>
              <div className="text-2xl font-black text-blue-700 mt-1">{lettersStats.agreements || 0}</div>
              <p className="text-[11px] text-slate-500 mt-0.5">Agency mandate letters</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Issued Today</span>
              <div className="text-2xl font-black text-purple-700 mt-1">{lettersStats.todayCount || 0}</div>
              <p className="text-[11px] text-slate-500 mt-0.5">Daily registered output</p>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-xs">
                Official Admission Letters &amp; B2B Partner Registry
              </h3>
              <div className="flex items-center gap-2">
                <Link
                  href="/admin/letters/admission"
                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px]"
                >
                  + Generate Admission Letter
                </Link>
                <Link
                  href="/admin/letters/agreement"
                  className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-[11px]"
                >
                  + Issue Partner Charter
                </Link>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Ref Number</th>
                    <th className="py-3 px-4">Recipient Name</th>
                    <th className="py-3 px-4">Document Type</th>
                    <th className="py-3 px-4">Passport / Reg</th>
                    <th className="py-3 px-4">Program / Mandate</th>
                    <th className="py-3 px-4">Issue Date</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr><td colSpan={7} className="py-10 text-center text-slate-400">Loading documents...</td></tr>
                  ) : lettersData.length === 0 ? (
                    <tr><td colSpan={7} className="py-10 text-center text-slate-400">No document records found.</td></tr>
                  ) : (
                    lettersData.map((l) => (
                      <tr key={l._id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-mono font-bold text-blue-700">{l.refNumber}</td>
                        <td className="py-3 px-4 font-bold text-slate-900">{l.recipientName}</td>
                        <td className="py-3 px-4">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                            {l.letterType}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600">{l.passportOrReg || "—"}</td>
                        <td className="py-3 px-4 text-slate-700 max-w-xs truncate">{l.courseOrSubject}</td>
                        <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{l.issueDate}</td>
                        <td className="py-3 px-4 text-right">
                          <Link
                            href={`/admin/letters/preview/${l._id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs border border-blue-200"
                          >
                            <Printer className="w-3 h-3" />
                            <span>Print A4</span>
                          </Link>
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
    </div>
  );
}
