"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Receipt,
  Plus,
  Search,
  Download,
  Printer,
  Edit2,
  Trash2,
  FileText,
  ExternalLink,
  Loader2,
  Calendar,
  CreditCard,
  X,
  CheckCircle2,
  AlertTriangle,
  PieChart,
} from "lucide-react";
import ExpenseFormModal, {
  EXPENSE_CATEGORIES,
  PAYMENT_MODES,
} from "@/components/admin/expenses/ExpenseFormModal";
import ExpenseVoucherModal, {
  ExpenseItem,
} from "@/components/admin/expenses/ExpenseVoucherModal";

type ActiveTab = "expenses" | "analytics";

interface AnalyticsData {
  categoryBreakdown: { category: string; total: number; count: number }[];
  paymentModeBreakdown: { mode: string; total: number; count: number }[];
  monthlyTrend: { monthKey: string; label: string; total: number; count: number }[];
}

function formatINR(val: number) {
  return `₹${(Number(val) || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
}

function AdminExpensesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");

  const [activeTab, setActiveTab] = useState<ActiveTab>(
    tabParam === "analytics" ? "analytics" : "expenses"
  );

  useEffect(() => {
    setActiveTab(tabParam === "analytics" ? "analytics" : "expenses");
  }, [tabParam]);

  const switchTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    router.replace(tab === "analytics" ? "/admin/expenses?tab=analytics" : "/admin/expenses", {
      scroll: false,
    });
  };

  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [thisMonthTotal, setThisMonthTotal] = useState(0);
  const [filteredTotal, setFilteredTotal] = useState(0);
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    categoryBreakdown: [],
    paymentModeBreakdown: [],
    monthlyTrend: [],
  });
  const [currentUserName, setCurrentUserName] = useState("Admin");

  // Simple filters
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterPaymentMode, setFilterPaymentMode] = useState("All");
  const [filterMonth, setFilterMonth] = useState("");

  // Modals
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(null);
  const [voucherExpense, setVoucherExpense] = useState<ExpenseItem | null>(null);

  // Toast
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const showToast = (type: "success" | "error", msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user?.name) setCurrentUserName(d.user.name);
      })
      .catch(() => {});
  }, []);

  const loadExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append("search", search.trim());
      if (filterCategory !== "All") params.append("category", filterCategory);
      if (filterPaymentMode !== "All") params.append("paymentMode", filterPaymentMode);
      if (filterMonth) params.append("month", filterMonth);

      const res = await fetch(`/api/admin/expenses?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setExpenses(data.expenses || []);
        setThisMonthTotal(data.metrics?.thisMonthTotal || 0);
        setFilteredTotal(data.metrics?.filteredTotal || 0);
        if (data.analytics) {
          setAnalytics({
            categoryBreakdown: data.analytics.categoryBreakdown || [],
            paymentModeBreakdown: data.analytics.paymentModeBreakdown || [],
            monthlyTrend: data.analytics.monthlyTrend || [],
          });
        }
      }
    } catch {
      showToast("error", "Failed to load expenses");
    } finally {
      setLoading(false);
    }
  }, [search, filterCategory, filterPaymentMode, filterMonth]);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  const todayStr = new Date().toISOString().split("T")[0];
  const todayTotal = useMemo(() => {
    return expenses
      .filter((e) => e.expenseDate === todayStr)
      .reduce((sum, e) => sum + (Number(e.totalAmount) || 0), 0);
  }, [expenses, todayStr]);

  const hasFilters =
    Boolean(search) ||
    filterCategory !== "All" ||
    filterPaymentMode !== "All" ||
    Boolean(filterMonth);

  const clearFilters = () => {
    setSearch("");
    setFilterCategory("All");
    setFilterPaymentMode("All");
    setFilterMonth("");
  };

  const handleDelete = async (exp: ExpenseItem) => {
    if (!window.confirm(`Delete "${exp.title}" (${formatINR(exp.totalAmount)})?`)) return;
    try {
      const res = await fetch(`/api/admin/expenses?id=${exp._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        showToast("success", "Expense deleted");
        loadExpenses();
      } else {
        showToast("error", data.error || "Delete failed");
      }
    } catch {
      showToast("error", "Error deleting expense");
    }
  };

  const handleExportCSV = () => {
    if (expenses.length === 0) {
      showToast("error", "No expenses to export");
      return;
    }
    const headers = [
      "Date",
      "Voucher No",
      "Expense Title",
      "Category",
      "Amount (INR)",
      "Payment Mode",
      "Paid To",
      "Paid By",
      "Notes",
    ];
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = expenses.map((e) =>
      [
        e.expenseDate,
        e.voucherNumber,
        e.title,
        e.category,
        e.totalAmount,
        e.paymentMode,
        e.vendorName,
        e.paidBy,
        e.notes,
      ]
        .map(esc)
        .join(",")
    );
    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Office-Expenses-${todayStr}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("success", `Exported ${expenses.length} expenses`);
  };

  const maxTrendValue = Math.max(1, ...analytics.monthlyTrend.map((m) => m.total));

  return (
    <div className="space-y-5">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold flex items-center gap-2 ${
            toast.type === "success"
              ? "bg-emerald-900 text-white border-emerald-700"
              : "bg-rose-900 text-white border-rose-700"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-300" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Receipt className="w-5 h-5 text-rose-600" />
            <span>Office Expenses</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Record daily office expenses and review monthly spending reports.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold border border-slate-200 cursor-pointer"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingExpense(null);
              setFormModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* 3 Simple Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Today&apos;s Expense
          </p>
          <p className="text-2xl font-extrabold text-slate-900 font-mono mt-1">
            {formatINR(todayTotal)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{todayStr}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            This Month&apos;s Expense
          </p>
          <p className="text-2xl font-extrabold text-rose-600 font-mono mt-1">
            {formatINR(thisMonthTotal)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Current month total</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {hasFilters ? "Filtered Total" : "Total Expenses"}
          </p>
          <p className="text-2xl font-extrabold text-blue-700 font-mono mt-1">
            {formatINR(filteredTotal)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {expenses.length} {expenses.length === 1 ? "entry" : "entries"}
          </p>
        </div>
      </div>

      {/* 2 Clean Tabs: Expenses | Reports & Analytics */}
      <div className="bg-white rounded-2xl border border-slate-200 p-1.5 inline-flex gap-1 shadow-xs print:hidden">
        <button
          type="button"
          onClick={() => switchTab("expenses")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            activeTab === "expenses"
              ? "bg-[#002147] text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>All Expenses</span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
              activeTab === "expenses"
                ? "bg-white/20 text-white"
                : "bg-slate-200 text-slate-700"
            }`}
          >
            {expenses.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => switchTab("analytics")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            activeTab === "analytics"
              ? "bg-[#002147] text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <PieChart className="w-4 h-4" />
          <span>Reports &amp; Analytics</span>
        </button>
      </div>

      {/* Simple Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-xs flex flex-wrap items-center gap-3 print:hidden">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search expense title, vendor, paid by..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
        >
          <option value="All">All Categories</option>
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={filterPaymentMode}
          onChange={(e) => setFilterPaymentMode(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
        >
          <option value="All">All Modes</option>
          {PAYMENT_MODES.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <input
          type="month"
          value={filterMonth}
          onChange={(e) => setFilterMonth(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
          title="Filter by Month"
        />

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* TAB 1: EXPENSE LIST */}
      {activeTab === "expenses" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          {loading ? (
            <div className="p-12 flex flex-col items-center justify-center gap-2 text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              <span className="text-xs font-medium">Loading expenses...</span>
            </div>
          ) : expenses.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Receipt className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">No expenses recorded yet</h3>
                <p className="text-xs text-slate-500 mt-1">
                  {hasFilters
                    ? "No expenses match your filter."
                    : "Click 'Add Expense' to record your first office expense."}
                </p>
              </div>
              {!hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingExpense(null);
                    setFormModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Expense</span>
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Expense &amp; Category</th>
                    <th className="py-3 px-4">Paid To &amp; By</th>
                    <th className="py-3 px-4">Mode</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-4 text-right print:hidden">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {expenses.map((exp) => (
                    <tr key={exp._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 whitespace-nowrap align-top">
                        <p className="font-semibold text-slate-800 inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {exp.expenseDate}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                          {exp.voucherNumber}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <p className="font-bold text-slate-900">{exp.title}</p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-semibold">
                            {exp.category}
                          </span>
                          {exp.receiptUrl && (
                            <a
                              href={exp.receiptUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold hover:bg-emerald-100"
                            >
                              <FileText className="w-2.5 h-2.5" />
                              <span>Bill</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                        </div>
                        {exp.notes && (
                          <p className="text-[11px] text-slate-500 mt-1">{exp.notes}</p>
                        )}
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <p className="font-medium text-slate-800">{exp.vendorName || "—"}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          By: <span className="font-medium text-slate-700">{exp.paidBy}</span>
                        </p>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap align-top">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-semibold">
                          <CreditCard className="w-3 h-3" />
                          {exp.paymentMode}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap align-top">
                        <p className="text-sm font-extrabold text-slate-900 font-mono">
                          {formatINR(exp.totalAmount)}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap align-top print:hidden">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setVoucherExpense(exp)}
                            title="Print Voucher"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingExpense(exp);
                              setFormModalOpen(true);
                            }}
                            title="Edit"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 cursor-pointer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(exp)}
                            title="Delete"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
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
      )}

      {/* TAB 2: REPORTS & ANALYTICS */}
      {activeTab === "analytics" && (
        <div className="space-y-5">
          {/* 6-Month Expense Trend */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  6-Month Office Expense Trend
                </h2>
                <p className="text-xs text-slate-500">
                  Monthly overview of all recorded office expenses
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold print:hidden cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Report</span>
              </button>
            </div>

            <div className="grid grid-cols-6 gap-3 sm:gap-6 items-end h-52 pt-4">
              {analytics.monthlyTrend.map((bucket) => {
                const heightPct = Math.max(
                  6,
                  Math.round((bucket.total / maxTrendValue) * 100)
                );
                return (
                  <div
                    key={bucket.monthKey}
                    className="flex flex-col items-center justify-end h-full gap-2"
                  >
                    <span className="text-[10px] sm:text-xs font-mono font-bold text-slate-700">
                      {bucket.total > 0 ? formatINR(bucket.total) : "₹0"}
                    </span>
                    <div className="w-full max-w-[52px] flex-1 flex items-end">
                      <div
                        className="w-full rounded-t-xl bg-gradient-to-t from-[#002147] to-blue-600 transition-all duration-300"
                        style={{ height: `${heightPct}%` }}
                        title={`${bucket.label}: ${formatINR(bucket.total)} (${bucket.count} entries)`}
                      />
                    </div>
                    <div className="text-center">
                      <p className="text-[11px] font-bold text-slate-800">{bucket.label}</p>
                      <p className="text-[10px] text-slate-400">{bucket.count} entries</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Category & Payment Mode Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* By Category */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Expenses by Category</h3>
              {analytics.categoryBreakdown.length === 0 ? (
                <p className="text-xs text-slate-400">No expense data yet.</p>
              ) : (
                <div className="space-y-3">
                  {analytics.categoryBreakdown.map((item) => {
                    const pct =
                      filteredTotal > 0
                        ? Math.round((item.total / filteredTotal) * 100)
                        : 0;
                    return (
                      <div key={item.category} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-700 truncate pr-2">
                            {item.category} ({item.count})
                          </span>
                          <span className="font-mono font-bold text-slate-900 shrink-0">
                            {formatINR(item.total)} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-rose-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* By Payment Mode */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Expenses by Payment Mode</h3>
              {analytics.paymentModeBreakdown.length === 0 ? (
                <p className="text-xs text-slate-400">No expense data yet.</p>
              ) : (
                <div className="space-y-3">
                  {analytics.paymentModeBreakdown.map((item) => {
                    const pct =
                      filteredTotal > 0
                        ? Math.round((item.total / filteredTotal) * 100)
                        : 0;
                    return (
                      <div key={item.mode} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-700">
                            {item.mode} ({item.count})
                          </span>
                          <span className="font-mono font-bold text-slate-900">
                            {formatINR(item.total)} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      <ExpenseFormModal
        open={formModalOpen}
        editingExpense={editingExpense}
        currentUserName={currentUserName}
        onClose={() => {
          setFormModalOpen(false);
          setEditingExpense(null);
        }}
        onSaved={() => {
          showToast(
            "success",
            editingExpense ? "Expense updated!" : "Expense added!"
          );
          loadExpenses();
        }}
      />

      {/* Print Voucher Modal */}
      <ExpenseVoucherModal
        expense={voucherExpense}
        onClose={() => setVoucherExpense(null)}
      />
    </div>
  );
}

export default function AdminExpensesPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 flex items-center justify-center gap-2 text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
          <span className="text-xs font-medium">Loading Office Expenses...</span>
        </div>
      }
    >
      <AdminExpensesContent />
    </Suspense>
  );
}
