"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Loader2,
  ExternalLink,
  LogOut,
} from "lucide-react";
import StudentSidebar, { StudentSidebarSession } from "./StudentSidebar";

export default function StudentLayoutShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === "/student/login";

  const [student, setStudent] = useState<StudentSidebarSession | null>(null);
  const [loading, setLoading] = useState(!isLoginPage);

  useEffect(() => {
    if (isLoginPage) return;

    fetch("/api/student/auth/me")
      .then((res) => {
        if (res.ok) {
          return res.json();
        }
        throw new Error("Unauthorized");
      })
      .then((data) => {
        if (data.success && data.student) {
          setStudent(data.student);
        } else {
          router.push("/student/login");
        }
      })
      .catch(() => {
        router.push("/student/login");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [isLoginPage, pathname, router]);

  const handleLogout = async () => {
    try {
      await fetch("/api/student/auth/me", { method: "DELETE" });
      router.push("/student/login");
      router.refresh();
    } catch {
      router.push("/student/login");
    }
  };

  if (isLoginPage) {
    return <div className="min-h-screen bg-[#f1f5f9] admin-font-clear">{children}</div>;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 text-slate-800">
        <div className="text-center space-y-3">
          <Loader2 className="w-10 h-10 animate-spin text-[#002147] mx-auto" />
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Loading Student Profile &amp; Ledgers...
          </p>
        </div>
      </div>
    );
  }

  const getPageTitle = () => {
    if (pathname === "/student") return "Student Admissions & Academic Hub";
    if (pathname === "/student/fees") return "Student Fee Payment & Ledger";
    if (pathname === "/student/letters") return "Official Admission Letter & QR Verification";
    return "Rare Student Portal";
  };

  const studentName = student?.fullName || "MBBS Student";

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 admin-font-clear antialiased flex flex-col selection:bg-[#ffdf00] selection:text-slate-950">
      {/* Left Fixed Dark Sidebar (Super Admin Theme) */}
      <StudentSidebar student={student} onLogout={handleLogout} />

      {/* Right Main Workspace */}
      <div className="md:pl-64 print:pl-0 flex flex-col flex-1 min-h-screen bg-[#f8fafc]">
        {/* Global Executive Top Navbar (Matching Super Admin Header) */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between shadow-xs print:hidden">
          <div className="flex items-center space-x-3 min-w-0">
            <span className="hidden sm:inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>Verified Student Portal</span>
            </span>
            <span className="text-slate-300 hidden sm:inline">•</span>
            <h2 className="text-sm sm:text-base font-semibold text-slate-900 tracking-tight truncate">
              {getPageTitle()}
            </h2>
          </div>

          <div className="flex items-center space-x-2.5 sm:space-x-3.5 shrink-0">
            {student?.stage && (
              <span className="hidden lg:inline-flex items-center space-x-1.5 text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>{student.stage}</span>
              </span>
            )}

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center space-x-1.5 text-xs font-medium text-slate-700 hover:text-blue-600 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors border border-slate-200"
            >
              <span className="hidden sm:inline">View Website</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
            </Link>

            <div className="hidden sm:flex items-center space-x-2 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-medium text-xs flex items-center justify-center shadow-xs">
                {studentName.charAt(0).toUpperCase()}
              </div>
              <div className="hidden md:flex flex-col leading-tight">
                <span className="text-xs font-semibold text-slate-800 truncate max-w-[130px]">
                  {studentName}
                </span>
                {student?.passportNumber && (
                  <span className="text-[10px] text-slate-400 font-mono">
                    {student.passportNumber}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer md:hidden"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>

        {/* Clean Footer */}
        <footer className="bg-white border-t border-slate-200/90 py-4 px-4 sm:px-6 lg:px-8 text-xs text-slate-500 print:hidden">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>
              &copy; {new Date().getFullYear()} Rare Education. Official Authorized University Contractor Desk.
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              Student Ref: {student?.admissionRefNo || "Verified Portal"}
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
