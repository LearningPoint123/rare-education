"use client";

import { useState, useEffect } from "react";
import {
  X,
  Upload,
  Loader2,
  Receipt,
  CheckCircle2,
  Trash2,
  ExternalLink,
} from "lucide-react";
import type { ExpenseItem } from "./ExpenseVoucherModal";

export const EXPENSE_CATEGORIES = [
  "Tea, Snacks & Hospitality",
  "Office Rent & Lease",
  "Electricity & Utilities",
  "Internet & Telecom",
  "Office Supplies & Stationery",
  "Travel & Conveyance",
  "Marketing & Ads",
  "Printing & Brochures",
  "Repairs & Maintenance",
  "Software, IT & Hosting",
  "Courier & Documentation",
  "Miscellaneous",
];

export const PAYMENT_MODES = [
  "Cash",
  "UPI",
  "Bank Transfer (NEFT/IMPS)",
  "Debit/Credit Card",
  "Cheque",
];

interface ExpenseFormModalProps {
  open: boolean;
  editingExpense: ExpenseItem | null;
  currentUserName: string;
  onClose: () => void;
  onSaved: () => void;
}

export default function ExpenseFormModal({
  open,
  editingExpense,
  currentUserName,
  onClose,
  onSaved,
}: ExpenseFormModalProps) {
  const todayStr = new Date().toISOString().split("T")[0];

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState(todayStr);
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [vendorName, setVendorName] = useState("");
  const [paidBy, setPaidBy] = useState(currentUserName || "Admin");
  const [receiptUrl, setReceiptUrl] = useState("");
  const [notes, setNotes] = useState("");

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!open) return;
    setErrorMsg("");
    if (editingExpense) {
      setTitle(editingExpense.title || "");
      setAmount(String(editingExpense.totalAmount ?? editingExpense.amount ?? ""));
      setExpenseDate(editingExpense.expenseDate || todayStr);
      setCategory(editingExpense.category || EXPENSE_CATEGORIES[0]);
      setPaymentMode(
        PAYMENT_MODES.includes(editingExpense.paymentMode)
          ? editingExpense.paymentMode
          : "Cash"
      );
      setVendorName(editingExpense.vendorName || "");
      setPaidBy(editingExpense.paidBy || currentUserName || "Admin");
      setReceiptUrl(editingExpense.receiptUrl || "");
      setNotes(editingExpense.notes || "");
    } else {
      setTitle("");
      setAmount("");
      setExpenseDate(todayStr);
      setCategory(EXPENSE_CATEGORIES[0]);
      setPaymentMode("Cash");
      setVendorName("");
      setPaidBy(currentUserName || "Admin");
      setReceiptUrl("");
      setNotes("");
    }
  }, [open, editingExpense, currentUserName, todayStr]);

  if (!open) return null;

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "office_expenses");
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success && (data.url || data.secure_url)) {
        setReceiptUrl(data.url || data.secure_url);
      } else {
        setErrorMsg(data.error || "Failed to upload bill");
      }
    } catch {
      setErrorMsg("Error uploading bill");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const numAmount = Math.max(0, Number(amount) || 0);
    if (!title.trim()) {
      setErrorMsg("Please enter expense name / item.");
      return;
    }
    if (numAmount <= 0) {
      setErrorMsg("Please enter a valid amount greater than 0.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...(editingExpense ? { id: editingExpense._id } : {}),
        title: title.trim(),
        amount: numAmount,
        gstAmount: 0,
        currency: "INR",
        expenseDate,
        category,
        paymentMode,
        paymentStatus: "Paid",
        paidAmount: numAmount,
        approvalStatus: "Approved",
        vendorName: vendorName.trim(),
        paidBy: paidBy.trim() || currentUserName || "Admin",
        receiptUrl,
        notes: notes.trim(),
      };

      const res = await fetch("/api/admin/expenses", {
        method: editingExpense ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        onSaved();
        onClose();
      } else {
        setErrorMsg(data.error || "Could not save expense");
      }
    } catch {
      setErrorMsg("Network error while saving expense");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-slate-200 overflow-hidden my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#002147] text-white">
          <div className="flex items-center gap-2.5">
            <Receipt className="w-5 h-5 text-rose-400" />
            <h3 className="text-sm font-bold">
              {editingExpense ? `Edit Expense (${editingExpense.voucherNumber})` : "Add Office Expense"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Expense Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Tea & Snacks, Electricity Bill, Office Rent, Stationery..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Amount (₹) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Payment Mode
              </label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {PAYMENT_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Paid To / Shop (Optional)
              </label>
              <input
                type="text"
                value={vendorName}
                onChange={(e) => setVendorName(e.target.value)}
                placeholder="Shop / Person name"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Paid By (Optional)
              </label>
              <input
                type="text"
                value={paidBy}
                onChange={(e) => setPaidBy(e.target.value)}
                placeholder="Who paid?"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Optional Bill Photo */}
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer">
              {uploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5 text-blue-600" />
                  <span>{receiptUrl ? "Change Bill Photo" : "Attach Bill Photo (Optional)"}</span>
                </>
              )}
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={handleReceiptUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>

            {receiptUrl && (
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <a
                  href={receiptUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-800 font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <span>View</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  type="button"
                  onClick={() => setReceiptUrl("")}
                  className="text-rose-500 hover:text-rose-700 cursor-pointer ml-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any short remark..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || uploading}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{editingExpense ? "Update Expense" : "Save Expense"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
