"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Scale,
  ArrowLeft,
  Users,
  Save,
  Search,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

interface RationItem {
  _id: string;
  name: string;
  categoryName: string;
  unit: string;
  baseRationQty: number;
  minStockAlert: number;
}

export default function RationConfigPage() {
  const [activeStudents, setActiveStudents] = useState(80);
  const [items, setItems] = useState<RationItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadConfig() {
      try {
        const res = await fetch("/api/inventory/inspections/ration-config");
        const data = await res.json();
        if (data.success) {
          setActiveStudents(data.activeStudents || 80);
          setItems(
            (data.items || []).map((it: any) => ({
              _id: it._id,
              name: it.name,
              categoryName: it.categoryName || "General",
              unit: it.unit || "KG",
              baseRationQty: it.baseRationQty || it.minStockAlert || 10,
              minStockAlert: it.minStockAlert || 10,
            }))
          );
        }
      } catch (err) {
        console.error("Failed to load ration config:", err);
      } finally {
        setLoading(false);
      }
    }
    loadConfig();
  }, []);

  const handleQtyChange = (id: string, qty: number) => {
    setItems((prev) =>
      prev.map((it) => (it._id === id ? { ...it, baseRationQty: qty } : it))
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/inventory/inspections/ration-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          activeStudents,
          items: items.map((it) => ({
            _id: it._id,
            baseRationQty: it.baseRationQty,
          })),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage("Ration configuration saved successfully!");
        setTimeout(() => setMessage(""), 4000);
      } else {
        alert(data.error || "Failed to save configuration");
      }
    } catch {
      alert("Error saving ration configuration");
    } finally {
      setSaving(false);
    }
  };

  const filteredItems = items.filter(
    (it) =>
      !search ||
      it.name.toLowerCase().includes(search.toLowerCase()) ||
      it.categoryName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              href="/admin/inventory/inspections"
              className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Hostel Student Ration Configuration
            </h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 uppercase">
              Admin Control
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Configure current hostel student strength and weekly ration quotas. Kitchen stock audits scale using these benchmarks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/inventory/inspections"
            className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold transition-colors"
          >
            Back to Inspections
          </Link>
          <button
            type="submit"
            form="rationForm"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save Configuration"}
          </button>
        </div>
      </div>

      {message && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      <form id="rationForm" onSubmit={handleSave} className="space-y-5">
        {/* Active Students Card */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Hostel Student Strength</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Total student headcount dining in the hostel kitchen daily.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Active Count:
              </span>
              <input
                type="number"
                min="1"
                max="1000"
                value={activeStudents}
                onChange={(e) => setActiveStudents(parseInt(e.target.value) || 80)}
                className="w-24 px-3 py-1.5 text-center text-lg font-black text-blue-700 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-500 focus:bg-white"
                required
              />
              <span className="text-xs text-slate-500 font-medium">Students</span>
            </div>
          </div>
        </div>

        {/* Ration Quota Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Item-Wise Weekly Ration Benchmarks
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Set required weekly quantity for each grocery, grain, spice, and dairy item.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search ration item or category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:bg-white"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-2.5 px-4 text-center">#</th>
                  <th className="py-2.5 px-4">Item Name</th>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-4 text-center">Unit</th>
                  <th className="py-2.5 px-4 text-center bg-blue-50/50 text-blue-700">
                    Weekly Required Quota *
                  </th>
                  <th className="py-2.5 px-4 text-right">Min Stock Alert</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-blue-600" />
                      Loading configuration...
                    </td>
                  </tr>
                ) : filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      No items found.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item, idx) => (
                    <tr key={item._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-4 text-center font-bold text-slate-400">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-4 font-bold text-slate-900">
                        {item.name}
                      </td>
                      <td className="py-2.5 px-4">
                        <span className="px-2 py-0.5 rounded text-[11px] bg-slate-100 text-slate-600 border border-slate-200">
                          {item.categoryName}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-center font-semibold text-slate-600">
                        {item.unit}
                      </td>
                      <td className="py-2 px-4 text-center bg-blue-50/30">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.baseRationQty}
                          onChange={(e) =>
                            handleQtyChange(item._id, parseFloat(e.target.value) || 0)
                          }
                          className="w-28 px-3 py-1 text-center font-bold text-blue-700 bg-white border border-blue-300 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-blue-500 text-xs"
                          required
                        />
                      </td>
                      <td className="py-2.5 px-4 text-right text-slate-500 tabular-nums">
                        {item.minStockAlert} {item.unit}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </form>
    </div>
  );
}
