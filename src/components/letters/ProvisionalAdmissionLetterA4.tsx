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

  useEffect(() => {
    setUniLogoError(false);
  }, [universityLogoUrl, universityName]);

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

  const feeStatusBadgeClass =
    feeStatus === "Paid"
      ? "bg-emerald-50 text-emerald-800 border-emerald-400"
      : feeStatus === "Partially Paid"
      ? "bg-blue-50 text-blue-800 border-blue-400"
      : "bg-amber-50 text-amber-900 border-amber-400";

  const displayIssueDate = issueDate || new Date().toLocaleDateString("en-GB");
  const displayEnrollDate = enrollmentDate || displayIssueDate;
  const displayStudentId = studentId || admissionRefNo;
  const verifyUrl = `https://rareeducation.in/verify?ref=${encodeURIComponent(admissionRefNo)}`;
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
            margin: 0;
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
            height: 297mm !important;
            min-height: 297mm !important;
            max-height: 297mm !important;
            margin: 0 !important;
            padding: 8mm !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            background: #ffffff !important;
            overflow: hidden !important;
          }
        }
      `}</style>

      {/* Outer A4 Sheet (Exact 210 × 297 mm) */}
      <div
        id={containerId}
        className="w-[210mm] h-[297mm] min-h-[297mm] bg-white text-black p-[8mm] shadow-2xl border border-slate-300 relative box-border"
        style={{ fontFamily: "'Times New Roman', Times, serif" }}
      >
        {/* Elegant Institutional Double Frame filling the full A4 sheet */}
        <div className="w-full h-full border-[2px] border-[#002147] p-[2px] flex flex-col">
          <div className="w-full h-full border border-[#c8a23a]/80 px-[11mm] py-[8mm] flex flex-col justify-between bg-white">
            {/* TOP & MIDDLE CONTENT */}
            <div className="space-y-4">
              {/* SINGLE CENTERED LOGO LETTERHEAD */}
              <div className="text-center">
                <div className="h-[68px] flex items-center justify-center mb-1.5">
                  <img
                    src={activeLogoSrc}
                    alt={`${universityName} Official Logo`}
                    onError={() => setUniLogoError(true)}
                    className="max-h-full max-w-[140px] w-auto h-auto object-contain mx-auto"
                  />
                </div>
                <h1 className="text-[15.5pt] font-black tracking-wide text-[#002147] uppercase font-serif leading-tight">
                  {universityName}
                </h1>
                <p className="text-[9.5pt] font-bold text-[#002147]/90 uppercase tracking-wider mt-0.5 font-sans">
                  Authorized International Admissions Desk • {organizationName}
                </p>
                <p className="text-[8.2pt] text-gray-700 mt-1 font-serif">
                  {officeAddress}
                </p>
                <p className="text-[8pt] text-gray-700 font-serif">
                  Phone: {officePhone} &nbsp;|&nbsp; E-mail: {officeEmail} &nbsp;|&nbsp; Website:{" "}
                  {officeWebsite}
                </p>
              </div>

              {/* Navy + Gold Accent Divider */}
              <div className="space-y-[2px]">
                <div className="h-[2.5px] bg-[#002147] w-full" />
                <div className="h-[1px] bg-[#c8a23a] w-full" />
              </div>

              {/* Ref No., Student ID & Date Row */}
              <div className="flex items-center justify-between text-[10pt] font-bold font-serif">
                <div>
                  <span className="text-gray-600 font-normal">Ref No: </span>
                  <span className="font-mono text-[#002147]">{admissionRefNo}</span>
                  {displayStudentId && displayStudentId !== admissionRefNo && (
                    <span className="ml-3 text-gray-700">
                      <span className="text-gray-500 font-normal">| Student ID: </span>
                      <span className="font-mono">{displayStudentId}</span>
                    </span>
                  )}
                </div>
                <div>
                  <span className="text-gray-600 font-normal">Date: </span>
                  <span>{displayIssueDate}</span>
                </div>
              </div>

              {/* Document Title Banner */}
              <div className="text-center py-2 bg-[#002147]/[0.04] border-y border-[#002147]/20">
                <h2 className="text-[13pt] font-black text-[#002147] tracking-wider uppercase font-serif">
                  {isTransfer
                    ? "PROVISIONAL TRANSFER ENROLLMENT CONFIRMATION LETTER"
                    : "PROVISIONAL ENROLLMENT & ADMISSION CONFIRMATION LETTER"}
                </h2>
                <p className="text-[9pt] font-bold text-slate-700 uppercase tracking-widest font-sans mt-0.5">
                  Academic Session {academicSession} • Republic of {country}
                </p>
              </div>

              {/* Intro Paragraph */}
              <p className="text-[10.2pt] text-justify leading-[1.6] text-black">
                This is to officially certify that <strong>{fullName.toUpperCase()}</strong> has
                been provisionally registered and enrolled through{" "}
                <strong>{organizationName}</strong> for admission to the{" "}
                <strong>{courseName}</strong> program at <strong>{universityName}</strong> (
                {country}) for the <strong>{academicSession}</strong> academic intake, as per the
                verified registration particulars below:
              </p>

              {/* Student & Enrollment Particulars Table */}
              <div className="border border-[#002147]/30 rounded overflow-hidden print:break-inside-avoid">
                <div className="bg-[#002147] text-white px-3.5 py-1.5 text-[8.5pt] font-bold uppercase tracking-wider font-sans">
                  1. Student Registration &amp; Enrollment Particulars
                </div>
                <table className="w-full text-[9.8pt] font-serif border-collapse">
                  <tbody>
                    <tr className="border-b border-slate-200">
                      <td className="w-[23%] px-3 py-1.5 font-bold bg-slate-50">Candidate Name</td>
                      <td className="w-[29%] px-3 py-1.5 font-bold uppercase">{fullName}</td>
                      <td className="w-[22%] px-3 py-1.5 font-bold bg-slate-50">Student ID</td>
                      <td className="w-[26%] px-3 py-1.5 font-mono font-bold text-[#002147]">
                        {displayStudentId}
                      </td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="px-3 py-1.5 font-bold bg-slate-50">Passport Number</td>
                      <td className="px-3 py-1.5 font-mono font-bold">
                        {passportNumber || "Pending Update"}
                      </td>
                      <td className="px-3 py-1.5 font-bold bg-slate-50">Enrollment Date</td>
                      <td className="px-3 py-1.5">{displayEnrollDate}</td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="px-3 py-1.5 font-bold bg-slate-50">Date of Birth</td>
                      <td className="px-3 py-1.5">{dateOfBirth || "N/A"}</td>
                      <td className="px-3 py-1.5 font-bold bg-slate-50">Nationality</td>
                      <td className="px-3 py-1.5 uppercase">{nationality || "INDIAN"}</td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="px-3 py-1.5 font-bold bg-slate-50">University Name</td>
                      <td className="px-3 py-1.5 font-bold text-[#002147]" colSpan={3}>
                        {universityName} — Republic of {country}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-1.5 font-bold bg-slate-50">Program / Course</td>
                      <td className="px-3 py-1.5 font-semibold">{courseName}</td>
                      <td className="px-3 py-1.5 font-bold bg-slate-50">Enrollment Status</td>
                      <td className="px-3 py-1.5 font-bold text-emerald-800">{enrollmentStatus}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* 2. Fee Summary & Live Payment Status */}
              <div className="border border-[#002147]/30 rounded overflow-hidden print:break-inside-avoid">
                <div className="bg-slate-100 px-3.5 py-1.5 flex items-center justify-between border-b border-slate-300 font-sans">
                  <span className="text-[8.5pt] font-extrabold uppercase tracking-wider text-[#002147]">
                    2. Fee Summary &amp; Live Payment Status (1-Year Package)
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded border text-[8pt] font-extrabold uppercase ${feeStatusBadgeClass}`}
                  >
                    Fee Status: {feeStatus}
                  </span>
                </div>
                <div className="grid grid-cols-3 divide-x divide-slate-200 text-center font-sans bg-white">
                  <div className="py-2.5 px-2">
                    <div className="text-[7.5pt] uppercase font-bold text-slate-500">
                      Total Package Fee
                    </div>
                    <div className="text-[12pt] font-black text-[#002147] mt-0.5">
                      {formatMoney(safeTotal, currency)}
                    </div>
                  </div>
                  <div className="py-2.5 px-2">
                    <div className="text-[7.5pt] uppercase font-bold text-slate-500">
                      Amount Paid (Verified)
                    </div>
                    <div className="text-[12pt] font-black text-emerald-700 mt-0.5">
                      {formatMoney(safePaid, currency)}
                    </div>
                  </div>
                  <div className="py-2.5 px-2">
                    <div className="text-[7.5pt] uppercase font-bold text-slate-500">
                      Balance Due
                    </div>
                    <div className="text-[12pt] font-black text-amber-700 mt-0.5">
                      {formatMoney(safeDue, currency)}
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Program Specifications & Regulatory Compliance */}
              <div className="border border-slate-200 rounded bg-slate-50/70 px-4 py-3 print:break-inside-avoid">
                <div className="text-[8.5pt] font-extrabold uppercase tracking-wider text-[#002147] font-sans mb-1.5">
                  3. Program Highlights &amp; Regulatory Recognition
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[9.3pt] text-slate-800">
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
                <p className="bg-blue-50/70 px-3.5 py-2 border border-blue-200 rounded text-[9.2pt]">
                  <strong>Transfer Evaluation:</strong> Previous institution recorded as{" "}
                  <strong>{previousInstitution}</strong>. Academic transcripts and credit hours are
                  subject to university credit migration approval.
                </p>
              )}

              {/* 4. Admission & Fee Conditions Box */}
              <div
                className={`px-3.5 py-2.5 rounded border text-[9.2pt] leading-[1.5] text-justify ${
                  feeStatus === "Paid"
                    ? "bg-emerald-50/60 border-emerald-300 text-emerald-950"
                    : "bg-amber-50/70 border-amber-300 text-amber-950"
                }`}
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
            <div className="pt-3 print:break-inside-avoid">
              <div className="pt-3 border-t-2 border-[#002147]/20 flex justify-between items-end">
                {/* Authorized Signatory */}
                <div className="space-y-0.5 font-serif">
                  <div className="h-12 flex items-end">
                    <img
                      src="/images/letters/signature.webp"
                      alt="Authorized Signature"
                      className="h-11 w-auto object-contain"
                    />
                  </div>
                  <p className="text-[11pt] font-black text-black">{signatoryName}</p>
                  <p className="text-[8.8pt] italic text-gray-800">{signatoryTitle}</p>
                  <p className="text-[8.2pt] font-bold text-[#002147] uppercase">
                    {organizationName}
                  </p>
                </div>

                {/* Center Official Stamp Pill */}
                <div className="hidden sm:flex flex-col items-center justify-center pb-1">
                  <div className="px-3 py-1 rounded border-2 border-[#002147]/30 bg-[#002147]/[0.03] text-center font-sans">
                    <div className="text-[7.5pt] font-black uppercase tracking-widest text-[#002147]">
                      OFFICIAL ADMISSION DESK
                    </div>
                    <div className="text-[6.5pt] font-semibold text-slate-600 mt-0.5">
                      Verified Electronic Record
                    </div>
                  </div>
                </div>

                {/* QR Verification Seal */}
                <div className="text-center flex flex-col items-center">
                  <div className="w-[76px] h-[76px] p-1 border border-gray-400 bg-white rounded flex items-center justify-center">
                    <img
                      src={qrImageUrl}
                      alt="Verification QR Code"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span className="text-[6.8pt] font-bold uppercase tracking-wider text-gray-700 mt-1 font-sans">
                    Scan to Verify
                  </span>
                  <span className="text-[6.5pt] font-mono text-gray-500">{admissionRefNo}</span>
                </div>
              </div>

              {/* Bottom Institutional Strip */}
              <div className="mt-3 pt-2 border-t border-slate-200 flex items-center justify-between text-[7.5pt] text-slate-500 font-sans">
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
