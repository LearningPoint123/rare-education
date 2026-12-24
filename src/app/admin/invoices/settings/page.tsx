"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import {
  Settings,
  Building,
  CreditCard,
  FileSpreadsheet,
  Check,
  AlertCircle,
  Save,
  QrCode,
  ShieldCheck,
  Upload,
  Image as ImageIcon,
  PenTool,
  Trash2,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import SmtpSettingsPanel from "@/components/admin/SmtpSettingsPanel";
import RuntimeEnvPanel from "@/components/admin/RuntimeEnvPanel";

export default function InvoiceSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [qrBroken, setQrBroken] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const signatureInputRef = useRef<HTMLInputElement | null>(null);
  const qrInputRef = useRef<HTMLInputElement | null>(null);

  const [form, setForm] = useState({
    companyName: "Rare Education Consultancy Pvt Ltd",
    gstin: "18AAKCR9508Q1ZV",
    address: "H.No.35, Near Canara Bank, PO: Khanapara, PS: Dispur",
    city: "Kamrup Metro",
    state: "Assam",
    stateCode: "18",
    pincode: "781022",
    phone: "+919667644116",
    email: "info@rareeducation.in",
    website: "https://rareeducation.in",
    bankName: "ICICI Bank",
    bankAccountName: "Rare Education Consultancy Pvt Ltd",
    bankAccountNo: "070705002637",
    bankIfsc: "ICIC0000707",
    bankBranch: "Nagaon",
    bankUpiId: "070705002637@icici",
    taxInvoicePrefix: "INV-",
    nonTaxInvoicePrefix: "BOS-",
    estimatePrefix: "EST-",
    feeReceiptPrefix: "FEE-",
    financialYear: "2026-27",
    signatoryTitle: "Director & Authorized Signatory",
    signatoryName: "Rahul Sharma (Rahul Sir)",
    logoPath: "/images/logo/main-logo.webp",
    signaturePath: "/images/letters/signature.webp",
    qrCodePath: "",
    termsAndConditions:
      "1. Payment must be made on or before the due date.\n2. All fees paid are subject to Rare Education consultancy terms & agreements.\n3. Cheques/Transfers are subject to realization.",
  });

  useEffect(() => {
    async function loadSettings() {
      try {
        setLoading(true);
        const res = await fetch("/api/invoices/settings");
        const data = await res.json();
        if (data.success && data.setting) {
          setForm((prev) => ({
            ...prev,
            ...data.setting,
            logoPath: data.setting.logoPath || "/images/logo/main-logo.webp",
            signaturePath: data.setting.signaturePath || "/images/letters/signature.webp",
            signatoryName: data.setting.signatoryName || "Rahul Sharma (Rahul Sir)",
            signatoryTitle: data.setting.signatoryTitle || "Director & Authorized Signatory",
          }));
        }
      } catch (err) {
        console.error("Failed to load settings:", err);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "logoPath" | "signaturePath" | "qrCodePath"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingField(field);
      setMessage(null);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "invoices");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.success && (data.url || data.secure_url)) {
        const uploadedUrl = data.url || data.secure_url;
        if (field === "qrCodePath") setQrBroken(false);
        setForm((prev) => ({ ...prev, [field]: uploadedUrl }));
        setMessage({
          type: "success",
          text: `${
            field === "logoPath"
              ? "Company Logo"
              : field === "signaturePath"
              ? "Rahul Sir's Signature"
              : "UPI QR Code"
          } uploaded successfully! Remember to click Save Configuration.`,
        });
      } else {
        setMessage({
          type: "error",
          text: data.error || "File upload failed. Please try again.",
        });
      }
    } catch (err: unknown) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to upload file.",
      });
    } finally {
      setUploadingField(null);
      // Reset input value so same file can be reselected if needed
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch("/api/invoices/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({
          type: "success",
          text: "Company, Rahul Sir's signature & billing configuration saved successfully!",
        });
      } else {
        setMessage({
          type: "error",
          text: data.error || "Failed to update settings",
        });
      }
    } catch (err: unknown) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "An unexpected error occurred",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-500 font-medium">
        Loading billing & bank configuration...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-[#002147]/10 text-[#002147] rounded-xl">
              <Settings className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-extrabold text-black tracking-tight">
              Company, Signature &amp; Billing Settings
            </h1>
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Master branding, official signature of Rahul Sir, GSTIN registration, ICICI Bank details &amp; document prefixes.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={saving}
          className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 bg-[#002147] text-white rounded-xl text-xs font-bold hover:bg-[#002147]/90 transition-all shadow-xs cursor-pointer disabled:opacity-50"
        >
          {saving ? (
            <span>Saving changes...</span>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save Configuration</span>
            </>
          )}
        </button>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl text-xs font-bold flex items-center space-x-2.5 ${
            message.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-800 border border-rose-200"
          }`}
        >
          {message.type === "success" ? (
            <Check className="w-4 h-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* ================================================================ */}
        {/* Section 0: Official Branding, Rahul Sir's Signature & QR Code */}
        {/* ================================================================ */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-[#002147]" />
              <h2 className="text-sm font-extrabold text-black uppercase tracking-wider">
                Official Letterhead Branding &amp; Signatory
              </h2>
            </div>
            <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
              Printed on Invoices &amp; Letters
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1: Official Logo */}
            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-black flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                    Company / Invoice Logo
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono font-medium">PNG/WEBP</span>
                </div>
                <div className="h-24 bg-white border border-slate-200 rounded-lg flex items-center justify-center p-2 relative overflow-hidden">
                  {form.logoPath ? (
                    <img
                      src={form.logoPath}
                      alt="Company Logo"
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <span className="text-xs text-slate-400">No logo set</span>
                  )}
                </div>
              </div>

              <div>
                <input
                  type="file"
                  ref={logoInputRef}
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, "logoPath")}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  disabled={uploadingField === "logoPath"}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-xs font-bold text-slate-700 transition cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-blue-600" />
                  <span>{uploadingField === "logoPath" ? "Uploading..." : "Upload New Logo"}</span>
                </button>
              </div>
            </div>

            {/* Card 2: Rahul Sir's Official Signature (Highlighted) */}
            <div className="border-2 border-blue-600/40 bg-blue-50/30 rounded-xl p-4 flex flex-col justify-between space-y-3 shadow-xs">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-extrabold text-[#002147] flex items-center gap-1.5">
                    <PenTool className="w-3.5 h-3.5 text-blue-600" />
                    Rahul Sir&apos;s Signature
                  </span>
                  <span className="text-[10px] bg-blue-600 text-white font-bold px-1.5 py-0.5 rounded">
                    Official
                  </span>
                </div>
                <div className="h-24 bg-white border border-blue-200 rounded-lg flex items-center justify-center p-2 relative overflow-hidden">
                  {form.signaturePath ? (
                    <img
                      src={form.signaturePath}
                      alt="Rahul Sir Signature"
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <span className="text-xs text-slate-400">No signature uploaded</span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <input
                  type="file"
                  ref={signatureInputRef}
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, "signaturePath")}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => signatureInputRef.current?.click()}
                  disabled={uploadingField === "signaturePath"}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#002147] hover:bg-[#0c396d] text-white rounded-lg text-xs font-bold transition shadow-xs cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-amber-300" />
                  <span>
                    {uploadingField === "signaturePath"
                      ? "Uploading..."
                      : "Upload Rahul Sir's Signature"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      signaturePath: "/images/letters/signature.webp",
                    }))
                  }
                  className="w-full inline-flex items-center justify-center gap-1 text-[11px] text-blue-700 hover:underline font-medium"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Reset to Default Signature</span>
                </button>
              </div>
            </div>

            {/* Card 3: UPI QR Code for Invoices */}
            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-black flex items-center gap-1.5">
                    <QrCode className="w-3.5 h-3.5 text-blue-600" />
                    UPI Scan &amp; Pay QR Code
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono font-medium">QR Image</span>
                </div>
                <div className="h-24 bg-white border border-slate-200 rounded-lg flex items-center justify-center p-2 relative overflow-hidden">
                  {form.qrCodePath && !qrBroken ? (
                    <img
                      src={form.qrCodePath}
                      alt="UPI QR Code"
                      onError={() => setQrBroken(true)}
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : form.bankUpiId ? (
                    <div className="text-center">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(
                          `upi://pay?pa=${form.bankUpiId}&pn=${encodeURIComponent(
                            form.bankAccountName || form.companyName
                          )}&cu=INR`
                        )}`}
                        alt="Auto Generated QR"
                        className="h-16 w-16 mx-auto object-contain"
                      />
                      <span className="text-[9px] text-slate-400 block mt-0.5">
                        Auto-generated from UPI ID
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">No QR uploaded</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="file"
                  ref={qrInputRef}
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, "qrCodePath")}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => qrInputRef.current?.click()}
                  disabled={uploadingField === "qrCodePath"}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-xs font-bold text-slate-700 transition cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-blue-600" />
                  <span>
                    {uploadingField === "qrCodePath"
                      ? "Uploading..."
                      : "Upload Custom QR"}
                  </span>
                </button>
                {form.qrCodePath && (
                  <button
                    type="button"
                    onClick={() => {
                      setQrBroken(false);
                      setForm((prev) => ({ ...prev, qrCodePath: "" }));
                    }}
                    title="Clear custom QR and use Auto UPI QR"
                    className="p-2 bg-white hover:bg-rose-50 border border-slate-300 hover:border-rose-300 rounded-lg text-slate-500 hover:text-rose-600 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Signatory Details (Rahul Sir) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Authorized Signatory Name
              </label>
              <input
                type="text"
                name="signatoryName"
                value={form.signatoryName}
                onChange={handleChange}
                placeholder="Rahul Sharma (Rahul Sir)"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black font-semibold bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Authorized Signatory Title / Designation
              </label>
              <input
                type="text"
                name="signatoryTitle"
                value={form.signatoryTitle}
                onChange={handleChange}
                placeholder="Director & Authorized Signatory"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black font-semibold bg-white"
              />
            </div>
          </div>
        </div>

        {/* ================================================================ */}
        {/* Section 1: Legal Entity Profile */}
        {/* ================================================================ */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
            <Building className="w-4 h-4 text-[#002147]" />
            <h2 className="text-sm font-extrabold text-black uppercase tracking-wider">
              Legal Business Profile &amp; GSTIN
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Company Legal Name
              </label>
              <input
                type="text"
                name="companyName"
                value={form.companyName}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black font-semibold bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                GSTIN Registration Number
              </label>
              <input
                type="text"
                name="gstin"
                value={form.gstin}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black font-mono font-bold bg-white uppercase"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Registered Office Address
            </label>
            <textarea
              name="address"
              rows={2}
              value={form.address}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
              <input
                type="text"
                name="city"
                value={form.city}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">State</label>
              <input
                type="text"
                name="state"
                value={form.state}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">State Code (GST)</label>
              <input
                type="text"
                name="stateCode"
                value={form.stateCode}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black font-mono font-bold bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Pincode</label>
              <input
                type="text"
                name="pincode"
                value={form.pincode}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Office Phone</label>
              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Official Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Website URL</label>
              <input
                type="text"
                name="website"
                value={form.website}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
              />
            </div>
          </div>
        </div>

        {/* ================================================================ */}
        {/* Section 2: Bank Account & Payment Reception */}
        {/* ================================================================ */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
            <CreditCard className="w-4 h-4 text-[#002147]" />
            <h2 className="text-sm font-extrabold text-black uppercase tracking-wider">
              Bank Details (Printed on Invoices &amp; Receipts)
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Bank Name</label>
              <input
                type="text"
                name="bankName"
                value={form.bankName}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Account Holder Name
              </label>
              <input
                type="text"
                name="bankAccountName"
                value={form.bankAccountName}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Account Number</label>
              <input
                type="text"
                name="bankAccountNo"
                value={form.bankAccountNo}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black font-mono font-bold bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">IFSC Code</label>
              <input
                type="text"
                name="bankIfsc"
                value={form.bankIfsc}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black font-mono font-bold bg-white uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Branch Name</label>
              <input
                type="text"
                name="bankBranch"
                value={form.bankBranch}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center space-x-1.5">
              <QrCode className="w-3.5 h-3.5 text-blue-600" />
              <span>UPI ID for Instant QR Scan &amp; Transfer</span>
            </label>
            <input
              type="text"
              name="bankUpiId"
              value={form.bankUpiId}
              onChange={handleChange}
              placeholder="e.g. 070705002637@icici"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black font-mono font-semibold bg-white"
            />
          </div>
        </div>

        {/* ================================================================ */}
        {/* Section 3: Document Prefixes & Terms */}
        {/* ================================================================ */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
            <FileSpreadsheet className="w-4 h-4 text-[#002147]" />
            <h2 className="text-sm font-extrabold text-black uppercase tracking-wider">
              Document Formats, Prefixes &amp; Legal Terms
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Financial Year</label>
              <input
                type="text"
                name="financialYear"
                value={form.financialYear}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black font-mono font-bold bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tax Invoice</label>
              <input
                type="text"
                name="taxInvoicePrefix"
                value={form.taxInvoicePrefix}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black font-mono bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Bill of Supply</label>
              <input
                type="text"
                name="nonTaxInvoicePrefix"
                value={form.nonTaxInvoicePrefix}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black font-mono bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Quotation / Est.</label>
              <input
                type="text"
                name="estimatePrefix"
                value={form.estimatePrefix}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black font-mono bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Fee Receipt</label>
              <input
                type="text"
                name="feeReceiptPrefix"
                value={form.feeReceiptPrefix}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black font-mono bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Default Terms &amp; Conditions (Printed on A4 Invoice Footer)
            </label>
            <textarea
              name="termsAndConditions"
              rows={4}
              value={form.termsAndConditions}
              onChange={handleChange}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white font-mono"
            />
          </div>
        </div>

        {/* Bottom Save Bar */}
        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center space-x-2 px-6 py-3 bg-[#002147] text-white rounded-xl text-xs font-bold hover:bg-[#002147]/90 transition-all shadow-md cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <span>Saving changes...</span>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Save Billing, Signature &amp; Bank Profile</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* ================================================================ */}
      {/* Section 4: Super Admin SMTP & Live Email Testing (Server / App Password) */}
      {/* ================================================================ */}
      <SmtpSettingsPanel embedded />

      {/* ================================================================ */}
      {/* Section 5: Super Admin Dynamic Environment & Integrations */}
      {/* ================================================================ */}
      <RuntimeEnvPanel embedded />
    </div>
  );
}
