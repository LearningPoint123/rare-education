"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Boxes,
  Plus,
  Search,
  Download,
  AlertTriangle,
  Ban,
  TrendingUp,
  DollarSign,
  RefreshCw,
  Edit3,
  CheckCircle2,
  Package,
} from "lucide-react";

interface Item {
  _id: string;
  name: string;
  itemCode: string;
  categoryName: string;
  unit: string;
  currentQuantity: number;
  minStockAlert: number;
  avgPurchaseRate: number;
  currentStockValue: number;
  storageLocation: string;
}

export default function KitchenCurrentStockPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [stockStatusFilter, setStockStatusFilter] = useState("all");
  const [categories, setCategories] = useState<string[]>([]);

  // Quick stock edit modal state
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [newQuantity, setNewQuantity] = useState<number>(0);
  const [updating, setUpdating] = useState(false);

  const loadItems = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/inventory/items");
      const data = await res.json();
      if (data.success && Array.isArray(data.items)) {
        setItems(data.items);
        const catSet = new Set<string>();
        data.items.forEach((it: any) => {
          if (it.categoryName) catSet.add(it.categoryName);
        });
        setCategories(Array.from(catSet));
      }
    } catch (err) {
      console.error("Failed to load inventory items:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const totalItems = items.length;
  const totalStockValue = items.reduce(
    (sum, it) => sum + (it.currentStockValue || (it.currentQuantity || 0) * (it.avgPurchaseRate || 0)),
    0
  );
  const lowStockCount = items.filter(
    (it) => (it.currentQuantity || 0) > 0 && (it.currentQuantity || 0) <= (it.minStockAlert || 5)
  ).length;
  const outOfStockCount = items.filter((it) => (it.currentQuantity || 0) <= 0).length;

  const filteredItems = items.filter((it) => {
    const matchesSearch =
      !search ||
      it.name.toLowerCase().includes(search.toLowerCase()) ||
      it.itemCode.toLowerCase().includes(search.toLowerCase());

    const matchesCat = !categoryFilter || it.categoryName === categoryFilter;

    let matchesStatus = true;
    if (stockStatusFilter === "low_stock") {
      matchesStatus = (it.currentQuantity || 0) > 0 && (it.currentQuantity || 0) <= (it.minStockAlert || 5);
    } else if (stockStatusFilter === "out_of_stock") {
      matchesStatus = (it.currentQuantity || 0) <= 0;
    } else if (stockStatusFilter === "sufficient") {
      matchesStatus = (it.currentQuantity || 0) > (it.minStockAlert || 5);
    }

    return matchesSearch && matchesCat && matchesStatus;
  });

  const handleUpdateStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    setUpdating(true);
    try {
      const res = await fetch(`/api/inventory/items/${selectedItem._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentQuantity: newQuantity,
          currentStockValue: newQuantity * (selectedItem.avgPurchaseRate || 0),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSelectedItem(null);
        loadItems();
      } else {
        alert(data.error || "Failed to update stock");
      }
    } catch {
      alert("Error updating physical stock");
    } finally {
      setUpdating(false);
    }
  };

  const exportCSV = () => {
    const headers = ["Item Name", "Item Code", "Category", "Current Stock", "Unit", "Rate", "Stock Value"];
    const rows = filteredItems.map((it) => [
      `"${it.name}"`,
      `"${it.itemCode}"`,
      `"${it.categoryName}"`,
      it.currentQuantity,
      it.unit,
      it.avgPurchaseRate,
      (it.currentQuantity * it.avgPurchaseRate).toFixed(2),
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `kitchen_stock_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
              <Boxes className="w-3.5 h-3.5" />
              Kitchen Current Stock & Storage Audit
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Kitchen Current Stock Master
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time inventory of grocery, dairy, produce, and provisions available in the hostel kitchen.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold border border-slate-200 shadow-2xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            Export Stock (.csv)
          </button>
          <Link
            href="/admin/inventory/purchases/create"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            New Purchase / Inward
          </Link>
          <Link
            href="/admin/inventory/purchases"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold border border-slate-200 shadow-2xs transition-colors"
          >
            Check Inward History
          </Link>
        </div>
      </div>

      {/* 4 Modern KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="bg-white rounded-xl p-4 border-l-4 border-l-blue-600 border-y border-r border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Kitchen Items
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2">
            {totalItems}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Registered in Catalog</p>
        </div>

        <div className="bg-white rounded-xl p-4 border-l-4 border-l-emerald-600 border-y border-r border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Stock Value
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2 tabular-nums">
            ₹{totalStockValue.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Weighted Avg Valuation</p>
        </div>

        <div className="bg-white rounded-xl p-4 border-l-4 border-l-amber-500 border-y border-r border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Low Stock Alert
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-amber-700 mt-2">
            {lowStockCount}
          </h3>
          <button
            onClick={() => setStockStatusFilter("low_stock")}
            className="text-[11px] text-blue-600 font-semibold hover:underline mt-0.5 block"
          >
            Filter low stock &rarr;
          </button>
        </div>

        <div className="bg-white rounded-xl p-4 border-l-4 border-l-rose-600 border-y border-r border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Out of Stock
            </span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <Ban className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-rose-700 mt-2">
            {outOfStockCount}
          </h3>
          <button
            onClick={() => setStockStatusFilter("out_of_stock")}
            className="text-[11px] text-blue-600 font-semibold hover:underline mt-0.5 block"
          >
            Filter zero stock &rarr;
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-2xs">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative flex-1 w-full sm:w-auto">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search item name or code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={stockStatusFilter}
              onChange={(e) => setStockStatusFilter(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700"
            >
              <option value="all">All Stock Levels</option>
              <option value="sufficient">Sufficient Stock</option>
              <option value="low_stock">Low Stock Only</option>
              <option value="out_of_stock">Out of Stock Only</option>
            </select>

            <button
              onClick={() => {
                setSearch("");
                setCategoryFilter("");
                setStockStatusFilter("all");
              }}
              className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
              title="Reset"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Current Physical Kitchen Inventory
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            {filteredItems.length} Items Listed
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-2.5 px-4">Item Code</th>
                <th className="py-2.5 px-4">Item Name</th>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4 text-center">Unit</th>
                <th className="py-2.5 px-4 text-right">Current Stock</th>
                <th className="py-2.5 px-4 text-right">Avg Rate (₹)</th>
                <th className="py-2.5 px-4 text-right">Stock Valuation (₹)</th>
                <th className="py-2.5 px-4 text-center">Status</th>
                <th className="py-2.5 px-4 text-right">Audit Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-blue-600" />
                    Loading kitchen stock...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500">
                    No items match the filter criteria.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const isLow = (item.currentQuantity || 0) > 0 && (item.currentQuantity || 0) <= (item.minStockAlert || 5);
                  const isOut = (item.currentQuantity || 0) <= 0;
                  const value = (item.currentQuantity || 0) * (item.avgPurchaseRate || 0);

                  return (
                    <tr key={item._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-4 font-mono text-[11px] text-slate-500">
                        {item.itemCode}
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
                      <td className="py-2.5 px-4 text-right font-black text-slate-900 tabular-nums">
                        {item.currentQuantity} {item.unit}
                      </td>
                      <td className="py-2.5 px-4 text-right text-slate-600 tabular-nums">
                        ₹{(item.avgPurchaseRate || 0).toFixed(2)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold text-slate-900 tabular-nums">
                        ₹{value.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        {isOut ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            Out of Stock
                          </span>
                        ) : isLow ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            Low Stock
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Sufficient
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <button
                          onClick={() => {
                            setSelectedItem(item);
                            setNewQuantity(item.currentQuantity || 0);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-md transition-colors"
                        >
                          <Edit3 className="w-3 h-3" />
                          Update Stock
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Physical Stock Update Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Physical Stock Audit & Quick Correction
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter verified physical count present in the kitchen store for <strong>{selectedItem.name}</strong>.
            </p>

            <form onSubmit={handleUpdateStock} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                  Actual Physical Quantity ({selectedItem.unit})
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={newQuantity}
                  onChange={(e) => setNewQuantity(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 text-base font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:bg-white"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs transition-colors"
                >
                  {updating ? "Saving..." : "Update Verified Stock"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
