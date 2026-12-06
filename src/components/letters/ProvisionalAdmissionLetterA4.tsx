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

function getUniversityInitials(name: string): string {
  const words = (name || "UN")
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words
    .filter((w) => !["of", "the", "and", "in", "for"].includes(w.toLowerCase()))
    .slice(0, 4)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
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
      ? "bg-emerald-50 text-emerald-800 border-emerald-300"
      : feeStatus === "Partially Paid"
      ? "bg-blue-50 text-blue-800 border-blue-300"
      : "bg-amber-50 text-amber-800 border-amber-300";

  const displayIssueDate = issueDate || new Date().toLocaleDateString("en-GB");
  const displayEnrollDate = enrollmentDate || displayIssueDate;
  const displayStudentId = studentId || admissionRefNo;
  const verifyUrl = `https://rareeducation.in/verify?ref=${encodeURIComponent(admissionRefNo)}`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(
    verifyUrl
  )}`;

  const showUniLogo = Boolean(universityLogoUrl && universityLogoUrl.trim() && !uniLogoError);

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
            padding: 12mm 16mm 11mm 16mm !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            background: #ffffff !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
            overflow: hidden !important;
          }
        }
      `}</style>

      <div
        id={containerId}
        className="w-[210mm] min-h-[297mm] bg-white text-black p-[12mm_16mm_11mm_16mm] shadow-2xl border border-slate-300 relative box-border flex flex-col justify-between"
        style={{ fontFamily: "'Times New Roman', Times, serif" }}
      >
        <div>
          {/* DUAL LOGO A4 LETTERHEAD: Rare Education (Left) + Company Details (Center) + Dynamic University Logo (Right) */}
          <div className="flex items-center justify-between gap-4 bg-white">
            {/* Left Logo: Rare Education Consultancy Pvt Ltd */}
            <div className="w-[74px] h-[74px] shrink-0 bg-white flex items-center justify-center">
              <img
                src="/images/letters/letterhead_logo.webp"
                alt="Rare Education Consultancy Pvt Ltd Logo"
                className="max-w-full max-h-full w-auto h-auto object-contain"
              />
            </div>

            {/* Center: Company Name & Official Contact Details */}
            <div className="text-center flex-1 px-1">
              <h1 className="text-[14.5pt] font-black tracking-wide text-[#002147] uppercase font-serif leading-tight">
                {organizationName}
              </h1>
              <p className="text-[9pt] font-bold text-slate-800 mt-0.5 font-serif">
                Overseas Medical Admissions &amp; University Liaison Desk
              </p>
              <p className="text-[8pt] text-gray-700 mt-0.5 font-serif leading-snug">
                {officeAddress}
              </p>
              <p className="text-[7.5pt] text-gray-700 font-serif">
                Phone: {officePhone} | E-mail: {officeEmail} | Website: {officeWebsite}
              </p>
            </div>

            {/* Right Logo: Dynamic University Logo from Database (with clean fallback placeholder) */}
            <div className="w-[74px] h-[74px] shrink-0 bg-white flex items-center justify-center">
              {showUniLogo ? (
                <img
                  src={universityLogoUrl}
                  alt={`${universityName} Logo`}
                  onError={() => setUniLogoError(true)}
                  className="max-w-full max-h-full w-auto h-auto object-contain"
                />
              ) : (
                <div className="w-[68px] h-[68px] rounded-xl border-2 border-[#002147]/30 bg-slate-50 flex flex-col items-center justify-center text-center px-1">
                  <span className="text-[12pt] font-black text-[#002147] tracking-tight font-sans leading-none">
                    {getUniversityInitials(universityName)}
                  </span>
                  <span className="text-[5.5pt] font-bold uppercase tracking-wider text-slate-500 font-sans mt-1">
                    UNIVERSITY
                  </span>
                </div>
              )}
            </div>
          </div>

          <hr className="border-t-2 border-[#002147] my-3" />

          {/* Reference, Student ID & Date Row */}
          <div className="flex flex-wrap justify-between items-center text-[9.5pt] font-bold font-serif mb-3 gap-2">
            <div>
              <span>Ref: {admissionRefNo}</span>
              {displayStudentId && displayStudentId !== admissionRefNo && (
                <span className="ml-3 text-gray-700">| Student ID: {displayStudentId}</span>
              )}
            </div>
            <span>Date: {displayIssueDate}</span>
          </div>

          {/* Document Heading */}
          <div className="text-center my-3">
            <h2 className="text-[12.5pt] font-black text-[#002147] tracking-wider uppercase font-serif underline underline-offset-4">
              {isTransfer
                ? "PROVISIONAL TRANSFER ENROLLMENT CONFIRMATION LETTER"
                : "PROVISIONAL ENROLLMENT & ADMISSION CONFIRMATION LETTER"}
            </h2>
            <p className="text-[9.5pt] font-bold text-gray-800 mt-1 font-serif">
              {universityName} • Republic of {country}
            </p>
          </div>

          {/* Student & Enrollment Particulars Table */}
          <div className="mt-3 mb-3 border border-slate-300 rounded-md overflow-hidden print:break-inside-avoid">
            <div className="bg-[#002147] text-white px-3 py-1 text-[8.5pt] font-bold uppercase tracking-wider font-sans">
              Student Registration &amp; Enrollment Particulars
            </div>
            <table className="w-full text-[9.5pt] font-serif border-collapse">
              <tbody>
                <tr className="border-b border-slate-200">
                  <td className="w-[24%] px-3 py-1.5 font-bold bg-slate-50">Student Name</td>
                  <td className="w-[28%] px-3 py-1.5 font-bold uppercase">{fullName}</td>
                  <td className="w-[22%] px-3 py-1.5 font-bold bg-slate-50">Student ID</td>
                  <td className="w-[26%] px-3 py-1.5 font-mono font-bold text-[#002147]">
                    {displayStudentId}
                  </td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="px-3 py-1.5 font-bold bg-slate-50">Passport Number</td>
                  <td className="px-3 py-1.5 font-mono font-bold">{passportNumber || "Pending"}</td>
                  <td className="px-3 py-1.5 font-bold bg-slate-50">Application Ref No.</td>
                  <td className="px-3 py-1.5 font-mono">{admissionRefNo}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="px-3 py-1.5 font-bold bg-slate-50">Date of Birth</td>
                  <td className="px-3 py-1.5">{dateOfBirth || "N/A"}</td>
                  <td className="px-3 py-1.5 font-bold bg-slate-50">Enrollment Date</td>
                  <td className="px-3 py-1.5">{displayEnrollDate}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="px-3 py-1.5 font-bold bg-slate-50">Nationality</td>
                  <td className="px-3 py-1.5 uppercase">{nationality || "INDIAN"}</td>
                  <td className="px-3 py-1.5 font-bold bg-slate-50">Enrollment Status</td>
                  <td className="px-3 py-1.5 font-bold text-emerald-800">{enrollmentStatus}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="px-3 py-1.5 font-bold bg-slate-50">University Name</td>
                  <td className="px-3 py-1.5 font-bold text-[#002147]" colSpan={3}>
                    {universityName} ({country})
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-1.5 font-bold bg-slate-50">Program / Course</td>
                  <td className="px-3 py-1.5">{courseName}</td>
                  <td className="px-3 py-1.5 font-bold bg-slate-50">Academic Session</td>
                  <td className="px-3 py-1.5 font-bold">{academicSession}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Dynamic Fee Status & Financial Summary */}
          <div className="mb-3 border border-slate-300 rounded-md overflow-hidden print:break-inside-avoid">
            <div className="bg-slate-100 px-3 py-1.5 flex items-center justify-between border-b border-slate-300 font-sans">
              <span className="text-[8.5pt] font-extrabold uppercase tracking-wider text-[#002147]">
                Fee Summary &amp; Payment Status (1-Year Package)
              </span>
              <span
                className={`px-2 py-0.5 rounded border text-[8pt] font-extrabold uppercase ${feeStatusBadgeClass}`}
              >
                Fee Status: {feeStatus}
              </span>
            </div>
            <div className="grid grid-cols-3 divide-x divide-slate-200 text-center font-sans bg-white">
              <div className="py-2 px-2">
                <div className="text-[7.5pt] uppercase font-bold text-slate-500">
                  Total Package Fee
                </div>
                <div className="text-[11pt] font-black text-[#002147] mt-0.5">
                  {formatMoney(safeTotal, currency)}
                </div>
              </div>
              <div className="py-2 px-2">
                <div className="text-[7.5pt] uppercase font-bold text-slate-500">
                  Amount Paid (Verified)
                </div>
                <div className="text-[11pt] font-black text-emerald-700 mt-0.5">
                  {formatMoney(safePaid, currency)}
                </div>
              </div>
              <div className="py-2 px-2">
                <div className="text-[7.5pt] uppercase font-bold text-slate-500">Balance Due</div>
                <div className="text-[11pt] font-black text-amber-700 mt-0.5">
                  {formatMoney(safeDue, currency)}
                </div>
              </div>
            </div>
          </div>

          {/* Certification Body & Admission Conditions */}
          <div className="text-[9.5pt] text-justify leading-[1.55] space-y-2.5 font-serif text-black">
            <p>
              This is to certify that <strong>{fullName.toUpperCase()}</strong> has been provisionally
              registered and enrolled through <strong>{organizationName}</strong> for admission to{" "}
              <strong>{universityName}</strong> ({country}) in the{" "}
              <strong>{courseName}</strong> program (100% English Medium) for the{" "}
              <strong>{academicSession}</strong> academic session.
            </p>

            <p>
              The university is recognized by the Ministry of Higher Education, listed in the World
              Directory of Medical Schools (WDOMS / FAIMER) and WHO, and adheres to National Medical
              Commission (NMC) India guidelines.
            </p>

            {isTransfer && previousInstitution && (
              <p className="bg-blue-50/70 p-2 border border-blue-200 text-[9pt]">
                <strong>Transfer Evaluation:</strong> Previous institution recorded as{" "}
                <strong>{previousInstitution}</strong>. Academic transcripts and credit hours are
                subject to university credit migration approval.
              </p>
            )}

            {/* Dynamic Condition Box based on actual Fee Status */}
            <div
              className={`p-2.5 rounded border text-[8.8pt] leading-snug ${
                feeStatus === "Paid"
                  ? "bg-emerald-50/60 border-emerald-200 text-emerald-950"
                  : "bg-amber-50/70 border-amber-300 text-amber-950"
              }`}
            >
              <strong>Admission &amp; Fee Condition: </strong>
              {feeStatus === "Pending"
                ? "Student registration is completed; however, university fees are currently PENDING (unpaid). This is a provisional enrollment confirmation only — final university admission confirmation, visa invitation, and seat allotment are strictly subject to fee payment verification and official university confirmation."
                : feeStatus === "Partially Paid"
                ? `Student registration is completed with partial verified payment of ${formatMoney(
                    safePaid,
                    currency
                  )}; balance due is ${formatMoney(
                    safeDue,
                    currency
                  )}. Final university admission confirmation remains subject to remaining fee settlement and official university confirmation.`
                : "Student registration and 1-year fee payment have been recorded. Final campus enrolment remains subject to original document verification and official confirmation issued by the university."}
            </div>
          </div>
        </div>

        {/* Bottom Signature & Verified QR Code Block */}
        <div className="pt-4 border-t border-gray-300 mt-4 flex justify-between items-end print:break-inside-avoid">
          {/* Authorized Signatory */}
          <div className="space-y-0.5 font-serif">
            <div className="h-12 flex items-end">
              <img
                src="/images/letters/signature.webp"
                alt="Authorized Signature"
                className="h-11 w-auto object-contain"
              />
            </div>
            <p className="text-[10.5pt] font-black text-black">{signatoryName}</p>
            <p className="text-[8.5pt] italic text-gray-800">{signatoryTitle}</p>
            <p className="text-[8pt] font-bold text-[#002147] uppercase">{organizationName}</p>
          </div>

          {/* QR Verification Seal */}
          <div className="text-center flex flex-col items-center">
            <div className="w-20 h-20 p-1 border border-gray-400 bg-white rounded flex items-center justify-center">
              <img
                src={qrImageUrl}
                alt="Verification QR Code"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-[6.8pt] font-bold uppercase tracking-wider text-gray-700 mt-1 font-serif">
              Document Verification
            </span>
            <span className="text-[6.5pt] font-mono text-gray-500">{admissionRefNo}</span>
          </div>
        </div>
      </div>
    </>
  );
}
