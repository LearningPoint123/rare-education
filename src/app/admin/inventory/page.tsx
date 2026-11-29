"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Boxes,
  PackagePlus,
  Truck,
  Building2,
  Scale,
  AlertTriangle,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  RefreshCw,
  Clock,
  Layers,
  CheckCircle2,
} from "lucide-react";

interface Stats {
  totalItems: number;
  totalStockValue: number;
  lowStockCount: number;
  outOfStockCount: number;
}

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

interface Purchase {
  _id: string;
  purchaseNumber: string;
  supplierName: string;
  purchaseDate: string;
  grandTotal: number;
  totalAmount?: number;
  paymentStatus: string;
  items: Array<{ itemName: string; quantity: number; unit: string; rate: number }>;
}

interface Adjustment {
  _id: string;
  itemCode: string;
  itemName: string;
  adjustmentType: string;
  quantity: number;
  unit: string;
  reason: string;
  createdAt: string;
}

export default function InventoryDashboardPage() {
  const [stats, setStats] = useState<Stats>({
    totalItems: 0,
    totalStockValue: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
  });
  const [lowStockItems, setLowStockItems] = useState<Item[]>([]);
  const [recentPurchases, setRecentPurchases] = useState<Purchase[]>([]);
  const [recentAdjustments, setRecentAdjustments] = useState<Adjustment[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const [itemsRes, purchasesRes, adjustmentsRes] = await Promise.all([
        fetch("/api/inventory/items"),
        fetch("/api/inventory/purchases"),
        fetch("/api/inventory/adjustments"),
      ]);

      const itemsData = await itemsRes.json();
      if (itemsData.success) {
        setStats(itemsData.stats);
        setCategories(itemsData.categories || []);
        // Get items that have quantity <= minStockAlert
        const lows = (itemsData.items || []).filter(
          (it: Item) => it.currentQuantity <= it.minStockAlert
        );
        setLowStockItems(lows);
      }

      const purchasesData = await purchasesRes.json();
      if (purchasesData.success) {
        setRecentPurchases((purchasesData.purchases || []).slice(0, 5));
      }

      const adjustmentsData = await adjustmentsRes.json();
      if (adjustmentsData.success) {
        setRecentAdjustments((adjustmentsData.adjustments || []).slice(0, 5));
      }
    } catch (err) {
      console.error("Error loading inventory dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-[#002147]/10 text-[#002147] rounded-xl">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-black tracking-tight">
                Hostel & Kitchen Store Inventory
              </h1>
              <p className="text-xs text-slate-600 mt-0.5">
                Centralized stock control for Indian mess rations, daily groceries, dairy supplies & kitchen consumables.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            title="Refresh Stock Data"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <Link
            href="/admin/inventory/items"
            className="inline-flex items-center space-x-1.5 px-3.5 py-2.5 bg-[#002147] text-white rounded-xl text-xs font-bold hover:bg-[#002147]/90 transition-all shadow-xs"
          >
            <PackagePlus className="w-4 h-4" />
            <span>Manage Stock</span>
          </Link>
          <Link
            href="/admin/inventory/purchases"
            className="inline-flex items-center space-x-1.5 px-3.5 py-2.5 bg-emerald-700 text-white rounded-xl text-xs font-bold hover:bg-emerald-800 transition-all shadow-xs"
          >
            <Truck className="w-4 h-4" />
            <span>+ Inward Bill</span>
          </Link>
        </div>
      </div>

      {/* KPI 4 Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Stock Valuation */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Valuation
            </span>
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-black">
              ₹{stats.totalStockValue.toLocaleString("en-IN")}
            </p>
            <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
              Current store asset valuation
            </p>
          </div>
        </div>

        {/* Total SKUs */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Stock Items
            </span>
            <div className="p-2 bg-blue-50 text-blue-700 rounded-xl">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-black">{stats.totalItems}</p>
            <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
              Active categorized items
            </p>
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">
              Low Stock Warnings
            </span>
            <div className="p-2 bg-amber-50 text-amber-700 rounded-xl">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-amber-700">{stats.lowStockCount}</p>
            <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
              Items at or below reorder limit
            </p>
          </div>
        </div>

        {/* Out of Stock */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-700 uppercase tracking-wider">
              Out of Stock
            </span>
            <div className="p-2 bg-rose-50 text-rose-700 rounded-xl">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-rose-700">{stats.outOfStockCount}</p>
            <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
              Immediate vendor order needed
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid: Low Stock Alert Table + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Low Stock Warnings */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <h2 className="text-sm font-extrabold text-black uppercase tracking-wider">
                Critical Reorder & Low Stock Alerts
              </h2>
            </div>
            <Link
              href="/admin/inventory/items?lowStock=true"
              className="text-xs font-bold text-blue-600 hover:text-blue-800"
            >
              View all ({lowStockItems.length})
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-600 uppercase">
                  <th className="py-2.5 px-4">Item Name</th>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-4 text-center">Current Qty</th>
                  <th className="py-2.5 px-4 text-center">Min Alert</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {lowStockItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500 font-medium">
                      All inventory stock levels are healthy! No low stock warnings.
                    </td>
                  </tr>
                ) : (
                  lowStockItems.map((item) => (
                    <tr key={item._id} className="hover:bg-amber-50/40 transition-colors">
                      <td className="py-3 px-4">
                        <p className="font-extrabold text-black">{item.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono">{item.itemCode}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-medium">
                        {item.categoryName}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-block px-2 py-0.5 rounded text-xs font-black bg-rose-100 text-rose-800">
                          {item.currentQuantity} {item.unit}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center text-slate-600 font-bold">
                        {item.minStockAlert} {item.unit}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          href="/admin/inventory/purchases"
                          className="inline-flex items-center space-x-1 px-2.5 py-1 bg-amber-100 text-amber-900 hover:bg-amber-200 rounded-lg text-[11px] font-bold transition-colors"
                        >
                          <Truck className="w-3 h-3" />
                          <span>Reorder</span>
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 1 Col: Quick Links & Category Breakdown */}
        <div className="space-y-6">
          {/* Quick Action Navigation */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <h2 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
              Hostel Store Shortcuts
            </h2>

            <div className="grid grid-cols-1 gap-2">
              <Link
                href="/admin/inventory/items"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-[#002147] text-slate-800 hover:text-white transition-all group border border-slate-200"
              >
                <div className="flex items-center space-x-2.5">
                  <PackagePlus className="w-4 h-4 text-[#002147] group-hover:text-white" />
                  <span className="text-xs font-bold">Master Stock Directory</span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-white" />
              </Link>

              <Link
                href="/admin/inventory/purchases"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-emerald-700 text-slate-800 hover:text-white transition-all group border border-slate-200"
              >
                <div className="flex items-center space-x-2.5">
                  <Truck className="w-4 h-4 text-emerald-700 group-hover:text-white" />
                  <span className="text-xs font-bold">Record Inward Purchases</span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-white" />
              </Link>

              <Link
                href="/admin/inventory/adjustments"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-amber-700 text-slate-800 hover:text-white transition-all group border border-slate-200"
              >
                <div className="flex items-center space-x-2.5">
                  <Scale className="w-4 h-4 text-amber-700 group-hover:text-white" />
                  <span className="text-xs font-bold">Log Kitchen Consumption / Wastage</span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-white" />
              </Link>

              <Link
                href="/admin/inventory/suppliers"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-blue-700 text-slate-800 hover:text-white transition-all group border border-slate-200"
              >
                <div className="flex items-center space-x-2.5">
                  <Building2 className="w-4 h-4 text-blue-700 group-hover:text-white" />
                  <span className="text-xs font-bold">Wholesale Vendor Directory</span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-white" />
              </Link>
            </div>
          </div>

          {/* Categories Pill list */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <h2 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-3">
              Ration & Stock Categories
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <Link
                  key={cat}
                  href={`/admin/inventory/items?category=${encodeURIComponent(cat)}`}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition-colors"
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 2 Feeds: Recent Purchases & Recent Stock Adjustments */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent Inward Purchases */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
            <div className="flex items-center space-x-2">
              <Truck className="w-4 h-4 text-emerald-600" />
              <h2 className="text-xs font-extrabold text-black uppercase tracking-wider">
                Recent Inward Deliveries
              </h2>
            </div>
            <Link
              href="/admin/inventory/purchases"
              className="text-xs font-bold text-blue-600 hover:text-blue-800"
            >
              View all
            </Link>
          </div>

          <div className="space-y-2.5">
            {recentPurchases.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No inward deliveries recorded yet.
              </p>
            ) : (
              recentPurchases.map((p) => (
                <div
                  key={p._id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                >
                  <div>
                    <p className="font-extrabold text-black">{p.supplierName}</p>
                    <p className="text-[10px] text-slate-500 font-mono">
                      {p.purchaseNumber} • {p.purchaseDate}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-emerald-700">
                      ₹{(p.grandTotal ?? p.totalAmount ?? 0).toLocaleString("en-IN")}
                    </p>
                    <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-200 text-slate-700">
                      {p.paymentStatus}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Stock Adjustments */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
            <div className="flex items-center space-x-2">
              <Scale className="w-4 h-4 text-amber-600" />
              <h2 className="text-xs font-extrabold text-black uppercase tracking-wider">
                Recent Mess Consumption & Wastage
              </h2>
            </div>
            <Link
              href="/admin/inventory/adjustments"
              className="text-xs font-bold text-blue-600 hover:text-blue-800"
            >
              View all
            </Link>
          </div>

          <div className="space-y-2.5">
            {recentAdjustments.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No stock adjustments logged yet.
              </p>
            ) : (
              recentAdjustments.map((a) => (
                <div
                  key={a._id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                >
                  <div>
                    <p className="font-extrabold text-black">{a.itemName}</p>
                    <p className="text-[10px] text-slate-500">
                      Reason: <span className="font-medium">{a.reason || "Mess issue"}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                        a.adjustmentType === "Damage" || a.adjustmentType === "Kitchen Issue"
                          ? "bg-rose-50 text-rose-700"
                          : "bg-blue-50 text-blue-700"
                      }`}
                    >
                      {a.quantity > 0 ? `+${a.quantity}` : a.quantity} {a.unit}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
