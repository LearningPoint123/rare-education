"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Printer,
  ArrowLeft,
  CheckCircle2,
  Calendar,
  Users,
  UserCheck,
  Building,
  RefreshCw,
} from "lucide-react";

export default function MarketPurchaseSlipPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  const [inspection, setInspection] = useState<any>(null);
  const [company, setCompany] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [inspRes, compRes] = await Promise.all([
          fetch(`/api/inventory/inspections/${id}`),
          fetch("/api/invoices/settings"),
        ]);
        const inspData = await inspRes.json();
        const compData = await compRes.json();

        if (inspData.success) setInspection(inspData.inspection);
        if (compData.success) setCompany(compData.settings);
      } catch (err) {
        console.error("Failed to load slip data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  if (loading) {
    return (
      <div className="py-24 text-center">
        <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" />
        <p className="text-sm font-semibold text-slate-600">Loading Market Purchase Slip...</p>
      </div>
    );
  }

  if (!inspection) {
    return (
      <div className="py-16 text-center">
        <p className="text-base font-bold text-slate-700">Inspection record not found.</p>
        <Link
          href="/admin/inventory/inspections"
          className="text-xs text-blue-600 font-semibold hover:underline mt-2 inline-block"
        >
          &larr; Back to Inspections
        </Link>
      </div>
    );
  }

  const purchaseItems = (inspection.items || []).filter(
    (it: any) => (it.approved_purchase_qty || it.suggested_purchase_qty || 0) > 0
  );

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      {/* Top Action Bar (hidden on print) */}
      <div className="print:hidden flex items-center justify-between bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
        <Link
          href="/admin/inventory/inspections"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Inspections
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print Market Purchase Slip
          </button>
        </div>
      </div>

      {/* Printable Sheet */}
      <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 shadow-sm print:shadow-none print:border-none print:p-0 print:m-0">
        {/* Slip Header */}
        <div className="border-b-2 border-slate-900 pb-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-200 p-2 flex items-center justify-center shrink-0">
              <Image
                src="/images/logo/main-logo.webp"
                alt="Rare Education Logo"
                width={80}
                height={50}
                className="object-contain"
              />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight uppercase">
                {company?.companyName || "Rare Education Consultancy Pvt Ltd"}
              </h1>
              <p className="text-xs text-slate-600 mt-0.5">
                Hostel Kitchen Store & Procurement Division
              </p>
              <p className="text-[11px] text-slate-500">
                {company?.address || "H.No.35, Near Canara Bank, PO: Khanapara, Kamrup Metro, Assam 781022"} | Ph: {company?.phone || "+919667644116"}
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <div className="inline-block bg-blue-50 text-blue-800 border border-blue-200 px-3 py-1 rounded-lg text-xs font-black uppercase tracking-wider">
              Market Purchase Slip
            </div>
            <div className="text-sm font-bold text-slate-900 mt-1.5">
              {inspection.inspection_number}
            </div>
          </div>
        </div>

        {/* Metadata Boxes */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs mb-6">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Inspection Date
            </span>
            <span className="font-bold text-slate-800">
              {new Date(inspection.inspection_date).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Hostel Strength
            </span>
            <span className="font-bold text-slate-800">
              {inspection.student_count || 80} Active Students
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Staff Inspector
            </span>
            <span className="font-bold text-slate-800">
              {inspection.inspector_name || "Hostel Warden"}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Authorization Status
            </span>
            <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Approved for Purchase
            </span>
          </div>
        </div>

        {/* Purchase Items Table */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
              Items to Purchase from Local Market / Wholesale
            </h2>
            <span className="text-xs text-slate-500 font-semibold">
              {purchaseItems.length} Required Items
            </span>
          </div>

          <table className="w-full text-left border-collapse border border-slate-300 text-xs">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-[11px] font-bold text-slate-700 uppercase">
                <th className="py-2 px-3 border-r border-slate-300 text-center w-10">#</th>
                <th className="py-2 px-3 border-r border-slate-300">Ration Item</th>
                <th className="py-2 px-3 border-r border-slate-300">Category</th>
                <th className="py-2 px-3 border-r border-slate-300 text-center w-16">Unit</th>
                <th className="py-2 px-3 border-r border-slate-300 text-center bg-emerald-50 text-emerald-900 font-extrabold w-32">
                  Purchase Qty
                </th>
                <th className="py-2 px-3 border-r border-slate-300 text-right w-24">Est. Rate</th>
                <th className="py-2 px-3 text-right w-28">Est. Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {purchaseItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-500">
                    All items have sufficient stock. No market purchases required.
                  </td>
                </tr>
              ) : (
                purchaseItems.map((item: any, idx: number) => {
                  const qty = item.approved_purchase_qty || item.suggested_purchase_qty || 0;
                  const rate = item.estimated_rate || 0;
                  const amount = item.estimated_amount || qty * rate;

                  return (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-2 px-3 border-r border-slate-300 text-center font-bold text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-300 font-bold text-slate-900">
                        {item.item_name}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-300 text-slate-600">
                        {item.category_name}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-300 text-center font-medium text-slate-600">
                        {item.unit}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-300 text-center bg-emerald-50/50 font-black text-emerald-800 text-sm">
                        {qty} {item.unit}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-300 text-right font-medium text-slate-700">
                        ₹{rate.toFixed(2)}
                      </td>
                      <td className="py-2 px-3 text-right font-bold text-slate-900 tabular-nums">
                        ₹{amount.toFixed(2)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Additional Expenses & Grand Total */}
        <div className="flex flex-col sm:flex-row justify-end mb-8">
          <div className="w-full sm:w-72 space-y-1.5 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div className="flex justify-between text-slate-600">
              <span>Groceries Subtotal:</span>
              <span className="font-semibold text-slate-800 tabular-nums">
                ₹{inspection.estimated_subtotal?.toFixed(2) || "0.00"}
              </span>
            </div>
            {inspection.gas_amount > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>LPG Gas Refill:</span>
                <span className="font-semibold text-slate-800 tabular-nums">
                  ₹{inspection.gas_amount.toFixed(2)}
                </span>
              </div>
            )}
            {inspection.extra_amount > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Extra / Misc Budget:</span>
                <span className="font-semibold text-slate-800 tabular-nums">
                  ₹{inspection.extra_amount.toFixed(2)}
                </span>
              </div>
            )}
            <div className="border-t border-slate-300 pt-1.5 flex justify-between font-black text-slate-900 text-sm">
              <span>Grand Total Budget:</span>
              <span className="text-blue-700 tabular-nums">
                ₹{inspection.grand_total_budget?.toFixed(2) || "0.00"}
              </span>
            </div>
          </div>
        </div>

        {/* Signatures */}
        <div className="grid grid-cols-2 gap-8 pt-8 border-t border-dashed border-slate-300 mt-12">
          <div className="text-center">
            <div className="h-10"></div>
            <div className="border-t border-slate-400 pt-1.5 font-bold text-slate-700 text-xs">
              Purchasing Staff / Hostel Warden
            </div>
            <div className="text-[10px] text-slate-400">Physical Stock Auditor</div>
          </div>

          <div className="text-center">
            <div className="h-10"></div>
            <div className="border-t border-slate-400 pt-1.5 font-bold text-slate-700 text-xs">
              Super Admin / Authorized Signatory
            </div>
            <div className="text-[10px] text-slate-400">Budget Approval Officer</div>
          </div>
        </div>
      </div>
    </div>
  );
}
