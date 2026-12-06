"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  GraduationCap,
  CreditCard,
  FileCheck2,
  ShieldCheck,
  Home,
  MessageSquare,
  ExternalLink,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Globe,
  UserCheck,
} from "lucide-react";

export interface StudentSidebarSession {
  id?: string;
  _id?: string;
  fullName: string;
  passportNumber: string;
  country: string;
  university: string;
  course: string;
  stage: string;
  admissionRefNo: string;
  paidFeesINR?: number;
  dueFeesINR?: number;
}

interface StudentSidebarProps {
  student: StudentSidebarSession | null;
  onLogout: () => void;
}

export default function StudentSidebar({ student, onLogout }: StudentSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [academicsOpen, setAcademicsOpen] = useState(true);
  const [campusOpen, setCampusOpen] = useState(true);

  const hasDues = Boolean(student?.dueFeesINR && student.dueFeesINR > 0);
  const studentName = student?.fullName || "MBBS Student";

  return (
    <>
      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-40 bg-[#09090b] border-b border-[#27272a] px-4 h-16 flex items-center justify-between print:hidden">
        <Link href="/student" className="flex items-center space-x-2">
          <div className="bg-white rounded-md px-2 py-1 flex items-center justify-center">
            <Image
              src="/images/logo/main-logo.webp"
              alt="Rare Education Logo"
              width={100}
              height={26}
              className="h-6 w-auto object-contain"
              priority
            />
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-[#18181b] transition-colors cursor-pointer"
          aria-label="Toggle student menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Backdrop for mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden transition-opacity print:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Dark Sidebar matching exact Super Admin theme */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#09090b] border-r border-[#27272a] flex flex-col justify-between transition-transform duration-200 ease-in-out md:translate-x-0 print:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="overflow-y-auto flex-1 custom-scrollbar">
          {/* Brand Header */}
          <div className="p-3 border-b border-[#27272a] bg-[#09090b] flex items-center justify-between sticky top-0 z-10">
            <Link href="/student" className="block w-full" onClick={() => setMobileOpen(false)}>
              <div className="bg-white rounded-md p-1.5 flex items-center justify-center shadow-xs">
                <Image
                  src="/images/logo/main-logo.webp"
                  alt="Rare Education Logo"
                  width={140}
                  height={38}
                  className="h-8 w-auto object-contain"
                  priority
                />
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="md:hidden p-1.5 text-slate-400 hover:text-white rounded-md cursor-pointer ml-2"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-2 space-y-3">
            {/* ========================================== */}
            {/* DASHBOARD (MAIN STUDENT HOME) */}
            {/* ========================================== */}
            <div>
              <Link
                href="/student"
                onClick={() => setMobileOpen(false)}
                className={`w-full px-3 py-2 flex items-center justify-between group cursor-pointer rounded-xl transition-all ${
                  pathname === "/student"
                    ? "bg-[#2563eb] text-white shadow-xs"
                    : "hover:bg-[#18181b] text-slate-200"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <LayoutDashboard className="w-4 h-4 text-sky-400 shrink-0" />
                  <span className="text-xs font-medium tracking-tight">My Dashboard</span>
                </div>
                {pathname === "/student" ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                ) : (
                  <span className="text-[10px] text-slate-500 font-normal">Home</span>
                )}
              </Link>
            </div>

            {/* MY PROFILE & DOCUMENTS (SELF-FILL) */}
            <div>
              <Link
                href="/student/profile"
                onClick={() => setMobileOpen(false)}
                className={`w-full px-3 py-2 flex items-center justify-between group cursor-pointer rounded-xl transition-all ${
                  pathname === "/student/profile"
                    ? "bg-[#2563eb] text-white shadow-xs"
                    : "hover:bg-[#18181b] text-slate-200"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <UserCheck className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="text-xs font-medium tracking-tight">My Profile &amp; Docs</span>
                </div>
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  Self-Fill
                </span>
              </Link>
            </div>

            {/* ========================================== */}
            {/* SECTION 1: ADMISSIONS & FEE LEDGER */}
            {/* ========================================== */}
            <div>
              <button
                type="button"
                onClick={() => setAcademicsOpen(!academicsOpen)}
                className="w-full px-3 py-2 flex items-center justify-between text-left group cursor-pointer rounded-xl hover:bg-[#18181b] text-slate-200 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <GraduationCap className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-xs font-medium tracking-tight">Admissions &amp; Billing</span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                    academicsOpen ? "rotate-180 text-white" : ""
                  }`}
                />
              </button>

              {academicsOpen && (
                <nav className="mt-1 pl-4 space-y-1 border-l-2 border-[#27272a] ml-4">
                  {/* Fee Payment & Ledger */}
                  <Link
                    href="/student/fees"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/student/fees"
                        ? "bg-[#2563eb] text-white font-medium shadow-xs"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Fee Payment &amp; Ledger</span>
                    </div>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                        hasDues
                          ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                          : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                      }`}
                    >
                      {hasDues ? "Due" : "Paid"}
                    </span>
                  </Link>

                  {/* Official Admission Letter */}
                  <Link
                    href="/student/letters"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/student/letters"
                        ? "bg-[#2563eb] text-white font-medium shadow-xs"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <FileCheck2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span>Admission Letter</span>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30">
                      QR
                    </span>
                  </Link>

                  {/* Admission Timeline */}
                  <Link
                    href="/student#milestones"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal text-slate-300 hover:text-white hover:bg-[#18181b] transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Admission Milestones</span>
                    </div>
                  </Link>
                </nav>
              )}
            </div>

            {/* ========================================== */}
            {/* SECTION 2: CAMPUS & SUPPORT */}
            {/* ========================================== */}
            <div>
              <button
                type="button"
                onClick={() => setCampusOpen(!campusOpen)}
                className="w-full px-3 py-2 flex items-center justify-between text-left group cursor-pointer rounded-xl hover:bg-[#18181b] text-slate-200 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Home className="w-4 h-4 text-purple-400 shrink-0" />
                  <span className="text-xs font-medium tracking-tight">Campus &amp; Support</span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                    campusOpen ? "rotate-180 text-white" : ""
                  }`}
                />
              </button>

              {campusOpen && (
                <nav className="mt-1 pl-4 space-y-1 border-l-2 border-[#27272a] ml-4">
                  <Link
                    href="/student#hostels"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal text-slate-300 hover:text-white hover:bg-[#18181b] transition-colors"
                  >
                    <Home className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                    <span>Indian Hostel &amp; Mess</span>
                  </Link>

                  <Link
                    href="/student#support"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal text-slate-300 hover:text-white hover:bg-[#18181b] transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Coordinator Helpdesk</span>
                  </Link>
                </nav>
              )}
            </div>

            {/* ========================================== */}
            {/* QUICK EXTERNAL LINKS */}
            {/* ========================================== */}
            <div>
              <p className="px-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-2">
                University &amp; Website
              </p>
              <nav className="space-y-0.5">
                <Link
                  href="/"
                  target="_blank"
                  className="flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-normal text-slate-300 hover:text-white hover:bg-[#18181b]/70 transition-all border border-blue-500/20 bg-blue-500/5 my-1"
                >
                  <div className="flex items-center gap-2.5">
                    <Globe className="w-4 h-4 text-sky-400 shrink-0" />
                    <span className="text-sky-300 font-semibold">Rare Education Site</span>
                  </div>
                  <ExternalLink className="w-3 h-3 text-sky-400" />
                </Link>
              </nav>
            </div>
          </div>
        </div>

        {/* Bottom Student User Card (Matching Super Admin bottom card) */}
        <div className="p-3 border-t border-[#27272a] bg-[#09090b]">
          <div className="flex items-center justify-between p-2 rounded-xl bg-[#18181b] border border-[#27272a]">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-9 h-9 rounded-full bg-blue-600 text-white font-medium text-sm flex items-center justify-center shrink-0">
                {studentName.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden leading-tight">
                <p
                  className="text-xs font-medium text-white truncate max-w-[115px]"
                  title={studentName}
                >
                  {studentName}
                </p>
                <span className="inline-block px-1.5 py-0.2 rounded text-[10px] font-medium bg-amber-400 text-slate-950 mt-0.5 uppercase tracking-wider truncate max-w-[115px]">
                  {student?.country || "MBBS Student"}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Sign out"
              className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
