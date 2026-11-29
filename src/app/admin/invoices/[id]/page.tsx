"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Printer,
  Download,
  CheckCircle2,
  Share2,
  Trash2,
  Building2,
  Clock,
  Loader2,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
} from "lucide-react";

interface InvoiceViewProps {
  params: Promise<{ id: string }>;
}

export default function InvoiceDetailPage({ params }: InvoiceViewProps) {
  const { id } = use(params);
  const [invoice, setInvoice] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchInvoice = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/invoices/${id}`);
      if (res.ok) {
        const data = await res.json();
        setInvoice(data.invoice || null);
      }
    } catch (err) {
      console.error("Failed to load invoice:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoice();
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  const handleMarkPaid = async () => {
    try {
      const res = await fetch(`/api/invoices/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "paid",
          paidAt: new Date(),
          paymentMode: "Bank Transfer / NEFT",
        }),
      });
      if (res.ok) {
        fetchInvoice();
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-24 bg-white rounded-2xl border border-slate-200">
        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-[#002147]" />
        <span className="text-xs text-slate-500 font-medium">Loading invoice details...</span>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="text-center py-24 bg-white rounded-2xl border border-slate-200 space-y-3">
        <h2 className="text-lg font-bold text-black">Invoice Not Found</h2>
        <Link
          href="/admin/invoices"
          className="inline-flex items-center space-x-1.5 px-4 py-2 bg-[#002147] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Invoices Hub</span>
        </Link>
      </div>
    );
  }

  const getDocTitle = () => {
    switch (invoice.documentType) {
      case "tax_invoice":
        return "TAX INVOICE";
      case "fee_receipt":
        return "ADMISSION FEE RECEIPT";
      case "estimate":
        return "COST ESTIMATE / QUOTATION";
      case "bill_of_supply":
        return "BILL OF SUPPLY";
      default:
        return "INVOICE";
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Control Action Bar (Hidden on print) */}
      <div className="print:hidden flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center space-x-3">
          <Link
            href="/admin/invoices"
            className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-sm sm:text-base font-extrabold text-black">
              {getDocTitle()} • {invoice.invoiceNumber}
            </h1>
            <span className="text-xs text-slate-500 font-medium">
              Issued for: {invoice.customerName}
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          {invoice.status !== "paid" && (
            <button
              onClick={handleMarkPaid}
              className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              Mark as Paid
            </button>
          )}

          <button
            onClick={handlePrint}
            className="inline-flex items-center space-x-2 px-5 py-2 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-extrabold shadow-md transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#ffdf00]" />
            <span>Print / Download PDF</span>
          </button>
        </div>
      </div>

      {/* 2. Official Printable Invoice Paper Layout (A4 formatted) */}
      <div className="bg-white p-8 sm:p-12 rounded-2xl border border-slate-200 shadow-sm max-w-4xl mx-auto print:p-0 print:border-none print:shadow-none print:max-w-none text-slate-900 font-sans text-xs">
        {/* Header Table */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-b border-slate-200 pb-6">
          <div className="space-y-1.5 max-w-md">
            <Image
              src="/images/logo/main-logo.webp"
              alt="Rare Education Logo"
              width={160}
              height={40}
              className="h-10 w-auto object-contain mb-2"
              priority
            />
            <h2 className="text-base font-black text-black">
              Rare Education Consultancy Pvt Ltd
            </h2>
            <p className="text-xs font-bold text-blue-700">
              GSTIN: 18AAKCR9508Q1ZV
            </p>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              H.No.35, Near Canara Bank, PO: Khanapara, PS: Dispur, Kamrup Metro, Assam - 781022
            </p>
            <p className="text-[11px] text-slate-600">
              Phone: +91 8707525025 • Email: info@rareeducation.in • Web: rareeducation.in
            </p>
          </div>

          <div className="text-right sm:text-right space-y-1 sm:self-start w-full sm:w-auto">
            <span className="text-lg font-black text-[#002147] tracking-wider uppercase block">
              {getDocTitle()}
            </span>
            <div className="text-xs space-y-0.5 pt-1">
              <p>
                <strong className="text-slate-500">Invoice No:</strong>{" "}
                <span className="font-mono font-bold text-black text-sm">
                  {invoice.invoiceNumber}
                </span>
              </p>
              <p>
                <strong className="text-slate-500">Invoice Date:</strong>{" "}
                <span className="font-semibold text-black">{invoice.invoiceDate}</span>
              </p>
              <p>
                <strong className="text-slate-500">Due Date:</strong>{" "}
                <span className="font-semibold text-black">{invoice.dueDate}</span>
              </p>
              <p>
                <strong className="text-slate-500">Financial Year:</strong>{" "}
                <span className="font-semibold text-black">{invoice.financialYear}</span>
              </p>
              {invoice.referenceNo && (
                <p>
                  <strong className="text-slate-500">Ref / File No:</strong>{" "}
                  <span className="font-mono text-black">{invoice.referenceNo}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Bill To & Supply Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-slate-200">
          <div className="space-y-1">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
              Billed To: Student / Customer
            </span>
            <h3 className="text-sm font-black text-black uppercase">
              {invoice.customerName}
            </h3>
            {invoice.customerCompany && (
              <p className="font-semibold text-slate-700">{invoice.customerCompany}</p>
            )}
            {invoice.customerGstin && (
              <p className="font-mono font-bold text-blue-700">
                GSTIN: {invoice.customerGstin}
              </p>
            )}
            <p className="text-slate-700 leading-relaxed">{invoice.customerAddress}</p>
            <p className="text-slate-700">
              {invoice.customerCity}, {invoice.customerState} - {invoice.customerPincode}
            </p>
            <p className="text-slate-700">
              📞 {invoice.customerPhone} {invoice.customerEmail ? `• ✉️ ${invoice.customerEmail}` : ""}
            </p>
          </div>

          <div className="space-y-1.5 bg-slate-50 p-4 rounded-xl border border-slate-100 self-start">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
              Program &amp; Place of Supply
            </span>
            <p>
              <strong className="text-slate-600">Course / Service:</strong>{" "}
              <span className="font-bold text-black">{invoice.courseName}</span>
            </p>
            <p>
              <strong className="text-slate-600">Destination:</strong>{" "}
              <span className="font-semibold text-black">{invoice.targetCountry}</span>
            </p>
            <p>
              <strong className="text-slate-600">Place of Supply:</strong>{" "}
              <span className="font-semibold text-black">
                {invoice.customerState} (Code: {invoice.customerStateCode})
              </span>
            </p>
            <p>
              <strong className="text-slate-600">Payment Status:</strong>{" "}
              <span
                className={`font-black uppercase px-2 py-0.5 rounded text-[10px] ${
                  invoice.status === "paid"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {invoice.status}
              </span>
            </p>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="py-6">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-300 bg-slate-50 text-[11px] font-black text-black uppercase">
                <th className="py-2.5 px-3 w-8">#</th>
                <th className="py-2.5 px-3">Item Description</th>
                <th className="py-2.5 px-3 text-center">HSN/SAC</th>
                <th className="py-2.5 px-3 text-center">Qty</th>
                <th className="py-2.5 px-3 text-right">Rate (₹)</th>
                <th className="py-2.5 px-3 text-right">Taxable (₹)</th>
                {invoice.documentType === "tax_invoice" && (
                  <th className="py-2.5 px-3 text-right">GST</th>
                )}
                <th className="py-2.5 px-3 text-right">Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {invoice.items.map((item: any, idx: number) => (
                <tr key={idx} className="align-top">
                  <td className="py-3 px-3 text-slate-500 font-bold">{idx + 1}</td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-black block">{item.itemName}</span>
                    {item.description && (
                      <span className="text-[11px] text-slate-500 block mt-0.5">
                        {item.description}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-center font-mono text-slate-600">
                    {item.hsnSac || "9992"}
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-black">
                    {item.quantity} {item.unit || "Nos"}
                  </td>
                  <td className="py-3 px-3 text-right font-mono">
                    ₹{item.rate.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-semibold">
                    ₹{item.taxableValue.toLocaleString()}
                  </td>
                  {invoice.documentType === "tax_invoice" && (
                    <td className="py-3 px-3 text-right font-mono text-[11px] text-slate-600">
                      {item.cgstAmount > 0
                        ? `CGST+SGST (${item.gstRate}%)`
                        : `IGST (${item.gstRate}%)`}
                    </td>
                  )}
                  <td className="py-3 px-3 text-right font-mono font-black text-black">
                    ₹{item.totalAmount.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Calculation Totals & Words */}
        <div className="border-t border-slate-200 pt-4 flex flex-col sm:flex-row justify-between items-start gap-6">
          <div className="space-y-3 max-w-md w-full">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                Total Amount In Words:
              </span>
              <p className="text-xs font-black text-black mt-1 leading-snug">
                {invoice.amountInWords || "Zero Rupees Only"}
              </p>
            </div>

            {/* Bank Account Details */}
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-[11px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1 flex-1">
                <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block">
                  Official Bank Account Details for Payment:
                </span>
                <p>
                  <strong>Bank Name:</strong> {invoice.bankName}
                </p>
                <p>
                  <strong>A/C Name:</strong> {invoice.bankAccountName}
                </p>
                <p>
                  <strong>Account No:</strong>{" "}
                  <span className="font-mono font-bold text-black text-xs">
                    {invoice.bankAccountNo}
                  </span>
                </p>
                <p>
                  <strong>IFSC Code:</strong>{" "}
                  <span className="font-mono font-bold text-blue-700">
                    {invoice.bankIfsc}
                  </span>{" "}
                  • <strong>Branch:</strong> {invoice.bankBranch}
                </p>
                <p>
                  <strong>UPI ID:</strong>{" "}
                  <span className="font-mono font-bold">{invoice.bankUpiId}</span>
                </p>
              </div>

              {invoice.bankUpiId && (
                <div className="text-center p-2 bg-white rounded-lg border border-slate-200 shrink-0 self-center">
                  <img
                    src={
                      invoice.qrCodePath ||
                      `https://api.qrserver.com/v1/create-qr-code/?size=85x85&data=${encodeURIComponent(
                        `upi://pay?pa=${invoice.bankUpiId}&pn=${encodeURIComponent(
                          invoice.bankAccountName || invoice.companyName || "Rare Education"
                        )}&am=${invoice.grandTotal}&cu=INR`
                      )}`
                    }
                    alt="UPI Payment QR"
                    className="w-16 h-16 object-contain mx-auto"
                  />
                  <span className="text-[8px] font-bold text-slate-500 uppercase tracking-tight block mt-0.5">
                    Scan to Pay
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Financial Breakdown Table */}
          <div className="w-full sm:w-80 space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-600">Subtotal:</span>
              <span className="font-mono font-bold">₹{invoice.subtotal.toLocaleString()}</span>
            </div>

            {invoice.discountTotal > 0 && (
              <div className="flex justify-between py-1 border-b border-slate-100 text-emerald-700">
                <span>Discount:</span>
                <span className="font-mono font-bold">- ₹{invoice.discountTotal.toLocaleString()}</span>
              </div>
            )}

            <div className="flex justify-between py-1 border-b border-slate-100 font-bold">
              <span>Taxable Value:</span>
              <span className="font-mono">₹{invoice.taxableAmount.toLocaleString()}</span>
            </div>

            {invoice.documentType === "tax_invoice" && (
              <>
                {invoice.cgstTotal > 0 ? (
                  <>
                    <div className="flex justify-between py-1 border-b border-slate-100 text-[11px]">
                      <span className="text-slate-500">CGST (9%):</span>
                      <span className="font-mono">₹{invoice.cgstTotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-100 text-[11px]">
                      <span className="text-slate-500">SGST (9%):</span>
                      <span className="font-mono">₹{invoice.sgstTotal.toLocaleString()}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between py-1 border-b border-slate-100 text-[11px]">
                    <span className="text-slate-500">IGST (18%):</span>
                    <span className="font-mono">₹{invoice.igstTotal.toLocaleString()}</span>
                  </div>
                )}
              </>
            )}

            <div className="flex justify-between py-2 border-t-2 border-slate-900 items-baseline">
              <span className="text-sm font-black text-black">Grand Total:</span>
              <span className="text-xl font-black text-black font-mono">
                ₹{invoice.grandTotal.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Terms & Signatory */}
        <div className="pt-8 mt-6 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-end gap-6 text-[11px]">
          <div className="max-w-md space-y-1 text-slate-500">
            <strong className="text-slate-700 uppercase tracking-wider block">
              Terms &amp; Conditions:
            </strong>
            <p className="leading-relaxed whitespace-pre-line">
              {invoice.termsAndConditions ||
                "1. All disputes subject to Kamrup Metro, Assam jurisdiction.\n2. Payment must be cleared on or before due date."}
            </p>
          </div>

          <div className="text-center sm:text-right space-y-2 min-w-[220px]">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">
              For Rare Education Consultancy Pvt Ltd
            </span>
            <div className="flex flex-col items-center sm:items-end justify-end min-h-[46px] pt-1">
              <img
                src={invoice.signaturePath || "/images/letters/signature.png"}
                alt="Rahul Sir Signature"
                className="h-10 w-auto object-contain"
              />
            </div>
            <div className="pt-2 border-t border-slate-300">
              <span className="font-black text-black text-xs block">
                {invoice.signatoryName || "Rahul Sharma (Rahul Sir)"}
              </span>
              <span className="text-[10px] text-slate-500 font-semibold block">
                {invoice.signatoryTitle || "Director & Authorized Signatory"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
