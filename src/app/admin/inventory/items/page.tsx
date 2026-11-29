"use client";

import { useState, useEffect } from "react";
import {
  Boxes,
  PackagePlus,
  Search,
  Filter,
  Plus,
  Scale,
  Edit2,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  X,
  Check,
  TrendingDown,
  Warehouse,
} from "lucide-react";

interface Item {
  _id: string;
  name: string;
  itemCode: string;
  categoryName: string;
  subcategory?: string;
  description?: string;
  unit: string;
  openingQuantity: number;
  openingStockRate: number;
  openingStockValue: number;
  minStockAlert: number;
  currentQuantity: number;
  avgPurchaseRate: number;
  currentStockValue: number;
  storageLocation: string;
  status: boolean;
}

const UNITS = [
  "KG",
  "LTR",
  "PACK",
  "BAG",
  "TIN",
  "NOS",
  "BOX",
  "GRAM",
  "CAN",
  "BOTTLE",
  "PIECE",
  "JAR",
  "BUNDLE",
  "ROLL",
];

export default function InventoryItemsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // Add / Edit Modal
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [itemSaving, setItemSaving] = useState(false);
  const [itemError, setItemError] = useState("");
  const [itemForm, setItemForm] = useState({
    name: "",
    itemCode: "",
    categoryName: "Grocery & Grains",
    subcategory: "",
    description: "",
    unit: "KG",
    openingQuantity: 0,
    openingStockRate: 0,
    minStockAlert: 10,
    currentQuantity: 0,
    avgPurchaseRate: 0,
    storageLocation: "Main Hostel Kitchen Store",
  });

  // Quick Adjustment Modal
  const [adjustingItem, setAdjustingItem] = useState<Item | null>(null);
  const [adjType, setAdjType] = useState("Kitchen Issue");
  const [adjQty, setAdjQty] = useState(1);
  const [adjReason, setAdjReason] = useState("");
  const [adjSaving, setAdjSaving] = useState(false);
  const [adjError, setAdjError] = useState("");

  const fetchItems = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (selectedCategory !== "All") params.set("category", selectedCategory);
      if (lowStockOnly) params.set("lowStock", "true");

      const res = await fetch(`/api/inventory/items?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setItems(data.items || []);
        if (data.categories && data.categories.length > 0) {
          setCategories(data.categories);
        }
      }
    } catch (err) {
      console.error("Error loading inventory items:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchItems();
    }, 250);
    return () => clearTimeout(timer);
  }, [search, selectedCategory, lowStockOnly]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setItemForm({
      name: "",
      itemCode: "",
      categoryName: categories[0] || "Grocery & Grains",
      subcategory: "",
      description: "",
      unit: "KG",
      openingQuantity: 0,
      openingStockRate: 0,
      minStockAlert: 10,
      currentQuantity: 0,
      avgPurchaseRate: 0,
      storageLocation: "Main Hostel Kitchen Store",
    });
    setItemError("");
    setShowItemModal(true);
  };

  const handleOpenEdit = (item: Item) => {
    setEditingItem(item);
    setItemForm({
      name: item.name,
      itemCode: item.itemCode,
      categoryName: item.categoryName,
      subcategory: item.subcategory || "",
      description: item.description || "",
      unit: item.unit || "KG",
      openingQuantity: item.openingQuantity,
      openingStockRate: item.openingStockRate,
      minStockAlert: item.minStockAlert,
      currentQuantity: item.currentQuantity,
      avgPurchaseRate: item.avgPurchaseRate,
      storageLocation: item.storageLocation || "Main Hostel Kitchen Store",
    });
    setItemError("");
    setShowItemModal(true);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setItemError("");

    if (!itemForm.name.trim() || !itemForm.categoryName.trim()) {
      setItemError("Item name and category are required.");
      return;
    }

    try {
      setItemSaving(true);
      const url = editingItem
        ? `/api/inventory/items/${editingItem._id}`
        : `/api/inventory/items`;
      const method = editingItem ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(itemForm),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save item.");
      }

      setShowItemModal(false);
      fetchItems();
    } catch (err: any) {
      setItemError(err.message || "An unexpected error occurred.");
    } finally {
      setItemSaving(false);
    }
  };

  const handleDeleteItem = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}?`)) return;

    try {
      const res = await fetch(`/api/inventory/items/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setItems((prev) => prev.filter((i) => i._id !== id));
      } else {
        alert(data.error || "Failed to delete item");
      }
    } catch (err) {
      console.error("Error deleting item:", err);
      alert("Error deleting item");
    }
  };

  const handleOpenAdjust = (item: Item) => {
    setAdjustingItem(item);
    setAdjType("Kitchen Issue");
    setAdjQty(1);
    setAdjReason("");
    setAdjError("");
  };

  const handleSaveAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingItem) return;
    setAdjError("");

    if (!adjQty || adjQty <= 0) {
      setAdjError("Please enter a valid quantity.");
      return;
    }

    try {
      setAdjSaving(true);
      const res = await fetch("/api/inventory/adjustments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemId: adjustingItem._id,
          adjustmentType: adjType,
          quantity: adjQty,
          reason: adjReason,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to record stock adjustment");
      }

      setAdjustingItem(null);
      fetchItems();
    } catch (err: any) {
      setAdjError(err.message || "Failed to record adjustment");
    } finally {
      setAdjSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-[#002147]/10 text-[#002147] rounded-xl">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-black tracking-tight">
                Store Inventory & Stock Master
              </h1>
              <p className="text-xs text-slate-600 mt-0.5">
                Centralized ledger of student hostel food rations, daily mess perishables, and cleaning consumables.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-[#002147] text-white rounded-xl text-xs font-bold hover:bg-[#002147]/90 transition-all shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add New Stock Item</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, SKU/item code, or subcategory..."
            className="w-full pl-9 pr-3 py-2 text-xs font-medium border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 text-xs font-bold border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
          >
            <option value="All">All Categories ({items.length})</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Low Stock Filter Toggle */}
          <button
            type="button"
            onClick={() => setLowStockOnly(!lowStockOnly)}
            className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer shrink-0 ${
              lowStockOnly
                ? "bg-amber-500 text-white shadow-xs"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Low Stock Only</span>
          </button>
        </div>
      </div>

      {/* Stock Items Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Item & Code</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-center">In-Stock Qty</th>
                <th className="py-3 px-4 text-center">Min Alert</th>
                <th className="py-3 px-4">Valuation</th>
                <th className="py-3 px-4">Storage Location</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 font-medium">
                    Loading inventory stock master...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 font-medium">
                    No items found matching the selected filters.
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const isOut = item.currentQuantity <= 0;
                  const isLow = !isOut && item.currentQuantity <= item.minStockAlert;

                  return (
                    <tr
                      key={item._id}
                      className={`hover:bg-slate-50/70 transition-colors ${
                        isOut ? "bg-rose-50/30" : isLow ? "bg-amber-50/20" : ""
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <div>
                          <p className="font-extrabold text-black">{item.name}</p>
                          <div className="flex items-center space-x-2 mt-0.5">
                            <span className="font-mono text-[10px] text-slate-500 font-bold bg-slate-100 px-1.5 py-0.5 rounded">
                              {item.itemCode}
                            </span>
                            {item.subcategory && (
                              <span className="text-[10px] text-slate-400">
                                {item.subcategory}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-slate-700">
                        {item.categoryName}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-xs font-black ${
                            isOut
                              ? "bg-rose-100 text-rose-800"
                              : isLow
                              ? "bg-amber-100 text-amber-900"
                              : "bg-emerald-50 text-emerald-800"
                          }`}
                        >
                          {item.currentQuantity} {item.unit}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center text-slate-600 font-bold">
                        {item.minStockAlert} {item.unit}
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-black text-black">
                          ₹{Math.round(item.currentStockValue || 0).toLocaleString("en-IN")}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          ₹{item.avgPurchaseRate}/{item.unit}
                        </p>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-1 text-slate-600">
                          <Warehouse className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="text-[11px] truncate max-w-xs">
                            {item.storageLocation || "Kitchen Store"}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => handleOpenAdjust(item)}
                            className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-lg text-[11px] font-bold transition-colors flex items-center space-x-1 cursor-pointer"
                            title="Quick Stock Adjustment / Mess Usage"
                          >
                            <Scale className="w-3 h-3" />
                            <span>Adjust</span>
                          </button>
                          <button
                            onClick={() => handleOpenEdit(item)}
                            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            title="Edit Item"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteItem(item._id, item.name)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete Item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Item Modal */}
      {showItemModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-xl w-full p-6 my-8 animate-in fade-in duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-base font-extrabold text-black">
                {editingItem ? "Edit Stock Item" : "Create New Inventory Item"}
              </h2>
              <button
                onClick={() => setShowItemModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {itemError && (
              <div className="mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{itemError}</span>
              </div>
            )}

            <form onSubmit={handleSaveItem} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={itemForm.name}
                    onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                    placeholder="e.g. Basmati Rice (A-Grade)"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Item Code / SKU (Auto if blank)
                  </label>
                  <input
                    type="text"
                    value={itemForm.itemCode}
                    onChange={(e) => setItemForm({ ...itemForm, itemCode: e.target.value.toUpperCase() })}
                    placeholder="e.g. ITM-RICE-01"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black font-mono bg-white uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={itemForm.categoryName}
                    onChange={(e) => setItemForm({ ...itemForm, categoryName: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Subcategory
                  </label>
                  <input
                    type="text"
                    value={itemForm.subcategory}
                    onChange={(e) => setItemForm({ ...itemForm, subcategory: e.target.value })}
                    placeholder="e.g. Grains / Dairy / Spices"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Measurement Unit *
                  </label>
                  <select
                    value={itemForm.unit}
                    onChange={(e) => setItemForm({ ...itemForm, unit: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {editingItem ? "Current Quantity" : "Opening Quantity"}
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={editingItem ? itemForm.currentQuantity : itemForm.openingQuantity}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value) || 0;
                      if (editingItem) {
                        setItemForm({ ...itemForm, currentQuantity: val });
                      } else {
                        setItemForm({ ...itemForm, openingQuantity: val, currentQuantity: val });
                      }
                    }}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black font-bold bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Rate per {itemForm.unit} (₹)
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={editingItem ? itemForm.avgPurchaseRate : itemForm.openingStockRate}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value) || 0;
                      if (editingItem) {
                        setItemForm({ ...itemForm, avgPurchaseRate: val });
                      } else {
                        setItemForm({ ...itemForm, openingStockRate: val, avgPurchaseRate: val });
                      }
                    }}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black font-bold bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Min Stock Reorder Alert ({itemForm.unit})
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={itemForm.minStockAlert}
                    onChange={(e) =>
                      setItemForm({ ...itemForm, minStockAlert: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black font-bold bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Storage Location / Shelf
                  </label>
                  <input
                    type="text"
                    value={itemForm.storageLocation}
                    onChange={(e) => setItemForm({ ...itemForm, storageLocation: e.target.value })}
                    placeholder="e.g. Dry Grocery Shelf 2 / Cold Refrigerator"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Item Description / Notes
                </label>
                <textarea
                  rows={2}
                  value={itemForm.description}
                  onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                  placeholder="Notes, brand preference, package sizes..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowItemModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={itemSaving}
                  className="px-5 py-2 bg-[#002147] text-white text-xs font-bold rounded-xl hover:bg-[#002147]/90 transition-colors shadow-xs cursor-pointer flex items-center space-x-1.5"
                >
                  {itemSaving ? (
                    <span>Saving item...</span>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{editingItem ? "Update Item" : "Create Item"}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Adjustment Modal */}
      {adjustingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 animate-in fade-in duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <Scale className="w-4 h-4 text-amber-600" />
                <h2 className="text-sm font-extrabold text-black">Record Stock Adjustment</h2>
              </div>
              <button
                onClick={() => setAdjustingItem(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
              <p className="font-extrabold text-black text-xs">{adjustingItem.name}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Current In-Stock:{" "}
                <span className="font-bold text-blue-700 font-mono">
                  {adjustingItem.currentQuantity} {adjustingItem.unit}
                </span>
              </p>
            </div>

            {adjError && (
              <div className="mt-3 p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{adjError}</span>
              </div>
            )}

            <form onSubmit={handleSaveAdjustment} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Adjustment Type
                </label>
                <select
                  value={adjType}
                  onChange={(e) => setAdjType(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                >
                  <option value="Kitchen Issue">Kitchen Issue / Student Mess Use (-)</option>
                  <option value="Damage">Damaged / Expired / Spoiled (-)</option>
                  <option value="Physical Count">Physical Stock Count Reconciliation</option>
                  <option value="Surplus Found">Surplus Found (+)</option>
                  <option value="Supplier Return">Supplier Return (-)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Quantity ({adjustingItem.unit})
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={adjQty}
                  onChange={(e) => setAdjQty(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black font-bold bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Reason / Mess Preparation Note
                </label>
                <input
                  type="text"
                  value={adjReason}
                  onChange={(e) => setAdjReason(e.target.value)}
                  placeholder="e.g. Daily dinner curry preparation / physical audit"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAdjustingItem(null)}
                  className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adjSaving}
                  className="px-4 py-1.5 bg-[#002147] text-white text-xs font-bold rounded-lg hover:bg-[#002147]/90 transition-colors shadow-xs"
                >
                  {adjSaving ? "Saving..." : "Apply Adjustment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
