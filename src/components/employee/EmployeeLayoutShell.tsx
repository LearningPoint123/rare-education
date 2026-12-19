"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Briefcase, Handshake, Loader2, ExternalLink, LogOut } from "lucide-react";
import EmployeeSidebar, { EmployeeSidebarUser } from "./EmployeeSidebar";

export default function EmployeeLayoutShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<EmployeeSidebarUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("Unauthorized");
        return res.json();
      })
      .then((data) => {
        if (data?.user) {
          setUser(data.user);
        } else {
          router.push("/admin/login");
        }
      })
      .catch(() => {
        router.push("/admin/login");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [router]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } catch {
      router.push("/admin/login");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 text-slate-800">
        <div className="text-center space-y-3">
          <Loader2 className="w-10 h-10 animate-spin text-[#002147] mx-auto" />
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Loading Employee Operations Portal...
          </p>
        </div>
      </div>
    );
  }

  const empName = user?.name || "Employee";
  const isPartner = user?.accountType === "partner";

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 admin-font-clear antialiased flex flex-col selection:bg-[#ffdf00] selection:text-slate-950">
      {/* Left Fixed Dark Sidebar (Matching Student & Super Admin Design) */}
      <EmployeeSidebar user={user} onLogout={handleLogout} />

      {/* Right Main Workspace */}
      <div className="md:pl-64 print:pl-0 flex flex-col flex-1 min-h-screen bg-[#f8fafc]">
        {/* Sticky White Top Navbar */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between shadow-xs print:hidden">
          <div className="flex items-center space-x-3 min-w-0">
            <span
              className={`hidden sm:inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${
                isPartner
                  ? "bg-indigo-50 text-indigo-800 border-indigo-200"
                  : "bg-amber-50 text-amber-800 border-amber-200"
              }`}
            >
              {isPartner ? (
                <Handshake className="w-3.5 h-3.5 text-indigo-600" />
              ) : (
                <Briefcase className="w-3.5 h-3.5 text-amber-600" />
              )}
              <span>
                {isPartner ? "Official Partner Portal" : "Employee Operations Portal"}
              </span>
            </span>
            <span className="text-slate-300 hidden sm:inline">•</span>
            <h2 className="text-sm sm:text-base font-semibold text-slate-900 tracking-tight truncate">
              {isPartner
                ? user?.agencyName
                  ? `${user.agencyName} — Official Partner Workspace`
                  : "RARE GLOBAL — Official Partner & Admissions Workspace"
                : "RARE GLOBAL — Admissions & University Fee Desk"}
            </h2>
          </div>

          <div className="flex items-center space-x-2.5 sm:space-x-3.5 shrink-0">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center space-x-1.5 text-xs font-medium text-slate-700 hover:text-blue-600 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors border border-slate-200"
            >
              <span className="hidden sm:inline">View Website</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
            </Link>

            <div className="hidden sm:flex items-center space-x-2 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-amber-500 text-slate-950 font-bold text-xs flex items-center justify-center shadow-xs">
                {empName.charAt(0).toUpperCase()}
              </div>
              <div className="hidden md:flex flex-col leading-tight">
                <span className="text-xs font-semibold text-slate-800 truncate max-w-[130px]">
                  {empName}
                </span>
                <span className="text-[10px] text-slate-400 uppercase font-medium">
                  {user?.role === "admin"
                    ? "Super Admin"
                    : isPartner
                    ? "Official Partner"
                    : "Employee"}
                </span>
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
              &copy; {new Date().getFullYear()} Rare Education / RARE GLOBAL. Employee Admissions Portal.
            </span>
            <span className="text-[11px] text-slate-400">
              Role-Based Secure Workspace
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
