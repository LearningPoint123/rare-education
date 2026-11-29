"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Handshake,
  Stamp,
  Award,
  Clock,
  ArrowRight,
  CheckCircle2,
  Check,
  ShieldCheck,
  FileText,
  QrCode,
  Globe,
  PlusCircle,
  FileCheck,
  Sliders,
  ExternalLink,
} from "lucide-react";

export default function AdminLettersHubPage() {
  const [stats, setStats] = useState({
    totalDocs: 0,
    admissions: 0,
    agreements: 0,
    todayCount: 0,
  });

  useEffect(() => {
    fetch("/api/admin/letters")
      .then((res) => res.json())
      .then((data) => {
        if (data.stats) setStats(data.stats);
      })
      .catch((err) => console.error("Letters stats fetch error:", err));
  }, []);

  return (
    <div className="space-y-6">
      {/* Top Hero Strip (Oxford Royal Blue Gradient replacing red/maroon) */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#002147] via-[#093568] to-[#002147] text-white p-6 sm:p-8 shadow-xl border border-blue-900/40">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 backdrop-blur-md text-sky-300 border border-white/20 text-xs font-semibold uppercase tracking-wider">
              <Stamp className="w-3.5 h-3.5" />
              <span>Official University Document Engine</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Letter Generation Workflows
            </h1>
            <p className="text-white/90 text-xs sm:text-sm max-w-2xl leading-relaxed">
              Select an authorized document workflow to generate official letters matching
              Rare Education Consultancy Pvt Ltd accreditation standards, partner medical university
              reference formats, and authorized signatories.
            </p>
          </div>

          {/* Stats Pills */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="bg-white/12 border border-white/20 rounded-xl p-3 text-center min-w-[100px] backdrop-blur-xs">
              <span className="text-2xl font-black block leading-none">{stats.admissions}</span>
              <span className="text-[10.5px] font-bold text-white/80 uppercase tracking-wider mt-1 block">
                Admissions
              </span>
            </div>
            <div className="bg-white/12 border border-white/20 rounded-xl p-3 text-center min-w-[100px] backdrop-blur-xs">
              <span className="text-2xl font-black block leading-none">{stats.agreements}</span>
              <span className="text-[10.5px] font-bold text-white/80 uppercase tracking-wider mt-1 block">
                Agreements
              </span>
            </div>
            <div className="bg-white/12 border border-white/20 rounded-xl p-3 text-center min-w-[100px] backdrop-blur-xs">
              <span className="text-2xl font-black block leading-none">{stats.totalDocs}</span>
              <span className="text-[10.5px] font-bold text-white/80 uppercase tracking-wider mt-1 block">
                Total Issued
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2 Primary Workflow Cards Grid (Exact layout from letters.php in Royal Blue) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CARD A: ADMISSION LETTER */}
        <div className="bg-white rounded-2xl border-2 border-slate-200 hover:border-blue-600 p-6 sm:p-8 flex flex-col justify-between shadow-xs hover:shadow-xl transition-all relative overflow-hidden group">
          {/* Top highlight bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />

          <div className="space-y-5">
            <div className="flex items-start justify-between">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center text-2xl shadow-xs">
                <GraduationCap className="w-7 h-7" />
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{stats.admissions} Issued</span>
              </span>
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                A. Admission Letter
              </h2>
              <p className="text-slate-600 text-xs sm:text-sm mt-1 leading-relaxed">
                Generate authenticated Provisional Admission Letters with official university letterhead,
                unique sequential reference codes, student credentials, and authorized signatory.
              </p>
            </div>

            {/* Sub-options List */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                  <Check className="w-3 h-3" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">1. Fresh Admission</h4>
                  <p className="text-[11.5px] text-slate-500 leading-snug">
                    Standard new student enrollment with official program accreditation paragraphs and
                    semester details.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                  <Check className="w-3 h-3" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">2. Transfer Admission</h4>
                  <p className="text-[11.5px] text-slate-500 leading-snug">
                    Credit transfer verification, previous institution evaluation, and academic semester
                    allocation.
                  </p>
                </div>
              </div>
            </div>

            {/* Feature tags */}
            <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-slate-600">
              <span className="px-2.5 py-1 rounded-md bg-slate-100 flex items-center gap-1 border border-slate-200">
                <FileText className="w-3 h-3 text-blue-600" /> A4 Standard PDF
              </span>
              <span className="px-2.5 py-1 rounded-md bg-slate-100 flex items-center gap-1 border border-slate-200">
                <QrCode className="w-3 h-3 text-blue-600" /> Auto Ref Engine
              </span>
              <span className="px-2.5 py-1 rounded-md bg-slate-100 flex items-center gap-1 border border-slate-200">
                <ShieldCheck className="w-3 h-3 text-blue-600" /> Verified Signatory
              </span>
              <span className="px-2.5 py-1 rounded-md bg-slate-100 flex items-center gap-1 border border-slate-200">
                <Globe className="w-3 h-3 text-blue-600" /> Responsive Live Preview
              </span>
            </div>
          </div>

          <div className="pt-6">
            <Link
              href="/admin/letters/admission"
              className="w-full h-12 bg-gradient-to-r from-[#002147] via-[#1e40af] to-[#2563eb] hover:from-[#093568] hover:to-[#1d4ed8] text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>Open Admission Letter Workflow</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* CARD B: AGREEMENT LETTER */}
        <div className="bg-white rounded-2xl border-2 border-slate-200 hover:border-blue-600 p-6 sm:p-8 flex flex-col justify-between shadow-xs hover:shadow-xl transition-all relative overflow-hidden group">
          {/* Top highlight bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />

          <div className="space-y-5">
            <div className="flex items-start justify-between">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center text-2xl shadow-xs">
                <Handshake className="w-7 h-7" />
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{stats.agreements} Active</span>
              </span>
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                B. Agreement Letter
              </h2>
              <p className="text-slate-600 text-xs sm:text-sm mt-1 leading-relaxed">
                Generate formal institutional cooperation and partner affiliation agreements on official
                university letterhead with legal covenants and authorized representation.
              </p>
            </div>

            {/* Sub-options List */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                  <Check className="w-3 h-3" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">1. Valuable Partner</h4>
                  <p className="text-[11.5px] text-slate-500 leading-snug">
                    Academic exchange, collaborative research, and mutual international student recruitment
                    alliance.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                  <Check className="w-3 h-3" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">2. Official Partner</h4>
                  <p className="text-[11.5px] text-slate-500 leading-snug">
                    Formal strategic institutional alliance, overseas representative agency charter, and
                    operational mandate.
                  </p>
                </div>
              </div>
            </div>

            {/* Feature tags */}
            <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-slate-600">
              <span className="px-2.5 py-1 rounded-md bg-slate-100 flex items-center gap-1 border border-slate-200">
                <FileCheck className="w-3 h-3 text-blue-600" /> Multi-Year Validity
              </span>
              <span className="px-2.5 py-1 rounded-md bg-slate-100 flex items-center gap-1 border border-slate-200">
                <Award className="w-3 h-3 text-blue-600" /> Institutional Seal
              </span>
              <span className="px-2.5 py-1 rounded-md bg-slate-100 flex items-center gap-1 border border-slate-200">
                <ShieldCheck className="w-3 h-3 text-blue-600" /> Representative Binding
              </span>
              <span className="px-2.5 py-1 rounded-md bg-slate-100 flex items-center gap-1 border border-slate-200">
                <Clock className="w-3 h-3 text-blue-600" /> Repository Archived
              </span>
            </div>
          </div>

          <div className="pt-6">
            <Link
              href="/admin/letters/agreement"
              className="w-full h-12 bg-gradient-to-r from-[#002147] via-[#1e40af] to-[#2563eb] hover:from-[#093568] hover:to-[#1d4ed8] text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>Open Agreement Letter Workflow</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Compliance & Repository Box (Royal Blue Accents) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              Institutional Letterhead Standard &amp; Compliance
            </h4>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              All generated letters strictly adhere to Rare Education Consultancy Pvt Ltd letterhead guidelines
              (high-resolution official crest, Director Rahul Sir signature, sequential reference format, and verified
              QR codes).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/admin/reports"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs border border-slate-200 transition-colors"
          >
            <Clock className="w-4 h-4 text-slate-600" />
            <span>Document Repository</span>
          </Link>
          <Link
            href="/admin/universities"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-xs border border-blue-200 transition-colors"
          >
            <GraduationCap className="w-4 h-4 text-blue-600" />
            <span>Countries, Unis &amp; Courses</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
