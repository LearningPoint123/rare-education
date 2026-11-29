"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Users,
  Search,
  Save,
  Printer,
  ClipboardCheck,
  CheckCircle,
  AlertTriangle,
  Info,
  DollarSign,
  Flame,
  PlusCircle,
} from "lucide-react";

interface ItemRow {
  _id: string;
  name: string;
  categoryName: string;
  unit: string;
  required_qty: number;
  current_system_stock: number;
  actual_kitchen_stock: number;
  difference: number;
  suggested_purchase: number;
  estimated_rate: number;
  estimated_amount: number;
  staff_remarks: string;
}

export default function NewInspectionPage() {
  const router = useRouter();
  const [activeStudents, setActiveStudents] = useState(80);
  const [inspectionDate, setInspectionDate] = useState("");
  const [inspectorName, setInspectorName] = useState("Hostel Warden");
  const [items, setItems] = useState<ItemRow[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [gasAmount, setGasAmount] = useState(0);
  const [extraAmount, setExtraAmount] = useState(0);
  const [previousBalance, setPreviousBalance] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRationItems() {
      setInspectionDate((prev) => prev || new Date().toISOString().slice(0, 10));
      try {
        const res = await fetch("/api/inventory/items");
        const data = await res.json();
        if (data.success && Array.isArray(data.items)) {
          const catSet = new Set<string>();
          const mapped: ItemRow[] = data.items.map((it: any) => {
            if (it.categoryName) catSet.add(it.categoryName);
            const reqQty = Number(it.baseRationQty || it.minStockAlert || 10);
            const sysStock = Number(it.currentQuantity || 0);
            const actual = 0;
            const diff = Number((actual - reqQty).toFixed(2));
            const suggested = Math.max(0, Number((reqQty - actual).toFixed(2)));
            const rate = Number(it.avgPurchaseRate || it.openingStockRate || 0);
            const amount = Number((suggested * rate).toFixed(2));

            return {
              _id: it._id,
              name: it.name,
              categoryName: it.categoryName || "Grocery & Grains",
              unit: it.unit || "KG",
              required_qty: reqQty,
              current_system_stock: sysStock,
              actual_kitchen_stock: actual,
              difference: diff,
              suggested_purchase: suggested,
              estimated_rate: rate,
              estimated_amount: amount,
              staff_remarks: "",
            };
          });
          setItems(mapped);
          setCategories(Array.from(catSet));
        }

        const settingsRes = await fetch("/api/invoices/settings");
        const settingsData = await settingsRes.json();
        if (settingsData.settings?.hostelActiveStudents) {
          setActiveStudents(settingsData.settings.hostelActiveStudents);
        }
      } catch (err) {
        console.error("Failed to load inventory ration items:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchRationItems();
  }, []);

  const handleStockChange = (id: string, actualVal: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item._id === id) {
          const actual = Math.max(0, Number(actualVal) || 0);
          const diff = Number((actual - item.required_qty).toFixed(2));
          const suggested = Math.max(0, Number((item.required_qty - actual).toFixed(2)));
          const amount = Number((suggested * item.estimated_rate).toFixed(2));
          return {
            ...item,
            actual_kitchen_stock: actual,
            difference: diff,
            suggested_purchase: suggested,
            estimated_amount: amount,
          };
        }
        return item;
      })
    );
  };

  const handleRateChange = (id: string, rateVal: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item._id === id) {
          const rate = Math.max(0, Number(rateVal) || 0);
          const amount = Number((item.suggested_purchase * rate).toFixed(2));
          return {
            ...item,
            estimated_rate: rate,
            estimated_amount: amount,
          };
        }
        return item;
      })
    );
  };

  const handleRemarksChange = (id: string, remarks: string) => {
    setItems((prev) =>
      prev.map((item) => (item._id === id ? { ...item, staff_remarks: remarks } : item))
    );
  };

  const estimatedSubtotal = items.reduce((sum, item) => sum + item.estimated_amount, 0);
  const grandTotalBudget = Number(
    (estimatedSubtotal + Number(gasAmount || 0) + Number(extraAmount || 0) + Number(previousBalance || 0)).toFixed(2)
  );

  const handleSubmit = async (action: "save_draft" | "submit" | "generate_slip") => {
    setSubmitting(true);
    try {
      const payload = {
        inspection_date: inspectionDate,
        inspector_name: inspectorName,
        student_count: activeStudents,
        base_student_count: activeStudents,
        action: action === "generate_slip" ? "approve" : action,
        gas_amount: gasAmount,
        extra_amount: extraAmount,
        previous_balance_amount: previousBalance,
        grand_total_budget: grandTotalBudget,
        items: items.map((it) => ({
          item_id: it._id,
          item_name: it.name,
          category_name: it.categoryName,
          unit: it.unit,
          required_qty: it.required_qty,
          current_system_stock: it.current_system_stock,
          actual_kitchen_stock: it.actual_kitchen_stock,
          suggested_purchase_qty: it.suggested_purchase,
          approved_purchase_qty: it.suggested_purchase,
          estimated_rate: it.estimated_rate,
          estimated_amount: it.estimated_amount,
          staff_remarks: it.staff_remarks,
        })),
      };

      const res = await fetch("/api/inventory/inspections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success && data.inspection?._id) {
        if (action === "generate_slip") {
          router.push(`/admin/inventory/inspections/${data.inspection._id}/slip`);
        } else {
          router.push("/admin/inventory/inspections");
        }
      } else {
        alert(data.error || "Failed to save inspection");
      }
    } catch {
      alert("Error saving kitchen inspection");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      !search || item.name.toLowerCase().includes(search.toLowerCase());
    const matchesCat =
      !categoryFilter ||
      item.categoryName.toLowerCase() === categoryFilter.toLowerCase();
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-5">
      {/* Top Breadcrumb & Header */}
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
              New Kitchen Stock Inspection
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Record physical stock present in kitchen storage to auto-calculate market purchase needs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/inventory/inspections"
            className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold transition-colors"
          >
            Cancel
          </Link>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit("save_draft")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            Save Draft
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit("generate_slip")}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            Direct Generate Market Slip
          </button>
        </div>
      </div>

      {/* Student Count & Quota Info Banner */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Current Active Students
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-extrabold text-slate-900">{activeStudents}</span>
                <span className="text-xs text-slate-500 font-medium">Students in Hostel</span>
              </div>
            </div>
          </div>

          <div className="border-t md:border-t-0 md:border-l border-slate-200 pt-3 md:pt-0 md:pl-4">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
              Direct Quota Formula
            </span>
            <p className="text-[11px] text-slate-500 mt-1">
              Purchase Need = <code className="bg-slate-100 px-1 py-0.5 rounded text-blue-600 font-semibold">Weekly Quota - Actual Kitchen Stock</code>
            </p>
          </div>

          <div className="border-t md:border-t-0 md:border-l border-slate-200 pt-3 md:pt-0 md:pl-4 flex flex-col justify-center">
            <p className="text-[11px] text-slate-500">
              Weekly quotas are benchmarked by Super Admin.
            </p>
            <Link
              href="/admin/inventory/inspections/ration-config"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline mt-0.5"
            >
              Configure Ration Benchmarks &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Date & Inspector Card */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
              Inspection Date *
            </label>
            <input
              type="date"
              value={inspectionDate}
              onChange={(e) => setInspectionDate(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
              Inspector / Warden Name
            </label>
            <input
              type="text"
              value={inspectorName}
              onChange={(e) => setInspectorName(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
              Filter Items by Category
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Search item..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500"
              />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700"
              >
                <option value="">All</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Ration Items Stock Sheet Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Kitchen Ration Items Stock Sheet
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Enter physical remaining stock in kitchen storage. Market purchase suggestions calculate automatically.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            {filteredItems.length} Items in Sheet
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-2.5 px-3 text-center">#</th>
                <th className="py-2.5 px-3">Ration Item</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3 text-center">Unit</th>
                <th className="py-2.5 px-3 text-right text-blue-600">Weekly Quota</th>
                <th className="py-2.5 px-3 text-right">System Stock</th>
                <th className="py-2.5 px-3 text-center bg-amber-50/60 text-amber-800">
                  Actual Kitchen Stock *
                </th>
                <th className="py-2.5 px-3 text-right">Difference</th>
                <th className="py-2.5 px-3 text-right text-emerald-600">Suggested Purchase</th>
                <th className="py-2.5 px-3 text-right">Est. Rate (₹)</th>
                <th className="py-2.5 px-3 text-right text-blue-600">Est. Amount (₹)</th>
                <th className="py-2.5 px-3">Staff Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={12} className="py-12 text-center text-slate-400">
                    Loading ration items...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={12} className="py-8 text-center text-slate-500">
                    No items match the search criteria.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item, idx) => (
                  <tr key={item._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-3 text-center font-bold text-slate-400">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      {item.name}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded text-[11px] bg-slate-100 text-slate-600 font-medium border border-slate-200">
                        {item.categoryName}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center font-semibold text-slate-600">
                      {item.unit}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-blue-600 tabular-nums">
                      {item.required_qty} {item.unit}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-500 tabular-nums">
                      {item.current_system_stock}
                    </td>
                    <td className="py-2 px-3 text-center bg-amber-50/40">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.actual_kitchen_stock || ""}
                        placeholder="0.00"
                        onChange={(e) => handleStockChange(item._id, parseFloat(e.target.value) || 0)}
                        className="w-24 px-2.5 py-1 text-center font-bold text-slate-900 bg-white border border-amber-300 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-blue-500 shadow-2xs text-xs"
                      />
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-bold tabular-nums ${
                        item.difference < 0 ? "text-rose-600" : "text-emerald-600"
                      }`}
                    >
                      {item.difference > 0 ? `+${item.difference}` : item.difference}
                    </td>
                    <td className="py-2.5 px-3 text-right font-extrabold text-emerald-600 tabular-nums">
                      {item.suggested_purchase} <span className="text-[10px] text-slate-400 font-normal">{item.unit}</span>
                    </td>
                    <td className="py-2 px-3 text-right">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.estimated_rate || ""}
                        placeholder="0.00"
                        onChange={(e) => handleRateChange(item._id, parseFloat(e.target.value) || 0)}
                        className="w-20 px-2 py-1 text-right font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:bg-white text-xs"
                      />
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-slate-900 tabular-nums">
                      ₹{item.estimated_amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        placeholder="e.g. good, low, spoiled..."
                        value={item.staff_remarks}
                        onChange={(e) => handleRemarksChange(item._id, e.target.value)}
                        className="w-full px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:bg-white text-slate-700"
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Budget Summary & Other Kitchen Expenses Card */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs">
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-emerald-600" />
          <span>Procurement Budget & Additional Kitchen Expenses</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Groceries Subtotal
            </span>
            <div className="text-xl font-extrabold text-slate-900 mt-1 tabular-nums">
              ₹{estimatedSubtotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </div>
            <span className="text-[11px] text-slate-400">Sum of suggested purchase items</span>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              LPG Commercial Gas (₹)
            </label>
            <input
              type="number"
              min="0"
              value={gasAmount || ""}
              placeholder="0.00"
              onChange={(e) => setGasAmount(parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 text-sm font-bold bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-500 focus:bg-white tabular-nums"
            />
            <span className="text-[11px] text-slate-400 mt-0.5 block">Cylinder refill expense</span>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1 flex items-center gap-1">
              <PlusCircle className="w-3.5 h-3.5 text-blue-500" />
              Extra / Misc Purchases (₹)
            </label>
            <input
              type="number"
              min="0"
              value={extraAmount || ""}
              placeholder="0.00"
              onChange={(e) => setExtraAmount(parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 text-sm font-bold bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-500 focus:bg-white tabular-nums"
            />
            <span className="text-[11px] text-slate-400 mt-0.5 block">Spices, cleaning supplies, etc.</span>
          </div>

          <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200">
            <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider block">
              Grand Total Budget
            </span>
            <div className="text-2xl font-black text-blue-700 mt-1 tabular-nums">
              ₹{grandTotalBudget.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </div>
            <span className="text-[11px] text-blue-600/80">Approved purchase limit</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-slate-200">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit("save_draft")}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
          >
            Save Draft
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit("submit")}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
          >
            Submit for Super Admin Approval
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit("generate_slip")}
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            Direct Generate & Print Slip
          </button>
        </div>
      </div>
    </div>
  );
}
