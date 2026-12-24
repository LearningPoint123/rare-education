"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  FileText,
  Plus,
  Trash2,
  Check,
  Send,
  Building2,
  Calendar,
  CreditCard,
  Percent,
  Receipt,
  GraduationCap,
  Scale,
  DollarSign,
  ClipboardList,
  Layers,
  ArrowLeft,
  X,
  UserPlus,
  QrCode,
  ShieldCheck,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { numberToIndianRupees } from "@/lib/numberToWords";

type DocType = "tax_invoice" | "fee_receipt" | "voucher" | "money_receipt" | "estimate";

interface LineItem {
  id: string;
  itemName: string;
  description: string;
  hsnSac: string;
  quantity: number;
  unit: string;
  rate: number;
  discountPercent: number;
  discountAmount: number;
  taxableValue: number;
  gstRate: number;
  cgstRate: number;
  cgstAmount: number;
  sgstRate: number;
  sgstAmount: number;
  igstRate: number;
  igstAmount: number;
  totalAmount: number;
}

interface CustomerOption {
  _id: string;
  name: string;
  companyName?: string;
  gstin?: string;
  email?: string;
  phone: string;
  billingAddress: string;
  city: string;
  state: string;
  stateCode: string;
  pincode?: string;
}

const INDIAN_STATES = [
  { code: "18", name: "Assam" },
  { code: "07", name: "Delhi" },
  { code: "09", name: "Uttar Pradesh" },
  { code: "10", name: "Bihar" },
  { code: "19", name: "West Bengal" },
  { code: "27", name: "Maharashtra" },
  { code: "29", name: "Karnataka" },
  { code: "08", name: "Rajasthan" },
  { code: "03", name: "Punjab" },
  { code: "06", name: "Haryana" },
  { code: "23", name: "Madhya Pradesh" },
  { code: "24", name: "Gujarat" },
  { code: "33", name: "Tamil Nadu" },
  { code: "36", name: "Telangana" },
  { code: "01", name: "Jammu & Kashmir" },
  { code: "02", name: "Himachal Pradesh" },
  { code: "05", name: "Uttarakhand" },
  { code: "12", name: "Arunachal Pradesh" },
  { code: "13", name: "Nagaland" },
  { code: "14", name: "Manipur" },
  { code: "15", name: "Mizoram" },
  { code: "16", name: "Tripura" },
  { code: "17", name: "Meghalaya" },
];

export default function CreateInvoicePage() {
  const router = useRouter();

  // Active Document Tab Type
  const [docType, setDocType] = useState<DocType>("tax_invoice");

  // Company Settings
  const [company, setCompany] = useState({
    companyName: "Rare Education Consultancy Pvt Ltd",
    gstin: "18AAKCR9508Q1ZV",
    address: "H.No.35, Near Canara Bank, PO: Khanapara, PS: Dispur",
    city: "Kamrup Metro",
    state: "Assam",
    stateCode: "18",
    pincode: "781022",
    phone: "+919667644116",
    email: "info@rareeducation.in",
    bankName: "ICICI Bank",
    bankAccountName: "Rare Education Consultancy Pvt Ltd",
    bankAccountNo: "070705002637",
    bankIfsc: "ICIC0000707",
    bankBranch: "Nagaon",
    bankUpiId: "070705002637@icici",
  });

  // Customer List for Dropdown
  const [customers, setCustomers] = useState<CustomerOption[]>([]);
  const [showQuickCustomerModal, setShowQuickCustomerModal] = useState(false);
  const [quickCustomerSaving, setQuickCustomerSaving] = useState(false);
  const [quickCust, setQuickCust] = useState({
    name: "",
    companyName: "",
    gstin: "",
    phone: "",
    email: "",
    billingAddress: "",
    city: "New Delhi",
    state: "Delhi",
    stateCode: "07",
    pincode: "110025",
  });

  // Main Form Data
  const [formData, setFormData] = useState({
    customerId: "",
    customerName: "SHAFAYAT HUSSAIN",
    customerCompany: "",
    customerGstin: "07ABPPH7022M3ZA",
    customerPhone: "9560961649",
    customerEmail: "shafayat@example.com",
    customerAddress: "649/12, Okhla, Zakir Nagar, New Delhi",
    customerCity: "New Delhi",
    customerState: "Delhi",
    customerStateCode: "07",
    customerPincode: "110025",
    invoiceDate: "",
    dueDate: "",
    referenceNo: "RARE/2026/089",
    courseName: "MBBS in Uzbekistan (Samarkand State)",
    targetCountry: "Uzbekistan",
    paymentMode: "Bank Transfer / NEFT",
    paymentReference: "",
    placeOfSupply: "Delhi (07)",
    showBankDetails: true,
    termsAndConditions:
      "1. Payment must be made on or before the due date.\n2. All fees paid are subject to Rare Education consultancy terms & agreements.\n3. Cheques/Transfers are subject to realization.",
    signatoryName: "Rahul / Director",
    signatoryTitle: "Authorized Signatory",
  });

  // Dynamic Line Items
  const [items, setItems] = useState<LineItem[]>([
    {
      id: "1",
      itemName: "Overseas University Processing & Documentation Fee",
      description: "Official Admission Letter & Ministry Approval Charges for Samarkand State Medical University",
      hsnSac: "9992",
      quantity: 1,
      unit: "Service",
      rate: 100000,
      discountPercent: 0,
      discountAmount: 0,
      taxableValue: 100000,
      gstRate: 18,
      cgstRate: 0,
      cgstAmount: 0,
      sgstRate: 0,
      sgstAmount: 0,
      igstRate: 18,
      igstAmount: 18000,
      totalAmount: 118000,
    },
  ]);

  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Load Company & Customers
  useEffect(() => {
    async function init() {
      try {
        const [cRes, custRes] = await Promise.all([
          fetch("/api/invoices/settings"),
          fetch("/api/invoices/customers"),
        ]);
        const cData = await cRes.json();
        if (cData.success && cData.setting) {
          setCompany((prev) => ({ ...prev, ...cData.setting }));
        }
        const custData = await custRes.json();
        if (custData.success && custData.customers) {
          setCustomers(custData.customers);
        }
        setFormData((prev) => ({
          ...prev,
          invoiceDate: prev.invoiceDate || new Date().toISOString().split("T")[0],
          dueDate: prev.dueDate || new Date(Date.now() + 15 * 86400000).toISOString().split("T")[0],
        }));
      } catch (err) {
        console.error("Failed to load create invoice metadata:", err);
      }
    }
    init();
  }, []);

  // When DocType changes, adjust default GST
  const handleDocTypeChange = (newType: DocType) => {
    setDocType(newType);
    if (newType === "fee_receipt" || newType === "voucher" || newType === "money_receipt") {
      // 0% GST for receipts / vouchers
      setItems((prev) =>
        prev.map((it) => ({
          ...it,
          gstRate: 0,
          cgstRate: 0,
          cgstAmount: 0,
          sgstRate: 0,
          sgstAmount: 0,
          igstRate: 0,
          igstAmount: 0,
          totalAmount: it.taxableValue,
        }))
      );
    } else {
      // 18% standard GST for tax invoice / estimate
      setItems((prev) =>
        prev.map((it) => calculateItemRow(it, 18, formData.customerStateCode, company.stateCode))
      );
    }
  };

  // Customer Select from dropdown
  const handleSelectCustomer = (customerId: string) => {
    const found = customers.find((c) => c._id === customerId);
    if (!found) return;

    setFormData((prev) => ({
      ...prev,
      customerId: found._id,
      customerName: found.name,
      customerCompany: found.companyName || "",
      customerGstin: found.gstin || "",
      customerPhone: found.phone,
      customerEmail: found.email || "",
      customerAddress: found.billingAddress,
      customerCity: found.city,
      customerState: found.state,
      customerStateCode: found.stateCode,
      customerPincode: found.pincode || "",
      placeOfSupply: `${found.state} (${found.stateCode})`,
    }));

    // Recalculate tax for all items based on state code
    const isInterState = found.stateCode !== company.stateCode;
    setItems((prev) =>
      prev.map((item) =>
        calculateItemRow(
          item,
          docType === "fee_receipt" || docType === "voucher" || docType === "money_receipt" ? 0 : item.gstRate,
          found.stateCode,
          company.stateCode
        )
      )
    );
  };

  // State Change handler
  const handleStateChange = (stateName: string) => {
    const found = INDIAN_STATES.find((s) => s.name === stateName);
    const code = found ? found.code : "07";
    setFormData((prev) => ({
      ...prev,
      customerState: stateName,
      customerStateCode: code,
      placeOfSupply: `${stateName} (${code})`,
    }));

    setItems((prev) =>
      prev.map((item) =>
        calculateItemRow(
          item,
          docType === "fee_receipt" || docType === "voucher" || docType === "money_receipt" ? 0 : item.gstRate,
          code,
          company.stateCode
        )
      )
    );
  };

  // Item calculation helper
  function calculateItemRow(
    item: LineItem,
    gstRate: number,
    custStateCode: string,
    compStateCode: string
  ): LineItem {
    const qty = Number(item.quantity) || 0;
    const rate = Number(item.rate) || 0;
    const gross = qty * rate;

    const discPercent = Number(item.discountPercent) || 0;
    const discAmount = Math.round((gross * discPercent) / 100 * 100) / 100;
    const taxable = Math.max(0, gross - discAmount);

    const isIntraState = custStateCode === compStateCode;

    let cgstRate = 0;
    let cgstAmount = 0;
    let sgstRate = 0;
    let sgstAmount = 0;
    let igstRate = 0;
    let igstAmount = 0;

    if (gstRate > 0) {
      if (isIntraState) {
        cgstRate = gstRate / 2;
        sgstRate = gstRate / 2;
        cgstAmount = Math.round((taxable * cgstRate) / 100 * 100) / 100;
        sgstAmount = Math.round((taxable * sgstRate) / 100 * 100) / 100;
      } else {
        igstRate = gstRate;
        igstAmount = Math.round((taxable * igstRate) / 100 * 100) / 100;
      }
    }

    const totalAmount = Math.round((taxable + cgstAmount + sgstAmount + igstAmount) * 100) / 100;

    return {
      ...item,
      discountAmount: discAmount,
      taxableValue: taxable,
      gstRate,
      cgstRate,
      cgstAmount,
      sgstRate,
      sgstAmount,
      igstRate,
      igstAmount,
      totalAmount,
    };
  }

  // Update item field
  const handleItemChange = (index: number, field: string, value: any) => {
    setItems((prev) => {
      const updated = [...prev];
      const cur = { ...updated[index], [field]: value };
      const recalculated = calculateItemRow(
        cur,
        cur.gstRate,
        formData.customerStateCode,
        company.stateCode
      );
      updated[index] = recalculated;
      return updated;
    });
  };

  const handleAddItem = () => {
    const newItem: LineItem = {
      id: Date.now().toString(),
      itemName: "Hostel & University Registration Fee",
      description: "University administrative enrollment fee",
      hsnSac: "9992",
      quantity: 1,
      unit: "Service",
      rate: 50000,
      discountPercent: 0,
      discountAmount: 0,
      taxableValue: 50000,
      gstRate: docType === "fee_receipt" || docType === "voucher" || docType === "money_receipt" ? 0 : 18,
      cgstRate: 0,
      cgstAmount: 0,
      sgstRate: 0,
      sgstAmount: 0,
      igstRate: docType === "fee_receipt" || docType === "voucher" || docType === "money_receipt" ? 0 : 18,
      igstAmount: docType === "fee_receipt" || docType === "voucher" || docType === "money_receipt" ? 0 : 9000,
      totalAmount: docType === "fee_receipt" || docType === "voucher" || docType === "money_receipt" ? 50000 : 59000,
    };
    setItems((prev) => [...prev, newItem]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  // Grand Totals
  const totals = useMemo(() => {
    const subtotal = items.reduce((acc, it) => acc + (it.quantity * it.rate), 0);
    const discountTotal = items.reduce((acc, it) => acc + (it.discountAmount || 0), 0);
    const taxableAmount = items.reduce((acc, it) => acc + (it.taxableValue || 0), 0);
    const cgstTotal = items.reduce((acc, it) => acc + (it.cgstAmount || 0), 0);
    const sgstTotal = items.reduce((acc, it) => acc + (it.sgstAmount || 0), 0);
    const igstTotal = items.reduce((acc, it) => acc + (it.igstAmount || 0), 0);
    const taxTotal = cgstTotal + sgstTotal + igstTotal;
    const grandTotal = Math.round((taxableAmount + taxTotal) * 100) / 100;
    const amountInWords = numberToIndianRupees(grandTotal);

    return {
      subtotal,
      discountTotal,
      taxableAmount,
      cgstTotal,
      sgstTotal,
      igstTotal,
      taxTotal,
      grandTotal,
      amountInWords,
    };
  }, [items]);

  // Quick Customer Save
  const handleSaveQuickCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickCust.name || !quickCust.phone) return;

    try {
      setQuickCustomerSaving(true);
      const res = await fetch("/api/invoices/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(quickCust),
      });
      const data = await res.json();
      if (data.success && data.customer) {
        setCustomers((prev) => [...prev, data.customer]);
        handleSelectCustomer(data.customer._id);
        setShowQuickCustomerModal(false);
      }
    } catch (err) {
      console.error("Failed to quick save customer:", err);
    } finally {
      setQuickCustomerSaving(false);
    }
  };

  // Submit Invoice (either submit_approval or draft)
  const handleSubmitInvoice = async (status: "pending_approval" | "draft") => {
    setErrorMessage("");

    if (!formData.customerName.trim()) {
      setErrorMessage("Customer / Student name is required.");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        documentType: docType,
        ...formData,
        items,
        subtotal: totals.subtotal,
        discountTotal: totals.discountTotal,
        taxableAmount: totals.taxableAmount,
        cgstTotal: totals.cgstTotal,
        sgstTotal: totals.sgstTotal,
        igstTotal: totals.igstTotal,
        taxTotal: totals.taxTotal,
        grandTotal: totals.grandTotal,
        amountInWords: totals.amountInWords,
        bankName: company.bankName,
        bankAccountName: company.bankAccountName,
        bankAccountNo: company.bankAccountNo,
        bankIfsc: company.bankIfsc,
        bankBranch: company.bankBranch,
        bankUpiId: company.bankUpiId,
        status,
      };

      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to create invoice.");
      }

      router.push(`/admin/invoices/${data.invoice._id}`);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to save document.");
    } finally {
      setSaving(false);
    }
  };

  const isInterState = formData.customerStateCode !== company.stateCode;

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* 1. Header with back link */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center space-x-3">
          <Link
            href="/admin/invoices"
            className="p-2 text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            title="Back to all invoices"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
              Create Invoice / Receipt / Voucher / Estimate
            </h1>
            <p className="text-xs text-slate-500 mt-0.5 font-normal">
              Choose document type below. Forms automatically customize fields and calculate taxes with real-time live preview.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200/60">
            {docType === "tax_invoice" && "Active: Tax Invoice (GST)"}
            {docType === "fee_receipt" && "Active: Without Tax / Fee Receipt"}
            {docType === "voucher" && "Active: Payment Voucher (Disbursement)"}
            {docType === "money_receipt" && "Active: Money Receipt (Inward)"}
            {docType === "estimate" && "Active: Estimate / Quotation"}
          </span>
        </div>
      </div>

      {/* 2. 5 Document Tab Cards (Matching Laravel Project Exactly) */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {/* Tab 1: Tax Invoice */}
        <div
          onClick={() => handleDocTypeChange("tax_invoice")}
          className={`p-3.5 rounded-xl border-l-4 transition-all cursor-pointer bg-white shadow-xs ${
            docType === "tax_invoice"
              ? "border-blue-600 bg-blue-50/50 shadow-md ring-2 ring-blue-500/20"
              : "border-blue-600 hover:bg-slate-50"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">GST Billing</span>
            <Receipt className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-xs font-semibold text-slate-900 mt-1">Tax Invoice</p>
          <p className="text-[10px] text-slate-500 mt-0.5 font-normal">GST &amp; Tax Breakdown</p>
        </div>

        {/* Tab 2: Without Tax / Fee Receipt */}
        <div
          onClick={() => handleDocTypeChange("fee_receipt")}
          className={`p-3.5 rounded-xl border-l-4 transition-all cursor-pointer bg-white shadow-xs ${
            docType === "fee_receipt"
              ? "border-emerald-600 bg-emerald-50/50 shadow-md ring-2 ring-emerald-500/20"
              : "border-emerald-600 hover:bg-slate-50"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Non-Tax Billing</span>
            <GraduationCap className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-xs font-semibold text-slate-900 mt-1">Without Tax</p>
          <p className="text-[10px] text-slate-500 mt-0.5 font-normal">Non-Tax / 0% GST</p>
        </div>

        {/* Tab 3: Payment Voucher */}
        <div
          onClick={() => handleDocTypeChange("voucher")}
          className={`p-3.5 rounded-xl border-l-4 transition-all cursor-pointer bg-white shadow-xs ${
            docType === "voucher"
              ? "border-rose-600 bg-rose-50/50 shadow-md ring-2 ring-rose-500/20"
              : "border-rose-600 hover:bg-slate-50"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Disbursement</span>
            <CreditCard className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-xs font-semibold text-slate-900 mt-1">Payment Voucher</p>
          <p className="text-[10px] text-slate-500 mt-0.5 font-normal">Internal Outward</p>
        </div>

        {/* Tab 4: Money Receipt */}
        <div
          onClick={() => handleDocTypeChange("money_receipt")}
          className={`p-3.5 rounded-xl border-l-4 transition-all cursor-pointer bg-white shadow-xs ${
            docType === "money_receipt"
              ? "border-cyan-600 bg-cyan-50/50 shadow-md ring-2 ring-cyan-500/20"
              : "border-cyan-600 hover:bg-slate-50"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Payment Inward</span>
            <FileText className="w-4 h-4 text-cyan-600" />
          </div>
          <p className="text-xs font-semibold text-slate-900 mt-1">Money Receipt</p>
          <p className="text-[10px] text-slate-500 mt-0.5 font-normal">Payment Inward</p>
        </div>

        {/* Tab 5: Estimate / Quotation */}
        <div
          onClick={() => handleDocTypeChange("estimate")}
          className={`p-3.5 rounded-xl border-l-4 transition-all cursor-pointer bg-white shadow-xs ${
            docType === "estimate"
              ? "border-amber-600 bg-amber-50/50 shadow-md ring-2 ring-amber-500/20"
              : "border-amber-600 hover:bg-slate-50"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Cost Proposal</span>
            <ClipboardList className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-xs font-semibold text-slate-900 mt-1">Estimate / Quote</p>
          <p className="text-[10px] text-slate-500 mt-0.5 font-normal">Cost Proposal</p>
        </div>
      </div>

      {errorMessage && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
          {errorMessage}
        </div>
      )}

      {/* 3. Main Split Layout: Left Form (8 Cols) + Right Live Preview Sheet (4 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Form: 8 Cols */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          {/* Card 1: Customer / Student Billing Profile */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <Building2 className="w-4 h-4 text-blue-600" />
                <span>
                  {docType === "voucher"
                    ? "1. Payee / Beneficiary Information"
                    : "1. Customer / Student Billing Profile"}
                </span>
              </h2>
              <button
                type="button"
                onClick={() => setShowQuickCustomerModal(true)}
                className="inline-flex items-center space-x-1 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-50 rounded-lg border border-blue-200 transition-colors cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>+ Quick Add Customer</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Existing Customer (Directory)
                </label>
                <select
                  value={formData.customerId}
                  onChange={(e) => handleSelectCustomer(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-slate-900 bg-white"
                >
                  <option value="">-- Choose or type below --</option>
                  {customers.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} {c.companyName ? `(${c.companyName})` : ""} - {c.phone}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Customer / Student Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  placeholder="e.g. SHAFAYAT HUSSAIN"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-slate-900 font-semibold bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Company / Organization Name (Optional)
                </label>
                <input
                  type="text"
                  value={formData.customerCompany}
                  onChange={(e) => setFormData({ ...formData, customerCompany: e.target.value })}
                  placeholder="e.g. Apex Global Solutions"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-slate-900 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Customer GSTIN (if applicable)
                </label>
                <input
                  type="text"
                  value={formData.customerGstin}
                  onChange={(e) => setFormData({ ...formData, customerGstin: e.target.value.toUpperCase() })}
                  placeholder="e.g. 07ABPPH7022M3ZA"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-slate-900 font-mono uppercase bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contact Mobile Phone
                </label>
                <input
                  type="text"
                  value={formData.customerPhone}
                  onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                  placeholder="10-digit mobile"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-slate-900 font-mono bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={formData.customerEmail}
                  onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                  placeholder="client@example.com"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-slate-900 bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Billing / Permanent Address
              </label>
              <textarea
                rows={2}
                value={formData.customerAddress}
                onChange={(e) => setFormData({ ...formData, customerAddress: e.target.value })}
                placeholder="Street address, colony, landmark..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-slate-900 bg-white"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  value={formData.customerCity}
                  onChange={(e) => setFormData({ ...formData, customerCity: e.target.value })}
                  placeholder="New Delhi"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-slate-900 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
                <select
                  value={formData.customerState}
                  onChange={(e) => handleStateChange(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-slate-900 bg-white"
                >
                  {INDIAN_STATES.map((s) => (
                    <option key={s.code} value={s.name}>
                      {s.name} ({s.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">PIN Code</label>
                <input
                  type="text"
                  value={formData.customerPincode}
                  onChange={(e) => setFormData({ ...formData, customerPincode: e.target.value })}
                  placeholder="110025"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-slate-900 bg-white"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Document Context & Dates */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2 pb-3 border-b border-slate-100">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span>2. Document Dates, Reference & Course Context</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Document Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.invoiceDate}
                  onChange={(e) => setFormData({ ...formData, invoiceDate: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-slate-900 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {docType === "estimate" ? "Quote Valid Until" : "Payment Due Date"}
                </label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-slate-900 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Place of Supply (GST)
                </label>
                <input
                  type="text"
                  value={formData.placeOfSupply}
                  onChange={(e) => setFormData({ ...formData, placeOfSupply: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-slate-900 bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reference File / Student Roll No
                </label>
                <input
                  type="text"
                  value={formData.referenceNo}
                  onChange={(e) => setFormData({ ...formData, referenceNo: e.target.value })}
                  placeholder="e.g. RARE/2026/089"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-slate-900 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Course / Academic Purpose
                </label>
                <input
                  type="text"
                  value={formData.courseName}
                  onChange={(e) => setFormData({ ...formData, courseName: e.target.value })}
                  placeholder="e.g. MBBS in Uzbekistan"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-slate-900 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payment Mode
                </label>
                <select
                  value={formData.paymentMode}
                  onChange={(e) => setFormData({ ...formData, paymentMode: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-slate-900 bg-white"
                >
                  <option value="Bank Transfer / NEFT">Bank Transfer / NEFT</option>
                  <option value="UPI / QR">UPI / Instant QR</option>
                  <option value="Cheque / DD">Cheque / Demand Draft</option>
                  <option value="Cash">Cash Receipt</option>
                  <option value="Credit / Debit Card">Credit / Debit Card</option>
                </select>
              </div>
            </div>
          </div>

          {/* Card 3: Dynamic Line Items */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <Percent className="w-4 h-4 text-indigo-600" />
                <span>3. Particulars & Itemized Rate Breakdown</span>
              </h2>
              <button
                type="button"
                onClick={handleAddItem}
                className="inline-flex items-center space-x-1 px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 rounded-lg border border-indigo-200 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Item Row</span>
              </button>
            </div>

            <div className="space-y-3">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-700">Line Item #{idx + 1}</span>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(idx)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                        title="Remove row"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <div className="sm:col-span-6">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                        Item / Service Description *
                      </label>
                      <input
                        type="text"
                        required
                        value={item.itemName}
                        onChange={(e) => handleItemChange(idx, "itemName", e.target.value)}
                        placeholder="e.g. Overseas University Processing Fee"
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white text-slate-900 font-semibold"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                        HSN/SAC
                      </label>
                      <input
                        type="text"
                        value={item.hsnSac}
                        onChange={(e) => handleItemChange(idx, "hsnSac", e.target.value)}
                        placeholder="9992"
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white text-slate-900 font-mono text-center"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                        Quantity
                      </label>
                      <input
                        type="number"
                        step="any"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(idx, "quantity", parseFloat(e.target.value) || 0)}
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white text-slate-900 font-bold text-center"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                        Unit
                      </label>
                      <select
                        value={item.unit}
                        onChange={(e) => handleItemChange(idx, "unit", e.target.value)}
                        className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded bg-white text-slate-900 font-medium"
                      >
                        <option value="Service">Service</option>
                        <option value="Package">Package</option>
                        <option value="Year">Year</option>
                        <option value="Semester">Semester</option>
                        <option value="NOS">NOS</option>
                        <option value="KG">KG</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-12 gap-2 items-center pt-1 border-t border-slate-200">
                    <div className="sm:col-span-3">
                      <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                        Rate per Unit (₹)
                      </label>
                      <input
                        type="number"
                        step="any"
                        value={item.rate}
                        onChange={(e) => handleItemChange(idx, "rate", parseFloat(e.target.value) || 0)}
                        className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white text-slate-900 font-bold"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                        Discount %
                      </label>
                      <input
                        type="number"
                        step="any"
                        value={item.discountPercent}
                        onChange={(e) =>
                          handleItemChange(idx, "discountPercent", parseFloat(e.target.value) || 0)
                        }
                        className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white text-slate-900 font-bold text-center"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                        GST Rate %
                      </label>
                      <select
                        value={item.gstRate}
                        disabled={docType === "fee_receipt" || docType === "voucher" || docType === "money_receipt"}
                        onChange={(e) => handleItemChange(idx, "gstRate", parseFloat(e.target.value) || 0)}
                        className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white text-slate-900 font-bold"
                      >
                        <option value="0">0%</option>
                        <option value="5">5%</option>
                        <option value="12">12%</option>
                        <option value="18">18%</option>
                        <option value="28">28%</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2 text-right">
                      <span className="text-[10px] text-slate-500 block">Taxable:</span>
                      <span className="font-bold text-slate-800">
                        ₹{item.taxableValue.toLocaleString()}
                      </span>
                    </div>

                    <div className="sm:col-span-3 text-right">
                      <span className="text-[10px] text-slate-500 block">Line Total:</span>
                      <span className="text-sm font-black text-slate-900">
                        ₹{item.totalAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Calculations Summary Bar */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal Gross:</span>
                <span className="font-bold text-slate-900 tabular-nums">₹{totals.subtotal.toLocaleString()}</span>
              </div>
              {totals.discountTotal > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Total Discount:</span>
                  <span className="font-bold tabular-nums">-₹{totals.discountTotal.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-700 font-semibold pt-1 border-t border-slate-200">
                <span>Taxable Amount:</span>
                <span className="tabular-nums">₹{totals.taxableAmount.toLocaleString()}</span>
              </div>
              {totals.taxTotal > 0 && (
                <>
                  {totals.igstTotal > 0 ? (
                    <div className="flex justify-between text-blue-700">
                      <span>IGST (18% Inter-State):</span>
                      <span className="font-bold tabular-nums">+₹{totals.igstTotal.toLocaleString()}</span>
                    </div>
                  ) : (
                    <div className="flex justify-between text-blue-700">
                      <span>CGST (9%) + SGST (9% Intra-State):</span>
                      <span className="font-bold tabular-nums">
                        +₹{(totals.cgstTotal + totals.sgstTotal).toLocaleString()}
                      </span>
                    </div>
                  )}
                </>
              )}
              <div className="flex justify-between items-center text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
                <span>Grand Total:</span>
                <span className="text-lg font-black text-blue-900 tabular-nums">
                  ₹{totals.grandTotal.toLocaleString()}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 italic mt-1 font-medium">
                In Words: {totals.amountInWords}
              </p>
            </div>
          </div>
        </div>

        {/* Right Sticky Column: Live Real-Time Document Preview Sheet (4 Cols) */}
        <div className="lg:col-span-5 xl:col-span-4 sticky top-20 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden text-xs">
            {/* Ribbon Header depending on docType */}
            <div
              className={`px-3.5 py-2 text-white flex items-center justify-between text-[11px] font-bold ${
                docType === "tax_invoice"
                  ? "bg-blue-600"
                  : docType === "fee_receipt"
                  ? "bg-emerald-600"
                  : docType === "voucher"
                  ? "bg-rose-600"
                  : docType === "money_receipt"
                  ? "bg-cyan-600"
                  : "bg-amber-600 text-slate-950"
              }`}
            >
              <span className="flex items-center space-x-1.5 uppercase">
                <Receipt className="w-3.5 h-3.5" />
                <span>Live Document Preview</span>
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-white/20 uppercase">
                {docType.replace("_", " ")}
              </span>
            </div>

            <div className="p-4 space-y-3">
              {/* Company Header */}
              <div className="flex items-start justify-between pb-2.5 border-b border-slate-100">
                <div className="space-y-0.5 max-w-[65%]">
                  <p className="font-bold text-slate-900 text-xs">{company.companyName}</p>
                  <p className="text-[10px] text-blue-700 font-mono font-bold">GSTIN: {company.gstin}</p>
                  <p className="text-[10px] text-slate-500 leading-tight">{company.address}, {company.city}</p>
                </div>
                <div className="text-right">
                  <span
                    className={`text-xs font-black uppercase tracking-wider block ${
                      docType === "tax_invoice"
                        ? "text-blue-700"
                        : docType === "fee_receipt"
                        ? "text-emerald-700"
                        : docType === "voucher"
                        ? "text-rose-700"
                        : docType === "money_receipt"
                        ? "text-cyan-700"
                        : "text-amber-700"
                    }`}
                  >
                    {docType === "tax_invoice" && "TAX INVOICE"}
                    {docType === "fee_receipt" && "FEE RECEIPT"}
                    {docType === "voucher" && "PAYMENT VOUCHER"}
                    {docType === "money_receipt" && "MONEY RECEIPT"}
                    {docType === "estimate" && "ESTIMATE / QUOTE"}
                  </span>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">Auto on Save</p>
                  <p className="text-[10px] text-slate-600">{formData.invoiceDate}</p>
                </div>
              </div>

              {/* Bill To Card */}
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="font-bold text-slate-500 uppercase">
                    {docType === "voucher" ? "PAID TO (BENEFICIARY):" : "BILL TO / STUDENT:"}
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                    {isInterState ? "Inter-State (IGST)" : "Intra-State (CGST+SGST)"}
                  </span>
                </div>
                <p className="font-bold text-slate-900 text-xs">{formData.customerName}</p>
                {formData.customerCompany && (
                  <p className="text-[10px] text-slate-600 font-medium">{formData.customerCompany}</p>
                )}
                {formData.customerGstin && (
                  <p className="text-[10px] text-slate-600 font-mono">GST: {formData.customerGstin}</p>
                )}
                <p className="text-[10px] text-slate-500">{formData.customerAddress}, {formData.customerCity}</p>
                <p className="text-[10px] text-slate-600 font-medium">📞 {formData.customerPhone}</p>
                {formData.courseName && (
                  <p className="text-[10px] text-blue-800 font-semibold pt-1 border-t border-slate-200">
                    Course: {formData.courseName}
                  </p>
                )}
              </div>

              {/* Items Preview Table */}
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-[10px] text-left border-collapse">
                  <thead className="bg-slate-100 text-slate-600 font-bold uppercase">
                    <tr>
                      <th className="p-1.5">Item</th>
                      <th className="p-1.5 text-center">Qty</th>
                      <th className="p-1.5 text-right">Rate</th>
                      <th className="p-1.5 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {items.map((it, i) => (
                      <tr key={i}>
                        <td className="p-1.5 font-medium text-slate-900 truncate max-w-[120px]">
                          {it.itemName}
                        </td>
                        <td className="p-1.5 text-center">{it.quantity}</td>
                        <td className="p-1.5 text-right tabular-nums">₹{it.rate}</td>
                        <td className="p-1.5 text-right font-bold text-slate-900 tabular-nums">
                          ₹{it.totalAmount.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Amount in Words */}
              <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-[9px] font-bold text-slate-400 uppercase block">Amount in Words:</span>
                <p className="text-[11px] font-bold text-slate-800 italic mt-0.5">
                  {totals.amountInWords}
                </p>
              </div>

              {/* Bank Box Preview */}
              <div className="p-2 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between text-[10px]">
                <div>
                  <p className="font-bold text-slate-800">{company.bankName}</p>
                  <p className="font-mono text-slate-600">A/C: {company.bankAccountNo}</p>
                  <p className="font-mono text-slate-500">IFSC: {company.bankIfsc}</p>
                </div>
                <div className="text-right">
                  <span className="text-[9px] text-blue-700 font-semibold block">Scan & Pay (UPI):</span>
                  <span className="font-mono text-[9px] text-slate-700 font-bold">{company.bankUpiId}</span>
                </div>
              </div>

              {/* Grand Total Bar */}
              <div className="p-3 bg-blue-50/70 border border-blue-200/60 rounded-xl flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">Total Payable:</span>
                <span className="text-base font-black text-blue-900 tabular-nums">
                  ₹{totals.grandTotal.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Action Buttons: Submit for Approval & Save Draft */}
            <div className="p-3.5 bg-slate-50 border-t border-slate-200 space-y-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSubmitInvoice("pending_approval")}
                className="w-full py-2.5 px-4 bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5 text-[#ffdf00]" />
                <span>{saving ? "Submitting..." : "Submit for Super Admin Approval"}</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => handleSubmitInvoice("draft")}
                className="w-full py-2 px-4 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition-colors flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50"
              >
                <FileText className="w-3.5 h-3.5 text-slate-500" />
                <span>Save as Draft</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Add Customer Modal */}
      {showQuickCustomerModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6 animate-in fade-in duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-1.5">
                <UserPlus className="w-4 h-4 text-blue-600" />
                <span>Quick Add Customer / Student</span>
              </h2>
              <button
                onClick={() => setShowQuickCustomerModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveQuickCustomer} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-0.5">Name *</label>
                  <input
                    type="text"
                    required
                    value={quickCust.name}
                    onChange={(e) => setQuickCust({ ...quickCust, name: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-slate-900"
                    placeholder="Full name"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-0.5">Company (Optional)</label>
                  <input
                    type="text"
                    value={quickCust.companyName}
                    onChange={(e) => setQuickCust({ ...quickCust, companyName: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-slate-900"
                    placeholder="Company name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-0.5">Phone *</label>
                  <input
                    type="text"
                    required
                    value={quickCust.phone}
                    onChange={(e) => setQuickCust({ ...quickCust, phone: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-slate-900"
                    placeholder="10 digits"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-0.5">GSTIN (Optional)</label>
                  <input
                    type="text"
                    value={quickCust.gstin}
                    onChange={(e) => setQuickCust({ ...quickCust, gstin: e.target.value.toUpperCase() })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-slate-900 uppercase font-mono"
                    placeholder="15 digits"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-0.5">Email</label>
                <input
                  type="email"
                  value={quickCust.email}
                  onChange={(e) => setQuickCust({ ...quickCust, email: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-slate-900"
                  placeholder="student@example.com"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-0.5">Billing Address</label>
                <textarea
                  rows={2}
                  value={quickCust.billingAddress}
                  onChange={(e) => setQuickCust({ ...quickCust, billingAddress: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-slate-900"
                  placeholder="House, street, locality..."
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-0.5">City</label>
                  <input
                    type="text"
                    value={quickCust.city}
                    onChange={(e) => setQuickCust({ ...quickCust, city: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-0.5">State</label>
                  <select
                    value={quickCust.state}
                    onChange={(e) => {
                      const found = INDIAN_STATES.find((s) => s.name === e.target.value);
                      setQuickCust({
                        ...quickCust,
                        state: e.target.value,
                        stateCode: found ? found.code : "07",
                      });
                    }}
                    className="w-full px-2 py-1.5 border border-slate-300 rounded text-slate-900"
                  >
                    {INDIAN_STATES.map((s) => (
                      <option key={s.code} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-0.5">PIN Code</label>
                  <input
                    type="text"
                    value={quickCust.pincode}
                    onChange={(e) => setQuickCust({ ...quickCust, pincode: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-slate-900"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowQuickCustomerModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={quickCustomerSaving}
                  className="px-4 py-1.5 bg-[#002147] text-white text-xs font-bold rounded-lg hover:bg-[#0c396d]"
                >
                  {quickCustomerSaving ? "Saving..." : "Save & Select"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
