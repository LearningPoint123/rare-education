"use client";

import { useState, useEffect } from "react";
import {
  Truck,
  Plus,
  Search,
  Calendar,
  Building2,
  FileText,
  DollarSign,
  AlertCircle,
  X,
  Check,
  Eye,
  Trash2,
} from "lucide-react";

interface PurchaseItem {
  itemId: string;
  itemName: string;
  unit: string;
  quantity: number;
  rate: number;
  total: number;
}

interface PurchaseEntry {
  _id: string;
  purchaseNumber: string;
  supplierId?: string;
  supplierName: string;
  invoiceNumber: string;
  purchaseDate: string;
  items: PurchaseItem[];
  subtotal: number;
  taxAmount: number;
  grandTotal: number;
  paymentStatus: "Paid" | "Unpaid" | "Partial";
  notes?: string;
  createdAt: string;
}

interface Supplier {
  _id: string;
  name: string;
  contactPerson?: string;
  phone: string;
}

interface InventoryItemOption {
  _id: string;
  name: string;
  itemCode: string;
  unit: string;
  avgPurchaseRate: number;
}

export default function PurchasesPage() {
  const [purchases, setPurchases] = useState<PurchaseEntry[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [availableItems, setAvailableItems] = useState<InventoryItemOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewingPurchase, setViewingPurchase] = useState<PurchaseEntry | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Inward Purchase Form
  const [formData, setFormData] = useState({
    supplierName: "",
    supplierId: "",
    invoiceNumber: "",
    purchaseDate: "",
    taxAmount: 0,
    paymentStatus: "Paid" as const,
    notes: "",
    items: [
      {
        itemId: "",
        itemName: "",
        unit: "KG",
        quantity: 10,
        rate: 50,
        total: 500,
      },
    ],
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [purRes, supRes, itmRes] = await Promise.all([
        fetch(`/api/inventory/purchases?search=${encodeURIComponent(search)}`),
        fetch("/api/inventory/suppliers"),
        fetch("/api/inventory/items"),
      ]);

      const purData = await purRes.json();
      if (purData.success) setPurchases(purData.purchases || []);

      const supData = await supRes.json();
      if (supData.success) setSuppliers(supData.suppliers || []);

      const itmData = await itmRes.json();
      if (itmData.success) setAvailableItems(itmData.items || []);
    } catch (err) {
      console.error("Error loading purchases data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const handleOpenAdd = () => {
    const firstSupplier = suppliers[0];
    const firstItem = availableItems[0];

    setFormData({
      supplierName: firstSupplier ? firstSupplier.name : "",
      supplierId: firstSupplier ? firstSupplier._id : "",
      invoiceNumber: `BILL-${Date.now().toString().slice(-5)}`,
      purchaseDate: new Date().toISOString().split("T")[0],
      taxAmount: 0,
      paymentStatus: "Paid",
      notes: "Hostel mess weekly ration inward",
      items: [
        {
          itemId: firstItem ? firstItem._id : "",
          itemName: firstItem ? firstItem.name : "Rice",
          unit: firstItem ? firstItem.unit : "KG",
          quantity: 25,
          rate: firstItem ? firstItem.avgPurchaseRate || 65 : 65,
          total: (firstItem ? firstItem.avgPurchaseRate || 65 : 65) * 25,
        },
      ],
    });
    setFormError("");
    setShowAddModal(true);
  };

  const handleSupplierChange = (supName: string) => {
    const found = suppliers.find((s) => s.name === supName);
    setFormData((prev) => ({
      ...prev,
      supplierName: supName,
      supplierId: found ? found._id : "",
    }));
  };

  const handleItemSelect = (index: number, itemId: string) => {
    const found = availableItems.find((i) => i._id === itemId);
    if (!found) return;

    setFormData((prev) => {
      const updated = [...prev.items];
      const rate = found.avgPurchaseRate || updated[index].rate || 0;
      const qty = updated[index].quantity || 1;
      updated[index] = {
        ...updated[index],
        itemId: found._id,
        itemName: found.name,
        unit: found.unit,
        rate,
        total: Math.round(qty * rate * 100) / 100,
      };
      return { ...prev, items: updated };
    });
  };

  const handleItemFieldChange = (index: number, field: "quantity" | "rate", value: number) => {
    setFormData((prev) => {
      const updated = [...prev.items];
      const current = { ...updated[index], [field]: value };
      current.total = Math.round((current.quantity || 0) * (current.rate || 0) * 100) / 100;
      updated[index] = current;
      return { ...prev, items: updated };
    });
  };

  const handleAddItemRow = () => {
    const firstItem = availableItems[0];
    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          itemId: firstItem ? firstItem._id : "",
          itemName: firstItem ? firstItem.name : "",
          unit: firstItem ? firstItem.unit : "KG",
          quantity: 10,
          rate: firstItem ? firstItem.avgPurchaseRate || 50 : 50,
          total: (firstItem ? firstItem.avgPurchaseRate || 50 : 50) * 10,
        },
      ],
    }));
  };

  const handleRemoveItemRow = (index: number) => {
    if (formData.items.length <= 1) return;
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const subtotal = formData.items.reduce((sum, it) => sum + (it.total || 0), 0);
  const grandTotal = subtotal + (formData.taxAmount || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!formData.supplierName.trim()) {
      setFormError("Please select or enter a supplier.");
      return;
    }

    if (formData.items.length === 0) {
      setFormError("At least one purchase item is required.");
      return;
    }

    try {
      setSaving(true);
      const res = await fetch("/api/inventory/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to record purchase.");
      }

      setShowAddModal(false);
      loadData();
    } catch (err: any) {
      setFormError(err.message || "An unexpected error occurred.");
    } finally {
      setSaving(false);
    }
  };

  const totalSpend = purchases.reduce((sum, p) => sum + (p.grandTotal || 0), 0);
  const paidCount = purchases.filter((p) => p.paymentStatus === "Paid").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-[#002147]/10 text-[#002147] rounded-xl">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-black tracking-tight">
                Purchases & Stock Inward Log
              </h1>
              <p className="text-xs text-slate-600 mt-0.5">
                Vendor deliveries, wholesale ration purchases, and automated stock level increments.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-emerald-700 text-white rounded-xl text-xs font-bold hover:bg-emerald-800 transition-all shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>+ Record Inward Delivery</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase">Total Inward Orders</p>
          <p className="text-2xl font-black text-black mt-1">{purchases.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase">Total Purchase Spend</p>
          <p className="text-2xl font-black text-emerald-700 mt-1">
            ₹{Math.round(totalSpend).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase">Paid Invoices</p>
          <p className="text-2xl font-black text-blue-700 mt-1">{paidCount}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase">Active Suppliers</p>
          <p className="text-2xl font-black text-amber-700 mt-1">{suppliers.length}</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by PO number, vendor name, or bill number..."
            className="w-full pl-9 pr-3 py-2 text-xs font-medium border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
          />
        </div>
      </div>

      {/* Purchases Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">PO & Date</th>
                <th className="py-3 px-4">Wholesale Supplier</th>
                <th className="py-3 px-4">Vendor Bill #</th>
                <th className="py-3 px-4">Items Received</th>
                <th className="py-3 px-4">Bill Amount</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 font-medium">
                    Loading inward purchases...
                  </td>
                </tr>
              ) : purchases.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 font-medium">
                    No inward purchases recorded yet. Click &quot;+ Record Inward Delivery&quot; to log vendor receipts.
                  </td>
                </tr>
              ) : (
                purchases.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-mono font-bold text-black">{p.purchaseNumber}</p>
                      <p className="text-[11px] text-slate-500 flex items-center space-x-1 mt-0.5">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>{p.purchaseDate}</span>
                      </p>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-2">
                        <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="font-bold text-black">{p.supplierName}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-slate-600 font-semibold">
                      {p.invoiceNumber}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {p.items?.map((it, idx) => (
                          <span
                            key={idx}
                            className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800"
                          >
                            {it.itemName} ({it.quantity} {it.unit})
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-black text-black">
                        ₹{Math.round(p.grandTotal || 0).toLocaleString("en-IN")}
                      </p>
                      {p.taxAmount > 0 && (
                        <p className="text-[10px] text-slate-400">
                          (incl. ₹{p.taxAmount} GST)
                        </p>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          p.paymentStatus === "Paid"
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : p.paymentStatus === "Partial"
                            ? "bg-amber-50 text-amber-800 border border-amber-200"
                            : "bg-rose-50 text-rose-800 border border-rose-200"
                        }`}
                      >
                        {p.paymentStatus}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setViewingPurchase(p)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-[#002147] hover:text-white text-slate-800 rounded-lg text-[11px] font-bold transition-colors inline-flex items-center space-x-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Inward Purchase Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-2xl w-full p-6 my-8 animate-in fade-in duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <Truck className="w-5 h-5 text-emerald-700" />
                <h2 className="text-base font-extrabold text-black">
                  Record Vendor Delivery / Inward Purchase
                </h2>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Wholesale Supplier *
                  </label>
                  <select
                    value={formData.supplierName}
                    onChange={(e) => handleSupplierChange(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white font-semibold"
                  >
                    <option value="">-- Choose Vendor --</option>
                    {suppliers.map((s) => (
                      <option key={s._id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Vendor Bill / Challan No *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.invoiceNumber}
                    onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black font-mono bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Delivery Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.purchaseDate}
                    onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                  />
                </div>
              </div>

              {/* Dynamic Line Items */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Inward Stock Line Items (Auto-increments stock)
                  </label>
                  <button
                    type="button"
                    onClick={handleAddItemRow}
                    className="text-xs font-bold text-blue-700 hover:text-blue-900 flex items-center space-x-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Add Another Item</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {formData.items.map((it, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-xl items-center text-xs"
                    >
                      <div className="col-span-5">
                        <select
                          value={it.itemId}
                          onChange={(e) => handleItemSelect(idx, e.target.value)}
                          className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-black font-semibold"
                        >
                          <option value="">Select Stock Item...</option>
                          {availableItems.map((ai) => (
                            <option key={ai._id} value={ai._id}>
                              {ai.name} ({ai.unit})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-span-2">
                        <input
                          type="number"
                          step="any"
                          placeholder="Qty"
                          value={it.quantity}
                          onChange={(e) =>
                            handleItemFieldChange(idx, "quantity", parseFloat(e.target.value) || 0)
                          }
                          className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-black font-bold text-center"
                        />
                      </div>

                      <div className="col-span-1 text-slate-500 font-bold text-center">
                        {it.unit}
                      </div>

                      <div className="col-span-2">
                        <input
                          type="number"
                          step="any"
                          placeholder="Rate ₹"
                          value={it.rate}
                          onChange={(e) =>
                            handleItemFieldChange(idx, "rate", parseFloat(e.target.value) || 0)
                          }
                          className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-black font-bold text-center"
                        />
                      </div>

                      <div className="col-span-2 flex items-center justify-between">
                        <span className="font-black text-black">
                          ₹{Math.round(it.total).toLocaleString("en-IN")}
                        </span>
                        {formData.items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveItemRow(idx)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial Totals */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div className="text-xs text-slate-600">
                  <span>Subtotal: </span>
                  <span className="font-bold text-black font-mono">₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex items-center space-x-2 text-xs">
                  <span className="text-slate-600">Tax/Freight (₹):</span>
                  <input
                    type="number"
                    step="any"
                    value={formData.taxAmount}
                    onChange={(e) =>
                      setFormData({ ...formData, taxAmount: parseFloat(e.target.value) || 0 })
                    }
                    className="w-20 px-2 py-1 text-xs border border-slate-300 rounded bg-white text-black font-bold"
                  />
                </div>
                <div className="text-sm font-black text-emerald-800">
                  Grand Total: ₹{grandTotal.toLocaleString("en-IN")}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Payment Status
                  </label>
                  <select
                    value={formData.paymentStatus}
                    onChange={(e) =>
                      setFormData({ ...formData, paymentStatus: e.target.value as any })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                  >
                    <option value="Paid">Fully Paid (Cleared)</option>
                    <option value="Unpaid">Unpaid (Vendor Credit)</option>
                    <option value="Partial">Partial Advance Paid</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Notes</label>
                  <input
                    type="text"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="e.g. Received at kitchen store room A"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-emerald-700 text-white text-xs font-bold rounded-xl hover:bg-emerald-800 transition-colors shadow-xs cursor-pointer flex items-center space-x-1.5"
                >
                  {saving ? (
                    <span>Updating stock...</span>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Confirm & Increment Stock</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Purchase Modal */}
      {viewingPurchase && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6 animate-in fade-in duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base font-extrabold text-black">
                  Inward Delivery: {viewingPurchase.purchaseNumber}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Supplier: {viewingPurchase.supplierName} • {viewingPurchase.purchaseDate}
                </p>
              </div>
              <button
                onClick={() => setViewingPurchase(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-2">
              <p className="text-xs font-bold text-slate-700">Delivered Line Items:</p>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden text-xs">
                {viewingPurchase.items?.map((it, i) => (
                  <div key={i} className="p-2.5 flex items-center justify-between bg-slate-50/50">
                    <div>
                      <p className="font-extrabold text-black">{it.itemName}</p>
                      <p className="text-[11px] text-slate-500">
                        {it.quantity} {it.unit} @ ₹{it.rate}/{it.unit}
                      </p>
                    </div>
                    <p className="font-black text-black">₹{it.total.toLocaleString("en-IN")}</p>
                  </div>
                ))}
              </div>

              <div className="p-3 bg-slate-100 rounded-xl flex items-center justify-between text-xs font-bold">
                <span>Grand Total:</span>
                <span className="text-sm font-black text-emerald-800">
                  ₹{viewingPurchase.grandTotal.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                onClick={() => setViewingPurchase(null)}
                className="px-4 py-2 bg-slate-800 text-white text-xs font-bold rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
