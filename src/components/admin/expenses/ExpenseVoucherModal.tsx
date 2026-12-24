"use client";

import { useEffect, useState } from "react";
import { X, Printer, CheckCircle2, ExternalLink } from "lucide-react";
import { numberToIndianWords } from "@/lib/numberToWords";

export interface ExpenseItem {
  _id: string;
  voucherNumber: string;
  title: string;
  category: string;
  branch: string;
  vendorName: string;
  vendorPhone?: string;
  billNumber?: string;
  amount: number;
  gstAmount: number;
  totalAmount: number;
  currency: "INR" | "USD";
  expenseDate: string;
  paymentMode: string;
  paymentStatus: "Paid" | "Pending" | "Partially Paid" | "Reimbursement Due";
  paidAmount: number;
  dueDate?: string;
  referenceNo?: string;
  approvalStatus: "Approved" | "Pending Approval" | "Rejected";
  approvedBy?: string;
  rejectionReason?: string;
  paidBy: string;
  paidByEmployeeId?: string | null;
  receiptUrl?: string;
  isRecurring: boolean;
  recurringFrequency: "" | "Monthly" | "Quarterly" | "Yearly";
  notes?: string;
  createdBy: string;
  createdAt?: string;
}

interface CompanyInfo {
  companyName: string;
  gstin: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email: string;
  logoPath?: string;
  signatoryTitle?: string;
  signatoryName?: string;
}

interface ExpenseVoucherModalProps {
  expense: ExpenseItem | null;
  onClose: () => void;
}

export default function ExpenseVoucherModal({
  expense,
  onClose,
}: ExpenseVoucherModalProps) {
  const [company, setCompany] = useState<CompanyInfo>({
    companyName: "Rare Education Consultancy Pvt Ltd",
    gstin: "18AAKCR9508Q1ZV",
    address: "H.No.35, Near Canara Bank, PO: Khanapara, PS: Dispur",
    city: "Kamrup Metro",
    state: "Assam",
    pincode: "781022",
    phone: "+919667644116",
    email: "info@rareeducation.in",
    logoPath: "/images/logo/main-logo.webp",
    signatoryTitle: "Authorized Signatory",
    signatoryName: "Director",
  });

  useEffect(() => {
    fetch("/api/invoices/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          setCompany((prev) => ({ ...prev, ...data.settings }));
        }
      })
      .catch(() => {});
  }, []);

  if (!expense) return null;

  const sym = expense.currency === "USD" ? "$" : "₹";
  const balanceDue = Math.max(0, expense.totalAmount - (expense.paidAmount || 0));

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto print:bg-white print:p-0 print:static">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden border border-slate-200 my-auto print:shadow-none print:border-0 print:rounded-none print:max-w-none">
        {/* Modal Header (hidden in print) */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white print:hidden">
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-1 rounded-md bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold">
              {expense.voucherNumber}
            </span>
            <h3 className="text-sm font-semibold">Official Payment Voucher</h3>
          </div>
          <div className="flex items-center gap-2">
            {expense.receiptUrl && (
              <a
                href={expense.receiptUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>View Bill</span>
              </a>
            )}
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Voucher</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Voucher Sheet */}
        <div className="p-6 sm:p-8 space-y-6 bg-white text-slate-900">
          {/* Company Letterhead */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b-2 border-slate-900">
            <div className="space-y-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={company.logoPath || "/images/logo/main-logo.webp"}
                alt={company.companyName}
                className="h-10 w-auto object-contain mb-2"
              />
              <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
                {company.companyName}
              </h2>
              <p className="text-xs text-slate-600 max-w-md leading-relaxed">
                {company.address}, {company.city}, {company.state} - {company.pincode}
              </p>
              <p className="text-xs text-slate-600">
                Phone: {company.phone} • Email: {company.email}
                {company.gstin ? ` • GSTIN: ${company.gstin}` : ""}
              </p>
            </div>
            <div className="sm:text-right space-y-1 shrink-0">
              <span className="inline-block px-3 py-1 rounded bg-slate-900 text-white text-xs font-bold tracking-widest uppercase">
                PAYMENT VOUCHER
              </span>
              <p className="text-sm font-bold text-slate-900 mt-2">
                Voucher No: <span className="font-mono text-rose-700">{expense.voucherNumber}</span>
              </p>
              <p className="text-xs text-slate-600">
                Date: <strong className="text-slate-900">{expense.expenseDate}</strong>
              </p>
              <p className="text-xs text-slate-600">
                Branch: <strong className="text-slate-900">{expense.branch}</strong>
              </p>
            </div>
          </div>

          {/* Payee & Payment Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 rounded-xl p-4 border border-slate-200">
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Paid To / Vendor Details
              </p>
              <p className="text-sm font-bold text-slate-900">
                {expense.vendorName || "General Office Vendor"}
              </p>
              {expense.vendorPhone && (
                <p className="text-xs text-slate-600">Phone: {expense.vendorPhone}</p>
              )}
              {expense.billNumber && (
                <p className="text-xs text-slate-600">
                  Vendor Bill / Invoice #: <strong className="font-mono">{expense.billNumber}</strong>
                </p>
              )}
            </div>
            <div className="space-y-1.5 sm:text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Payment Details
              </p>
              <p className="text-xs text-slate-700">
                Mode: <strong className="text-slate-900">{expense.paymentMode}</strong>
              </p>
              <p className="text-xs text-slate-700">
                Status: <strong className="text-slate-900">{expense.paymentStatus}</strong>
              </p>
              {expense.referenceNo && (
                <p className="text-xs text-slate-700">
                  Ref / UTR: <strong className="font-mono text-slate-900">{expense.referenceNo}</strong>
                </p>
              )}
              <p className="text-xs text-slate-700">
                Paid By: <strong className="text-slate-900">{expense.paidBy}</strong>
              </p>
            </div>
          </div>

          {/* Line Item Table */}
          <div className="border border-slate-300 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-white">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Expense Head / Category</th>
                  <th className="py-2.5 px-4 font-semibold">Particulars / Description</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Amount ({expense.currency})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="py-3.5 px-4 font-semibold text-slate-800 align-top">
                    {expense.category}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">
                    <p className="font-semibold text-slate-900">{expense.title}</p>
                    {expense.notes && (
                      <p className="text-[11px] text-slate-500 mt-1">{expense.notes}</p>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900 align-top">
                    {sym}
                    {expense.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </td>
                </tr>
                {expense.gstAmount > 0 && (
                  <tr className="bg-slate-50/70">
                    <td colSpan={2} className="py-2 px-4 text-right font-medium text-slate-600">
                      GST / Taxes
                    </td>
                    <td className="py-2 px-4 text-right font-mono font-semibold text-slate-900">
                      {sym}
                      {expense.gstAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                )}
                <tr className="bg-slate-100 font-bold text-sm">
                  <td colSpan={2} className="py-3 px-4 text-right text-slate-900">
                    Total Voucher Amount
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-slate-950">
                    {sym}
                    {expense.totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </td>
                </tr>
                {balanceDue > 0 && (
                  <tr className="bg-amber-50 text-xs">
                    <td colSpan={2} className="py-2 px-4 text-right font-semibold text-amber-800">
                      Paid: {sym}
                      {(expense.paidAmount || 0).toLocaleString("en-IN")} • Balance Due
                    </td>
                    <td className="py-2 px-4 text-right font-mono font-bold text-amber-900">
                      {sym}
                      {balanceDue.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Amount in Words */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p className="text-xs text-slate-700">
              <span className="font-bold text-slate-900">Amount in Words: </span>
              {expense.currency === "INR"
                ? numberToIndianWords(expense.totalAmount)
                : `USD ${expense.totalAmount.toFixed(2)} Only`}
            </p>
            {expense.approvalStatus === "Approved" && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Approved by {expense.approvedBy || "Admin"}
              </span>
            )}
          </div>

          {/* Signatures */}
          <div className="grid grid-cols-3 gap-6 pt-10 text-center text-xs">
            <div className="space-y-1">
              <div className="border-t border-slate-400 pt-2 font-semibold text-slate-800">
                Prepared By
              </div>
              <p className="text-[11px] text-slate-500">{expense.createdBy || "Accounts"}</p>
            </div>
            <div className="space-y-1">
              <div className="border-t border-slate-400 pt-2 font-semibold text-slate-800">
                Approved By
              </div>
              <p className="text-[11px] text-slate-500">
                {expense.approvedBy || company.signatoryName || "Authorized Signatory"}
              </p>
            </div>
            <div className="space-y-1">
              <div className="border-t border-slate-400 pt-2 font-semibold text-slate-800">
                Receiver&apos;s Signature
              </div>
              <p className="text-[11px] text-slate-500">{expense.vendorName || "Payee"}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
