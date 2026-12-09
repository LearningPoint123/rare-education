"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  GraduationCap,
  CreditCard,
  FileCheck2,
  Phone,
  MessageSquare,
  Building2,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  ExternalLink,
  MapPin,
  Utensils,
  Home,
  UserCheck,
  Download,
  AlertCircle,
  HelpCircle,
} from "lucide-react";
import { useSiteContact } from "@/hooks/useSiteContact";

interface StudentData {
  _id: string;
  fullName: string;
  passportNumber: string;
  dateOfBirth: string;
  email: string;
  phone: string;
  country: string;
  university: string;
  course: string;
  intakeYear: string;
  admissionRefNo: string;
  stage: string;
  totalFeesUSD: number;
  totalFeesINR: number;
  paidFeesUSD: number;
  paidFeesINR: number;
  dueFeesUSD: number;
  dueFeesINR: number;
  currencyCode?: string;
  liveFeeSummary?: {
    total: number;
    paid: number;
    due: number;
    currency: string;
  } | null;
  feeStructure?: {
    tuitionUSD?: number;
    hostelUSD?: number;
    messUSD?: number;
    registrationUSD?: number;
    tuitionINR?: number;
    hostelINR?: number;
    messINR?: number;
    registrationINR?: number;
  };
  assignedCoordinator?: string;
  emergencyContact?: string;
  avatar?: string;
}

export default function StudentDashboardPage() {
  const { whatsappClean, contactPhoneHref } = useSiteContact();
  const [student, setStudent] = useState<StudentData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/student/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.student) {
          setStudent(data.student);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !student) {
    return (
      <div className="p-12 text-center text-xs text-slate-500 font-bold uppercase tracking-wider">
        Loading Student Record...
      </div>
    );
  }

  const STAGES = [
    { title: "Application Submitted", desc: "NEET & Academic eligibility verified" },
    { title: "Docs Verified", desc: "MEA apostille & translated documentation" },
    { title: "Admission Letter Issued", desc: "Official verified government university letter" },
    { title: "Visa Approved", desc: "Embassy clearance & visa stamp" },
    { title: "Enrolled & Studying", desc: "Airport reception, Indian hostel & mess settled" },
  ];

  const getStageIndex = (stage: string) => {
    if (stage === "Enrolled & Studying") return 4;
    if (stage === "Visa Approved") return 3;
    if (stage === "Admission Letter Issued") return 2;
    if (stage === "Docs Verified") return 1;
    return 0;
  };

  const currentStageIndex = getStageIndex(student.stage);

  return (
    <div className="space-y-6">
      {/* 1. Executive Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#002147] via-[#08305e] to-[#001f3f] text-white p-6 sm:p-8 shadow-xl border border-[#002147]">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-[11px] font-black bg-[#ffdf00] text-slate-950 uppercase tracking-wider">
                MBBS Intake {student.intakeYear || "2026-2027"}
              </span>
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/15 text-white backdrop-blur-xs flex items-center space-x-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>{student.stage}</span>
              </span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                Welcome, {student.fullName}
              </h1>
              <p className="text-sm text-slate-200 mt-1 flex items-center space-x-2">
                <Building2 className="w-4 h-4 text-[#ffdf00] shrink-0" />
                <span className="font-semibold">{student.university}</span>
                <span className="text-slate-400">•</span>
                <span className="text-slate-300 font-normal">{student.country}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-1">
              <div>
                <span className="text-slate-400">Passport: </span>
                <span className="font-mono font-bold text-white">{student.passportNumber}</span>
              </div>
              <div>
                <span className="text-slate-400">Official Ref No: </span>
                <span className="font-mono font-bold text-[#ffdf00]">{student.admissionRefNo}</span>
              </div>
              <div>
                <span className="text-slate-400">Course: </span>
                <span className="font-semibold text-white">{student.course}</span>
              </div>
            </div>
          </div>

          {/* Quick Action Button Pill */}
          <div className="shrink-0 flex flex-col sm:flex-row md:flex-col gap-2.5">
            <Link
              href="/student/university-fees"
              className="inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-2xl bg-[#ffdf00] hover:bg-[#ffe533] text-slate-950 font-black text-xs shadow-lg hover:shadow-xl transition-all cursor-pointer"
            >
              <CreditCard className="w-4 h-4 text-slate-950" />
              <span>University Fee Account</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/student/fees"
              className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs border border-white/20 transition-all cursor-pointer"
            >
              <CreditCard className="w-4 h-4 text-[#ffdf00]" />
              <span>Pay Fees / View Dues</span>
            </Link>

            <Link
              href="/student/profile"
              className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shadow-md transition-all cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              <span>Complete Profile &amp; Docs</span>
            </Link>

            <Link
              href="/student/university-fees?submit=1"
              className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-2xl bg-[#ffdf00] hover:bg-[#ffe73b] text-slate-950 font-extrabold text-xs shadow-md transition-all cursor-pointer"
            >
              <CreditCard className="w-4 h-4" />
              <span>Update Paid Fee (UTR / Receipt)</span>
            </Link>

            <Link
              href="/student/letters"
              className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs border border-white/20 transition-all cursor-pointer"
            >
              <FileCheck2 className="w-4 h-4 text-[#ffdf00]" />
              <span>Download Official Letter</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Visual Admission Progress Tracker */}
      <div id="milestones" className="scroll-mt-20 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-[#002147]" />
              <span>Admission &amp; Licensure Milestones</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Transparent step-by-step progress managed directly by Rare Education university desk
            </p>
          </div>
          <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
            Step {currentStageIndex + 1} of 5 Active
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
          {STAGES.map((st, idx) => {
            const isCompleted = idx < currentStageIndex;
            const isCurrent = idx === currentStageIndex;

            return (
              <div
                key={st.title}
                className={`p-4 rounded-2xl border transition-all ${
                  isCurrent
                    ? "bg-blue-50/60 border-blue-300 ring-2 ring-blue-500/20 shadow-xs"
                    : isCompleted
                    ? "bg-emerald-50/40 border-emerald-200"
                    : "bg-slate-50/70 border-slate-200 opacity-60"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      isCurrent
                        ? "bg-blue-600 text-white"
                        : isCompleted
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : isCurrent ? (
                    <Clock className="w-4 h-4 text-blue-600 animate-spin" />
                  ) : null}
                </div>
                <h4 className="text-xs font-extrabold text-slate-900 leading-snug">
                  {st.title}
                </h4>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                  {st.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Two-Column Dashboard Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Financial Balance & Dues */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
                  <CreditCard className="w-4 h-4 text-[#002147]" />
                  <span>University Fee Status &amp; Receipts</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Direct official contractor bank deposits with zero hidden charges
                </p>
              </div>

              <Link
                href="/student/university-fees"
                className="text-xs font-bold text-[#002147] hover:underline flex items-center space-x-1"
              >
                <span>Full Ledger</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {(() => {
              const curr = (
                student.liveFeeSummary?.currency ||
                student.currencyCode ||
                ((student.country || "").trim().toLowerCase() === "india" ? "INR" : "USD")
              )
                .trim()
                .toUpperCase();
              const isINR = curr === "INR";
              const fs = student.feeStructure;
              const fsSum = fs
                ? isINR
                  ? (fs.tuitionINR || 0) + (fs.hostelINR || 0) + (fs.messINR || 0) + (fs.registrationINR || 0)
                  : (fs.tuitionUSD || 0) + (fs.hostelUSD || 0) + (fs.messUSD || 0) + (fs.registrationUSD || 0)
                : 0;
              const totalFee =
                student.liveFeeSummary?.total ??
                (fsSum > 0 ? fsSum : isINR ? student.totalFeesINR || 0 : student.totalFeesUSD || 0);
              const paidFee =
                student.liveFeeSummary?.paid ??
                (isINR ? student.paidFeesINR || 0 : student.paidFeesUSD || 0);
              const dueFee = Math.max(0, totalFee - paidFee);
              const fmt = (v: number) =>
                isINR ? `₹${v.toLocaleString("en-IN")}` : `${curr} ${v.toLocaleString("en-US")}`;

              return (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                      Total 1-Year Fee ({curr})
                    </span>
                    <div className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                      {fmt(totalFee)}
                    </div>
                    <span className="text-[10px] text-slate-500 font-semibold font-mono">
                      Direct University Package ({student.country})
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                    <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block">
                      Approved Paid ({curr})
                    </span>
                    <div className="text-xl sm:text-2xl font-black text-emerald-700 mt-1">
                      {fmt(paidFee)}
                    </div>
                    <span className="text-[10px] text-emerald-600 font-semibold font-mono">
                      Verified by Super Admin
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
                    <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider block">
                      Remaining Due ({curr})
                    </span>
                    <div className="text-xl sm:text-2xl font-black text-amber-700 mt-1">
                      {fmt(dueFee)}
                    </div>
                    <span className="text-[10px] text-amber-700 font-semibold font-mono">
                      Flexible installments
                    </span>
                  </div>
                </div>
              );
            })()}

            <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs text-slate-600">
                <span className="font-bold text-slate-900">Already paid university fees? </span>
                Submit your UTR / Transaction Reference &amp; Receipt image for Super Admin verification.
              </div>
              <Link
                href="/student/university-fees?submit=1"
                className="px-4 py-2 bg-[#002147] hover:bg-[#0c396d] text-white rounded-xl text-xs font-bold shrink-0 transition-colors cursor-pointer"
              >
                Submit Payment Proof &rarr;
              </Link>
            </div>
          </div>

          {/* Student Guarantees & Hostels */}
          <div id="hostels" className="scroll-mt-20 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
              <Home className="w-4 h-4 text-[#002147]" />
              <span>Campus Hostel &amp; Student Welfare Entitlements</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-start space-x-3">
                <Home className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-extrabold text-slate-900">100% Indian Managed Hostels</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Separate boys and girls wings, biometric entry, CCTV, and Indian wardens.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-start space-x-3">
                <Utensils className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-extrabold text-slate-900">Daily Indian Mess (3 Meals)</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    North &amp; South Indian vegetarian &amp; non-vegetarian food prepared daily by Indian chefs.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Local Coordinator & Official Letter */}
        <div className="space-y-6">
          {/* Official Letter Snapshot */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 mx-auto flex items-center justify-center">
              <FileCheck2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold text-slate-900">Official Admission Letter</h4>
              <p className="text-xs text-slate-500 mt-1">
                Issued with official government verification QR code and reference number
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-dashed border-slate-300 font-mono text-[11px] text-slate-700">
              Ref: {student.admissionRefNo}
            </div>

            <Link
              href="/student/letters"
              className="inline-flex items-center justify-center space-x-2 w-full py-2.5 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white font-bold text-xs transition-colors cursor-pointer"
            >
              <span>View Verified Letter</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#ffdf00]" />
            </Link>
          </div>

          {/* On-ground Coordinator */}
          <div id="support" className="scroll-mt-20 bg-gradient-to-b from-white to-slate-50/80 rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0">
                <UserCheck className="w-5 h-5 text-emerald-700" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                  Dedicated Coordinator
                </span>
                <h4 className="text-xs font-black text-slate-900 truncate">
                  {student.assignedCoordinator || "Dr. Farrukh (On-ground Head)"}
                </h4>
                <p className="text-[10px] text-slate-500 truncate">
                  Available in {student.country} 24/7
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <a
                href={whatsappClean}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center space-x-2 w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors cursor-pointer shadow-xs"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Chat on WhatsApp Coordinator</span>
              </a>

              <a
                href={contactPhoneHref}
                className="flex items-center justify-center space-x-2 w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold transition-colors cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5 text-slate-600" />
                <span>24/7 Emergency Line</span>
              </a>
            </div>

            <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500">
              <span className="font-semibold text-slate-700">Next of Kin Contact: </span>
              <span>{student.emergencyContact || "Verified on File"}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
