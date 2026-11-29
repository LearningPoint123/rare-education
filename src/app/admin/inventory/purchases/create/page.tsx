"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Truck,
  Plus,
  Trash2,
  Save,
  Calendar,
  Building,
  CheckCircle2,
} from "lucide-react";

interface LineItem {
  id: string;
  itemId: string;
  itemName: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  taxPercent: number;
  totalPrice: number;
}

export default function NewPurchasePage() {
  const router = useRouter();
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [inventoryItems, setInventoryItems] = useState<any[]>([]);
  const [supplierId, setSupplierId] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [paymentMode, setPaymentMode] = useState("Credit / Due");
  const [paymentStatus, setPaymentStatus] = useState("Pending");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<LineItem[]>([
    {
      id: "1",
      itemId: "",
      itemName: "",
      unit: "KG",
      quantity: 1,
      unitPrice: 0,
      taxPercent: 0,
      totalPrice: 0,
    },
  ]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadData() {
      setPurchaseDate((prev) => prev || new Date().toISOString().slice(0, 10));
      try {
        const [supRes, itemRes] = await Promise.all([
          fetch("/api/inventory/suppliers"),
          fetch("/api/inventory/items"),
        ]);
        const supData = await supRes.json();
        const itemData = await itemRes.json();
        if (supData.success) setSuppliers(supData.suppliers || []);
        if (itemData.success) setInventoryItems(itemData.items || []);
      } catch (err) {
        console.error("Failed to load purchase prerequisites:", err);
      }
    }
    loadData();
  }, []);

  const handleItemSelect = (index: number, selectedItemId: string) => {
    const selected = inventoryItems.find((it) => it._id === selectedItemId);
    setItems((prev) =>
      prev.map((it, idx) => {
        if (idx === index) {
          const rate = selected?.avgPurchaseRate || selected?.openingStockRate || 0;
          const qty = it.quantity || 1;
          const total = qty * rate;
          return {
            ...it,
            itemId: selectedItemId,
            itemName: selected?.name || "",
            unit: selected?.unit || "KG",
            unitPrice: rate,
            totalPrice: total,
          };
        }
        return it;
      })
    );
  };

  const handleQuantityChange = (index: number, qty: number) => {
    setItems((prev) =>
      prev.map((it, idx) => {
        if (idx === index) {
          const q = Math.max(0, qty);
          const total = q * it.unitPrice;
          return { ...it, quantity: q, totalPrice: total };
        }
        return it;
      })
    );
  };

  const handlePriceChange = (index: number, price: number) => {
    setItems((prev) =>
      prev.map((it, idx) => {
        if (idx === index) {
          const p = Math.max(0, price);
          const total = it.quantity * p;
          return { ...it, unitPrice: p, totalPrice: total };
        }
        return it;
      })
    );
  };

  const addLineItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        itemId: "",
        itemName: "",
        unit: "KG",
        quantity: 1,
        unitPrice: 0,
        taxPercent: 0,
        totalPrice: 0,
      },
    ]);
  };

  const removeLineItem = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const subtotal = items.reduce((sum, it) => sum + (it.totalPrice || 0), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierId) {
      alert("Please select a wholesale supplier");
      return;
    }
    const selectedSupplier = suppliers.find((s) => s._id === supplierId);

    setSubmitting(true);
    try {
      const payload = {
        supplierId,
        supplierName: selectedSupplier?.name || "Wholesale Supplier",
        invoiceNumber: invoiceNumber || `INW-${Date.now().toString().slice(-6)}`,
        purchaseDate,
        paymentMode,
        paymentStatus,
        notes,
        totalAmount: subtotal,
        paidAmount: paymentStatus === "Paid" ? subtotal : 0,
        items: items.map((it) => ({
          itemId: it.itemId || undefined,
          itemName: it.itemName,
          unit: it.unit,
          quantity: it.quantity,
          unitPrice: it.unitPrice,
          totalPrice: it.totalPrice,
        })),
      };

      const res = await fetch("/api/inventory/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        router.push("/admin/inventory/purchases");
      } else {
        alert(data.error || "Failed to save inward purchase");
      }
    } catch {
      alert("Error saving inward purchase");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              href="/admin/inventory/purchases"
              className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              New Inward Purchase Entry
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Record wholesale stock receipt into kitchen storage and update vendor billing ledger.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/inventory/purchases"
            className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            form="purchaseForm"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
          >
            <Save className="w-4 h-4" />
            {submitting ? "Saving Inward..." : "Save Purchase & Update Stock"}
          </button>
        </div>
      </div>

      <form id="purchaseForm" onSubmit={handleSubmit} className="space-y-5">
        {/* Supplier & Bill Metadata Card */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                Wholesale Supplier *
              </label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium focus:outline-hidden focus:bg-white"
                required
              >
                <option value="">Select Supplier</option>
                {suppliers.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                Supplier Bill / Invoice #
              </label>
              <input
                type="text"
                placeholder="e.g. BILL-98234"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                Inward Date *
              </label>
              <input
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                Payment Status
              </label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium focus:outline-hidden focus:bg-white"
              >
                <option value="Pending">Pending / Credit</option>
                <option value="Paid">Fully Paid</option>
                <option value="Partial">Partially Paid</option>
              </select>
            </div>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Purchased Items & Received Quantities
            </h2>
            <button
              type="button"
              onClick={addLineItem}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-semibold transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Item Row
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-2.5 px-3 text-center w-10">#</th>
                  <th className="py-2.5 px-3">Inventory Item *</th>
                  <th className="py-2.5 px-3 text-center w-20">Unit</th>
                  <th className="py-2.5 px-3 text-right w-28">Received Qty *</th>
                  <th className="py-2.5 px-3 text-right w-28">Unit Rate (₹) *</th>
                  <th className="py-2.5 px-3 text-right w-32">Total Price (₹)</th>
                  <th className="py-2.5 px-3 text-center w-12"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {items.map((row, idx) => (
                  <tr key={row.id}>
                    <td className="py-2.5 px-3 text-center font-bold text-slate-400">
                      {idx + 1}
                    </td>
                    <td className="py-2 px-3">
                      <select
                        value={row.itemId}
                        onChange={(e) => handleItemSelect(idx, e.target.value)}
                        className="w-full px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-semibold focus:outline-hidden focus:bg-white"
                        required
                      >
                        <option value="">Select Item from Catalog</option>
                        {inventoryItems.map((it) => (
                          <option key={it._id} value={it._id}>
                            {it.name} ({it.unit})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2 px-3 text-center font-semibold text-slate-600">
                      {row.unit}
                    </td>
                    <td className="py-2 px-3 text-right">
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={row.quantity}
                        onChange={(e) =>
                          handleQuantityChange(idx, parseFloat(e.target.value) || 0)
                        }
                        className="w-24 px-2 py-1 text-right font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:bg-white text-xs"
                        required
                      />
                    </td>
                    <td className="py-2 px-3 text-right">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={row.unitPrice}
                        onChange={(e) =>
                          handlePriceChange(idx, parseFloat(e.target.value) || 0)
                        }
                        className="w-24 px-2 py-1 text-right font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:bg-white text-xs"
                        required
                      />
                    </td>
                    <td className="py-2.5 px-3 text-right font-black text-slate-900 tabular-nums">
                      ₹{row.totalPrice.toFixed(2)}
                    </td>
                    <td className="py-2 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => removeLineItem(idx)}
                        disabled={items.length <= 1}
                        className="p-1 text-slate-400 hover:text-rose-600 disabled:opacity-30 rounded-md transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
            <div className="w-1/2">
              <input
                type="text"
                placeholder="Remarks / Vehicle no / Delivery notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
              />
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500 font-semibold mr-3">Grand Total:</span>
              <span className="text-lg font-black text-slate-900 tabular-nums">
                ₹{subtotal.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
