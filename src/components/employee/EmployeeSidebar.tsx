"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  UserPlus,
  Users,
  ShieldCheck,
  FileText,
  Clock,
  Bell,
  ExternalLink,
  LogOut,
  Menu,
  X,
  ChevronDown,
  GraduationCap,
  Briefcase,
  Send,
  BookOpen,
  MessageSquareWarning,
  ClipboardCheck,
  PlusCircle,
  UserCheck,
  Handshake,
  Layers,
} from "lucide-react";
import { ADMIN_PERMISSIONS, hasPermission } from "@/lib/permissions";

export interface EmployeeSidebarUser {
  id?: string;
  name: string;
  email: string;
  role: string;
  accountType?: "staff" | "partner";
  agencyName?: string;
  permissions?: string[];
}

interface EmployeeSidebarProps {
  user: EmployeeSidebarUser | null;
  onLogout: () => void;
}

export default function EmployeeSidebar({ user, onLogout }: EmployeeSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [studentsOpen, setStudentsOpen] = useState(true);
  const [complaintsOpen, setComplaintsOpen] = useState(true);
  const [feesOpen, setFeesOpen] = useState(true);
  const [workOpen, setWorkOpen] = useState(true);

  const empName = user?.name || "Employee";
  const isAdmin = user?.role === "admin";
  const isPartner = user?.accountType === "partner";
  const perms = user?.permissions || [];
  const can = (key: string) => hasPermission(user?.role, perms, key);
  const canComplaintsIndia = can("complaints_india");
  const canComplaintsCountry = can("complaints_mongolia");
  const canAnyComplaints = isAdmin || canComplaintsIndia || canComplaintsCountry;

  // Keys already represented in the dedicated Employee/Partner sidebar sections
  const SIDEBAR_CORE_KEYS = new Set([
    "students_register",
    "students_directory",
    "university_fees",
    "fee_structures",
    "complaints_india",
    "complaints_mongolia",
    "self_attendance",
    "notifications",
  ]);

  const showStudentsSection =
    !isPartner || isAdmin || can("students_register") || can("students_directory");
  const showFeesSection =
    !isPartner || isAdmin || can("university_fees") || can("fee_structures");
  const showWorkSection =
    !isPartner || isAdmin || can("self_attendance") || can("notifications");

  const extraPermittedModules = ADMIN_PERMISSIONS.filter(
    (p) => !SIDEBAR_CORE_KEYS.has(p.key) && can(p.key) && p.routes.length > 0
  );

  return (
    <>
      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-40 bg-[#09090b] border-b border-[#27272a] px-4 h-16 flex items-center justify-between print:hidden">
        <Link href="/employee" className="flex items-center space-x-2">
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
          aria-label="Toggle employee menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden transition-opacity print:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Left Fixed Dark Sidebar (Exact Student & Super Admin Theme) */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#09090b] border-r border-[#27272a] flex flex-col justify-between transition-transform duration-200 ease-in-out md:translate-x-0 print:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="overflow-y-auto flex-1 custom-scrollbar">
          {/* Brand Header */}
          <div className="p-3 border-b border-[#27272a] bg-[#09090b] flex items-center justify-between sticky top-0 z-10">
            <Link href="/employee" className="block w-full">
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
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-2 space-y-3">
            {/* Employee Dashboard Home */}
            <div>
              <Link
                href="/employee"
                onClick={() => setMobileOpen(false)}
                className={`w-full px-3 py-2 flex items-center justify-between rounded-xl transition-all ${
                  pathname === "/employee"
                    ? "bg-[#2563eb] text-white shadow-xs"
                    : "hover:bg-[#18181b] text-slate-200"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {isPartner ? (
                    <Handshake className="w-4 h-4 text-indigo-300 shrink-0" />
                  ) : (
                    <LayoutDashboard className="w-4 h-4 text-sky-300 shrink-0" />
                  )}
                  <span className="text-xs font-medium tracking-tight">
                    {isPartner ? "Partner Dashboard" : "Employee Dashboard"}
                  </span>
                </div>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              </Link>
            </div>

            {/* Section 1: Students & Admissions */}
            {showStudentsSection && (
            <div>
              <button
                type="button"
                onClick={() => setStudentsOpen(!studentsOpen)}
                className="w-full px-3 py-2 flex items-center justify-between text-left cursor-pointer rounded-xl hover:bg-[#18181b] text-slate-200 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <GraduationCap className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-xs font-medium tracking-tight">Students &amp; Admissions</span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                    studentsOpen ? "rotate-180 text-white" : ""
                  }`}
                />
              </button>

              {studentsOpen && (
                <nav className="mt-1 pl-4 space-y-1 border-l-2 border-[#27272a] ml-4">
                  {(!isPartner || isAdmin || can("students_register")) && (
                    <Link
                      href="/admin/students/register"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-white bg-emerald-600/90 hover:bg-emerald-600 transition-colors my-1"
                    >
                      <UserPlus className="w-3.5 h-3.5 shrink-0" />
                      <span>Register New Student</span>
                    </Link>
                  )}

                  {(!isPartner || isAdmin || can("students_directory")) && (
                    <Link
                      href="/admin/students"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-[#18181b] transition-colors"
                    >
                      <Users className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      <span>Assigned Students</span>
                    </Link>
                  )}
                </nav>
              )}
            </div>
            )}

            {/* Section 1B: Student Complaints */}
            {canAnyComplaints && (
              <div>
                <button
                  type="button"
                  onClick={() => setComplaintsOpen(!complaintsOpen)}
                  className="w-full px-3 py-2 flex items-center justify-between text-left cursor-pointer rounded-xl hover:bg-[#18181b] text-slate-200 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <MessageSquareWarning className="w-4 h-4 text-rose-400 shrink-0" />
                    <span className="text-xs font-medium tracking-tight">Student Complaints</span>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                      complaintsOpen ? "rotate-180 text-white" : ""
                    }`}
                  />
                </button>

                {complaintsOpen && (
                  <nav className="mt-1 pl-4 space-y-1 border-l-2 border-[#27272a] ml-4">
                    {(isAdmin || canComplaintsIndia) && (
                      <>
                        <Link
                          href="/admin/complaints"
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-[#18181b] transition-colors"
                        >
                          <ClipboardCheck className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          <span>India Support Panel</span>
                        </Link>
                        <Link
                          href="/admin/complaints/create"
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-[#18181b] transition-colors"
                        >
                          <PlusCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span>Register Complaint</span>
                        </Link>
                      </>
                    )}
                    {(isAdmin || canComplaintsCountry) && (
                      <Link
                        href="/admin/complaints/assigned"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-[#18181b] transition-colors"
                      >
                        <UserCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>Country / Uni Panel</span>
                      </Link>
                    )}
                  </nav>
                )}
              </div>
            )}

            {/* Section 2: University Fee Management */}
            {showFeesSection && (
            <div>
              <button
                type="button"
                onClick={() => setFeesOpen(!feesOpen)}
                className="w-full px-3 py-2 flex items-center justify-between text-left cursor-pointer rounded-xl hover:bg-[#18181b] text-slate-200 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="text-xs font-medium tracking-tight">University Fee Mgmt</span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                    feesOpen ? "rotate-180 text-white" : ""
                  }`}
                />
              </button>

              {feesOpen && (
                <nav className="mt-1 pl-4 space-y-1 border-l-2 border-[#27272a] ml-4">
                  {(!isPartner || isAdmin || can("university_fees")) && (
                    <>
                      <Link
                        href="/admin/university-fees"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-[#18181b] transition-colors"
                      >
                        <Send className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>Add Fee Update &amp; Receipt</span>
                      </Link>

                      <Link
                        href="/admin/university-fees"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-[#18181b] transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span>My Submitted Requests</span>
                      </Link>
                    </>
                  )}

                  {(!isPartner || isAdmin || can("fee_structures")) && (
                    <Link
                      href="/admin/fee-structures"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-[#18181b] transition-colors"
                    >
                      <Briefcase className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>View Fee Structures</span>
                    </Link>
                  )}
                </nav>
              )}
            </div>
            )}

            {/* Section 3: Attendance & Alerts */}
            {showWorkSection && (
            <div>
              <button
                type="button"
                onClick={() => setWorkOpen(!workOpen)}
                className="w-full px-3 py-2 flex items-center justify-between text-left cursor-pointer rounded-xl hover:bg-[#18181b] text-slate-200 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span className="text-xs font-medium tracking-tight">Daily Operations</span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                    workOpen ? "rotate-180 text-white" : ""
                  }`}
                />
              </button>

              {workOpen && (
                <nav className="mt-1 pl-4 space-y-1 border-l-2 border-[#27272a] ml-4">
                  {(!isPartner || isAdmin || can("self_attendance")) && (
                    <Link
                      href="/admin/attendance"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-[#18181b] transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>My Attendance</span>
                      </div>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-bold">
                        Punch
                      </span>
                    </Link>
                  )}

                  {(!isPartner || isAdmin || can("notifications")) && (
                    <Link
                      href="/admin/notifications"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-[#18181b] transition-colors"
                    >
                      <Bell className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>Notifications</span>
                    </Link>
                  )}
                </nav>
              )}
            </div>
            )}

            {/* Section 4: Other Permitted Modules (Dynamic based on assigned permissions) */}
            {extraPermittedModules.length > 0 && (
              <div className="pt-2 mt-2 border-t border-[#27272a] space-y-1">
                <p className="px-3 text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                  <Layers className="w-3 h-3 text-indigo-400" />
                  <span>Assigned Modules</span>
                </p>
                <nav className="space-y-1 px-1">
                  {extraPermittedModules.map((mod) => (
                    <Link
                      key={mod.key}
                      href={mod.routes[0]}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-[#18181b] transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span className="truncate">{mod.label}</span>
                    </Link>
                  ))}
                </nav>
              </div>
            )}

            {/* Quick Role Portals */}
            <div className="pt-2 mt-2 border-t border-[#27272a] space-y-1.5">
              {isAdmin && (
                <Link
                  href="/admin"
                  className="flex items-center justify-between px-3 py-1.5 rounded-xl text-xs text-blue-300 font-bold border border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/15 transition-all"
                >
                  <span>Super Admin Panel</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              )}
              <Link
                href="/student"
                target="_blank"
                className="flex items-center justify-between px-3 py-1.5 rounded-xl text-xs text-emerald-300 font-bold border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/15 transition-all"
              >
                <span>Student Portal</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Employee Card */}
        <div className="p-3 border-t border-[#27272a] bg-[#09090b]">
          <div className="flex items-center justify-between p-2 rounded-xl bg-[#18181b] border border-[#27272a]">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-9 h-9 rounded-full bg-amber-500 text-slate-950 font-bold text-sm flex items-center justify-center shrink-0">
                {empName.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden leading-tight">
                <p className="text-xs font-medium text-white truncate max-w-[110px]" title={empName}>
                  {empName}
                </p>
                <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-400 text-slate-950 mt-0.5 uppercase tracking-wider">
                  {isAdmin ? "Super Admin" : isPartner ? "Official Partner" : "Employee"}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Logout"
              className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
