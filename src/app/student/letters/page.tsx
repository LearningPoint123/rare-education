"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FileCheck2,
  Printer,
  Download,
  ShieldCheck,
  Building2,
  Calendar,
  CheckCircle2,
  QrCode,
  ArrowLeft,
  Loader2,
  Award,
} from "lucide-react";

interface StudentData {
  _id: string;
  fullName: string;
  passportNumber: string;
  dateOfBirth: string;
  country: string;
  university: string;
  course: string;
  intakeYear: string;
  admissionRefNo: string;
  state: string;
}

interface OfficialLetterRecord {
  _id: string;
  refNumber: string;
  letterType: string;
  issueDate: string;
  status: string;
  letterData?: {
    ref_number?: string;
    issue_date?: string;
    student_name?: string;
    date_of_birth?: string;
    nationality?: string;
    passport_number?: string;
    course_name?: string;
    study_mode?: string;
    academic_year?: string;
    admission_type?: string;
    previous_institution?: string;
    organization_name?: string;
    university_name?: string;
    office_address?: string;
    office_phone?: string;
    office_email?: string;
    office_website?: string;
    signatory_name?: string;
    signatory_designation?: string;
  };
}

export default function StudentLetterPage() {
  const [student, setStudent] = useState<StudentData | null>(null);
  const [officialLetter, setOfficialLetter] = useState<OfficialLetterRecord | null>(null);
  const [universityLogo, setUniversityLogo] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/student/letters")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.student) {
          setStudent(data.student);
          if (data.officialLetter) {
            setOfficialLetter(data.officialLetter);
          }
          if (data.universityLogo) {
            setUniversityLogo(data.universityLogo);
          }
        }
      })
      .catch((err) => console.error("Error fetching student letter:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !student) {
    return (
      <div className="p-16 text-center text-xs font-bold text-slate-500 uppercase tracking-wider flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#002147]" />
        <span>Loading Verified Admission Document from Central Registry...</span>
      </div>
    );
  }

  const currentDate = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const letterRef = officialLetter?.refNumber || student.admissionRefNo;
  const issueDate = officialLetter?.issueDate || officialLetter?.letterData?.issue_date || currentDate;
  const signatoryName = officialLetter?.letterData?.signatory_name || "Rahul Sharma (Rahul Sir)";
  const signatoryTitle = officialLetter?.letterData?.signatory_designation || "Director & Authorized University Signatory";
  const universityName = officialLetter?.letterData?.university_name || student.university;
  const courseName = officialLetter?.letterData?.course_name || student.course;
  const academicYear = officialLetter?.letterData?.academic_year || student.intakeYear || "2026-2027 Academic Year";
  const isTransfer = officialLetter?.letterType === "transfer_admission";
  const prevInstitute = officialLetter?.letterData?.previous_institution;

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              {officialLetter ? "Registry Verified Document" : "Official Contractor Provisional Document"}
            </span>
            {officialLetter && (
              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                Issued by Super Admin
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1">
            {isTransfer ? "Official Transfer Admission Letter" : "Official Provisional Admission Letter"}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Reference Number: <span className="font-mono font-bold text-slate-900">{letterRef}</span>
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Link
            href="/student"
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            &larr; Back to Dashboard
          </Link>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center space-x-2 px-5 py-2 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white font-extrabold text-xs shadow-md transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#ffdf00]" />
            <span>Print Official Letter (A4)</span>
          </button>
        </div>
      </div>

      {/* Official Admission Letter Document Sheet (A4 Size) */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
          #student-a4-letter,
          #student-a4-letter * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>
      <div
        id="student-a4-letter"
        className="w-[210mm] min-h-[297mm] mx-auto bg-white text-black p-[14mm_18mm_12mm_18mm] rounded-xl border border-slate-300 shadow-2xl relative box-border flex flex-col justify-between print:w-full print:min-h-[277mm] print:border-none print:shadow-none print:rounded-none"
        style={{ fontFamily: "'Times New Roman', Times, serif" }}
      >
        <div>
          {/* Official Header: University Logo (Left) + Rare Education Letterhead (Center) + Crest (Right) */}
          <div className="flex items-center justify-between gap-4">
            <div className="w-20 h-20 shrink-0 flex items-center justify-center">
              <img
                src={universityLogo || "/images/logo/fav.webp"}
                alt={`${universityName} Logo`}
                className="max-w-full max-h-full object-contain"
              />
            </div>

            <div className="text-center flex-1">
              <h1 className="text-[15pt] font-black tracking-wide text-[#002147] uppercase font-serif leading-tight">
                {officialLetter?.letterData?.organization_name || "RARE EDUCATION CONSULTANCY PVT LTD"}
              </h1>
              <p className="text-[9.5pt] font-bold text-slate-800 mt-0.5 font-serif">
                Overseas Medical Admissions &amp; University Liaison Desk
              </p>
              <p className="text-[8.5pt] text-gray-700 mt-1 font-serif">
                {officialLetter?.letterData?.office_address ||
                  "H.No.35, Near Canara Bank, PO: Khanapara, Dispur, Kamrup Metro, Assam 781022"}
              </p>
              <p className="text-[8pt] text-gray-700 font-serif">
                Phone: {officialLetter?.letterData?.office_phone || "+91 8707525025"} | E-mail:{" "}
                {officialLetter?.letterData?.office_email || "info@rareeducation.in"} | Website:{" "}
                {officialLetter?.letterData?.office_website || "https://rareeducation.in"}
              </p>
            </div>

            <div className="w-20 h-20 shrink-0 flex items-center justify-center">
              <img
                src="/images/letters/letterhead_logo.webp"
                alt="Rare Education Crest"
                className="max-w-full max-h-full object-contain"
              />
            </div>
          </div>

          <hr className="border-t-2 border-[#002147] my-3.5" />

          {/* Ref & Date Row */}
          <div className="flex justify-between items-center text-[10pt] font-bold font-serif mb-5">
            <span>Ref: {letterRef}</span>
            <span>Date: {issueDate}</span>
          </div>

          {/* Document Title */}
          <div className="text-center my-4">
            <h2 className="text-[13.5pt] font-black text-[#002147] tracking-wider uppercase font-serif underline underline-offset-4">
              {isTransfer ? "PROVISIONAL TRANSFER ADMISSION LETTER" : "PROVISIONAL ADMISSION LETTER"}
            </h2>
            <p className="text-[9.5pt] font-semibold text-gray-700 mt-1 font-serif">
              {universityName} • Republic of {student.country}
            </p>
          </div>

          {/* Letter Content Body */}
          <div className="text-[10.5pt] text-justify leading-[1.65] space-y-4 font-serif text-black mt-5">
            <p className="font-semibold">
              This is to certify that the candidate, as per the verified personal credentials provided below:
            </p>

            <table className="w-full text-[10.5pt] my-2 font-serif border-collapse">
              <tbody>
                <tr>
                  <td className="w-40 py-1 font-bold">Full Name</td>
                  <td className="w-4 py-1">:</td>
                  <td className="py-1 font-bold uppercase text-black">{student.fullName}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Date of Birth</td>
                  <td className="py-1">:</td>
                  <td className="py-1">{student.dateOfBirth || "N/A"}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Nationality</td>
                  <td className="py-1">:</td>
                  <td className="py-1 uppercase">
                    INDIAN{student.state ? ` (${student.state})` : ""}
                  </td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Passport Number</td>
                  <td className="py-1">:</td>
                  <td className="py-1 font-mono font-bold">{student.passportNumber}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">University</td>
                  <td className="py-1">:</td>
                  <td className="py-1 font-bold text-[#002147]">{universityName}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Program / Course</td>
                  <td className="py-1">:</td>
                  <td className="py-1">{courseName}</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold">Academic Session</td>
                  <td className="py-1">:</td>
                  <td className="py-1">{academicYear}</td>
                </tr>
              </tbody>
            </table>

            <p>
              has been provisionally enrolled and accepted through <strong>Rare Education Consultancy Pvt Ltd</strong> for admission to <strong>{universityName}</strong>, for the{" "}
              <strong>{courseName}</strong> Program, conducted in 100% English Medium, for the{" "}
              <strong>{academicYear}</strong>.
            </p>

            <p>
              The partner medical university is fully recognized by the Ministry of Higher Education, the World Directory of Medical Schools (WDOMS / FAIMER), WHO, and adheres to National Medical Commission (NMC) India regulations.
            </p>

            {isTransfer && prevInstitute && (
              <p className="bg-blue-50/60 p-3 border border-blue-200 text-[9.5pt]">
                <strong>Transfer Evaluation:</strong> The applicant previously studied at{" "}
                <strong>{prevInstitute}</strong>. Academic transcripts and earned credit hours have been received for evaluation and credit migration.
              </p>
            )}

            <p>
              Rare Education confirms that the candidate&apos;s submitted educational certificates, passport, and NEET-UG qualifying score (where applicable) have been authenticated for foreign medical admission, visa invitation processing, and educational loan verification.
            </p>
          </div>
        </div>

        {/* Bottom Signature & Verified QR Code Block */}
        <div className="pt-6 border-t border-gray-300 mt-6 flex justify-between items-end print:break-inside-avoid">
          <div className="space-y-1 font-serif">
            <div className="h-14 flex items-end">
              <img
                src="/images/letters/signature.webp"
                alt="Authorized Signature"
                className="h-12 w-auto object-contain"
              />
            </div>
            <p className="text-[11pt] font-black text-black">{signatoryName}</p>
            <p className="text-[9pt] italic text-gray-800 max-w-xs">{signatoryTitle}</p>
            <p className="text-[8.5pt] font-bold text-[#002147] uppercase">
              Rare Education Consultancy Pvt Ltd
            </p>
          </div>

          <div className="text-center flex flex-col items-center">
            <div className="w-24 h-24 p-1.5 border border-gray-400 bg-white rounded flex items-center justify-center">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(
                  `https://rareeducation.in/verify?ref=${letterRef}`
                )}`}
                alt="Verification QR Code"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-[7pt] font-bold uppercase tracking-wider text-gray-700 mt-1 font-serif">
              Document Verification
            </span>
            <span className="text-[6.5pt] font-mono text-gray-500">{letterRef}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
