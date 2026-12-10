"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  ShieldAlert,
  Search,
  Building2,
  GraduationCap,
  Globe2,
  Calendar,
  FileCheck2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  ArrowLeft,
  BadgeCheck,
  UserCheck,
} from "lucide-react";
import { useSiteContact } from "@/hooks/useSiteContact";

interface VerifiedStudent {
  fullName: string;
  studentCode: string;
  admissionRefNo: string;
  passportMasked: string;
  nationality: string;
  country: string;
  university: string;
  universityLogoUrl?: string;
  course: string;
  academicSession: string;
  stage: string;
  isActive: boolean;
  avatar?: string;
  feeStatus: "Paid" | "Partially Paid" | "Pending";
  registeredAt?: string;
}

function VerifyStudentContent() {
  const { contactEmail, contactPhone } = useSiteContact();
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialRef = searchParams.get("ref") || "";

  const [query, setQuery] = useState(initialRef);
  const [loading, setLoading] = useState(Boolean(initialRef));
  const [student, setStudent] = useState<VerifiedStudent | null>(null);
  const [error, setError] = useState("");
  const [searchedRef, setSearchedRef] = useState(initialRef);
  const [logoError, setLogoError] = useState(false);

  const verifyRef = async (refValue: string) => {
    const clean = refValue.trim();
    if (!clean) {
      setStudent(null);
      setError("");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    setStudent(null);
    setLogoError(false);
    setSearchedRef(clean);

    try {
      const res = await fetch(`/api/verify?ref=${encodeURIComponent(clean)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.student) {
        setError(data.error || "No verified student record found for this reference number.");
        return;
      }
      setStudent(data.student);
    } catch {
      setError("Unable to verify right now. Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const refFromUrl = searchParams.get("ref") || "";
    setQuery(refFromUrl);
    if (refFromUrl.trim()) {
      verifyRef(refFromUrl);
    } else {
      setLoading(false);
      setStudent(null);
      setError("");
    }
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    if (!clean) return;
    router.push(`/verify?ref=${encodeURIComponent(clean)}`);
  };

  const initials = (student?.fullName || "RE")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  const registeredDateStr = student?.registeredAt
    ? new Date(student.registeredAt).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Verified";

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-blue-50/30 to-slate-100 py-8 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Top Brand Bar */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-[#002147] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Rare Education</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#002147] bg-white px-3 py-1 rounded-full border border-slate-200 shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Official Verification Desk</span>
          </span>
        </div>

        {/* Search / Verify Form Card */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs space-y-4">
          <div>
            <h1 className="text-lg sm:text-xl font-black text-[#002147] tracking-tight">
              Student Admission &amp; Registration Verification
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Verify an official Rare Education Provisional Admission Letter via QR scan, Admission Reference No, or Student ID.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter Admission Ref No (e.g. MBBS/UNI/2026/001) or Student ID..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147]"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="px-5 py-2.5 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-extrabold shadow-xs transition-all cursor-pointer disabled:opacity-50 shrink-0"
            >
              Verify Student
            </button>
          </form>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="bg-white rounded-3xl p-12 border border-slate-200 shadow-xs text-center space-y-3">
            <Loader2 className="w-8 h-8 text-[#002147] animate-spin mx-auto" />
            <p className="text-xs font-bold text-slate-600 uppercase tracking-wider">
              Verifying Official Admission Record...
            </p>
          </div>
        )}

        {/* Not Found / Error Card */}
        {!loading && error && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-200 shadow-xs text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-7 h-7 text-rose-600" />
            </div>
            <h2 className="text-base font-black text-rose-800">
              Record Not Verified
            </h2>
            <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
              {error}
            </p>
            {searchedRef && (
              <p className="text-[11px] font-mono text-slate-500 bg-slate-50 inline-block px-3 py-1 rounded-lg border border-slate-200">
                Reference Checked: {searchedRef}
              </p>
            )}
          </div>
        )}

        {/* Verified Student Profile Card */}
        {!loading && student && (
          <div className="bg-white rounded-3xl overflow-hidden border border-emerald-200 shadow-md">
            {/* Verified Green Header Banner */}
            <div className="bg-gradient-to-r from-[#002147] via-[#0c396d] to-[#002147] px-6 py-5 text-white">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
                    <BadgeCheck className="w-6 h-6 text-emerald-300" />
                  </div>
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-emerald-300">
                      <span>Officially Verified Registered Student</span>
                    </div>
                    <h2 className="text-base sm:text-lg font-black tracking-tight mt-0.5">
                      RARE EDUCATION CONSULTANCY PVT. LTD.
                    </h2>
                  </div>
                </div>
                {student.universityLogoUrl && !logoError && (
                  <div className="w-12 h-12 rounded-xl bg-white p-1.5 shadow-sm shrink-0 flex items-center justify-center">
                    <img
                      src={student.universityLogoUrl}
                      alt={student.university}
                      loading="lazy"
                      decoding="async"
                      onError={() => setLogoError(true)}
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Profile Identity Strip */}
            <div className="p-6 sm:p-7 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-slate-100">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#002147] to-blue-700 text-white font-black text-xl flex items-center justify-center shrink-0 overflow-hidden shadow-sm border-2 border-slate-100">
                  {student.avatar ? (
                    <img
                      src={student.avatar}
                      alt={student.fullName}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">
                      {student.fullName}
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{student.isActive ? "Active Registration" : "Inactive"}</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-slate-600">
                    <span className="font-mono font-bold text-[#002147]">
                      Ref: {student.admissionRefNo}
                    </span>
                    {student.studentCode && (
                      <span className="font-mono text-slate-500">
                        ID: {student.studentCode}
                      </span>
                    )}
                    <span className="font-mono text-slate-500">
                      Passport: {student.passportMasked}
                    </span>
                  </div>
                </div>
              </div>

              {/* Academic & Admission Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <Building2 className="w-3.5 h-3.5 text-[#002147]" />
                    <span>Allotted University</span>
                  </div>
                  <p className="text-sm font-extrabold text-slate-900">{student.university}</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <GraduationCap className="w-3.5 h-3.5 text-[#002147]" />
                    <span>Program / Course</span>
                  </div>
                  <p className="text-sm font-extrabold text-slate-900">{student.course}</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <Globe2 className="w-3.5 h-3.5 text-[#002147]" />
                    <span>Destination Country &amp; Nationality</span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {student.country}{" "}
                    <span className="text-xs font-semibold text-slate-500">
                      • {student.nationality}
                    </span>
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <Calendar className="w-3.5 h-3.5 text-[#002147]" />
                    <span>Academic Session &amp; Registration</span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {student.academicSession || "Current Intake"}{" "}
                    <span className="text-xs font-semibold text-slate-500">
                      • Reg: {registeredDateStr}
                    </span>
                  </p>
                </div>
              </div>

              {/* Admission Stage & Fee Verification Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 block">
                      Admission Stage
                    </span>
                    <span className="text-sm font-black text-[#002147] mt-0.5 block">
                      {student.stage}
                    </span>
                  </div>
                  <UserCheck className="w-6 h-6 text-blue-700 shrink-0" />
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                      1st-Year Fee Status
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${
                        student.feeStatus === "Paid"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : student.feeStatus === "Partially Paid"
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}
                    >
                      {student.feeStatus === "Paid" ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : student.feeStatus === "Partially Paid" ? (
                        <Clock className="w-3.5 h-3.5" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5" />
                      )}
                      <span>{student.feeStatus}</span>
                    </span>
                  </div>
                  <FileCheck2 className="w-6 h-6 text-slate-400 shrink-0" />
                </div>
              </div>

              {/* Authenticity Footer */}
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-[11px] text-emerald-900 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  This digital record confirms that <strong>{student.fullName}</strong> is an officially registered student with{" "}
                  <strong>Rare Education Consultancy Pvt. Ltd.</strong> under Admission Reference{" "}
                  <strong className="font-mono">{student.admissionRefNo}</strong>. For official embassy or university inquiries, contact{" "}
                  <span className="font-semibold">{contactEmail}</span> or <span className="font-semibold">{contactPhone}</span>.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VerifyStudentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-xs font-bold text-slate-500 uppercase tracking-wider">
          Loading Verification Portal...
        </div>
      }
    >
      <VerifyStudentContent />
    </Suspense>
  );
}
