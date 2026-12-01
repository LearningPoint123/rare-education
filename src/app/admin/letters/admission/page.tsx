"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useDestinations } from "@/hooks/useDestinations";
import {
  UserPlus,
  ArrowRightLeft,
  Eye,
  Check,
  QrCode,
  ArrowRight,
  Printer,
  ChevronRight,
  GraduationCap,
  Sparkles,
  Building2,
} from "lucide-react";

export default function AdmissionLetterWorkflowPage() {
  const router = useRouter();
  const { universitiesByCountry } = useDestinations();

  // Form State
  const [admissionType, setAdmissionType] = useState<"fresh" | "transfer">("fresh");
  const [studentName, setStudentName] = useState("SABIR HUSSAIN");
  const [dateOfBirth, setDateOfBirth] = useState("2002-06-06");
  const [passportNumber, setPassportNumber] = useState("YZ6907782");
  const [countryName, setCountryName] = useState("India");
  const [issueDate, setIssueDate] = useState("");
  const [universityName, setUniversityName] = useState(
    "Samarkand State Medical University"
  );
  const [courseId, setCourseId] = useState("");
  const [courseName, setCourseName] = useState(
    "Bachelor of Medicine and Bachelor of Surgery (MBBS)"
  );
  const [courseCode, setCourseCode] = useState("MBBS");
  const [degreeLevel, setDegreeLevel] = useState("Undergraduate");
  const [previousInstitution, setPreviousInstitution] = useState(
    "Liaquat University of Medical Sciences, 2nd Year Completed"
  );

  const [courses, setCourses] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const partnerUniversities = Array.from(
    new Set(Object.values(universitiesByCountry).flat())
  );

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

  useEffect(() => {
    setIssueDate((prev) => prev || new Date().toISOString().split("T")[0]);
    fetch("/api/admin/courses")
      .then((res) => res.json())
      .then((data) => {
        if (data.data && data.data.length > 0) {
          setCourses(data.data);
          const defaultCrs =
            data.data.find((c: any) => c.courseCode === "MBBS") || data.data[0];
          setCourseId(defaultCrs._id);
          setCourseName(defaultCrs.courseName);
          setCourseCode(defaultCrs.courseCode);
          setDegreeLevel(defaultCrs.degreeLevel);
        }
      })
      .catch((err) => console.error("Error loading courses:", err));
  }, []);

  const handleCourseChange = (id: string) => {
    setCourseId(id);
    const crs = courses.find((c) => c._id === id);
    if (crs) {
      setCourseName(crs.courseName);
      setCourseCode(crs.courseCode);
      setDegreeLevel(crs.degreeLevel);
    }
  };

  // Helper date formatter: YYYY-MM-DD -> DD.MM.YYYY
  const formatDateDisplay = (d: string) => {
    if (!d) return "00.00.0000";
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
          workflowType: "admission",
          admissionType,
          studentName,
          dateOfBirth,
          passportNumber,
          nationality: countryName,
          issueDate,
          universityName,
          courseName,
          courseCode,
          degreeLevel,
          previousInstitution: admissionType === "transfer" ? previousInstitution : undefined,
        }),
      });

      const data = await res.json();
      if (data.success && data.letterId) {
        router.push(`/admin/letters/preview/${data.letterId}`);
      } else {
        setError(data.error || "Failed to generate admission letter");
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
          <span className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-900 text-xs font-bold border border-blue-200">
            Admission Letter (A4)
          </span>
          <Link
            href="/admin/letters/agreement"
            className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            Agreement Letter (2-Page) &rarr;
          </Link>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Real-time Letterhead Synchronized</span>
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
                <GraduationCap className="w-5 h-5 text-blue-700" />
              </div>
              <h1 className="text-xl font-extrabold text-black tracking-tight">
                Admission Letter Generation
              </h1>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Complete the student and program parameters below. The document will be formatted according to the official Rare Education provisional letterhead.
            </p>
          </div>

          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold rounded-xl">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Admission Type Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-2">
                Admission Type <span className="text-blue-600">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* 1. Fresh Admission */}
                <div
                  onClick={() => setAdmissionType("fresh")}
                  className={`relative p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                    admissionType === "fresh"
                      ? "border-[#002147] bg-blue-50/40 shadow-xs"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                          admissionType === "fresh"
                            ? "border-[#002147] bg-[#002147]"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {admissionType === "fresh" && (
                          <div className="w-1.5 h-1.5 rounded-full bg-white" />
                        )}
                      </div>
                      <span className="text-xs font-bold text-[#002147] flex items-center gap-1.5">
                        <UserPlus className="w-3.5 h-3.5 text-blue-600" />
                        1. Fresh Admission
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                    Standard new international/domestic student enrollment.
                  </p>
                </div>

                {/* 2. Transfer Admission */}
                <div
                  onClick={() => setAdmissionType("transfer")}
                  className={`relative p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                    admissionType === "transfer"
                      ? "border-[#002147] bg-blue-50/40 shadow-xs"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                          admissionType === "transfer"
                            ? "border-[#002147] bg-[#002147]"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {admissionType === "transfer" && (
                          <div className="w-1.5 h-1.5 rounded-full bg-white" />
                        )}
                      </div>
                      <span className="text-xs font-bold text-[#002147] flex items-center gap-1.5">
                        <ArrowRightLeft className="w-3.5 h-3.5 text-blue-600" />
                        2. Transfer Admission
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                    Credit evaluation &amp; semester transfer verification.
                  </p>
                </div>
              </div>
            </div>

            {/* Student Full Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Student Full Name (As per Passport) <span className="text-blue-600">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. SABIR HUSSAIN"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value.toUpperCase())}
                className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-600 focus:ring-2 focus:ring-blue-500/10 font-medium text-slate-900 uppercase"
              />
            </div>

            {/* DOB & Passport Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Date of Birth <span className="text-blue-600">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-600 focus:ring-2 focus:ring-blue-500/10 font-medium text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Passport Number <span className="text-blue-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. YZ6907782"
                  value={passportNumber}
                  onChange={(e) => setPassportNumber(e.target.value.toUpperCase())}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-600 focus:ring-2 focus:ring-blue-500/10 font-mono font-bold text-slate-900 uppercase"
                />
              </div>
            </div>

            {/* Country / Nationality & Letter Issue Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Country / Nationality <span className="text-blue-600">*</span>
                </label>
                <select
                  value={countryName}
                  onChange={(e) => setCountryName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-600 focus:ring-2 focus:ring-blue-500/10 font-medium text-slate-900"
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
                  Letter Issue Date <span className="text-blue-600">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-600 focus:ring-2 focus:ring-blue-500/10 font-medium text-slate-900"
                />
              </div>
            </div>

            {/* Partner Medical University Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Partner Medical University <span className="text-blue-600">*</span>
              </label>
              <select
                value={universityName}
                onChange={(e) => setUniversityName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-600 focus:ring-2 focus:ring-blue-500/10 font-medium text-slate-900"
              >
                {partnerUniversities.map((uni) => (
                  <option key={uni} value={uni}>
                    {uni}
                  </option>
                ))}
              </select>
            </div>

            {/* Academic Program / Degree */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Academic Program / Degree <span className="text-blue-600">*</span>
              </label>
              <select
                value={courseId}
                onChange={(e) => handleCourseChange(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-600 focus:ring-2 focus:ring-blue-500/10 font-medium text-slate-900"
              >
                {courses.length > 0 ? (
                  courses.map((crs) => (
                    <option key={crs._id} value={crs._id}>
                      {crs.courseName} ({crs.degreeLevel})
                    </option>
                  ))
                ) : (
                  <option value="default">
                    Bachelor of Medicine and Bachelor of Surgery (MBBS) (Undergraduate)
                  </option>
                )}
              </select>
            </div>

            {/* Transfer Institution (Conditional) */}
            {admissionType === "transfer" && (
              <div className="p-4 bg-blue-50/60 border border-blue-200 rounded-xl space-y-1.5 animate-in fade-in duration-200">
                <label className="block text-xs font-bold text-[#002147]">
                  Previous Institution &amp; Completed Semester <span className="text-blue-600">*</span>
                </label>
                <input
                  type="text"
                  required={admissionType === "transfer"}
                  placeholder="e.g. Liaquat University of Medical Sciences, 2nd Year Completed"
                  value={previousInstitution}
                  onChange={(e) => setPreviousInstitution(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-blue-300 rounded-lg focus:outline-hidden focus:border-blue-600"
                />
                <p className="text-[11px] text-blue-700">
                  Transferred credits will be cited in the academic allocation clause of the letter.
                </p>
              </div>
            )}

            {/* Submit Button (Royal Blue Gradient as requested) */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 bg-gradient-to-r from-[#002147] via-[#1e40af] to-[#2563eb] hover:from-[#093568] hover:to-[#1d4ed8] text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              <span>{submitting ? "Saving Document..." : "Save & Generate A4 PDF Letter"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* ======================================================== */}
        {/* RIGHT COLUMN: LIVE REAL-TIME A4 PREVIEW (5 Cols) */}
        {/* ======================================================== */}
        <div className="lg:col-span-5 sticky top-20">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
            {/* Top Preview Bar */}
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#002147] uppercase tracking-wider">
                <Eye className="w-4 h-4 text-blue-600" />
                <span>Live A4 Preview</span>
              </span>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                Official Template
              </span>
            </div>

            {/* The Scaled A4 Letterhead Sheet */}
            <div
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs text-black"
              style={{ fontFamily: "'Times New Roman', Times, serif" }}
            >
              {/* Rare Education Official Letterhead Logo */}
              <div className="text-center mb-2">
                <div className="inline-flex items-center justify-center">
                  <Image
                    src="/images/letters/letterhead_logo.webp"
                    alt="Rare Education Letterhead Logo"
                    width={52}
                    height={52}
                    className="h-10 w-auto object-contain mx-auto"
                    priority
                  />
                </div>
                <h3 className="text-[11.5px] font-black text-[#002147] uppercase tracking-wider mt-1 leading-tight font-serif">
                  RARE EDUCATION CONSULTANCY PVT LTD
                </h3>
                <p className="text-[8px] font-bold text-slate-800 mt-0.5 leading-tight font-serif">
                  Overseas Medical Admissions &amp; University Liaison Desk
                </p>
                <p className="text-[7px] text-gray-700 mt-0.5 leading-tight font-serif">
                  H.No.35, Near Canara Bank, PO: Khanapara, Dispur, Kamrup Metro, Assam 781022
                </p>
                <p className="text-[7px] text-gray-700 leading-tight font-serif">
                  Phone: +91 8707525025 | Email:{" "}
                  <span className="text-blue-700 underline">info@rareeducation.in</span> | Web:{" "}
                  <span className="text-blue-700 underline">https://rareeducation.in</span>
                </p>
              </div>

              {/* Blue divider rule */}
              <hr className="border-t-2 border-[#002147] my-2" />

              {/* Ref & Date Row */}
              <div className="flex justify-between items-center text-[7.5px] font-bold font-serif mb-3">
                <span>Ref: RE/UG/{courseCode || "MBBS"}/ADMN/2026/021</span>
                <span>Date: {formatDateDisplay(issueDate)}</span>
              </div>

              {/* Title */}
              <div className="text-center my-2.5">
                <h4 className="text-[9.5px] font-black text-[#002147] uppercase tracking-wide font-serif underline underline-offset-2">
                  {admissionType === "transfer"
                    ? "PROVISIONAL TRANSFER ADMISSION LETTER"
                    : "PROVISIONAL ADMISSION LETTER"}
                </h4>
              </div>

              {/* Intro lead */}
              <p className="text-[7.8px] text-justify leading-snug font-serif text-black mb-2">
                This is to certify that the candidate, as per the verified personal credentials provided below:
              </p>

              {/* Student Details Mini Table */}
              <div className="text-[7.5px] space-y-1 mb-2 font-serif text-black">
                <div className="flex">
                  <span className="w-20 font-bold">Full Name</span>
                  <span className="mr-1.5">:</span>
                  <span className="font-bold text-black uppercase truncate">
                    {studentName || "SABIR HUSSAIN"}
                  </span>
                </div>
                <div className="flex">
                  <span className="w-20 font-bold">Date of Birth</span>
                  <span className="mr-1.5">:</span>
                  <span>{formatDateDisplay(dateOfBirth)}</span>
                </div>
                <div className="flex">
                  <span className="w-20 font-bold">Nationality</span>
                  <span className="mr-1.5">:</span>
                  <span className="uppercase">{countryName || "INDIA"}</span>
                </div>
                <div className="flex">
                  <span className="w-20 font-bold">Passport</span>
                  <span className="mr-1.5">:</span>
                  <span className="font-mono font-bold">{passportNumber || "YZ6907782"}</span>
                </div>
              </div>

              {/* Body clauses */}
              <div className="text-[7.2px] text-justify leading-[1.4] space-y-1.5 font-serif text-black mb-3">
                <p>
                  has been provisionally enrolled and accepted through <strong>Rare Education Consultancy Pvt Ltd</strong> for admission to <strong>{universityName}</strong>, for the <strong>{courseName}</strong> Program, conducted in English Medium, for the <strong>2026–2027 Academic Year (Fall Intake)</strong>.
                </p>

                {admissionType === "transfer" && (
                  <p className="bg-blue-50/60 p-1 border border-blue-200">
                    <strong>Transfer Evaluation:</strong> Applicant previously studied at{" "}
                    <strong>{previousInstitution}</strong>. Prior academic transcripts have been submitted for semester credit migration.
                  </p>
                )}

                <p>
                  The applicant&apos;s submitted academic records have been authenticated for foreign medical admission. The university curriculum complies with National Medical Commission (NMC), WHO, and WDOMS directives.
                </p>
              </div>

              {/* Signature & QR code */}
              <div className="pt-2 border-t border-gray-200 flex justify-between items-end">
                <div className="space-y-0.5 font-serif">
                  <div className="h-6 flex items-end">
                    <Image
                      src="/images/letters/signature.webp"
                      alt="Rahul Sir Signature"
                      width={80}
                      height={28}
                      className="h-6 w-auto object-contain"
                    />
                  </div>
                  <p className="text-[7.5px] font-bold text-black leading-none">
                    Rahul Sharma (Rahul Sir)
                  </p>
                  <p className="text-[6.5px] italic text-gray-700 leading-tight">
                    Director &amp; Authorized Signatory
                  </p>
                  <p className="text-[6px] font-bold text-[#002147] leading-tight">
                    Rare Education Consultancy Pvt Ltd
                  </p>
                </div>

                <div className="text-center flex flex-col items-center">
                  <div className="w-9 h-9 p-0.5 border border-slate-300 rounded bg-white flex items-center justify-center">
                    <QrCode className="w-7 h-7 text-[#002147]" />
                  </div>
                  <span className="text-[5.5px] font-bold uppercase tracking-wider text-slate-600 mt-0.5 font-serif">
                    Scan for Details
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
