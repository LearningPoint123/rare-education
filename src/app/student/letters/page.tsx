"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Printer, Loader2 } from "lucide-react";
import ProvisionalAdmissionLetterA4 from "@/components/letters/ProvisionalAdmissionLetterA4";

interface StudentData {
  _id: string;
  studentCode?: string;
  createdAt?: string;
  fullName: string;
  passportNumber: string;
  dateOfBirth: string;
  country: string;
  university: string;
  course: string;
  intakeYear: string;
  admissionRefNo: string;
  state: string;
  isActive?: boolean;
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
    academic_year?: string;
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

interface FeeSummary {
  currency: string;
  totalPackageFee: number;
  amountPaid: number;
  balanceDue: number;
}

export default function StudentLetterPage() {
  const [student, setStudent] = useState<StudentData | null>(null);
  const [officialLetter, setOfficialLetter] = useState<OfficialLetterRecord | null>(null);
  const [universityLogo, setUniversityLogo] = useState<string>("");
  const [feeSummary, setFeeSummary] = useState<FeeSummary>({
    currency: "USD",
    totalPackageFee: 0,
    amountPaid: 0,
    balanceDue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/student/letters", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.student) {
          setStudent(data.student);
          if (data.officialLetter) setOfficialLetter(data.officialLetter);
          if (data.universityLogo) setUniversityLogo(data.universityLogo);
          if (data.feeSummary) setFeeSummary(data.feeSummary);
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

  const currentDate = new Date().toLocaleDateString("en-GB");
  const enrollmentDate = student.createdAt
    ? new Date(student.createdAt).toLocaleDateString("en-GB")
    : currentDate;

  const letterRef = officialLetter?.refNumber || student.admissionRefNo;
  const issueDate = officialLetter?.issueDate || officialLetter?.letterData?.issue_date || currentDate;
  const universityName = officialLetter?.letterData?.university_name || student.university;
  const courseName = officialLetter?.letterData?.course_name || student.course;
  const academicYear = officialLetter?.letterData?.academic_year || student.intakeYear || "2026-2027";
  const isTransfer = officialLetter?.letterType === "transfer_admission";

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              {officialLetter ? "Registry Verified Document" : "Provisional Enrollment Confirmation"}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1">
            {isTransfer
              ? "Provisional Transfer Admission Letter"
              : "Provisional Enrollment & Admission Letter"}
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
            <span>Print / Save A4 PDF</span>
          </button>
        </div>
      </div>

      {/* Shared Dynamic Dual-Logo A4 Letter */}
      <div className="flex justify-center overflow-x-auto pb-6 print:p-0 print:overflow-visible">
        <ProvisionalAdmissionLetterA4
          containerId="student-a4-letter"
          studentId={student.studentCode || student.admissionRefNo}
          admissionRefNo={letterRef}
          enrollmentDate={enrollmentDate}
          issueDate={issueDate}
          fullName={student.fullName}
          passportNumber={student.passportNumber}
          dateOfBirth={student.dateOfBirth}
          nationality={`INDIAN${student.state ? ` (${student.state})` : ""}`}
          universityName={universityName}
          country={student.country}
          universityLogoUrl={universityLogo}
          courseName={courseName}
          academicSession={academicYear}
          enrollmentStatus={student.isActive !== false ? "Active Enrollment" : "Inactive"}
          currency={feeSummary.currency}
          totalPackageFee={feeSummary.totalPackageFee}
          amountPaid={feeSummary.amountPaid}
          balanceDue={feeSummary.balanceDue}
          isTransfer={isTransfer}
          previousInstitution={officialLetter?.letterData?.previous_institution}
          organizationName={
            officialLetter?.letterData?.organization_name || "RARE EDUCATION CONSULTANCY PVT LTD"
          }
          officeAddress={officialLetter?.letterData?.office_address}
          officePhone={officialLetter?.letterData?.office_phone}
          officeEmail={officialLetter?.letterData?.office_email}
          officeWebsite={officialLetter?.letterData?.office_website}
          signatoryName={officialLetter?.letterData?.signatory_name}
          signatoryTitle={officialLetter?.letterData?.signatory_designation}
        />
      </div>
    </div>
  );
}
