"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Calendar,
  Download,
  Printer,
  DollarSign,
  TrendingUp,
  Truck,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

export default function MonthlyReportPage() {
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  const [month, setMonth] = useState(currentMonth);
  const [year, setYear] = useState(currentYear);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const months = [
    { num: 1, name: "January" },
    { num: 2, name: "February" },
    { num: 3, name: "March" },
    { num: 4, name: "April" },
    { num: 5, name: "May" },
    { num: 6, name: "June" },
    { num: 7, name: "July" },
    { num: 8, name: "August" },
    { num: 9, name: "September" },
    { num: 10, name: "October" },
    { num: 11, name: "November" },
    { num: 12, name: "December" },
  ];

  const years = [2025, 2026, 2027];

  const loadReport = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/inventory/purchases");
      const data = await res.json();
      if (data.success && Array.isArray(data.purchases)) {
        const filtered = data.purchases.filter((p: any) => {
          const d = new Date(p.purchaseDate || p.createdAt);
          return d.getMonth() + 1 === Number(month) && d.getFullYear() === Number(year);
        });
        setPurchases(filtered);
      }
    } catch (err) {
      console.error("Failed to load monthly purchases:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, [month, year]);

  const totalInwardAmount = purchases.reduce((sum, p) => sum + (p.totalAmount || 0), 0);
  const totalPaidAmount = purchases.reduce((sum, p) => sum + (p.paidAmount || (p.paymentStatus === "Paid" ? p.totalAmount : 0) || 0), 0);
  const pendingDue = Math.max(0, totalInwardAmount - totalPaidAmount);

  const exportCSV = () => {
    const headers = ["Invoice No", "Date", "Supplier", "Payment Status", "Total Amount", "Paid Amount"];
    const rows = purchases.map((p) => [
      `"${p.invoiceNumber}"`,
      p.purchaseDate ? p.purchaseDate.slice(0, 10) : "",
      `"${p.supplierName}"`,
      p.paymentStatus,
      p.totalAmount,
      p.paidAmount || (p.paymentStatus === "Paid" ? p.totalAmount : 0),
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `monthly_report_${year}_${month}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const monthName = months.find((m) => m.num === Number(month))?.name || "";

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
              <Calendar className="w-3.5 h-3.5" />
              Kitchen Financial Accounting
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Monthly Kitchen Inward & Purchase Report
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {monthName} {year} detailed breakdown of inward purchases, vendor payments, and outstanding balances.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold border border-slate-200 shadow-2xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            Download CSV
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Report
          </button>
        </div>
      </div>

      {/* Month & Year Selector */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs print:hidden">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Select Month & Year:
          </span>
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-semibold"
          >
            {months.map((m) => (
              <option key={m.num} value={m.num}>
                {m.name}
              </option>
            ))}
          </select>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-semibold"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <button
            onClick={loadReport}
            className="px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            View Report
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="bg-white rounded-xl p-4 border-l-4 border-l-blue-600 border-y border-r border-slate-200 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Total Inward Purchases
          </span>
          <h3 className="text-xl sm:text-2xl font-extrabold text-blue-700 mt-1 tabular-nums">
            ₹{totalInwardAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">{purchases.length} Inward Orders in {monthName}</p>
        </div>

        <div className="bg-white rounded-xl p-4 border-l-4 border-l-emerald-600 border-y border-r border-slate-200 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Amount Paid
          </span>
          <h3 className="text-xl sm:text-2xl font-extrabold text-emerald-700 mt-1 tabular-nums">
            ₹{totalPaidAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Disbursed to wholesale vendors</p>
        </div>

        <div className="bg-white rounded-xl p-4 border-l-4 border-l-rose-600 border-y border-r border-slate-200 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Pending Supplier Due
          </span>
          <h3 className="text-xl sm:text-2xl font-extrabold text-rose-700 mt-1 tabular-nums">
            ₹{pendingDue.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Payables for {monthName}</p>
        </div>

        <div className="bg-white rounded-xl p-4 border-l-4 border-l-amber-500 border-y border-r border-slate-200 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Bills Audited
          </span>
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
            {purchases.length}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Registered inward receipts</p>
        </div>
      </div>

      {/* Breakdown Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Monthly Inward Ledger - {monthName} {year}
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            {purchases.length} Inward Transactions
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-2.5 px-4">#</th>
                <th className="py-2.5 px-4">Inward Date</th>
                <th className="py-2.5 px-4">Bill / Invoice #</th>
                <th className="py-2.5 px-4">Supplier</th>
                <th className="py-2.5 px-4 text-center">Payment Status</th>
                <th className="py-2.5 px-4 text-right">Inward Total (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-blue-600" />
                    Loading monthly report...
                  </td>
                </tr>
              ) : purchases.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No inward purchases recorded for {monthName} {year}.
                  </td>
                </tr>
              ) : (
                purchases.map((p, idx) => (
                  <tr key={p._id || idx} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-4 font-bold text-slate-400">{idx + 1}</td>
                    <td className="py-2.5 px-4 text-slate-600">
                      {new Date(p.purchaseDate || p.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-2.5 px-4 font-mono font-bold text-blue-600">
                      {p.invoiceNumber}
                    </td>
                    <td className="py-2.5 px-4 font-bold text-slate-900">
                      {p.supplierName}
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          p.paymentStatus === "Paid"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {p.paymentStatus}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right font-black text-slate-900 tabular-nums">
                      ₹{(p.totalAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
