"use client";

import { useState, useEffect } from "react";

export interface AdmissionLetterProps {
  studentId?: string;
  admissionRefNo: string;
  enrollmentDate?: string;
  issueDate?: string;
  fullName: string;
  passportNumber: string;
  dateOfBirth?: string;
  nationality?: string;
  universityName: string;
  country: string;
  universityLogoUrl?: string;
  courseName: string;
  academicSession?: string;
  enrollmentStatus?: string;
  currency?: string;
  totalPackageFee: number;
  amountPaid: number;
  balanceDue?: number;
  isTransfer?: boolean;
  previousInstitution?: string;
  organizationName?: string;
  officeAddress?: string;
  officePhone?: string;
  officeEmail?: string;
  officeWebsite?: string;
  signatoryName?: string;
  signatoryTitle?: string;
  containerId?: string;
}

function formatMoney(amount: number, currency: string): string {
  const safe = Math.max(0, Math.round(Number(amount) || 0));
  const curr = (currency || "USD").toUpperCase();
  if (curr === "INR") return `₹${safe.toLocaleString("en-IN")}`;
  return `${curr} ${safe.toLocaleString("en-US")}`;
}

export default function ProvisionalAdmissionLetterA4({
  studentId,
  admissionRefNo,
  enrollmentDate,
  issueDate,
  fullName,
  passportNumber,
  dateOfBirth,
  nationality,
  universityName,
  country,
  universityLogoUrl,
  courseName,
  academicSession = "2026-2027",
  enrollmentStatus = "Active Enrollment",
  currency = "USD",
  totalPackageFee,
  amountPaid,
  balanceDue,
  isTransfer = false,
  previousInstitution,
  organizationName = "RARE EDUCATION CONSULTANCY PVT LTD",
  officeAddress = "H.No.35, Near Canara Bank, PO: Khanapara, Dispur, Kamrup Metro, Assam 781022",
  officePhone = "+91 8707525025",
  officeEmail = "info@rareeducation.in",
  officeWebsite = "https://rareeducation.in",
  signatoryName = "Rahul Sharma (Rahul Sir)",
  signatoryTitle = "Director & Authorized Signatory",
  containerId = "printable-a4-letter",
}: AdmissionLetterProps) {
  const [uniLogoError, setUniLogoError] = useState(false);
  const [siteOrigin, setSiteOrigin] = useState(
    (officeWebsite || "https://rareeducation.in").replace(/\/+$/, "")
  );

  useEffect(() => {
    setUniLogoError(false);
  }, [universityLogoUrl, universityName]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location?.origin) {
      setSiteOrigin(window.location.origin);
    }
  }, []);

  const safeTotal = Math.max(0, Number(totalPackageFee) || 0);
  const safePaid = Math.max(0, Number(amountPaid) || 0);
  const safeDue =
    balanceDue !== undefined ? Math.max(0, Number(balanceDue)) : Math.max(0, safeTotal - safePaid);

  const feeStatus: "Paid" | "Partially Paid" | "Pending" =
    safeTotal > 0 && safePaid >= safeTotal
      ? "Paid"
      : safePaid > 0
      ? "Partially Paid"
      : "Pending";

  const feeStatusBadgeStyle =
    feeStatus === "Paid"
      ? { backgroundColor: "#ecfdf5", color: "#065f46", borderColor: "#34d399" }
      : feeStatus === "Partially Paid"
      ? { backgroundColor: "#eff6ff", color: "#1e40af", borderColor: "#60a5fa" }
      : { backgroundColor: "#fffbeb", color: "#92400e", borderColor: "#f59e0b" };

  const displayIssueDate = issueDate || new Date().toLocaleDateString("en-GB");
  const displayEnrollDate = enrollmentDate || displayIssueDate;
  const displayStudentId = studentId || admissionRefNo;
  const verifyUrl = `${siteOrigin}/verify?ref=${encodeURIComponent(admissionRefNo)}`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
    verifyUrl
  )}`;

  // Single primary logo: dynamic University Logo from DB, fallback to Rare Education crest if missing
  const activeLogoSrc =
    universityLogoUrl && universityLogoUrl.trim() && !uniLogoError
      ? universityLogoUrl.trim()
      : "/images/letters/letterhead_logo.webp";

  return (
    <>
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0 !important;
          }
          html,
          body {
            width: 210mm !important;
            height: 296mm !important;
            max-height: 296mm !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
            background: #ffffff !important;
          }
          body * {
            visibility: hidden !important;
          }
          #${containerId},
          #${containerId} * {
            visibility: visible !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          #${containerId} {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 210mm !important;
            height: 296mm !important;
            min-height: 296mm !important;
            max-height: 296mm !important;
            margin: 0 !important;
            padding: 7mm !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            background: #ffffff !important;
            overflow: hidden !important;
            box-sizing: border-box !important;
            page-break-after: avoid !important;
            break-after: avoid !important;
          }
        }
      `}</style>

      {/* Outer A4 Sheet (Exact 210 × 296 mm — guaranteed single page in PDF/Print) */}
      <div
        id={containerId}
        className="w-[210mm] h-[296mm] min-h-[296mm] max-h-[296mm] bg-white text-black p-[7mm] shadow-2xl border border-slate-300 relative box-border overflow-hidden"
        style={{ fontFamily: "'Times New Roman', Times, serif", color: "#0f172a" }}
      >
        {/* Elegant Institutional Double Frame filling the full single A4 sheet */}
        <div
          className="w-full h-full p-[2px] flex flex-col box-border"
          style={{ border: "2px solid #002147" }}
        >
          <div
            className="w-full h-full px-[10mm] py-[7mm] flex flex-col justify-between bg-white box-border"
            style={{ border: "1px solid #c8a23a" }}
          >
            {/* TOP & MIDDLE CONTENT */}
            <div className="space-y-3">
              {/* SINGLE CENTERED LOGO LETTERHEAD */}
              <div className="text-center">
                <div className="h-[56px] flex items-center justify-center mb-1">
                  <img
                    src={activeLogoSrc}
                    alt={`${universityName} Official Logo`}
                    onError={() => setUniLogoError(true)}
                    className="max-h-full max-w-[130px] w-auto h-auto object-contain mx-auto"
                  />
                </div>
                <h1
                  className="text-[15pt] font-black tracking-wide uppercase font-serif leading-tight"
                  style={{ color: "#002147" }}
                >
                  {universityName}
                </h1>
                <p
                  className="text-[9pt] font-bold uppercase tracking-wider mt-0.5 font-sans"
                  style={{ color: "#1e3a5f" }}
                >
                  Authorized International Admissions Desk • {organizationName}
                </p>
                <p className="text-[8pt] mt-0.5 font-serif" style={{ color: "#334155" }}>
                  {officeAddress}
                </p>
                <p className="text-[7.8pt] font-serif" style={{ color: "#334155" }}>
                  Phone: {officePhone} &nbsp;|&nbsp; E-mail: {officeEmail} &nbsp;|&nbsp; Website:{" "}
                  {officeWebsite}
                </p>
              </div>

              {/* Navy + Gold Accent Divider */}
              <div className="space-y-[2px]">
                <div className="h-[2.5px] w-full" style={{ backgroundColor: "#002147" }} />
                <div className="h-[1px] w-full" style={{ backgroundColor: "#c8a23a" }} />
              </div>

              {/* Ref No., Student ID & Date Row */}
              <div className="flex items-center justify-between text-[9.5pt] font-bold font-serif">
                <div>
                  <span style={{ color: "#475569", fontWeight: 400 }}>Ref No: </span>
                  <span className="font-mono" style={{ color: "#002147" }}>
                    {admissionRefNo}
                  </span>
                  {displayStudentId && displayStudentId !== admissionRefNo && (
                    <span className="ml-3" style={{ color: "#334155" }}>
                      <span style={{ color: "#64748b", fontWeight: 400 }}>| Student ID: </span>
                      <span className="font-mono">{displayStudentId}</span>
                    </span>
                  )}
                </div>
                <div>
                  <span style={{ color: "#475569", fontWeight: 400 }}>Date: </span>
                  <span style={{ color: "#0f172a" }}>{displayIssueDate}</span>
                </div>
              </div>

              {/* Document Title Banner (Explicit dark navy text so print never turns it white) */}
              <div
                className="text-center py-2 px-2"
                style={{
                  backgroundColor: "#f1f5f9",
                  borderTop: "1px solid #cbd5e1",
                  borderBottom: "1px solid #cbd5e1",
                }}
              >
                <h2
                  className="text-[12pt] font-black tracking-wider uppercase font-serif"
                  style={{ color: "#002147" }}
                >
                  {isTransfer
                    ? "PROVISIONAL TRANSFER ENROLLMENT CONFIRMATION LETTER"
                    : "PROVISIONAL ENROLLMENT & ADMISSION CONFIRMATION LETTER"}
                </h2>
                <p
                  className="text-[8.5pt] font-bold uppercase tracking-widest font-sans mt-0.5"
                  style={{ color: "#334155" }}
                >
                  Academic Session {academicSession} • Republic of {country}
                </p>
              </div>

              {/* Intro Paragraph */}
              <p
                className="text-[9.8pt] text-justify leading-[1.55]"
                style={{ color: "#0f172a" }}
              >
                This is to officially certify that <strong>{fullName.toUpperCase()}</strong> has
                been provisionally registered and enrolled through{" "}
                <strong>{organizationName}</strong> for admission to the{" "}
                <strong>{courseName}</strong> program at <strong>{universityName}</strong> (
                {country}) for the <strong>{academicSession}</strong> academic intake, as per the
                verified registration particulars below:
              </p>

              {/* 1. Student & Enrollment Particulars Table */}
              <div
                className="rounded overflow-hidden print:break-inside-avoid"
                style={{ border: "1px solid #94a3b8" }}
              >
                <div
                  className="px-3 py-1 text-[8pt] font-bold uppercase tracking-wider font-sans"
                  style={{ backgroundColor: "#002147", color: "#ffffff" }}
                >
                  1. Student Registration &amp; Enrollment Particulars
                </div>
                <table className="w-full text-[9.3pt] font-serif border-collapse">
                  <tbody>
                    <tr className="border-b border-slate-200">
                      <td className="w-[23%] px-3 py-1 font-bold bg-slate-50">Candidate Name</td>
                      <td className="w-[29%] px-3 py-1 font-bold uppercase">{fullName}</td>
                      <td className="w-[22%] px-3 py-1 font-bold bg-slate-50">Student ID</td>
                      <td
                        className="w-[26%] px-3 py-1 font-mono font-bold"
                        style={{ color: "#002147" }}
                      >
                        {displayStudentId}
                      </td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="px-3 py-1 font-bold bg-slate-50">Passport Number</td>
                      <td className="px-3 py-1 font-mono font-bold">
                        {passportNumber || "Pending Update"}
                      </td>
                      <td className="px-3 py-1 font-bold bg-slate-50">Enrollment Date</td>
                      <td className="px-3 py-1">{displayEnrollDate}</td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="px-3 py-1 font-bold bg-slate-50">Date of Birth</td>
                      <td className="px-3 py-1">{dateOfBirth || "N/A"}</td>
                      <td className="px-3 py-1 font-bold bg-slate-50">Nationality</td>
                      <td className="px-3 py-1 uppercase">{nationality || "INDIAN"}</td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="px-3 py-1 font-bold bg-slate-50">University Name</td>
                      <td
                        className="px-3 py-1 font-bold"
                        style={{ color: "#002147" }}
                        colSpan={3}
                      >
                        {universityName} — Republic of {country}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-1 font-bold bg-slate-50">Program / Course</td>
                      <td className="px-3 py-1 font-semibold">{courseName}</td>
                      <td className="px-3 py-1 font-bold bg-slate-50">Enrollment Status</td>
                      <td className="px-3 py-1 font-bold" style={{ color: "#065f46" }}>
                        {enrollmentStatus}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* 2. Fee Summary & Live Payment Status */}
              <div
                className="rounded overflow-hidden print:break-inside-avoid"
                style={{ border: "1px solid #94a3b8" }}
              >
                <div
                  className="px-3 py-1.5 flex items-center justify-between border-b border-slate-300 font-sans"
                  style={{ backgroundColor: "#f1f5f9" }}
                >
                  <span
                    className="text-[8pt] font-extrabold uppercase tracking-wider"
                    style={{ color: "#002147" }}
                  >
                    2. Fee Summary &amp; Live Payment Status (1-Year Package)
                  </span>
                  <span
                    className="px-2 py-0.5 rounded border text-[7.5pt] font-extrabold uppercase"
                    style={feeStatusBadgeStyle}
                  >
                    Fee Status: {feeStatus}
                  </span>
                </div>
                <div className="grid grid-cols-3 divide-x divide-slate-200 text-center font-sans bg-white">
                  <div className="py-2 px-2">
                    <div className="text-[7pt] uppercase font-bold" style={{ color: "#64748b" }}>
                      Total Package Fee
                    </div>
                    <div
                      className="text-[11.5pt] font-black mt-0.5"
                      style={{ color: "#002147" }}
                    >
                      {formatMoney(safeTotal, currency)}
                    </div>
                  </div>
                  <div className="py-2 px-2">
                    <div className="text-[7pt] uppercase font-bold" style={{ color: "#64748b" }}>
                      Amount Paid (Verified)
                    </div>
                    <div
                      className="text-[11.5pt] font-black mt-0.5"
                      style={{ color: "#047857" }}
                    >
                      {formatMoney(safePaid, currency)}
                    </div>
                  </div>
                  <div className="py-2 px-2">
                    <div className="text-[7pt] uppercase font-bold" style={{ color: "#64748b" }}>
                      Balance Due
                    </div>
                    <div
                      className="text-[11.5pt] font-black mt-0.5"
                      style={{ color: "#b45309" }}
                    >
                      {formatMoney(safeDue, currency)}
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Program Specifications & Regulatory Compliance */}
              <div
                className="rounded px-3.5 py-2.5 print:break-inside-avoid"
                style={{ backgroundColor: "#f8fafc", border: "1px solid #cbd5e1" }}
              >
                <div
                  className="text-[8pt] font-extrabold uppercase tracking-wider font-sans mb-1"
                  style={{ color: "#002147" }}
                >
                  3. Program Highlights &amp; Regulatory Recognition
                </div>
                <div
                  className="grid grid-cols-2 gap-x-4 gap-y-1 text-[9pt]"
                  style={{ color: "#1e293b" }}
                >
                  <div>
                    • <strong>Degree Awarded:</strong> MD Physician (MBBS Equivalent)
                  </div>
                  <div>
                    • <strong>Medium:</strong> 100% English Medium Program
                  </div>
                  <div>
                    • <strong>Recognition:</strong> WDOMS, WHO &amp; NMC FMGL Compliant
                  </div>
                  <div>
                    • <strong>Accommodation:</strong> Dedicated Indian Hostel &amp; Mess
                  </div>
                </div>
              </div>

              {isTransfer && previousInstitution && (
                <p
                  className="px-3 py-1.5 rounded text-[8.8pt]"
                  style={{
                    backgroundColor: "#eff6ff",
                    border: "1px solid #bfdbfe",
                    color: "#1e3a8a",
                  }}
                >
                  <strong>Transfer Evaluation:</strong> Previous institution recorded as{" "}
                  <strong>{previousInstitution}</strong>. Academic transcripts and credit hours are
                  subject to university credit migration approval.
                </p>
              )}

              {/* 4. Admission & Fee Conditions Box */}
              <div
                className="px-3 py-2 rounded text-[8.8pt] leading-[1.45] text-justify"
                style={
                  feeStatus === "Paid"
                    ? {
                        backgroundColor: "#ecfdf5",
                        border: "1px solid #6ee7b7",
                        color: "#064e3b",
                      }
                    : {
                        backgroundColor: "#fffbeb",
                        border: "1px solid #fcd34d",
                        color: "#78350f",
                      }
                }
              >
                <strong>Admission &amp; Fee Conditions: </strong>
                {feeStatus === "Pending"
                  ? "Student registration is completed; however, university fees are currently PENDING (unpaid). This is a provisional enrollment confirmation only — final university admission confirmation, visa invitation letter, and seat confirmation are strictly subject to fee payment verification and official university confirmation."
                  : feeStatus === "Partially Paid"
                  ? `Student registration is completed with partial verified payment of ${formatMoney(
                      safePaid,
                      currency
                    )}; remaining balance due is ${formatMoney(
                      safeDue,
                      currency
                    )}. Final university admission confirmation and visa processing remain subject to remaining fee settlement and official university confirmation.`
                  : "Student registration and 1-year fee settlement have been recorded. Final campus enrolment remains subject to original document verification upon arrival and official university confirmation."}
              </div>
            </div>

            {/* BOTTOM SIGNATURE, QR SEAL & INSTITUTIONAL FOOTER */}
            <div className="pt-2 print:break-inside-avoid">
              <div
                className="pt-2.5 flex justify-between items-end"
                style={{ borderTop: "1.5px solid #cbd5e1" }}
              >
                {/* Authorized Signatory */}
                <div className="space-y-0.5 font-serif">
                  <div className="h-11 flex items-end">
                    <img
                      src="/images/letters/signature.webp"
                      alt="Authorized Signature"
                      className="h-10 w-auto object-contain"
                    />
                  </div>
                  <p className="text-[10.5pt] font-black" style={{ color: "#0f172a" }}>
                    {signatoryName}
                  </p>
                  <p className="text-[8.5pt] italic" style={{ color: "#334155" }}>
                    {signatoryTitle}
                  </p>
                  <p className="text-[8pt] font-bold uppercase" style={{ color: "#002147" }}>
                    {organizationName}
                  </p>
                </div>

                {/* Center Official Stamp Pill */}
                <div className="flex flex-col items-center justify-center pb-1">
                  <div
                    className="px-3 py-1 rounded text-center font-sans"
                    style={{
                      border: "1.5px solid #94a3b8",
                      backgroundColor: "#f8fafc",
                    }}
                  >
                    <div
                      className="text-[7pt] font-black uppercase tracking-widest"
                      style={{ color: "#002147" }}
                    >
                      OFFICIAL ADMISSION DESK
                    </div>
                    <div className="text-[6.2pt] font-semibold mt-0.5" style={{ color: "#475569" }}>
                      Verified Electronic Record
                    </div>
                  </div>
                </div>

                {/* QR Verification Seal */}
                <div className="text-center flex flex-col items-center">
                  <div
                    className="w-[66px] h-[66px] p-1 bg-white rounded flex items-center justify-center"
                    style={{ border: "1px solid #94a3b8" }}
                  >
                    <img
                      src={qrImageUrl}
                      alt="Verification QR Code"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span
                    className="text-[6.5pt] font-bold uppercase tracking-wider mt-0.5 font-sans"
                    style={{ color: "#334155" }}
                  >
                    Scan to Verify
                  </span>
                  <span className="text-[6pt] font-mono" style={{ color: "#64748b" }}>
                    {admissionRefNo}
                  </span>
                </div>
              </div>

              {/* Bottom Institutional Strip */}
              <div
                className="mt-2 pt-1.5 flex items-center justify-between text-[7.2pt] font-sans"
                style={{ borderTop: "1px solid #e2e8f0", color: "#64748b" }}
              >
                <span>{organizationName} • Official University Liaison Desk</span>
                <span>Verify online: rareeducation.in/verify</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
