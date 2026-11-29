"use client";

import { useState, useEffect } from "react";
import {
  Scale,
  Plus,
  Search,
  Filter,
  Calendar,
  AlertTriangle,
  Flame,
  X,
  Check,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

interface Adjustment {
  _id: string;
  itemId: string;
  itemName: string;
  adjustmentType: string;
  quantity: number;
  unit: string;
  unitCost: number;
  totalCost: number;
  reason: string;
  adjustedDate: string;
  createdAt: string;
}

interface InventoryItemOption {
  _id: string;
  name: string;
  itemCode: string;
  unit: string;
  currentQuantity: number;
  avgPurchaseRate: number;
}

export default function StockAdjustmentsPage() {
  const [adjustments, setAdjustments] = useState<Adjustment[]>([]);
  const [availableItems, setAvailableItems] = useState<InventoryItemOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("All");

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    itemId: "",
    adjustmentType: "Kitchen Issue",
    quantity: 1,
    reason: "",
    adjustedDate: "",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [adjRes, itmRes] = await Promise.all([
        fetch("/api/inventory/adjustments"),
        fetch("/api/inventory/items"),
      ]);

      const adjData = await adjRes.json();
      if (adjData.success) {
        setAdjustments(adjData.adjustments || []);
      }

      const itmData = await itmRes.json();
      if (itmData.success) {
        setAvailableItems(itmData.items || []);
      }
    } catch (err) {
      console.error("Error loading adjustments data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    const first = availableItems[0];
    setFormData({
      itemId: first ? first._id : "",
      adjustmentType: "Kitchen Issue",
      quantity: 5,
      reason: "Daily student mess dinner meal preparation",
      adjustedDate: new Date().toISOString().split("T")[0],
    });
    setFormError("");
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!formData.itemId) {
      setFormError("Please select a stock item.");
      return;
    }

    if (!formData.quantity || formData.quantity <= 0) {
      setFormError("Please enter a valid quantity.");
      return;
    }

    if (!formData.reason.trim()) {
      setFormError("Please enter an explanation or reason.");
      return;
    }

    try {
      setSaving(true);
      const res = await fetch("/api/inventory/adjustments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to log adjustment.");
      }

      setShowModal(false);
      loadData();
    } catch (err: any) {
      setFormError(err.message || "An unexpected error occurred.");
    } finally {
      setSaving(false);
    }
  };

  const selectedItem = availableItems.find((i) => i._id === formData.itemId);

  const filteredAdjustments = adjustments.filter((a) => {
    const matchesSearch =
      a.itemName.toLowerCase().includes(search.toLowerCase()) ||
      (a.reason || "").toLowerCase().includes(search.toLowerCase()) ||
      a.adjustmentType.toLowerCase().includes(search.toLowerCase());

    const matchesType = filterType === "All" || a.adjustmentType === filterType;
    return matchesSearch && matchesType;
  });

  const kitchenCount = adjustments.filter((a) => a.adjustmentType === "Kitchen Issue").length;
  const damageCount = adjustments.filter((a) => a.adjustmentType === "Damage").length;
  const totalValueAdjusted = adjustments.reduce((sum, a) => sum + (a.totalCost || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-[#002147]/10 text-[#002147] rounded-xl">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-black tracking-tight">
                Stock Adjustments, Mess Issues & Wastage Log
              </h1>
              <p className="text-xs text-slate-600 mt-0.5">
                Audit trail for kitchen mess consumption, spoilage, damages, and physical stock reconciliations.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-amber-600 text-white rounded-xl text-xs font-bold hover:bg-amber-700 transition-all shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>+ Log Mess Issue / Wastage</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase">Total Audit Logs</p>
          <p className="text-2xl font-black text-black mt-1">{adjustments.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase">Mess Kitchen Issues</p>
          <p className="text-2xl font-black text-blue-700 mt-1">{kitchenCount}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase">Damage & Spoilage</p>
          <p className="text-2xl font-black text-rose-700 mt-1">{damageCount}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase">Value Issued / Adjusted</p>
          <p className="text-2xl font-black text-amber-700 mt-1">
            ₹{Math.round(totalValueAdjusted).toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by item name, reason, or type..."
            className="w-full pl-9 pr-3 py-2 text-xs font-medium border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {["All", "Kitchen Issue", "Damage", "Surplus Found", "Supplier Return"].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                filterType === t
                  ? "bg-[#002147] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Item Name</th>
                <th className="py-3 px-4">Adjustment Category</th>
                <th className="py-3 px-4 text-center">Quantity Delta</th>
                <th className="py-3 px-4">Estimated Value</th>
                <th className="py-3 px-4">Reason & Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-medium">
                    Loading adjustment audit logs...
                  </td>
                </tr>
              ) : filteredAdjustments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500 font-medium">
                    No adjustments recorded matching the criteria.
                  </td>
                </tr>
              ) : (
                filteredAdjustments.map((a) => {
                  const isPositive = a.adjustmentType === "Surplus Found" || a.adjustmentType === "in";
                  return (
                    <tr key={a._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-slate-600">
                        {a.adjustedDate || new Date(a.createdAt).toISOString().split("T")[0]}
                      </td>

                      <td className="py-3.5 px-4 font-extrabold text-black">
                        {a.itemName}
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                            a.adjustmentType === "Damage"
                              ? "bg-rose-50 text-rose-700 border border-rose-200"
                              : a.adjustmentType === "Kitchen Issue"
                              ? "bg-amber-50 text-amber-800 border border-amber-200"
                              : a.adjustmentType === "Surplus Found"
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {a.adjustmentType}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center space-x-1 font-mono font-black text-xs ${
                            isPositive ? "text-emerald-700" : "text-rose-700"
                          }`}
                        >
                          {isPositive ? (
                            <TrendingUp className="w-3.5 h-3.5" />
                          ) : (
                            <TrendingDown className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {isPositive ? `+${a.quantity}` : `-${a.quantity}`} {a.unit}
                          </span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-black text-black">
                        ₹{Math.round(a.totalCost || 0).toLocaleString("en-IN")}
                      </td>

                      <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate" title={a.reason}>
                        {a.reason || "Mess preparation"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Adjustment Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 animate-in fade-in duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <Scale className="w-5 h-5 text-amber-600" />
                <h2 className="text-base font-extrabold text-black">
                  Log Mess Issue / Stock Adjustment
                </h2>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Select Stock Item *
                </label>
                <select
                  value={formData.itemId}
                  onChange={(e) => setFormData({ ...formData, itemId: e.target.value })}
                  required
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white font-semibold"
                >
                  <option value="">-- Choose Item --</option>
                  {availableItems.map((it) => (
                    <option key={it._id} value={it._id}>
                      {it.name} (In-Stock: {it.currentQuantity} {it.unit})
                    </option>
                  ))}
                </select>
              </div>

              {selectedItem && (
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs flex items-center justify-between">
                  <span className="text-slate-600 font-semibold">Current Balance:</span>
                  <span className="font-mono font-black text-blue-700">
                    {selectedItem.currentQuantity} {selectedItem.unit}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Adjustment Type *
                  </label>
                  <select
                    value={formData.adjustmentType}
                    onChange={(e) => setFormData({ ...formData, adjustmentType: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                  >
                    <option value="Kitchen Issue">Kitchen Mess Issue (-)</option>
                    <option value="Damage">Damaged / Spoiled (-)</option>
                    <option value="Surplus Found">Surplus Found (+)</option>
                    <option value="Supplier Return">Supplier Return (-)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Quantity ({selectedItem?.unit || "Units"}) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={formData.quantity}
                    onChange={(e) =>
                      setFormData({ ...formData, quantity: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black font-bold bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Reason / Mess Preparation Note *
                </label>
                <textarea
                  rows={2}
                  required
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  placeholder="e.g. Daily hostel lunch meal ration preparation"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-1.5 bg-amber-600 text-white text-xs font-bold rounded-lg hover:bg-amber-700 transition-colors shadow-xs"
                >
                  {saving ? "Saving..." : "Log & Adjust Stock"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
