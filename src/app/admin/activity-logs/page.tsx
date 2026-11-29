"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  History,
  Lock,
  Broom,
  RefreshCw,
  Search,
  Zap,
  Edit,
  ShoppingCart,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

interface Log {
  _id: string;
  user_name: string;
  action: string;
  module: string;
  record_id?: string;
  description: string;
  ip_address: string;
  createdAt: string;
}

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    today: 0,
    corrections: 0,
    purchases: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("all");

  const loadLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (moduleFilter && moduleFilter !== "all") params.append("module", moduleFilter);

      const res = await fetch(`/api/activity-logs?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setLogs(data.logs || []);
        if (data.stats) setStats(data.stats);
      }
    } catch (err) {
      console.error("Failed to load activity logs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [moduleFilter]);

  const handlePurge = async () => {
    if (!confirm("Are you sure you want to permanently clear all activity and audit logs?")) return;
    try {
      const res = await fetch("/api/activity-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "purge" }),
      });
      const data = await res.json();
      if (data.success) {
        loadLogs();
      }
    } catch (err) {
      alert("Error purging logs");
    }
  };

  const getModuleBadge = (module: string) => {
    switch (module) {
      case "invoices":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 uppercase">Invoices</span>;
      case "inspections":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 uppercase">Inspections</span>;
      case "purchase_entries":
      case "supplier_payments":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">Purchases</span>;
      case "items":
      case "adjustments":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 uppercase">Inventory</span>;
      case "employees":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 uppercase">Staff &amp; RBAC</span>;
      case "staff_salaries":
      case "salaries":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">Payroll</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 uppercase">{module}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
              <Lock className="w-3.5 h-3.5 text-rose-600" />
              Super Admin Restricted
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-xs text-slate-500 font-medium">System Security & Audit Trail</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <History className="w-6 h-6 text-rose-600" />
            <span>User Activity & Audit Logs</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track user operations, invoice generation, physical stock audits, payments, and system edits.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handlePurge}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-semibold border border-rose-200 shadow-2xs transition-colors cursor-pointer"
          >
            Clear / Purge Logs
          </button>
          <button
            onClick={loadLogs}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold border border-slate-200 shadow-2xs transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            Refresh
          </button>
        </div>
      </div>

      {/* 4 High-Impact KPI Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="bg-white rounded-xl p-4 border-l-4 border-l-rose-600 border-y border-r border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Total Recorded
            </span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <History className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2">
            {stats.total}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Lifetime log events</p>
        </div>

        <div className="bg-white rounded-xl p-4 border-l-4 border-l-blue-600 border-y border-r border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Today&apos;s Operations
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-blue-700 mt-2">
            {stats.today}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Actions performed today</p>
        </div>

        <div className="bg-white rounded-xl p-4 border-l-4 border-l-amber-500 border-y border-r border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Stock Corrections
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Edit className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-amber-700 mt-2">
            {stats.corrections}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Physical adjustments</p>
        </div>

        <div className="bg-white rounded-xl p-4 border-l-4 border-l-emerald-600 border-y border-r border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Purchases & Payments
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShoppingCart className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-emerald-700 mt-2">
            {stats.purchases}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Inward & financial ledger</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-2xs">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative flex-1 w-full sm:w-auto">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search description, user name, IP address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium"
            >
              <option value="all">All Modules</option>
              <option value="invoices">Invoices</option>
              <option value="inspections">Kitchen Inspections</option>
              <option value="purchase_entries">Inward Purchases</option>
              <option value="supplier_payments">Supplier Payments</option>
              <option value="items">Catalog Items</option>
              <option value="employees">Staff & Roles</option>
            </select>
            <button
              onClick={() => {
                setSearch("");
                setModuleFilter("all");
              }}
              className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Activity Trail</h2>
          <span className="text-xs font-semibold text-slate-500">
            {logs.length} Entries
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-2.5 px-4 w-40">Timestamp</th>
                <th className="py-2.5 px-4 w-36">User</th>
                <th className="py-2.5 px-4 w-28">Module</th>
                <th className="py-2.5 px-4">Action Description</th>
                <th className="py-2.5 px-4 text-right w-32">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-blue-600" />
                    Loading audit trail...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    No activity logs recorded yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="py-2.5 px-4 font-bold text-slate-800">
                      {log.user_name}
                    </td>
                    <td className="py-2.5 px-4">
                      {getModuleBadge(log.module)}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700 font-medium">
                      {log.description}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-[11px] text-slate-400">
                      {log.ip_address}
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
