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
        className="w-full max-w-[210mm] min-h-[277mm] mx-auto bg-white rounded-3xl border border-slate-300 shadow-xl p-8 sm:p-12 text-slate-900 font-serif leading-relaxed relative flex flex-col justify-between print:border-none print:shadow-none print:p-2 print:rounded-none print:max-w-none"
      >
        <div>
        {/* Top Watermark / Seal */}
        <div className="text-center border-b-2 border-[#002147] pb-6 mb-8">
          <div className="flex items-center justify-between gap-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 relative shrink-0 rounded-xl border border-slate-200 bg-white p-1.5 flex items-center justify-center overflow-hidden">
              <img
                src={universityLogo || "/images/logo/fav.webp"}
                alt={`${universityName} Logo`}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="text-center flex-1">
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#002147] uppercase font-sans">
                {universityName}
              </h2>
              <p className="text-xs text-slate-600 font-sans font-semibold mt-0.5">
                Faculty of General Medicine (MBBS / MD Physician) • Republic of {student.country}
              </p>
              <p className="text-[10px] text-slate-500 font-sans mt-0.5">
                Authorized Central International Admission Desk • Rare Education Overseas Contractor
              </p>
            </div>

            {/* Stylized QR Code box */}
            <div className="w-20 h-20 p-1.5 border border-slate-300 rounded-xl bg-slate-50 flex flex-col items-center justify-center shrink-0">
              <QrCode className="w-12 h-12 text-[#002147]" />
              <span className="text-[8px] font-mono text-emerald-700 font-black uppercase mt-0.5">
                VERIFIED
              </span>
            </div>
          </div>
        </div>

        {/* Reference & Date Line */}
        <div className="flex items-center justify-between text-xs font-sans font-bold text-slate-700 border-b border-slate-100 pb-3 mb-6">
          <div>
            <span className="text-slate-400 font-normal">Official Reference: </span>
            <span className="font-mono text-[#002147] font-black">{letterRef}</span>
          </div>
          <div>
            <span className="text-slate-400 font-normal">Date of Issue: </span>
            <span>{issueDate}</span>
          </div>
        </div>

        {/* Letter Heading */}
        <div className="text-center mb-6">
          <h3 className="text-lg font-black tracking-wide text-slate-900 uppercase font-sans inline-block border-b-2 border-slate-900 pb-1">
            {isTransfer ? "Official Credit Transfer & Admission Enrolment Letter" : "Provisional Letter of Admission & Enrolment"}
          </h3>
          <p className="text-xs text-slate-500 font-sans mt-1">
            Academic Session {academicYear}
          </p>
        </div>

        {/* Candidate Specifics Box */}
        <div className="bg-slate-50/90 border border-slate-200 rounded-2xl p-5 mb-6 text-xs font-sans space-y-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="text-slate-500 block">Candidate Full Name:</span>
              <span className="font-bold text-slate-900 text-sm">{student.fullName.toUpperCase()}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Passport Number:</span>
              <span className="font-mono font-bold text-blue-900 text-sm">{student.passportNumber}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Date of Birth:</span>
              <span className="font-semibold text-slate-900">{student.dateOfBirth}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Nationality / Domicile:</span>
              <span className="font-semibold text-slate-900">INDIAN ({student.state || "India"})</span>
            </div>
          </div>

          {isTransfer && prevInstitute && (
            <div className="pt-2 border-t border-slate-200/80 text-[11px]">
              <span className="text-slate-500">Transferred from Recognized Institution: </span>
              <span className="font-bold text-slate-900">{prevInstitute}</span>
            </div>
          )}
        </div>

        {/* Letter Body Text */}
        <div className="space-y-4 text-sm leading-relaxed text-slate-800 text-justify">
          <p>
            Dear <strong>{student.fullName}</strong>,
          </p>

          <p>
            We are pleased to formally confirm your provisional admission to the{" "}
            <strong>{courseName}</strong> at{" "}
            <strong>{universityName}</strong> for the upcoming{" "}
            <strong>Academic Session {academicYear}</strong>.
          </p>

          <p>
            This admission has been granted following verification of your academic records, higher secondary qualification with Physics, Chemistry, and Biology (PCB), and your verified National Eligibility cum Entrance Test (NEET-UG) credentials in compliance with National Medical Commission (NMC) regulations.
          </p>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs font-sans space-y-1.5 my-4">
            <div className="font-bold text-slate-900">Official Program Specifications:</div>
            <div>• <strong>Degree Awarded:</strong> MD Physician (Equivalent to MBBS in India and UK)</div>
            <div>• <strong>Course Duration:</strong> 5.8 Academic Years (5 Years Theory + 12 Months Hospital Rotations)</div>
            <div>• <strong>Language of Instruction:</strong> 100% English Medium for entire duration</div>
            <div>• <strong>Hostel &amp; Mess:</strong> Dedicated Indian Student Hostel with on-site Indian Chefs</div>
            <div>• <strong>Clinical Affiliation:</strong> Multi-speciality government referral clinical teaching hospitals</div>
          </div>

          <p>
            This official admission letter serves as a valid clearance document for your student study visa application, Ministry of External Affairs (MEA) apostille attestation, and educational loan processing across scheduled Indian banks.
          </p>

          <p>
            We look forward to welcoming you to the international medical student community at {universityName}.
          </p>
        </div>
        </div>

        {/* Signature & Seal Block */}
        <div className="mt-12 pt-6 border-t border-slate-200 flex items-end justify-between font-sans">
          <div className="space-y-1 text-xs">
            <div className="inline-block px-3 py-1 bg-emerald-50 text-emerald-800 font-bold rounded-lg border border-emerald-200 text-[10px]">
              CERTIFIED OFFICIAL CONTRACTOR DESK
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Authorized Government University Contractor
            </p>
            <p className="text-[10px] text-slate-400">
              Rare Education Central Directorate • New Delhi &amp; Regional Offices
            </p>
          </div>

          <div className="text-right space-y-1">
            <div className="font-serif italic text-lg font-bold text-blue-900">
              {signatoryName}
            </div>
            <div className="text-xs font-black text-slate-900 uppercase">
              {signatoryTitle}
            </div>
            <div className="text-[11px] text-slate-500">
              Rare Education Consultancy Pvt Ltd • {universityName} Desk
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
