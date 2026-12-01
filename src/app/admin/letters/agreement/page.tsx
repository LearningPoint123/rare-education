"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Handshake,
  ShieldCheck,
  Eye,
  ArrowRight,
  FileCheck,
  Award,
  Building2,
  Clock,
  Sparkles,
} from "lucide-react";

export default function AgreementLetterWorkflowPage() {
  const router = useRouter();

  // Form State
  const [partnerType, setPartnerType] = useState<"valuable" | "official">("valuable");
  const [orgName, setOrgName] = useState("MBBS Direct");
  const [repName, setRepName] = useState("Mr. Vikrant Sharma");
  const [repDesignation, setRepDesignation] = useState("Owner");
  const [officeAddress, setOfficeAddress] = useState(
    "Office No. 08, Silver Offices Wave One Tower, near Radisson Blu Hotel, Pocket G, Sector 18, Noida, Uttar Pradesh 201301, India"
  );
  const [countryName, setCountryName] = useState("India");
  const [recommendingPartner, setRecommendingPartner] = useState(
    "Rare Education Consultancy Pvt Ltd, India"
  );

  const [refNumber, setRefNumber] = useState("REC/B2B/2026-27/0016");
  const [regNumber, setRegNumber] = useState("");
  const [academicSession, setAcademicSession] = useState("2026–2027");
  const [issueDate, setIssueDate] = useState("");
  const [validityText, setValidityText] = useState(
    "For the 2026-2027 admission session, unless withdrawn earlier in writing"
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setIssueDate(new Date().toISOString().split("T")[0]);
  }, []);

  const countriesList = [
    "India",
    "Pakistan",
    "Uzbekistan",
    "Kazakhstan",
    "Kyrgyzstan",
    "Russia",
    "Bangladesh",
    "Philippines",
    "Georgia",
    "Nepal",
    "Sri Lanka",
    "United Arab Emirates",
  ];

  // Helper date formatter
  const formatDateDisplay = (d: string) => {
    if (!d) return "24.11.2026";
    const parts = d.split("-");
    if (parts.length === 3) return `${parts[2]}.${parts[1]}.${parts[0]}`;
    return d;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError("");

      const res = await fetch("/api/admin/letters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workflowType: "agreement",
          letterType:
            partnerType === "official"
              ? "official_partner"
              : "valuable_partner",
          orgName,
          repName,
          repDesignation,
          officeAddress,
          partnerCountry: countryName,
          recommendingPartner,
          customRefNumber: refNumber,
          regNumber,
          academicSession,
          issueDate,
          validityText,
        }),
      });

      const data = await res.json();
      if (data.success && data.letterId) {
        router.push(`/admin/letters/preview/${data.letterId}`);
      } else {
        setError(data.error || "Failed to generate agreement letter");
      }
    } catch (err: any) {
      setError(err.message || "Network error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Link
            href="/admin/letters"
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            &larr; Letters Workflows Hub
          </Link>
          <span className="text-slate-300">/</span>
          <Link
            href="/admin/letters/admission"
            className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            Admission Letter (A4)
          </Link>
          <span className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-900 text-xs font-bold border border-blue-200">
            Agreement Letter (2-Page)
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>B2B Authorization Template Synchronized</span>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ======================================================== */}
        {/* LEFT COLUMN: FORM GENERATION PARAMETERS (7 Cols) */}
        {/* ======================================================== */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-[#002147]/10 text-[#002147] rounded-xl">
                <Handshake className="w-5 h-5 text-blue-700" />
              </div>
              <h1 className="text-xl font-extrabold text-black tracking-tight">
                Agreement &amp; Authorization Letter Workflow
              </h1>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Generate official 2-page A4 B2B Student Recruitment Authorization Letters for Valuable &amp; Official Partners.
            </p>
          </div>

          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold rounded-xl">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Agreement Partnership Level */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-2">
                Agreement Partnership Level <span className="text-blue-600">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* A. Valuable Partner */}
                <div
                  onClick={() => setPartnerType("valuable")}
                  className={`relative p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                    partnerType === "valuable"
                      ? "border-[#002147] bg-blue-50/40 shadow-xs"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                          partnerType === "valuable"
                            ? "border-[#002147] bg-[#002147]"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {partnerType === "valuable" && (
                          <div className="w-1.5 h-1.5 rounded-full bg-white" />
                        )}
                      </div>
                      <span className="text-xs font-bold text-[#002147] flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 text-blue-600" />
                        A. Valuable Partner
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                    Exchange and collaborative educational support agreement (Valuable B2B Partner Authorization).
                  </p>
                </div>

                {/* B. Official Partner */}
                <div
                  onClick={() => setPartnerType("official")}
                  className={`relative p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                    partnerType === "official"
                      ? "border-[#002147] bg-blue-50/40 shadow-xs"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                          partnerType === "official"
                            ? "border-[#002147] bg-[#002147]"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {partnerType === "official" && (
                          <div className="w-1.5 h-1.5 rounded-full bg-white" />
                        )}
                      </div>
                      <span className="text-xs font-bold text-[#002147] flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                        B. Official Partner
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                    Authorized institutional representation and accreditation alliance (Official B2B Partner Authorization).
                  </p>
                </div>
              </div>
            </div>

            {/* SECTION 1: AUTHORIZED PARTNER DETAILS */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100">
                <span className="text-xs font-extrabold text-[#002147] uppercase tracking-wider">
                  1. Authorized Partner Details
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Company Name <span className="text-blue-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MBBS Direct"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-600 font-medium text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Owner / Authorized Representative <span className="text-blue-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mr. Vikrant Sharma"
                    value={repName}
                    onChange={(e) => setRepName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-600 font-medium text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Representative Role <span className="text-blue-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Owner"
                    value={repDesignation}
                    onChange={(e) => setRepDesignation(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-600 font-medium text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Office Address <span className="text-blue-600">*</span>
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="e.g. Office No. 08, Silver Offices Wave One Tower..."
                  value={officeAddress}
                  onChange={(e) => setOfficeAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-600 font-medium text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Country <span className="text-blue-600">*</span>
                  </label>
                  <select
                    value={countryName}
                    onChange={(e) => setCountryName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-600 font-medium text-slate-900"
                  >
                    {countriesList.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Issuing Authority
                  </label>
                  <input
                    type="text"
                    disabled
                    value={recommendingPartner}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-600 font-semibold cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 2: LETTER REFERENCE, DATE & SESSION */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100">
                <span className="text-xs font-extrabold text-[#002147] uppercase tracking-wider">
                  2. Letter Reference, Date &amp; Session
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Reference No. <span className="text-blue-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={refNumber}
                    onChange={(e) => setRefNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-600 font-mono font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Partnership Agreement Ref.
                  </label>
                  <input
                    type="text"
                    placeholder="Leave blank for underline"
                    value={regNumber}
                    onChange={(e) => setRegNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-600 font-mono text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Academic Session <span className="text-blue-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={academicSession}
                    onChange={(e) => setAcademicSession(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-600 font-medium text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Issue Date <span className="text-blue-600">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-600 font-medium text-slate-900"
                  />
                </div>
              </div>

              {/* Validity Clause */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Validity Clause
                </label>
                <input
                  type="text"
                  value={validityText}
                  onChange={(e) => setValidityText(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-600 font-medium text-slate-900"
                />
              </div>
            </div>

            {/* Submit Button (Royal Blue Gradient as requested) */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 bg-gradient-to-r from-[#002147] via-[#1e40af] to-[#2563eb] hover:from-[#093568] hover:to-[#1d4ed8] text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              <span>{submitting ? "Saving Agreement..." : "Save & Generate 2-Page A4 PDF Agreement"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* ======================================================== */}
        {/* RIGHT COLUMN: LIVE REAL-TIME 2-PAGE PREVIEW (5 Cols) */}
        {/* ======================================================== */}
        <div className="lg:col-span-5 sticky top-20">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
            {/* Top Preview Bar */}
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#002147] uppercase tracking-wider">
                <Eye className="w-4 h-4 text-blue-600" />
                <span>Live 2-Page PDF Preview</span>
              </span>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                2 Pages (A4 Portrait)
              </span>
            </div>

            {/* Scrollable Mini Pages */}
            <div className="space-y-4 max-h-[750px] overflow-y-auto pr-1 custom-scrollbar">
              {/* ---------------- MINI PAGE 1 ---------------- */}
              <div
                className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs text-black"
                style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
              >
                <div className="text-[7px] text-slate-400 font-bold tracking-widest uppercase mb-1 text-right">
                  Page 1 of 2
                </div>

                {/* Rare Education Letterhead Header */}
                <div className="text-center mb-1.5">
                  <Image
                    src="/images/letters/letterhead_logo.webp"
                    alt="Rare Education Logo"
                    width={40}
                    height={40}
                    className="h-8 w-auto object-contain mx-auto"
                    priority
                  />
                  <h4 className="text-[10px] font-black text-[#002147] uppercase tracking-wide mt-1">
                    RARE EDUCATION CONSULTANCY PVT LTD
                  </h4>
                  <p className="text-[6.5px] text-gray-600 font-medium">
                    H.No.35, Near Canara Bank, PO: Khanapara, Dispur, Kamrup Metro, Assam 781022
                  </p>
                  <p className="text-[6px] text-gray-500">
                    Phone: +91 8707525025 | Email: info@rareeducation.in | Web: rareeducation.in
                  </p>
                </div>

                <hr className="border-t-2 border-[#002147] my-1.5" />

                {/* Title */}
                <div className="text-center my-1.5">
                  <h5 className="text-[9px] font-black text-[#002147] uppercase tracking-wide leading-none">
                    AUTHORIZATION LETTER
                  </h5>
                  <p className="text-[6.8px] text-blue-900 font-bold mt-0.5">
                    B2B Student Recruitment Partnership | Academic Session {academicSession}
                  </p>
                </div>

                {/* Meta Grid */}
                <div className="grid grid-cols-2 gap-2 text-[6.5px] border border-blue-100 p-1.5 bg-blue-50/40 rounded mb-2">
                  <div>
                    <p><strong>Reference No:</strong> {refNumber}</p>
                    <p><strong>Partnership Agreement Ref:</strong> {regNumber || "_____________________"}</p>
                  </div>
                  <div>
                    <p><strong>Date:</strong> {formatDateDisplay(issueDate)}</p>
                    <p><strong>Validity:</strong> {validityText}</p>
                  </div>
                </div>

                {/* Body Text */}
                <div className="text-[6.8px] text-justify leading-[1.35] space-y-1.5 text-black">
                  <p className="font-bold">To Whom It May Concern,</p>
                  <p>
                    <strong>Rare Education Consultancy Pvt Ltd</strong>, Assam, India, hereby confirms and recognizes <strong>{orgName}</strong>, represented by its {repDesignation.toLowerCase()}, <strong>{repName}</strong>, as{" "}
                    <strong>
                      {partnerType === "official"
                        ? "an Official B2B Partner"
                        : "a Valuable B2B Partner"}
                    </strong>{" "}
                    for international medical student recruitment and counseling for the <strong>{academicSession}</strong> academic session, subject to the conditions and limitations stated in this letter.
                  </p>

                  <p className="font-bold text-[7px] uppercase pt-0.5 text-[#002147]">
                    AUTHORIZED PARTNER DETAILS
                  </p>
                  <table className="w-full text-[6.2px] border-collapse border border-gray-300">
                    <tbody>
                      <tr>
                        <td className="w-1/3 bg-gray-100 p-1 font-bold border border-gray-300">Company Name</td>
                        <td className="p-1 border border-gray-300 font-bold">{orgName}</td>
                      </tr>
                      <tr>
                        <td className="bg-gray-100 p-1 font-bold border border-gray-300">Owner / Rep</td>
                        <td className="p-1 border border-gray-300">{repName} ({repDesignation})</td>
                      </tr>
                      <tr>
                        <td className="bg-gray-100 p-1 font-bold border border-gray-300">Office Address</td>
                        <td className="p-1 border border-gray-300 truncate max-w-[170px]">{officeAddress}</td>
                      </tr>
                    </tbody>
                  </table>

                  <p className="font-bold text-[7px] uppercase pt-0.5 text-[#002147]">
                    SCOPE OF AUTHORIZATION
                  </p>
                  <ul className="list-disc pl-3 text-[6px] space-y-0.5 text-gray-700">
                    <li>Promote relevant medical education programmes &amp; approved admission information.</li>
                    <li>Refer prospective student applicants to Rare Education for international admissions.</li>
                    <li>Assist with collection and verification of student applicant dossiers.</li>
                  </ul>
                </div>

                <div className="border-t border-gray-200 mt-2 pt-1 text-center text-[5.5px] text-gray-500 uppercase tracking-widest font-semibold">
                  RARE EDUCATION CONSULTANCY PVT LTD | B2B PARTNERSHIP | SESSION {academicSession}
                </div>
              </div>

              {/* ---------------- MINI PAGE 2 ---------------- */}
              <div
                className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs text-black"
                style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
              >
                <div className="text-[7px] text-slate-400 font-bold tracking-widest uppercase mb-1 text-right">
                  Page 2 of 2
                </div>

                <div className="flex items-center justify-between border-b pb-1 border-[#002147] mb-2">
                  <div className="flex items-center gap-1.5">
                    <Image
                      src="/images/letters/letterhead_logo.webp"
                      alt="Logo"
                      width={20}
                      height={20}
                      className="h-4 w-auto object-contain"
                    />
                    <span className="text-[7.5px] font-black uppercase text-[#002147]">
                      RARE EDUCATION CONSULTANCY PVT LTD
                    </span>
                  </div>
                  <span className="text-[6.5px] font-mono text-gray-500">Ref: {refNumber}</span>
                </div>

                <div className="text-[6.8px] text-justify leading-[1.35] space-y-2 text-black">
                  <p className="font-bold text-[7px] uppercase text-[#002147]">
                    REGULATORY COMPLIANCE &amp; OBLIGATIONS
                  </p>
                  <p>
                    The authorized partner agrees to follow ethical student counseling, accurate fee structures, and adherence to National Medical Commission (NMC), WHO, and foreign university guidelines. Any unauthorized commitment or material misrepresentation leads to immediate cancellation of this authorization.
                  </p>

                  <div className="pt-2">
                    <p className="text-[6.8px] font-bold text-center text-gray-600 uppercase mb-2">
                      AUTHORIZED SIGNATORIES &amp; ACCEPTANCE
                    </p>

                    <div className="grid grid-cols-2 gap-3 text-[6px]">
                      {/* Rare Education Signatory (Rahul Sir) */}
                      <div className="border border-blue-200 p-2 rounded bg-blue-50/40 space-y-0.5">
                        <span className="font-bold text-[#002147] block mb-1">
                          For Rare Education:
                        </span>
                        <div className="h-5 flex items-end">
                          <Image
                            src="/images/letters/signature.webp"
                            alt="Rahul Sir Signature"
                            width={60}
                            height={20}
                            className="h-4 w-auto object-contain"
                          />
                        </div>
                        <p className="font-bold text-black text-[6.5px]">Rahul Sharma (Rahul Sir)</p>
                        <p className="italic text-gray-600 text-[5.5px]">Director &amp; Authorized Signatory</p>
                        <p className="font-bold text-blue-900 text-[5.5px]">Rare Education Consultancy Pvt Ltd</p>
                      </div>

                      {/* Partner Signatory */}
                      <div className="border border-gray-300 p-2 rounded bg-gray-50/50 space-y-0.5">
                        <span className="font-bold text-gray-500 block mb-1">Acknowledged By Partner:</span>
                        <div className="h-5 border-b border-dashed border-gray-300 mb-0.5" />
                        <p className="font-bold text-black text-[6.5px]">{repName}</p>
                        <p className="text-gray-600 text-[5.5px]">{repDesignation}</p>
                        <p className="font-bold text-blue-900 text-[5.5px] truncate">{orgName}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-1.5 bg-gray-50 rounded text-[5.8px] text-gray-500 border border-gray-200 mt-2">
                    <strong>Registry Archive:</strong> Registered under document reference <code>{refNumber}</code> in Rare Education Central Secretariat records.
                  </div>
                </div>

                <div className="border-t border-gray-200 mt-2 pt-1 text-center text-[5.5px] text-gray-500 uppercase tracking-widest font-semibold">
                  RARE EDUCATION CONSULTANCY PVT LTD | B2B PARTNERSHIP | SESSION {academicSession}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
