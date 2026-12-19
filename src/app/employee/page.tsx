"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  UserPlus,
  ShieldCheck,
  Clock,
  Users,
  CheckCircle2,
  XCircle,
  MessageSquareWarning,
  Loader2,
  ArrowRight,
  RefreshCw,
  Handshake,
  Layers,
} from "lucide-react";
import { ADMIN_PERMISSIONS, hasPermission } from "@/lib/permissions";

interface FeeRequestItem {
  _id: string;
  requestId: string;
  studentCode: string;
  studentName: string;
  universityName: string;
  yearLabel: string;
  componentName: string;
  amount: number;
  currency: string;
  status: string;
  paymentDate: string;
}

interface RegisteredStudentItem {
  _id: string;
  studentCode?: string;
  fullName: string;
  passportNumber: string;
  admissionRefNo: string;
  phone: string;
  country: string;
  university: string;
  course: string;
  intakeYear: string;
  currencyCode?: string;
  totalFeesUSD?: number;
  paidFeesUSD?: number;
  totalFeesINR?: number;
  paidFeesINR?: number;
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
  liveFeeSummary?: {
    total: number;
    paid: number;
    due: number;
    currency: string;
  } | null;
}

export default function EmployeeDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("Employee");
  const [userRole, setUserRole] = useState("user");
  const [accountType, setAccountType] = useState<"staff" | "partner">("staff");
  const [agencyName, setAgencyName] = useState("");
  const [permissions, setPermissions] = useState<string[]>([]);
  const [summary, setSummary] = useState({
    total: 0,
    pendingApproval: 0,
    clarificationRequired: 0,
    approved: 0,
    rejected: 0,
  });
  const [requests, setRequests] = useState<FeeRequestItem[]>([]);
  const [registeredStudents, setRegisteredStudents] = useState<RegisteredStudentItem[]>([]);
  const [accountsCount, setAccountsCount] = useState(0);

  const fetchDashboardData = async () => {
    const [meRes, feeRes, stuRes] = await Promise.all([
      fetch("/api/auth/me", { cache: "no-store" }),
      fetch("/api/portal/university-fees/requests", { cache: "no-store" }),
      fetch("/api/admin/students", { cache: "no-store" }),
    ]);

    const meData = meRes.ok ? await meRes.json() : null;
    const feeData = feeRes.ok ? await feeRes.json() : null;
    const stuData = stuRes.ok ? await stuRes.json() : null;
    return { meData, feeData, stuData };
  };

  const applyDashboardData = (data: Awaited<ReturnType<typeof fetchDashboardData>>) => {
    const { meData, feeData, stuData } = data;
    if (meData?.user?.name) setUserName(meData.user.name);
    if (meData?.user?.role) setUserRole(meData.user.role);
    if (meData?.user?.accountType) setAccountType(meData.user.accountType);
    if (meData?.user?.agencyName) setAgencyName(meData.user.agencyName);
    if (Array.isArray(meData?.user?.permissions)) {
      setPermissions(meData.user.permissions);
    }

    if (feeData?.success) {
      setSummary(
        feeData.summary || {
          total: 0,
          pendingApproval: 0,
          clarificationRequired: 0,
          approved: 0,
          rejected: 0,
        }
      );
      setRequests((feeData.requests || []).slice(0, 10));
      setAccountsCount((feeData.accounts || []).length);
    }

    if (stuData?.success && Array.isArray(stuData.students)) {
      setRegisteredStudents(stuData.students);
      setAccountsCount(stuData.students.length);
    }
  };

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const data = await fetchDashboardData();
      applyDashboardData(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchDashboardData();
        if (!cancelled) applyDashboardData(data);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#002147]" />
      </div>
    );
  }

  const isPartner = accountType === "partner";
  const isAdmin = userRole === "admin";
  const can = (key: string) => hasPermission(userRole, permissions, key);

  const canRegisterStudent = !isPartner || isAdmin || can("students_register");
  const canViewStudents =
    !isPartner || isAdmin || can("students_directory") || can("students_register");
  const canUniversityFees = !isPartner || isAdmin || can("university_fees");

  const partnerWorkflowCards = ADMIN_PERMISSIONS.filter(
    (p) => can(p.key) && p.routes.length > 0
  ).map((p) => ({
    title: p.label,
    desc: p.description,
    href: p.routes[0],
    icon: Layers,
    accent: p.colorClass,
  }));

  const defaultStaffCards = [
    {
      title: "Register New Student",
      desc: "Register student with personal details, documents, custom fees & portal login.",
      href: "/admin/students/register",
      icon: UserPlus,
      accent: "bg-blue-50 text-blue-700",
    },
    {
      title: "University Fee Updates",
      desc: "Upload student's direct university receipt & submit to Super Admin queue.",
      href: "/admin/university-fees",
      icon: ShieldCheck,
      accent: "bg-emerald-50 text-emerald-700",
    },
    {
      title: "Students Directory",
      desc: "View enrolled students, profiles, university admissions & letters.",
      href: "/admin/students",
      icon: Users,
      accent: "bg-indigo-50 text-indigo-700",
    },
    {
      title: "My Attendance",
      desc: "Daily Punch-In / Punch-Out, work mode & leave requests.",
      href: "/admin/attendance",
      icon: Clock,
      accent: "bg-amber-50 text-amber-700",
    },
  ];

  const workflowCards = isPartner ? partnerWorkflowCards : defaultStaffCards;

  return (
    <div className="space-y-6">
      {/* Welcome Banner (Matching Student Portal Hero Card) */}
      <div className="rounded-2xl bg-gradient-to-r from-[#002147] via-[#072a57] to-[#001733] text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#ffdf00]/15 text-[#ffdf00] text-[10px] font-bold uppercase tracking-wider mb-2">
            {isPartner && <Handshake className="w-3 h-3" />}
            <span>
              {isPartner ? "Official Partner Desk" : "Employee Operations Desk"}
            </span>
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold">
            Welcome, {userName}
          </h1>
          {isPartner && agencyName && (
            <p className="text-xs font-semibold text-indigo-200 mt-0.5">{agencyName}</p>
          )}
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
            {isPartner
              ? "Access all modules assigned to your Official Partner account — manage student admissions, fee updates, and permitted workflows seamlessly."
              : "Register new students, attach year-wise university fee snapshots, and submit verified university payment receipts for Super Admin approval."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={loadDashboard}
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          {canRegisterStudent && (
            <Link
              href="/admin/students/register"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ffdf00] hover:bg-[#ffe73b] text-slate-950 text-xs font-extrabold shadow-md"
            >
              <UserPlus className="w-4 h-4" />
              <span>Register Student</span>
            </Link>
          )}
          {canUniversityFees && (
            <Link
              href="/admin/university-fees"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/20"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span>Add University Fee Update</span>
            </Link>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      {(canViewStudents || canUniversityFees) && (
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <p className="text-[11px] font-bold uppercase text-slate-400">Student Fee Accounts</p>
          <p className="text-2xl font-extrabold text-[#002147] mt-1">{accountsCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <p className="text-[11px] font-bold uppercase text-slate-400">My Fee Requests</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{summary.total}</p>
        </div>
        <div className="bg-white rounded-2xl border border-amber-200 p-4">
          <p className="text-[11px] font-bold uppercase text-amber-700">Pending Approval</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">{summary.pendingApproval}</p>
        </div>
        <div className="bg-white rounded-2xl border border-emerald-200 p-4">
          <p className="text-[11px] font-bold uppercase text-emerald-700">Approved</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">{summary.approved}</p>
        </div>
        <div className="bg-white rounded-2xl border border-rose-200 p-4">
          <p className="text-[11px] font-bold uppercase text-rose-700">Rejected / Clarify</p>
          <p className="text-2xl font-extrabold text-rose-600 mt-1">
            {summary.rejected + summary.clarificationRequired}
          </p>
        </div>
      </div>
      )}

      {/* Quick Workflow Cards */}
      {workflowCards.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
          No modules have been assigned to your Official Partner account yet. Please contact the Super Admin to enable your permissions.
        </div>
      ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {workflowCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={`${card.href}-${card.title}`}
              href={card.href}
              className="group bg-white rounded-2xl border border-slate-200 p-5 hover:border-[#002147] hover:shadow-md transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">{card.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{card.desc}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#002147] group-hover:translate-x-1 transition-transform">
                <span>Open Module</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          );
        })}
      </div>
      )}

      {/* Registered Students Table (Real Registered Students Only) */}
      {canViewStudents && (
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Registered Students ({registeredStudents.length})
            </h3>
            <p className="text-[11px] text-slate-500">
              Live enrolled students from your portal registration records
            </p>
          </div>
          <Link
            href="/admin/students"
            className="text-xs font-bold text-blue-700 hover:underline"
          >
            Open Full Directory →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                <th className="py-3 px-4">Student &amp; Passport</th>
                <th className="py-3 px-4">University &amp; Country</th>
                <th className="py-3 px-4">1-Year Fee Package</th>
                <th className="py-3 px-4">Paid / Balance</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {registeredStudents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    No students registered yet. Click &ldquo;Register Student&rdquo; above to add your first student.
                  </td>
                </tr>
              ) : (
                registeredStudents.map((s) => {
                  const curr = (
                    s.liveFeeSummary?.currency ||
                    s.currencyCode ||
                    (s.country?.toLowerCase() === "india" ? "INR" : "USD")
                  ).toUpperCase();
                  const isINR = curr === "INR";
                  const fsSum = s.feeStructure
                    ? isINR
                      ? (s.feeStructure.tuitionINR || 0) +
                        (s.feeStructure.hostelINR || 0) +
                        (s.feeStructure.messINR || 0) +
                        (s.feeStructure.registrationINR || 0)
                      : (s.feeStructure.tuitionUSD || 0) +
                        (s.feeStructure.hostelUSD || 0) +
                        (s.feeStructure.messUSD || 0) +
                        (s.feeStructure.registrationUSD || 0)
                    : 0;
                  const total =
                    s.liveFeeSummary?.total ??
                    (fsSum > 0 ? fsSum : isINR ? s.totalFeesINR || 0 : s.totalFeesUSD || 0);
                  const paid =
                    s.liveFeeSummary?.paid ??
                    (isINR ? s.paidFeesINR || 0 : s.paidFeesUSD || 0);
                  const due = Math.max(0, total - paid);
                  const fmt = (v: number) =>
                    isINR ? `₹${v.toLocaleString("en-IN")}` : `${curr} ${v.toLocaleString("en-US")}`;

                  return (
                    <tr key={s._id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-900">{s.fullName}</p>
                        <p className="text-[10px] text-slate-500 font-mono">
                          Passport: {s.passportNumber || "Pending"} • {s.phone}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono">{s.admissionRefNo}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900">{s.university}</p>
                        <p className="text-[10px] text-slate-500">
                          {s.country} • {s.intakeYear}
                        </p>
                      </td>
                      <td className="py-3 px-4 font-extrabold text-[#002147]">{fmt(total)}</td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-emerald-700">Paid: {fmt(paid)}</div>
                        <div className="text-[10px] font-bold text-amber-700">Due: {fmt(due)}</div>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                        <Link
                          href="/admin/university-fees"
                          className="inline-flex items-center px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold"
                        >
                          Submit Fee
                        </Link>
                        <Link
                          href="/admin/students"
                          className="inline-flex items-center px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 text-[11px] font-bold"
                        >
                          View / Letter
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {/* Recent Fee Submissions Table */}
      {canUniversityFees && (
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            Recent University Fee Update Submissions
          </h3>
          <Link
            href="/admin/university-fees"
            className="text-xs font-bold text-blue-700 hover:underline"
          >
            View All →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                <th className="py-3 px-4">Request ID</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Year &amp; Component</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    No university fee updates submitted yet.
                  </td>
                </tr>
              ) : (
                requests.map((r) => (
                  <tr key={r._id}>
                    <td className="py-3 px-4 font-mono font-bold text-[#002147]">{r.requestId}</td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{r.studentName}</p>
                      <p className="text-[11px] text-slate-500 font-mono">{r.studentCode}</p>
                    </td>
                    <td className="py-3 px-4">
                      {r.yearLabel} — {r.componentName}
                    </td>
                    <td className="py-3 px-4 font-extrabold text-slate-900">
                      {r.currency} {r.amount.toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800">
                        {r.status === "Approved" && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                        {r.status === "Rejected" && <XCircle className="w-3 h-3 text-rose-600" />}
                        {r.status === "Clarification Required" && (
                          <MessageSquareWarning className="w-3 h-3 text-purple-600" />
                        )}
                        <span>{r.status}</span>
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </div>
  );
}
