"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ReceiptText,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Printer,
  Trash2,
  ExternalLink,
  Users,
  Settings,
  ArrowUpRight,
  TrendingUp,
  CreditCard,
  Building2,
  Download,
  Loader2,
  RefreshCw,
} from "lucide-react";

interface InvoiceRecord {
  _id: string;
  documentType: "tax_invoice" | "bill_of_supply" | "estimate" | "fee_receipt";
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  referenceNo?: string;
  courseName?: string;
  customerName: string;
  customerCompany?: string;
  customerPhone: string;
  customerCity: string;
  customerState: string;
  subtotal: number;
  taxTotal: number;
  grandTotal: number;
  status: "draft" | "pending_approval" | "approved" | "issued" | "paid" | "cancelled";
  paymentMode: string;
  paymentReference?: string;
}

interface InvoiceMetrics {
  totalInvoiced: number;
  totalPaid: number;
  totalPending: number;
  totalCount: number;
}

export default function AdminInvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [metrics, setMetrics] = useState<InvoiceMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedDocType, setSelectedDocType] = useState("All");

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (selectedStatus !== "All") params.set("status", selectedStatus);
      if (selectedDocType !== "All") params.set("documentType", selectedDocType);

      const res = await fetch(`/api/invoices?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setInvoices(data.invoices || []);
        setMetrics(data.metrics || null);
      }
    } catch (err) {
      console.error("Failed to fetch invoices:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [selectedStatus, selectedDocType]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchInvoices();
  };

  const handleMarkPaid = async (id: string) => {
    try {
      const res = await fetch(`/api/invoices/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "paid",
          paidAt: new Date(),
          paymentMode: "Bank Transfer / NEFT",
        }),
      });
      if (res.ok) {
        fetchInvoices();
      }
    } catch (err) {
      console.error("Failed to mark invoice as paid:", err);
    }
  };

  const handleDelete = async (id: string, invoiceNumber: string) => {
    if (!confirm(`Are you sure you want to delete invoice ${invoiceNumber}?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/invoices/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchInvoices();
      }
    } catch (err) {
      console.error("Failed to delete invoice:", err);
    }
  };

  const getDocTypeBadge = (type: string) => {
    switch (type) {
      case "tax_invoice":
        return { label: "Tax Invoice", bg: "bg-blue-50 text-blue-700 border-blue-200" };
      case "fee_receipt":
        return { label: "Fee Receipt", bg: "bg-emerald-50 text-emerald-700 border-emerald-200" };
      case "estimate":
        return { label: "Estimate", bg: "bg-amber-50 text-amber-700 border-amber-200" };
      case "bill_of_supply":
        return { label: "Bill of Supply", bg: "bg-purple-50 text-purple-700 border-purple-200" };
      default:
        return { label: type, bg: "bg-slate-100 text-slate-700 border-slate-200" };
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return { label: "Paid", bg: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: CheckCircle2 };
      case "pending_approval":
      case "issued":
        return { label: "Pending", bg: "bg-amber-50 text-amber-700 border-amber-200", icon: Clock };
      case "draft":
        return { label: "Draft", bg: "bg-slate-100 text-slate-700 border-slate-200", icon: FileText };
      default:
        return { label: status, bg: "bg-slate-100 text-slate-700 border-slate-200", icon: AlertCircle };
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2.5">
            <ReceiptText className="w-5 h-5 text-[#002147]" />
            <span>Invoices & Billing Hub</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-normal mt-1 leading-relaxed">
            GST-compliant invoices, admission fee receipts, and payment status tracking for Rare Education.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/invoices/customers"
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all border border-slate-200/80 shadow-2xs"
          >
            <Users className="w-4 h-4 text-slate-500" />
            <span>Customers Directory</span>
          </Link>

          <Link
            href="/admin/invoices/settings"
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all border border-slate-200/80 shadow-2xs"
          >
            <Settings className="w-4 h-4 text-slate-500" />
            <span>Company & Bank</span>
          </Link>

          <Link
            href="/admin/invoices/create"
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#ffdf00]" />
            <span>+ Create Invoice</span>
          </Link>
        </div>
      </div>

      {/* 2. 4 Executive KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#002147]" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Total Invoiced
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#002147]/5 text-[#002147] flex items-center justify-center">
              <ReceiptText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight tabular-nums">
              ₹{(metrics?.totalInvoiced || 0).toLocaleString()}
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-normal block mt-1">
            Across {metrics?.totalCount || invoices.length} official documents
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Collected &amp; Realized
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight tabular-nums">
              ₹{(metrics?.totalPaid || 0).toLocaleString()}
            </span>
            <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
              Paid
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-normal block mt-1">
            Direct ICICI Bank &amp; UPI Collections
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Pending Dues
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight tabular-nums">
              ₹{(metrics?.totalPending || 0).toLocaleString()}
            </span>
            <span className="text-[11px] font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200/60">
              Awaiting
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-normal block mt-1">
            Active admissions in verification
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-indigo-600" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Document Types
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight tabular-nums">
              4 Formats
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-normal block mt-1">
            Tax Invoice, Bill of Supply, Receipt, Estimate
          </span>
        </div>
      </div>

      {/* 3. Search Bar & Status Filter Pills */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Invoice #, Student Name, Phone, Reference..."
              className="w-full pl-9 pr-20 py-2 rounded-xl border border-slate-200 text-xs font-normal text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#002147] bg-slate-50"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 bg-[#002147] text-white text-[11px] font-medium rounded-lg cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Document Type Dropdown */}
          <div className="flex items-center space-x-2">
            <span className="text-xs font-medium text-slate-600">Doc Type:</span>
            <select
              value={selectedDocType}
              onChange={(e) => setSelectedDocType(e.target.value)}
              className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
            >
              <option value="All">All Formats</option>
              <option value="tax_invoice">Tax Invoice (INV)</option>
              <option value="fee_receipt">Fee Receipt (FEE)</option>
              <option value="estimate">Estimate / Quote (EST)</option>
              <option value="bill_of_supply">Bill of Supply (BOS)</option>
            </select>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">
          <span className="text-xs font-extrabold text-slate-600 mr-2">Status:</span>
          {["All", "paid", "pending_approval", "issued", "draft"].map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedStatus === st
                  ? "bg-[#002147] text-white shadow-2xs"
                  : "bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              {st === "All"
                ? "All Invoices"
                : st === "pending_approval"
                ? "Pending"
                : st.charAt(0).toUpperCase() + st.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Invoices Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        {loading ? (
          <div className="text-center py-16">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-[#002147]" />
            <span className="text-xs text-slate-500 font-medium">Loading invoices...</span>
          </div>
        ) : invoices.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <ReceiptText className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-black">No invoices found</h3>
            <p className="text-xs text-slate-500">
              Create your first official tax invoice or student admission fee receipt.
            </p>
            <Link
              href="/admin/invoices/create"
              className="inline-flex items-center space-x-1.5 px-4 py-2 bg-[#002147] text-white text-xs font-bold rounded-xl"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create New Invoice</span>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                  <th className="px-4 py-3">Invoice # &amp; Type</th>
                  <th className="px-4 py-3">Date &amp; Due</th>
                  <th className="px-4 py-3">Student / Customer</th>
                  <th className="px-4 py-3">Course / Service</th>
                  <th className="px-4 py-3">Taxable &amp; Tax</th>
                  <th className="px-4 py-3">Grand Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => {
                  const typeBadge = getDocTypeBadge(inv.documentType);
                  const statusBadge = getStatusBadge(inv.status);
                  const StatusIcon = statusBadge.icon;

                  return (
                    <tr key={inv._id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Invoice # & Type */}
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/admin/invoices/${inv._id}`}
                          className="font-medium text-slate-900 hover:text-[#002147] transition-colors block font-mono"
                        >
                          {inv.invoiceNumber}
                        </Link>
                        <span
                          className={`inline-flex items-center text-[10px] font-medium px-2 py-0.5 rounded-md border mt-1 ${typeBadge.bg}`}
                        >
                          {typeBadge.label}
                        </span>
                      </td>

                      {/* Date & Due */}
                      <td className="px-4 py-3.5">
                        <span className="font-normal text-slate-800 block">{inv.invoiceDate}</span>
                        <span className="text-[11px] text-slate-400">Due: {inv.dueDate}</span>
                      </td>

                      {/* Student / Customer */}
                      <td className="px-4 py-3.5 max-w-[200px]">
                        <span className="font-medium text-slate-900 block truncate">
                          {inv.customerName}
                        </span>
                        <span className="text-[11px] text-slate-500 block font-normal">
                          📞 {inv.customerPhone}
                        </span>
                        <span className="text-[11px] text-slate-400 font-normal">
                          {inv.customerCity}, {inv.customerState}
                        </span>
                      </td>

                      {/* Course / Service */}
                      <td className="px-4 py-3.5 max-w-[180px]">
                        <span className="font-normal text-slate-800 block truncate">
                          {inv.courseName || "MBBS Admission"}
                        </span>
                        {inv.referenceNo && (
                          <span className="text-[11px] text-slate-400 font-mono block">
                            Ref: {inv.referenceNo}
                          </span>
                        )}
                      </td>

                      {/* Taxable & Tax */}
                      <td className="px-4 py-3.5 tabular-nums font-normal">
                        <span className="text-slate-700 font-medium block">
                          ₹{inv.subtotal.toLocaleString()}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          GST: ₹{inv.taxTotal.toLocaleString()}
                        </span>
                      </td>

                      {/* Grand Total */}
                      <td className="px-4 py-3.5 tabular-nums">
                        <span className="text-sm font-semibold text-slate-900 block">
                          ₹{inv.grandTotal.toLocaleString()}
                        </span>
                        <span className="text-[11px] text-slate-500 font-normal">
                          {inv.paymentMode}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center space-x-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${statusBadge.bg}`}
                        >
                          <StatusIcon className="w-3 h-3" />
                          <span>{statusBadge.label}</span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <Link
                            href={`/admin/invoices/${inv._id}`}
                            title="View / Print Invoice"
                            className="p-1.5 text-slate-600 hover:text-[#002147] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          >
                            <Printer className="w-4 h-4" />
                          </Link>

                          {inv.status !== "paid" && (
                            <button
                              type="button"
                              onClick={() => handleMarkPaid(inv._id)}
                              title="Mark as Paid"
                              className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-medium rounded-md border border-emerald-200 transition-colors cursor-pointer"
                            >
                              Mark Paid
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDelete(inv._id, inv.invoiceNumber)}
                            title="Delete Invoice"
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
