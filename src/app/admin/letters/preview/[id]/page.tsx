"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Printer,
  ShieldCheck,
  CheckCircle2,
  FileText,
  QrCode,
  Download,
} from "lucide-react";

export default function LetterPreviewPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [letter, setLetter] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/admin/letters/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setLetter(data.data);
        } else {
          alert("Document record not found");
          router.push("/admin/reports");
        }
      })
      .catch((err) => {
        console.error("Fetch letter error:", err);
      })
      .finally(() => setLoading(false));
  }, [id, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
        <div className="w-10 h-10 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold tracking-wide">Rendering Official Document...</p>
      </div>
    );
  }

  if (!letter) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
        <p className="text-base font-bold mb-4">Letter record not found</p>
        <Link
          href="/admin/reports"
          className="px-4 py-2 bg-blue-700 hover:bg-blue-800 rounded-lg text-xs font-bold"
        >
          Back to Reports
        </Link>
      </div>
    );
  }

  const data = letter.letterData || {};
  const isAdmission =
    letter.letterType === "fresh_admission" ||
    letter.letterType === "transfer_admission";
  const isPartner = !isAdmission;

  // Verification URL for QR code
  const verifyUrl = `https://rareeducation.in/verify?ref=${encodeURIComponent(
    letter.refNumber
  )}`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(
    verifyUrl
  )}`;

  return (
    <div className="min-h-screen bg-slate-900 text-black">
      {/* ========================================================= */}
      {/* TOP ACTION BAR (Hidden in Print) */}
      {/* ========================================================= */}
      <nav className="fixed top-0 left-0 right-0 h-14 bg-[#002147] text-white px-4 sm:px-8 flex items-center justify-between z-50 shadow-md print:hidden">
        <div className="flex items-center gap-4 text-xs font-semibold">
          <Link
            href="/admin/reports"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Document Repository</span>
          </Link>
          <span className="hidden sm:inline text-white/50">•</span>
          <span className="hidden sm:inline">
            Ref: <strong className="font-mono text-amber-300">{letter.refNumber}</strong>
          </span>
          <span className="px-2 py-0.5 rounded bg-white/15 text-[10px] font-bold uppercase tracking-wider">
            {isAdmission ? "1-Page A4 Sheet" : "2-Page B2B Agreement"}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-950" />
            <span>Print Document (A4) / Save PDF</span>
          </button>
        </div>
      </nav>

      {/* Main Viewport Container */}
      <div className="pt-20 pb-16 px-4 flex flex-col items-center justify-center gap-10 print:p-0 print:m-0 print:block">
        {isAdmission ? (
          /* =================================================================
             1. ADMISSION LETTER (1-PAGE A4 PROVISIONAL ADMISSION LETTER)
             ================================================================= */
          <div
            className="w-[210mm] min-h-[297mm] bg-white text-black p-[14mm_18mm_12mm_18mm] shadow-2xl relative box-border flex flex-col justify-between print:w-full print:min-h-full print:shadow-none print:p-[12mm_18mm_12mm_18mm] print:m-0"
            style={{ fontFamily: "'Times New Roman', Times, serif" }}
          >
            <div>
              {/* Header Crest & Contacts */}
              <div className="text-center">
                <div className="mb-2 flex items-center justify-center">
                  <Image
                    src="/images/letters/letterhead_logo.webp"
                    alt="Rare Education Letterhead Logo"
                    width={70}
                    height={70}
                    className="h-14 w-auto object-contain mx-auto"
                    priority
                  />
                </div>
                <h1 className="text-[16pt] font-black tracking-wide text-[#002147] uppercase font-serif leading-tight">
                  {data.organization_name || "RARE EDUCATION CONSULTANCY PVT LTD"}
                </h1>
                <p className="text-[9.5pt] font-bold text-slate-800 mt-0.5 font-serif">
                  Overseas Medical Admissions &amp; University Liaison Desk
                </p>
                <p className="text-[8.5pt] text-gray-700 mt-1 font-serif">
                  {data.office_address ||
                    "H.No.35, Near Canara Bank, PO: Khanapara, Dispur, Kamrup Metro, Assam 781022"}
                </p>
                <p className="text-[8pt] text-gray-700 font-serif">
                  Phone: {data.office_phone || "+91 8707525025"} | E-mail:{" "}
                  {data.office_email || "info@rareeducation.in"} | Website:{" "}
                  {data.office_website || "https://rareeducation.in"}
                </p>
              </div>

              {/* Horizontal Divider */}
              <hr className="border-t-2 border-[#002147] my-3" />

              {/* Ref & Date Row */}
              <div className="flex justify-between items-center text-[10pt] font-bold font-serif mb-5">
                <span>Ref: {data.ref_number || letter.refNumber}</span>
                <span>Date: {data.issue_date || letter.issueDate}</span>
              </div>

              {/* Document Title */}
              <div className="text-center my-4">
                <h2 className="text-[13pt] font-black text-[#002147] tracking-wider uppercase font-serif underline underline-offset-4">
                  {letter.letterType === "transfer_admission"
                    ? "PROVISIONAL TRANSFER ADMISSION LETTER"
                    : "PROVISIONAL ADMISSION LETTER"}
                </h2>
              </div>

              {/* Letter Content Body */}
              <div className="text-[10pt] text-justify leading-[1.6] space-y-4 font-serif text-black">
                <p className="font-semibold">
                  This is to certify that the candidate, as per the verified personal credentials provided below:
                </p>

                {/* Student Details Table */}
                <table className="w-full text-[10pt] my-2 font-serif border-collapse">
                  <tbody>
                    <tr>
                      <td className="w-36 py-1 font-bold">Full Name</td>
                      <td className="w-4 py-1">:</td>
                      <td className="py-1 font-bold uppercase text-black">
                        {data.student_name || letter.recipientName}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1 font-bold">Date of Birth</td>
                      <td className="py-1">:</td>
                      <td className="py-1">{data.date_of_birth || "N/A"}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-bold">Nationality</td>
                      <td className="py-1">:</td>
                      <td className="py-1 uppercase">{data.nationality || "INDIAN"}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-bold">Passport</td>
                      <td className="py-1">:</td>
                      <td className="py-1 font-mono font-bold">
                        {data.passport_number || letter.passportOrReg}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <p>
                  has been provisionally enrolled and accepted through <strong>Rare Education Consultancy Pvt Ltd</strong> for admission to <strong>{data.university_name || "Samarkand State Medical University"}</strong>, for the{" "}
                  <strong>
                    {data.course_name ||
                      "Bachelor of Medicine and Bachelor of Surgery (MBBS)"}
                  </strong>{" "}
                  Program, conducted in English Medium, for the{" "}
                  <strong>{data.academic_year || "2026–2027 Academic Year (Fall Intake)"}</strong>.
                </p>

                <p>
                  The partner medical university is fully recognized by the Ministry of Higher Education, the World Directory of Medical Schools (WDOMS / FAIMER), WHO, and adheres to National Medical Commission (NMC) regulations.
                </p>

                {letter.letterType === "transfer_admission" && (
                  <p className="bg-blue-50/60 p-3 border border-blue-200 text-[9.5pt]">
                    <strong>Transfer Evaluation:</strong> The applicant previously studied at{" "}
                    <strong>{data.previous_institution || "recognized institution"}</strong>.
                    Academic transcripts and earned credit hours have been received for evaluation
                    and credit migration in accordance with institutional transfer directives.
                  </p>
                )}

                <p>
                  Rare Education confirms that the candidate&apos;s submitted educational certificates, passport, and NEET-UG qualifying score (where applicable) have been authenticated for foreign medical admission processing.
                </p>
              </div>
            </div>

            {/* Bottom Signature & Verified QR Code Block */}
            <div className="pt-6 border-t border-gray-300 mt-6 flex justify-between items-end print:break-inside-avoid">
              {/* Signatory (Rahul Sir) */}
              <div className="space-y-1 font-serif">
                <div className="h-14 flex items-end">
                  <Image
                    src="/images/letters/signature.webp"
                    alt="Rahul Sir Signature"
                    width={140}
                    height={52}
                    className="h-12 w-auto object-contain"
                  />
                </div>
                <p className="text-[11pt] font-black text-black">
                  {data.signatory_name || "Rahul Sharma (Rahul Sir)"}
                </p>
                <p className="text-[9pt] italic text-gray-800 max-w-xs">
                  {data.signatory_designation || "Director & Authorized Signatory"}
                </p>
                <p className="text-[8.5pt] font-bold text-[#002147] uppercase">
                  Rare Education Consultancy Pvt Ltd
                </p>
              </div>

              {/* QR Verification Seal */}
              <div className="text-center flex flex-col items-center">
                <div className="w-24 h-24 p-1.5 border border-gray-400 bg-white rounded flex items-center justify-center">
                  <img
                    src={qrImageUrl}
                    alt="Verification QR Code"
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="text-[7pt] font-bold uppercase tracking-wider text-gray-700 mt-1 font-serif">
                  Document Verification
                </span>
                <span className="text-[6.5pt] font-mono text-gray-500">
                  {letter.refNumber}
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* =================================================================
             2. PARTNER AGREEMENT LETTER (EXACT 2-PAGE B2B AUTHORIZATION)
             ================================================================= */
          <div className="space-y-10 print:space-y-0">
            {/* ----------------- PAGE 1 ----------------- */}
            <div
              className="w-[210mm] min-h-[297mm] bg-white text-black p-[13mm_18mm_10mm_18mm] shadow-2xl relative box-border flex flex-col justify-between print:w-[210mm] print:h-[296.5mm] print:min-h-[296.5mm] print:max-h-[296.5mm] print:shadow-none print:p-[13mm_18mm_10mm_18mm] print:m-0 print:break-after-page"
              style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
            >
              <div>
                <div className="text-right text-[8pt] text-gray-400 font-bold tracking-widest uppercase mb-1">
                  Page 1 of 2
                </div>

                {/* Header */}
                <div className="text-center mb-2">
                  <div className="flex items-center justify-center mb-1">
                    <Image
                      src="/images/letters/letterhead_logo.png"
                      alt="Rare Education Logo"
                      width={52}
                      height={52}
                      className="h-12 w-auto object-contain mx-auto"
                      priority
                    />
                  </div>
                  <h1 className="text-[14pt] font-black text-[#002147] uppercase tracking-wide">
                    RARE EDUCATION CONSULTANCY PVT LTD
                  </h1>
                  <p className="text-[8pt] text-gray-600 font-medium">
                    H.No.35, Near Canara Bank, PO: Khanapara, Dispur, Kamrup Metro, Assam 781022 | Phone: +91 8707525025 | info@rareeducation.in
                  </p>
                </div>

                <hr className="border-t-2 border-[#002147] my-2" />

                {/* Title */}
                <div className="text-center my-3">
                  <h2 className="text-[13pt] font-black text-[#002147] uppercase tracking-wider">
                    AUTHORIZATION LETTER
                  </h2>
                  <p className="text-[8.5pt] text-blue-900 font-bold uppercase tracking-wide">
                    B2B STUDENT RECRUITMENT PARTNERSHIP &bull; ACADEMIC SESSION {data.academic_session || "2026–2027"}
                  </p>
                </div>

                {/* Meta Grid */}
                <div className="grid grid-cols-2 gap-4 text-[8.5pt] leading-relaxed border p-3 border-blue-100 bg-blue-50/40 rounded mb-4">
                  <div>
                    <p><strong>Reference No:</strong> {data.ref_number || letter.refNumber}</p>
                    <p><strong>Partnership Agreement Ref:</strong> {data.partnership_agreement_ref || "REG/B2B/2026"}</p>
                    <p><strong>Academic Session:</strong> {data.academic_session || "2026–2027"}</p>
                  </div>
                  <div>
                    <p><strong>Issue Date:</strong> {data.issue_date || letter.issueDate}</p>
                    <p><strong>Validity:</strong> {data.validity_text || "Academic Session 2026–2027"}</p>
                    <p><strong>Issuing Authority:</strong> Rare Education Consultancy Pvt Ltd, India</p>
                  </div>
                </div>

                {/* Salutation & Body */}
                <div className="text-[8.8pt] text-justify leading-[1.55] space-y-3 text-black">
                  <p className="font-bold">TO WHOM IT MAY CONCERN,</p>

                  <p>
                    This is to formally certify that <strong>{data.org_name || letter.recipientName}</strong>, 
                    having its registered principal office at <strong>{data.address || "Principal Office"}</strong>, 
                    under the executive leadership of <strong>{data.rep_name || "Authorized Representative"}</strong> ({data.rep_designation || "Owner"}), 
                    is hereby recognized, approved, and authorized as <strong>{letter.letterType === "official_partner" ? "an Official B2B Partner" : "a Valuable B2B Partner"}</strong> of 
                    Rare Education Consultancy Pvt Ltd for international student recruitment for the academic session <strong>{data.academic_session || "2026–2027"}</strong>.
                  </p>

                  <h3 className="font-bold uppercase text-[9pt] pt-1 text-[#002147]">
                    SCOPE OF AUTHORIZATION &amp; TERMS:
                  </h3>

                  <table className="w-full text-[8.2pt] border-collapse border border-gray-300">
                    <tbody>
                      <tr>
                        <td className="w-1/3 bg-gray-100 p-2 font-bold border border-gray-300">Authorized Entity</td>
                        <td className="p-2 border border-gray-300 font-bold uppercase">{data.org_name || letter.recipientName}</td>
                      </tr>
                      <tr>
                        <td className="bg-gray-100 p-2 font-bold border border-gray-300">Authorized Territory</td>
                        <td className="p-2 border border-gray-300">{data.country || "India"} &amp; Designated International Regions</td>
                      </tr>
                      <tr>
                        <td className="bg-gray-100 p-2 font-bold border border-gray-300">Mandate &amp; Programs</td>
                        <td className="p-2 border border-gray-300">
                          Recruitment, pre-screening, document verification, and academic guidance for English-Medium Foreign Medical Programs (MBBS, MD Physician) in Uzbekistan, Russia, Kazakhstan, Kyrgyzstan, and the Philippines.
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  <ul className="list-disc pl-5 space-y-1.5 text-[8.5pt] text-gray-800">
                    <li>
                      The authorized partner shall represent Rare Education Consultancy Pvt Ltd with institutional integrity, transparency, and ethical counseling standards.
                    </li>
                    <li>
                      All application dossiers, candidate passports, and academic transcripts must be submitted directly through official channels to Rare Education.
                    </li>
                    <li>
                      No tuition fees or official university deposits shall be collected in personal cash accounts; all financial transactions must adhere strictly to verified banking routes.
                    </li>
                  </ul>
                </div>
              </div>

              {/* Page 1 Footer */}
              <div className="border-t border-gray-300 pt-2 text-center text-[7.5pt] text-gray-500 uppercase tracking-widest font-semibold">
                RARE EDUCATION CONSULTANCY PVT LTD &bull; OFFICIAL B2B PARTNERSHIP CHARTER &bull; PAGE 1 OF 2
              </div>
            </div>

            {/* ----------------- PAGE 2 ----------------- */}
            <div
              className="w-[210mm] min-h-[297mm] bg-white text-black p-[13mm_18mm_10mm_18mm] shadow-2xl relative box-border flex flex-col justify-between print:w-[210mm] print:h-[296.5mm] print:min-h-[296.5mm] print:max-h-[296.5mm] print:shadow-none print:p-[13mm_18mm_10mm_18mm] print:m-0 print:break-after-auto"
              style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
            >
              <div>
                <div className="text-right text-[8pt] text-gray-400 font-bold tracking-widest uppercase mb-1">
                  Page 2 of 2
                </div>

                {/* Compact Header */}
                <div className="flex items-center justify-between border-b pb-2 border-[#002147] mb-4">
                  <div className="flex items-center gap-2">
                    <Image
                      src="/images/letters/letterhead_logo.png"
                      alt="Logo"
                      width={28}
                      height={28}
                      className="h-6 w-auto object-contain"
                    />
                    <div>
                      <span className="text-[10pt] font-black block uppercase leading-none text-[#002147]">
                        RARE EDUCATION CONSULTANCY PVT LTD
                      </span>
                      <span className="text-[7.5pt] text-gray-500">Document Ref: {letter.refNumber}</span>
                    </div>
                  </div>
                  <div className="text-right text-[8pt] font-mono font-bold text-[#002147]">
                    B2B CHARTER &bull; {data.academic_session || "2026–2027"}
                  </div>
                </div>

                <div className="text-[8.8pt] text-justify leading-[1.55] space-y-4 text-black">
                  <h3 className="font-bold uppercase text-[9pt] text-[#002147]">
                    REGULATORY COMPLIANCE &amp; OBLIGATIONS:
                  </h3>

                  <p>
                    The authorized representative undertakes to observe the highest degree of ethical counseling and recruitment standards, 
                    ensuring that all prospective medical applicants fulfill National Medical Commission (NMC), World Federation for Medical Education (WFME), 
                    and host country educational prerequisites prior to submitting candidate dossiers.
                  </p>

                  <p>
                    This agreement is valid for the specified academic session and subject to periodic review. 
                    Any breach of ethical guidelines, unauthorized fee promises, or misrepresentation will result in immediate revocation 
                    of partner authorization and appropriate legal notice.
                  </p>

                  {/* Dual Signatures & Seal Block */}
                  <div className="pt-6">
                    <h4 className="font-bold uppercase text-[8.5pt] text-center mb-6 border-b pb-1 text-[#002147]">
                      AUTHORIZED SIGNATORIES &amp; INSTITUTIONAL ENDORSEMENTS
                    </h4>

                    <div className="grid grid-cols-2 gap-8">
                      {/* Left: Rare Education Signatory (Rahul Sir) */}
                      <div className="border border-blue-200 p-4 rounded bg-blue-50/40 space-y-1">
                        <span className="text-[8pt] font-bold text-[#002147] uppercase block mb-2">
                          For &amp; On Behalf Of Rare Education:
                        </span>
                        <div className="h-10 flex items-end">
                          <Image
                            src="/images/letters/signature.png"
                            alt="Rahul Sir Signature"
                            width={120}
                            height={40}
                            className="h-9 w-auto object-contain"
                          />
                        </div>
                        <p className="text-[10pt] font-black text-black">
                          {data.signatory_name || "Rahul Sharma (Rahul Sir)"}
                        </p>
                        <p className="text-[8pt] italic text-gray-700">
                          {data.signatory_designation || "Director & Authorized Signatory"}
                        </p>
                        <p className="text-[8pt] font-bold text-blue-900 uppercase">
                          Rare Education Consultancy Pvt Ltd
                        </p>
                        <div className="pt-1 text-[7.5pt] text-emerald-700 font-semibold">
                          [Official Corporate Seal &amp; Signature Affixed]
                        </div>
                      </div>

                      {/* Right: Partner Signatory Acceptance */}
                      <div className="border border-gray-300 p-4 rounded bg-gray-50/50 space-y-1">
                        <span className="text-[8pt] font-bold text-gray-500 uppercase block mb-4">
                          Accepted &amp; Acknowledged By Partner:
                        </span>
                        <div className="h-10 border-b border-dashed border-gray-400" />
                        <p className="text-[10pt] font-black text-black pt-1">
                          {data.rep_name || "Authorized Representative"}
                        </p>
                        <p className="text-[8pt] text-gray-700">
                          {data.rep_designation || "Managing Director / Owner"}
                        </p>
                        <p className="text-[8pt] font-bold text-blue-900 uppercase truncate">
                          {data.org_name || letter.recipientName}
                        </p>
                        <div className="pt-1 text-[7.5pt] text-gray-500">
                          [Partner Seal &amp; Endorsement]
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-gray-100 rounded text-[7.8pt] text-gray-600 mt-6 leading-relaxed">
                    <strong>Institutional Registry Notice:</strong> This document is registered in the official central secretariat repository of Rare Education Consultancy Pvt Ltd with reference <code>{letter.refNumber}</code>. For verification, contact <code>info@rareeducation.in</code>.
                  </div>
                </div>
              </div>

              {/* Page 2 Footer */}
              <div className="border-t border-gray-300 pt-2 text-center text-[7.5pt] text-gray-500 uppercase tracking-widest font-semibold">
                RARE EDUCATION CONSULTANCY PVT LTD &bull; OFFICIAL B2B PARTNERSHIP CHARTER &bull; PAGE 2 OF 2
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
