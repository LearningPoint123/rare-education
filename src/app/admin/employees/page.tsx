"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Users,
  UserPlus,
  UserCheck,
  UserX,
  Edit,
  RefreshCw,
  Phone,
  Mail,
  Crown,
  DollarSign,
  CreditCard,
  Building2,
  Globe,
  CheckCircle2,
  AlertCircle,
  Search,
  X,
  Loader2,
  Trash2,
  Key,
  Check,
  Eye,
  EyeOff,
  Copy,
  Landmark,
  FileText,
  Briefcase,
  Plus,
} from "lucide-react";
import {
  ADMIN_PERMISSIONS,
  ALL_PERMISSION_KEYS,
  PERMISSION_GROUPS,
  PERMISSION_PRESETS,
  expandLegacyPermissions,
} from "@/lib/permissions";

interface BankDetails {
  bankName: string;
  accountNumber: string;
  ifscOrSwift: string;
  upiId?: string;
}

interface Employee {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  permissions?: string[];
  phone?: string;
  designation?: string;
  isActive?: boolean;
  baseSalary?: number;
  paidLeavePerMonth?: number;
  feeType?:
    | "Monthly Fixed"
    | "Commission / Per Admission"
    | "Hybrid (Fixed + Commission)"
    | "Per Student Support Fee";
  commissionRate?: number;
  assignedCountry?: string;
  assignedUniversity?: string;
  assignedUniversities?: string[];
  bankDetails?: BankDetails;
  panNumber?: string;
  joiningDate?: string;
  notes?: string;
  portalPassword?: string;
  createdAt: string;
  payoutStats?: {
    totalPaid: number;
    totalPending: number;
    payoutCount: number;
    lastPaymentDate: string;
  };
}

const DEFAULT_COUNTRIES = ["Uzbekistan", "Mongolia", "Philippines"];

const DEFAULT_DESIGNATIONS = [
  "Local Coordinator",
  "Hostel Warden",
  "Senior Counselor",
  "University Liaison",
  "Admission Officer",
  "Faculty / FMGE Mentor",
  "Branch Manager",
  "HR Manager",
  "Accounts Executive",
  "Operations Executive",
];

const DEFAULT_UNIVERSITIES_BY_COUNTRY: Record<string, string[]> = {
  Uzbekistan: [
    "Samarkand State Medical University",
    "Tashkent Medical Academy",
    "Bukhara State Medical Institute",
  ],
  Mongolia: ["Mongolian National University", "Ikh Zasag International University"],
  Philippines: ["AMA School of Medicine"],
};

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [countries, setCountries] = useState<string[]>(DEFAULT_COUNTRIES);
  const [universitiesByCountry, setUniversitiesByCountry] = useState<Record<string, string[]>>(
    DEFAULT_UNIVERSITIES_BY_COUNTRY
  );
  const [metrics, setMetrics] = useState({
    totalEmployees: 0,
    activeEmployees: 0,
    totalMonthlyPayroll: 0,
  });
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Search & Filters
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [countryFilter, setCountryFilter] = useState("All");
  const [designationFilter, setDesignationFilter] = useState("All");

  // Dynamic Designations State (DB-backed)
  const [designations, setDesignations] = useState<string[]>(DEFAULT_DESIGNATIONS);
  const [customDesignations, setCustomDesignations] = useState<string[]>([]);
  const [showInlineAddDesignation, setShowInlineAddDesignation] = useState(false);
  const [inlineNewDesignation, setInlineNewDesignation] = useState("");
  const [savingDesignation, setSavingDesignation] = useState(false);
  const [designationModalOpen, setDesignationModalOpen] = useState(false);
  const [modalNewDesignation, setModalNewDesignation] = useState("");

  // Add / Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmp, setEditingEmp] = useState<Employee | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form Fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPasswordInput, setShowPasswordInput] = useState(false);
  const [showSavedPassword, setShowSavedPassword] = useState(true);
  const [copiedSavedPwd, setCopiedSavedPwd] = useState(false);
  const [role, setRole] = useState<"admin" | "user">("user");
  const [permissions, setPermissions] = useState<string[]>([
    "dashboard",
    "students",
    "notifications",
  ]);
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState("Local Coordinator");
  const [baseSalary, setBaseSalary] = useState<number>(30000);
  const [paidLeavePerMonth, setPaidLeavePerMonth] = useState<number>(0);
  const [assignedCountry, setAssignedCountry] = useState("Uzbekistan");
  const [assignedUniversity, setAssignedUniversity] = useState(
    "Samarkand State Medical University"
  );
  const [assignedUniversities, setAssignedUniversities] = useState<string[]>([
    "Samarkand State Medical University",
  ]);
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscOrSwift, setIfscOrSwift] = useState("");
  const [upiId, setUpiId] = useState("");
  const [panNumber, setPanNumber] = useState("");
  const [joiningDate, setJoiningDate] = useState("");
  const [notes, setNotes] = useState("");

  // Quick Permissions Modal
  const [permModalEmp, setPermModalEmp] = useState<Employee | null>(null);
  const [permModalRole, setPermModalRole] = useState<"admin" | "user">("user");
  const [permModalKeys, setPermModalKeys] = useState<string[]>([]);
  const [permSaving, setPermSaving] = useState(false);

  const notify = (type: "ok" | "err", text: string) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 5000);
  };

  const fetchEmployeesPayload = useCallback(
    async (overrideSearch?: string) => {
      const q = overrideSearch !== undefined ? overrideSearch : search;
      const params = new URLSearchParams();
      if (q.trim()) params.set("search", q.trim());
      if (roleFilter !== "All") params.set("role", roleFilter);
      if (statusFilter !== "All") params.set("status", statusFilter);

      const res = await fetch(`/api/employees?${params.toString()}`, { cache: "no-store" });
      return await res.json();
    },
    [roleFilter, search, statusFilter]
  );

  const loadEmployees = useCallback(
    async (overrideSearch?: string) => {
      setLoading(true);
      try {
        const data = await fetchEmployeesPayload(overrideSearch);
        if (data.success && Array.isArray(data.employees)) {
          setEmployees(data.employees);
          if (data.metrics) setMetrics(data.metrics);
        }
      } catch (err) {
        console.error("Failed to load employees:", err);
      } finally {
        setLoading(false);
      }
    },
    [fetchEmployeesPayload]
  );

  const handleCreateDesignation = async (rawName: string, selectInForm = false) => {
    const clean = rawName.trim();
    if (!clean) return;
    setSavingDesignation(true);
    try {
      const res = await fetch("/api/employees/designations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ designation: clean }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to add designation");
      }
      if (Array.isArray(data.designations)) {
        setDesignations(data.designations);
        setCustomDesignations(Array.isArray(data.customDesignations) ? data.customDesignations : []);
      }
      if (selectInForm) {
        setDesignation(clean);
        setInlineNewDesignation("");
        setShowInlineAddDesignation(false);
      } else {
        setModalNewDesignation("");
      }
      notify("ok", `Designation "${clean}" added!`);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Failed to add designation");
    } finally {
      setSavingDesignation(false);
    }
  };

  const handleDeleteCustomDesignation = async (nameToRemove: string) => {
    setSavingDesignation(true);
    try {
      const res = await fetch(`/api/employees/designations?name=${encodeURIComponent(nameToRemove)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to remove designation");
      }
      if (Array.isArray(data.designations)) {
        setDesignations(data.designations);
        setCustomDesignations(Array.isArray(data.customDesignations) ? data.customDesignations : []);
      }
      notify("ok", `Custom designation "${nameToRemove}" removed from saved list.`);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Failed to remove designation");
    } finally {
      setSavingDesignation(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/employees/designations", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && data?.success && Array.isArray(data.designations)) {
          setDesignations(data.designations);
          setCustomDesignations(Array.isArray(data.customDesignations) ? data.customDesignations : []);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    Promise.all([
      fetch("/api/destinations").then((r) => r.json()).catch(() => null),
      fetch("/api/universities").then((r) => r.json()).catch(() => null),
      fetch("/api/portal/master").then((r) => r.json()).catch(() => null),
    ]).then(([destData, uniData, portalData]) => {
      const countrySet = new Set<string>(DEFAULT_COUNTRIES);
      if (destData?.success && Array.isArray(destData.destinations)) {
        for (const d of destData.destinations) {
          if (d.isActive !== false && d.country && d.country.toLowerCase() !== "india") {
            countrySet.add(d.country);
          }
        }
      }
      if (portalData?.success && Array.isArray(portalData.countries)) {
        for (const c of portalData.countries) {
          if (c.isActive !== false && c.name && c.name.toLowerCase() !== "india") {
            countrySet.add(c.name);
          }
        }
      }
      setCountries(Array.from(countrySet));

      const grouped: Record<string, string[]> = {};
      const addUni = (country: string, uniName: string) => {
        if (!country || !uniName || country.toLowerCase() === "india") return;
        if (!grouped[country]) grouped[country] = [];
        if (!grouped[country].includes(uniName)) grouped[country].push(uniName);
      };

      if (uniData?.success && Array.isArray(uniData.universities)) {
        for (const u of uniData.universities) {
          if (u.isActive !== false && u.country && u.name) addUni(u.country, u.name);
        }
      }
      if (portalData?.success && Array.isArray(portalData.universities)) {
        for (const u of portalData.universities) {
          if (u.isActive !== false && u.countryName && u.name) addUni(u.countryName, u.name);
        }
      }
      if (Object.keys(grouped).length > 0) {
        setUniversitiesByCountry(grouped);
      }
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchEmployeesPayload();
        if (!cancelled && data.success && Array.isArray(data.employees)) {
          setEmployees(data.employees);
          if (data.metrics) setMetrics(data.metrics);
        }
      } catch (err) {
        console.error("Failed to load employees:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [roleFilter, statusFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const availableDesignations = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    const add = (val?: string) => {
      const clean = String(val || "").trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(clean);
      }
    };
    designations.forEach(add);
    employees.forEach((e) => add(e.designation));
    add(designation);
    return list;
  }, [designations, employees, designation]);

  const filteredEmployees = useMemo(() => {
    return employees.filter((e) => {
      const matchCountry =
        countryFilter === "All" ||
        (e.assignedCountry || "India").toLowerCase() === countryFilter.toLowerCase();
      const matchDesignation =
        designationFilter === "All" ||
        (e.designation || "Consultant / Staff").toLowerCase() === designationFilter.toLowerCase();
      return matchCountry && matchDesignation;
    });
  }, [employees, countryFilter, designationFilter]);

  const superAdminCount = useMemo(
    () => employees.filter((e) => e.role === "admin").length,
    [employees]
  );

  const salariedCount = useMemo(
    () => employees.filter((e) => (e.baseSalary || 0) > 0).length,
    [employees]
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadEmployees();
  };

  const handleOpenAdd = () => {
    const defaultCountry = countries[0] || "Uzbekistan";
    const defaultUnis = universitiesByCountry[defaultCountry] || ["All Campuses"];
    setEditingEmp(null);
    setName("");
    setEmail("");
    setPassword("");
    setShowPasswordInput(false);
    setRole("user");
    setPermissions(["dashboard", "students", "notifications"]);
    setPhone("");
    setDesignation(availableDesignations[0] || "Local Coordinator");
    setShowInlineAddDesignation(false);
    setInlineNewDesignation("");
    setBaseSalary(30000);
    setPaidLeavePerMonth(0);
    setAssignedCountry(defaultCountry);
    const primaryUni = defaultUnis[0] || "All Campuses";
    setAssignedUniversity(primaryUni);
    setAssignedUniversities([primaryUni]);
    setBankName("State Bank of India");
    setAccountNumber("");
    setIfscOrSwift("");
    setUpiId("");
    setPanNumber("");
    setJoiningDate(new Date().toISOString().split("T")[0]);
    setNotes("");
    setModalOpen(true);
  };

  const handleOpenEdit = (emp: Employee) => {
    setEditingEmp(emp);
    setName(emp.name);
    setEmail(emp.email);
    setPassword("");
    setShowPasswordInput(false);
    setRole(emp.role);
    setPermissions(
      emp.role === "admin"
        ? ALL_PERMISSION_KEYS
        : expandLegacyPermissions(emp.permissions)
    );
    setPhone(emp.phone || "");
    setDesignation(emp.designation || "Local Coordinator");
    setShowInlineAddDesignation(false);
    setInlineNewDesignation("");
    setBaseSalary(emp.baseSalary || 0);
    setPaidLeavePerMonth(emp.paidLeavePerMonth || 0);
    const c = emp.assignedCountry || "Uzbekistan";
    const uniList =
      Array.isArray(emp.assignedUniversities) && emp.assignedUniversities.length > 0
        ? emp.assignedUniversities
        : emp.assignedUniversity
        ? [emp.assignedUniversity]
        : ["All Campuses"];
    setAssignedCountry(c);
    setAssignedUniversity(uniList[0] || "All Campuses");
    setAssignedUniversities(uniList);
    setBankName(emp.bankDetails?.bankName || "");
    setAccountNumber(emp.bankDetails?.accountNumber || "");
    setIfscOrSwift(emp.bankDetails?.ifscOrSwift || "");
    setUpiId(emp.bankDetails?.upiId || "");
    setPanNumber(emp.panNumber || "");
    setJoiningDate(emp.joiningDate || "");
    setNotes(emp.notes || "");
    setModalOpen(true);
  };

  const handleToggleStatus = async (emp: Employee) => {
    const nextAction = emp.isActive !== false ? "disable" : "enable";
    if (!confirm(`Are you sure you want to ${nextAction} ${emp.name}?`)) return;
    try {
      const res = await fetch("/api/employees", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: emp._id, toggleStatus: true }),
      });
      const data = await res.json();
      if (data.success) {
        notify("ok", `${emp.name} status updated.`);
        loadEmployees();
      } else {
        notify("err", data.error || "Failed to update status");
      }
    } catch {
      notify("err", "Error toggling status");
    }
  };

  const handleOpenPermissionsModal = (emp: Employee) => {
    setPermModalEmp(emp);
    setPermModalRole(emp.role);
    setPermModalKeys(
      emp.role === "admin"
        ? ALL_PERMISSION_KEYS
        : Array.isArray(emp.permissions)
        ? emp.permissions
        : []
    );
  };

  const handleSavePermissionsModal = async () => {
    if (!permModalEmp) return;
    setPermSaving(true);
    try {
      const res = await fetch("/api/employees", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: permModalEmp._id,
          updatePermissionsOnly: true,
          role: permModalRole,
          permissions: permModalRole === "admin" ? ALL_PERMISSION_KEYS : permModalKeys,
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify("ok", `Permissions updated for ${permModalEmp.name}.`);
        setPermModalEmp(null);
        loadEmployees();
      } else {
        notify("err", data.error || "Failed to update permissions");
      }
    } catch {
      notify("err", "Error updating permissions");
    } finally {
      setPermSaving(false);
    }
  };

  const handleDeleteEmployee = async (emp: Employee) => {
    if (
      !confirm(
        `Are you sure you want to permanently remove "${emp.name}" (${emp.email})? They will immediately lose all portal access.`
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/employees?id=${emp._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        notify("ok", `${emp.name} removed from staff directory.`);
        loadEmployees();
      } else {
        notify("err", data.error || "Failed to remove employee");
      }
    } catch {
      notify("err", "Error removing employee");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        name,
        role,
        permissions: role === "admin" ? ALL_PERMISSION_KEYS : permissions,
        phone,
        designation,
        baseSalary: Number(baseSalary) || 0,
        paidLeavePerMonth: Math.max(0, Math.min(31, Number(paidLeavePerMonth) || 0)),
        feeType: "Monthly Fixed",
        commissionRate: 0,
        assignedCountry,
        assignedUniversity:
          assignedCountry === "India"
            ? assignedUniversity
            : assignedUniversities[0] || assignedUniversity || "All Campuses",
        assignedUniversities:
          assignedCountry === "India"
            ? [assignedUniversity || "India Head Office"]
            : assignedUniversities.length > 0
            ? assignedUniversities
            : [assignedUniversity || "All Campuses"],
        bankDetails: {
          bankName,
          accountNumber,
          ifscOrSwift,
          upiId,
        },
        panNumber,
        joiningDate,
        notes,
      };

      if (editingEmp) {
        payload.id = editingEmp._id;
        if (password) payload.password = password;

        const res = await fetch("/api/employees", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data.success) {
          setModalOpen(false);
          notify("ok", `${name} profile updated successfully.`);
          loadEmployees();
        } else {
          notify("err", data.error || "Failed to update employee");
        }
      } else {
        payload.email = email;
        payload.password = password || "Rare@12345";

        const res = await fetch("/api/employees", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data.success) {
          setModalOpen(false);
          notify("ok", `${name} created and added to directory.`);
          loadEmployees();
        } else {
          notify("err", data.error || "Failed to create employee");
        }
      }
    } catch {
      notify("err", "Error saving employee");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Minimal Executive Header Card */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-500">
              <span>Staff, Roles &amp; Payroll</span>
              <span className="text-slate-300">·</span>
              <span className="text-emerald-700 font-semibold">RBAC &amp; Access Control</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
              Staff Directory, Roles &amp; Permissions
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Onboard staff and Super Admins, assign module permissions, configure country postings,
              and manage base salary &amp; bank payout profiles.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/admin/salaries"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 transition-colors"
            >
              <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
              <span>Payroll &amp; Slips</span>
            </Link>
            <button
              type="button"
              onClick={() => setDesignationModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
              <span>Designations</span>
            </button>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-900 hover:bg-slate-800 text-white transition-colors cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5 text-amber-300" />
              <span>Add Staff / Admin</span>
            </button>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {banner && (
        <div
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-xs font-medium border ${
            banner.type === "ok"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-rose-50 text-rose-800 border-rose-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {banner.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{banner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-current/70 hover:text-current cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 2. 4 Clean KPI Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Staff</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900 tracking-tight tabular-nums">
              {metrics.totalEmployees}
            </span>
            <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
              {superAdminCount} Super Admin
            </span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>Registered Profiles</span>
            <span className="font-medium text-slate-600">
              {metrics.totalEmployees - superAdminCount} Staff
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Active on Duty</span>
            <UserCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900 tracking-tight tabular-nums">
              {metrics.activeEmployees}
            </span>
            <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
              Live Access
            </span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>Disabled Accounts</span>
            <span className="font-medium text-slate-600">
              {Math.max(0, metrics.totalEmployees - metrics.activeEmployees)}
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Monthly Base Payroll</span>
            <DollarSign className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900 tracking-tight tabular-nums">
              ₹{metrics.totalMonthlyPayroll.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>Salaried Staff</span>
            <span className="font-medium text-slate-600">{salariedCount} Employees</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Operations Coverage</span>
            <Globe className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900 tracking-tight tabular-nums">
              {countries.length + 1}
            </span>
            <span className="text-[11px] font-medium text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">
              Regions
            </span>
          </div>
          <div
            className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-500 truncate"
            title={["India", ...countries].join(", ")}
          >
            India, {countries.join(", ")}
          </div>
        </div>
      </div>

      {/* 3. Search & Filters Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full lg:w-96">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone or campus..."
              className="w-full pl-8 pr-7 py-2 border border-slate-200 rounded-lg bg-slate-50/70 focus:bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  loadEmployees("");
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium cursor-pointer shrink-0"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            className="px-2.5 py-2 border border-slate-200 rounded-lg bg-slate-50/70 text-slate-700 font-medium"
          >
            <option value="All">All Countries</option>
            <option value="India">India</option>
            {countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={designationFilter}
            onChange={(e) => setDesignationFilter(e.target.value)}
            className="px-2.5 py-2 border border-slate-200 rounded-lg bg-slate-50/70 text-slate-700 font-medium"
          >
            <option value="All">All Designations</option>
            {availableDesignations.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={roleFilter}
            onChange={(e) => {
              setLoading(true);
              setRoleFilter(e.target.value);
            }}
            className="px-2.5 py-2 border border-slate-200 rounded-lg bg-slate-50/70 text-slate-700 font-medium"
          >
            <option value="All">All Roles</option>
            <option value="admin">Super Admin</option>
            <option value="user">Consultant / Staff</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setLoading(true);
              setStatusFilter(e.target.value);
            }}
            className="px-2.5 py-2 border border-slate-200 rounded-lg bg-slate-50/70 text-slate-700 font-medium"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Disabled</option>
          </select>

          <button
            type="button"
            onClick={() => loadEmployees()}
            className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
            title="Refresh staff list"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 4. Managed Staff Directory Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-2 bg-slate-50/40">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-900">Registered Staff &amp; Admins</h2>
            <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600 tabular-nums">
              {filteredEmployees.length} {filteredEmployees.length === 1 ? "Member" : "Members"}
            </span>
          </div>
          <span className="text-[11px] text-slate-500">
            Click permissions pill or actions to manage access, salary &amp; profile
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50/70 border-b border-slate-200/80 text-[11px] font-medium text-slate-500">
              <tr>
                <th className="py-3 px-5">Staff Member</th>
                <th className="py-3 px-4">Posting &amp; Permissions</th>
                <th className="py-3 px-4">Monthly Salary</th>
                <th className="py-3 px-4">Bank &amp; UPI</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-600 mb-2" />
                    <span>Loading staff directory...</span>
                  </td>
                </tr>
              ) : filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-slate-500">
                    No staff profiles match your current filters.
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => {
                  const permCount = Array.isArray(emp.permissions) ? emp.permissions.length : 0;
                  return (
                    <tr key={emp._id} className="hover:bg-slate-50/60 transition-colors align-top">
                      {/* 1. Staff Member */}
                      <td className="py-3.5 px-5 min-w-[230px]">
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-xs shrink-0 ${
                              emp.role === "admin"
                                ? "bg-purple-100 text-purple-700"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {getInitials(emp.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 text-xs sm:text-sm truncate">
                              {emp.name}
                            </p>
                            <p className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5 truncate">
                              <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate">{emp.email}</span>
                            </p>
                            {emp.phone && (
                              <p className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5 tabular-nums">
                                <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                                <span>{emp.phone}</span>
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* 2. Posting & Permissions */}
                      <td className="py-3.5 px-4 min-w-[220px]">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-900 border border-slate-200/80">
                          <Briefcase className="w-3 h-3 text-indigo-600 shrink-0" />
                          <span>{emp.designation || "Consultant / Staff"}</span>
                        </span>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate max-w-[210px]">
                            {emp.assignedUniversity || "All Campuses"} (
                            {emp.assignedCountry || "India"})
                          </span>
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                              emp.role === "admin"
                                ? "bg-purple-50 text-purple-700 border-purple-200"
                                : "bg-blue-50 text-blue-700 border-blue-200"
                            }`}
                          >
                            {emp.role === "admin" ? "Super Admin" : "Staff"}
                          </span>

                          {emp.role !== "admin" && (
                            <button
                              type="button"
                              onClick={() => handleOpenPermissionsModal(emp)}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium border transition-colors cursor-pointer ${
                                permCount > 0
                                  ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
                                  : "bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200"
                              }`}
                              title="Click to edit module permissions"
                            >
                              <Key className="w-2.5 h-2.5" />
                              <span>
                                {permCount > 0
                                  ? `${permCount}/${ALL_PERMISSION_KEYS.length} Modules`
                                  : "No Permissions"}
                              </span>
                            </button>
                          )}
                        </div>
                      </td>

                      {/* 3. Monthly Salary */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-semibold text-slate-900 text-sm tabular-nums">
                          ₹{(emp.baseSalary || 0).toLocaleString("en-IN")}
                          <span className="text-[11px] font-normal text-slate-400"> / mo</span>
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {emp.payoutStats?.payoutCount || 0} Payslips
                          {emp.payoutStats?.totalPaid
                            ? ` • ₹${emp.payoutStats.totalPaid.toLocaleString("en-IN")} paid`
                            : ""}
                        </p>
                        {Number(emp.paidLeavePerMonth || 0) > 0 && (
                          <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-medium">
                            {emp.paidLeavePerMonth} Paid Leave/mo
                          </span>
                        )}
                      </td>

                      {/* 4. Bank & UPI */}
                      <td className="py-3.5 px-4 min-w-[170px] text-[11px]">
                        {emp.bankDetails?.bankName || emp.bankDetails?.upiId ? (
                          <div className="space-y-0.5">
                            <p className="font-medium text-slate-800 flex items-center gap-1">
                              <CreditCard className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate max-w-[150px]">
                                {emp.bankDetails.bankName || "Bank Account"}
                              </span>
                            </p>
                            {emp.bankDetails.accountNumber && (
                              <p className="text-slate-500 font-mono text-[10.5px]">
                                ••••{emp.bankDetails.accountNumber.slice(-4)}
                                {emp.bankDetails.ifscOrSwift
                                  ? ` (${emp.bankDetails.ifscOrSwift})`
                                  : ""}
                              </p>
                            )}
                            {emp.bankDetails.upiId && (
                              <p className="text-indigo-600 font-medium truncate max-w-[165px]">
                                UPI: {emp.bankDetails.upiId}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">Not configured</span>
                        )}
                      </td>

                      {/* 5. Status */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(emp)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                            emp.isActive !== false
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                              : "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100"
                          }`}
                        >
                          {emp.isActive !== false ? (
                            <UserCheck className="w-3 h-3" />
                          ) : (
                            <UserX className="w-3 h-3" />
                          )}
                          <span>{emp.isActive !== false ? "Active" : "Disabled"}</span>
                        </button>
                      </td>

                      {/* 6. Actions */}
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/admin/salaries?staff=${encodeURIComponent(emp.name)}&empId=${emp._id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                            title="Open Payroll & Salary Slips"
                          >
                            <DollarSign className="w-3 h-3" />
                            <span>Payroll</span>
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleOpenPermissionsModal(emp)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200 transition-colors cursor-pointer"
                            title="Assign or Remove Permissions"
                          >
                            <Key className="w-3 h-3" />
                            <span>Permissions</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenEdit(emp)}
                            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 border border-slate-200/80 rounded-lg transition-colors cursor-pointer"
                            title="Edit Profile & Salary"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteEmployee(emp)}
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-slate-200/80 rounded-lg transition-colors cursor-pointer"
                            title="Remove Employee"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================
          MODAL 1: ADD / EDIT EMPLOYEE PROFILE (STRUCTURED SECTIONS)
          ======================================================== */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 max-h-[92vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    {editingEmp ? `Edit Staff Profile: ${editingEmp.name}` : "Register New Staff / Admin"}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Identity, country posting, base salary, bank account &amp; module permissions
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 text-xs overflow-y-auto flex-1">
              {/* Section 1: Identity & Portal Role */}
              <div className="rounded-xl border border-slate-200/90 bg-slate-50/40 p-4 space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-200/70 pb-2">
                  <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] font-semibold flex items-center justify-center">
                    1
                  </span>
                  <h4 className="text-xs font-semibold text-slate-900">Identity &amp; Portal Role</h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-medium text-slate-700">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Dr. Farrukhbek Usmanov"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 font-medium"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-medium text-slate-700">Email Address *</label>
                    <input
                      type="email"
                      required
                      disabled={!!editingEmp}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. staff@rareeducation.com"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 font-medium disabled:bg-slate-100 disabled:text-slate-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="font-medium text-slate-700">Designation *</label>
                      <button
                        type="button"
                        onClick={() => {
                          setShowInlineAddDesignation((prev) => !prev);
                          setInlineNewDesignation("");
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{showInlineAddDesignation ? "Cancel" : "Add Designation"}</span>
                      </button>
                    </div>
                    <select
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 font-medium"
                    >
                      {availableDesignations.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                    {showInlineAddDesignation && (
                      <div className="flex items-center gap-1.5 pt-1">
                        <input
                          type="text"
                          value={inlineNewDesignation}
                          onChange={(e) => setInlineNewDesignation(e.target.value)}
                          placeholder="e.g. Regional Head, Visa Officer..."
                          className="flex-1 min-w-0 px-2.5 py-1.5 text-xs border border-indigo-200 rounded-lg bg-indigo-50/40 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleCreateDesignation(inlineNewDesignation, true);
                            }
                          }}
                        />
                        <button
                          type="button"
                          disabled={savingDesignation || !inlineNewDesignation.trim()}
                          onClick={() => handleCreateDesignation(inlineNewDesignation, true)}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer shrink-0"
                        >
                          {savingDesignation ? "Saving..." : "Save"}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="font-medium text-slate-700">System Role *</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as "admin" | "user")}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 font-medium"
                    >
                      <option value="user">Staff / Field Consultant</option>
                      <option value="admin">Super Admin (Full Access)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-medium text-slate-700">Mobile / WhatsApp</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +91 98111 44556"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-medium text-slate-700">
                      {editingEmp ? "New Password (optional)" : "Portal Login Password *"}
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswordInput ? "text" : "password"}
                        required={!editingEmp}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={editingEmp ? "Leave blank to keep current" : "Min 6 characters"}
                        className="w-full px-3 pr-9 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 font-medium"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswordInput((prev) => !prev)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                        title={showPasswordInput ? "Hide password" : "Show password"}
                      >
                        {showPasswordInput ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    {editingEmp && (
                      <div className="mt-1.5 p-2 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-800 block">
                            Saved Password
                          </span>
                          {editingEmp.portalPassword ? (
                            <span className="font-mono text-[11px] font-semibold text-slate-900 select-all">
                              {showSavedPassword ? editingEmp.portalPassword : "••••••••••"}
                            </span>
                          ) : (
                            <span className="text-[10px] text-amber-900/80">
                              Set a new password above once to store &amp; view here.
                            </span>
                          )}
                        </div>
                        {editingEmp.portalPassword && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => setShowSavedPassword((prev) => !prev)}
                              className="p-1 rounded bg-white border border-amber-200 text-amber-800 hover:bg-amber-100 cursor-pointer"
                            >
                              {showSavedPassword ? (
                                <EyeOff className="w-3 h-3" />
                              ) : (
                                <Eye className="w-3 h-3" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(editingEmp.portalPassword || "");
                                setCopiedSavedPwd(true);
                                setTimeout(() => setCopiedSavedPwd(false), 1800);
                              }}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-900 text-white text-[10px] font-medium cursor-pointer"
                            >
                              {copiedSavedPwd ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-300" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Section 2: Station Posting */}
              <div className="rounded-xl border border-slate-200/90 bg-slate-50/40 p-4 space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-200/70 pb-2">
                  <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] font-semibold flex items-center justify-center">
                    2
                  </span>
                  <h4 className="text-xs font-semibold text-slate-900">
                    Country &amp; Campus Posting
                  </h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-medium text-slate-700">Assigned Country</label>
                    <select
                      value={assignedCountry}
                      onChange={(e) => {
                        const nextCountry = e.target.value;
                        setAssignedCountry(nextCountry);
                        if (nextCountry === "India") {
                          setAssignedUniversity("India Head Office");
                          setAssignedUniversities(["India Head Office"]);
                        } else {
                          const unis = universitiesByCountry[nextCountry] || [];
                          const first = unis[0] || "All Campuses";
                          setAssignedUniversity(first);
                          setAssignedUniversities([first]);
                        }
                      }}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 font-medium"
                    >
                      {Array.from(
                        new Set([
                          "India",
                          ...countries,
                          ...(assignedCountry ? [assignedCountry] : []),
                        ])
                      ).map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-medium text-slate-700">Primary Campus / Office</label>
                    <select
                      value={assignedUniversity}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAssignedUniversity(val);
                        if (assignedCountry === "India") {
                          setAssignedUniversities([val]);
                        } else if (val === "All Campuses") {
                          setAssignedUniversities(["All Campuses"]);
                        } else {
                          setAssignedUniversities((prev) =>
                            Array.from(
                              new Set([...prev.filter((x) => x !== "All Campuses"), val])
                            )
                          );
                        }
                      }}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 font-medium"
                    >
                      {Array.from(
                        new Set([
                          ...(assignedCountry === "India"
                            ? ["India Head Office", "All India Support"]
                            : universitiesByCountry[assignedCountry] || ["All Campuses"]),
                          "All Campuses",
                          ...(assignedUniversity ? [assignedUniversity] : []),
                        ])
                      ).map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 3: Salary & Compliance (Clean, no bonus/commission) */}
              <div className="rounded-xl border border-slate-200/90 bg-slate-50/40 p-4 space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-200/70 pb-2">
                  <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] font-semibold flex items-center justify-center">
                    3
                  </span>
                  <h4 className="text-xs font-semibold text-slate-900">
                    Monthly Base Salary &amp; Compliance
                  </h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-medium text-slate-700">Monthly Base Salary (₹) *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={baseSalary}
                      onChange={(e) => setBaseSalary(Number(e.target.value))}
                      placeholder="e.g. 30000"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-medium text-slate-700">
                      Monthly Paid Leaves Allowed (Days)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={31}
                      value={paidLeavePerMonth}
                      onChange={(e) =>
                        setPaidLeavePerMonth(Math.max(0, Math.min(31, Number(e.target.value) || 0)))
                      }
                      placeholder="e.g. 1"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 font-semibold"
                    />
                    <p className="text-[10.5px] text-slate-500">
                      Up to this many chhutti/absent days per month will have ₹0 salary deduction.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <label className="font-medium text-slate-700">PAN Number</label>
                    <input
                      type="text"
                      value={panNumber}
                      onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                      placeholder="e.g. ABCDE1234F"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 font-mono uppercase"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-medium text-slate-700">Date of Joining</label>
                    <input
                      type="date"
                      value={joiningDate}
                      onChange={(e) => setJoiningDate(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Settlement Bank & UPI */}
              <div className="rounded-xl border border-slate-200/90 bg-slate-50/40 p-4 space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-200/70 pb-2">
                  <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] font-semibold flex items-center justify-center">
                    4
                  </span>
                  <Landmark className="w-3.5 h-3.5 text-slate-500" />
                  <h4 className="text-xs font-semibold text-slate-900">
                    Bank Account &amp; UPI Settlement
                  </h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-medium text-slate-700">Bank Name</label>
                    <input
                      type="text"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      placeholder="e.g. State Bank of India"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-medium text-slate-700">Account Number</label>
                    <input
                      type="text"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      placeholder="e.g. 389201928374"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-medium text-slate-700">IFSC / SWIFT Code</label>
                    <input
                      type="text"
                      value={ifscOrSwift}
                      onChange={(e) => setIfscOrSwift(e.target.value.toUpperCase())}
                      placeholder="e.g. SBIN0001234"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 font-mono uppercase"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-medium text-slate-700">UPI ID</label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="e.g. name@okhdfcbank"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Section 5: Portal Access & Permissions */}
              <div className="rounded-xl border border-slate-200/90 bg-slate-50/40 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] font-semibold flex items-center justify-center">
                      5
                    </span>
                    <h4 className="text-xs font-semibold text-slate-900">
                      Portal Access &amp; Module Permissions
                    </h4>
                  </div>
                  {role !== "admin" && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPermissions(ALL_PERMISSION_KEYS)}
                        className="px-2 py-0.5 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 text-[10px] font-medium border border-blue-200 cursor-pointer"
                      >
                        Grant All
                      </button>
                      <button
                        type="button"
                        onClick={() => setPermissions([])}
                        className="px-2 py-0.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-medium border border-rose-200 cursor-pointer"
                      >
                        Clear All
                      </button>
                    </div>
                  )}
                </div>

                {role === "admin" ? (
                  <div className="p-3 rounded-lg bg-purple-50 border border-purple-200 text-purple-800 text-[11px] flex items-center gap-2">
                    <Crown className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>
                      <strong>Super Admin Selected:</strong> Full unrestricted access to all modules
                      is automatically granted.
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase mr-1">
                        Presets:
                      </span>
                      {PERMISSION_PRESETS.map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => setPermissions(preset.keys)}
                          className="px-2 py-1 rounded-md bg-white hover:bg-slate-100 text-slate-700 text-[10px] font-medium border border-slate-200 transition-colors cursor-pointer"
                        >
                          {preset.name}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-2.5">
                      {PERMISSION_GROUPS.map((groupName) => {
                        const groupPerms = ADMIN_PERMISSIONS.filter((p) => p.group === groupName);
                        const groupKeys = groupPerms.map((p) => p.key);
                        const allGroupSelected = groupKeys.every((k) => permissions.includes(k));
                        return (
                          <div
                            key={groupName}
                            className="rounded-lg border border-slate-200 bg-white p-3 space-y-2"
                          >
                            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                              <span className="text-[11px] font-semibold text-slate-800">
                                {groupName} ({groupKeys.filter((k) => permissions.includes(k)).length}
                                /{groupKeys.length})
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  if (allGroupSelected) {
                                    setPermissions((prev) =>
                                      prev.filter((k) => !groupKeys.includes(k))
                                    );
                                  } else {
                                    setPermissions((prev) =>
                                      Array.from(new Set([...prev, ...groupKeys]))
                                    );
                                  }
                                }}
                                className="text-[10px] font-medium text-blue-700 hover:underline cursor-pointer"
                              >
                                {allGroupSelected ? "Clear Section" : "Select All"}
                              </button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {groupPerms.map((perm) => {
                                const checked = permissions.includes(perm.key);
                                return (
                                  <label
                                    key={perm.key}
                                    className={`p-2 rounded-lg border cursor-pointer transition-colors flex items-start gap-2 ${
                                      checked
                                        ? "bg-blue-50/70 border-blue-300"
                                        : "bg-slate-50/60 border-slate-200 hover:bg-slate-100/70"
                                    }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={(e) => {
                                        if (e.target.checked) {
                                          setPermissions((prev) =>
                                            Array.from(new Set([...prev, perm.key]))
                                          );
                                        } else {
                                          setPermissions((prev) =>
                                            prev.filter((k) => k !== perm.key)
                                          );
                                        }
                                      }}
                                      className="mt-0.5 w-3.5 h-3.5 rounded text-blue-600 border-slate-300"
                                    />
                                    <div className="min-w-0">
                                      <div className="text-[11px] font-medium text-slate-900 leading-tight">
                                        {perm.label}
                                      </div>
                                      <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                                        {perm.description}
                                      </div>
                                    </div>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="font-medium text-slate-700 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  <span>Notes / Remarks</span>
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional HR notes or posting instructions..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50/60 text-slate-900"
                />
              </div>

              {/* Footer Buttons */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-lg disabled:opacity-50 cursor-pointer"
                >
                  {submitting
                    ? "Saving Profile..."
                    : editingEmp
                    ? "Update Employee"
                    : "Create Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 2: QUICK MANAGE PERMISSIONS
          ======================================================== */}
      {permModalEmp && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200 max-h-[90vh] flex flex-col">
            <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                  <Key className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Manage Permissions: {permModalEmp.name}
                  </h3>
                  <p className="text-[11px] text-slate-500">{permModalEmp.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPermModalEmp(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="font-semibold text-slate-800 block">Account Access Tier</span>
                  <span className="text-[10.5px] text-slate-500">
                    Choose Staff for module permissions or Super Admin for full control
                  </span>
                </div>
                <select
                  value={permModalRole}
                  onChange={(e) => {
                    const nextRole = e.target.value as "admin" | "user";
                    setPermModalRole(nextRole);
                    if (nextRole === "admin") {
                      setPermModalKeys(ALL_PERMISSION_KEYS);
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-900 cursor-pointer"
                >
                  <option value="user">Consultant / Staff (Custom Permissions)</option>
                  <option value="admin">Super Admin (Full Access)</option>
                </select>
              </div>

              {permModalRole === "admin" ? (
                <div className="p-4 rounded-xl bg-purple-50 border border-purple-200 text-purple-800 flex items-center gap-2.5">
                  <Crown className="w-5 h-5 text-purple-600 shrink-0" />
                  <span className="leading-relaxed">
                    <strong>Full Super Admin Access Enabled.</strong> Switch tier above to restrict
                    specific modules.
                  </span>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {PERMISSION_PRESETS.map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => setPermModalKeys(preset.keys)}
                          className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-medium cursor-pointer"
                        >
                          {preset.name}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPermModalKeys(ALL_PERMISSION_KEYS)}
                        className="px-2.5 py-1 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 text-[10px] font-medium border border-blue-200 cursor-pointer"
                      >
                        Select All
                      </button>
                      <button
                        type="button"
                        onClick={() => setPermModalKeys([])}
                        className="px-2.5 py-1 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-medium border border-rose-200 cursor-pointer"
                      >
                        Revoke All
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {ADMIN_PERMISSIONS.map((perm) => {
                      const active = permModalKeys.includes(perm.key);
                      return (
                        <label
                          key={perm.key}
                          className={`p-3 rounded-xl border cursor-pointer transition-colors flex items-start gap-2.5 ${
                            active
                              ? "bg-blue-50/70 border-blue-300"
                              : "bg-white border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={active}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setPermModalKeys((prev) => Array.from(new Set([...prev, perm.key])));
                              } else {
                                setPermModalKeys((prev) => prev.filter((k) => k !== perm.key));
                              }
                            }}
                            className="mt-0.5 w-3.5 h-3.5 rounded text-blue-600 border-slate-300"
                          />
                          <div>
                            <div className="font-medium text-slate-900 text-xs">{perm.label}</div>
                            <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                              {perm.description}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between gap-2 shrink-0">
              <span className="text-[11px] font-medium text-slate-500">
                {permModalRole === "admin"
                  ? "All modules enabled"
                  : `${permModalKeys.length} of ${ADMIN_PERMISSIONS.length} modules granted`}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPermModalEmp(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={permSaving}
                  onClick={handleSavePermissionsModal}
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium disabled:opacity-50 cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{permSaving ? "Saving..." : "Save Permissions"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 3: MANAGE STAFF DESIGNATIONS
          ======================================================== */}
      {designationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Manage Staff Designations</h2>
                  <p className="text-[11px] text-slate-500">
                    Add custom roles/designations for employees &amp; filter directory
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDesignationModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={modalNewDesignation}
                  onChange={(e) => setModalNewDesignation(e.target.value)}
                  placeholder="Enter new designation (e.g. Country Head, Visa Manager)"
                  className="flex-1 min-w-0 px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleCreateDesignation(modalNewDesignation, false);
                    }
                  }}
                />
                <button
                  type="button"
                  disabled={savingDesignation || !modalNewDesignation.trim()}
                  onClick={() => handleCreateDesignation(modalNewDesignation, false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-medium cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{savingDesignation ? "Adding..." : "Add"}</span>
                </button>
              </div>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {availableDesignations.map((desig) => {
                  const staffCount = employees.filter(
                    (e) => (e.designation || "").toLowerCase() === desig.toLowerCase()
                  ).length;
                  const isCustom = customDesignations.some(
                    (c) => c.toLowerCase() === desig.toLowerCase()
                  );
                  return (
                    <div
                      key={desig}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-2 bg-white hover:bg-slate-50/70 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-medium text-slate-900 truncate">{desig}</span>
                        {isCustom && (
                          <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-medium">
                            Custom
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium tabular-nums">
                          {staffCount} {staffCount === 1 ? "Staff" : "Staff"}
                        </span>
                        {isCustom && (
                          <button
                            type="button"
                            disabled={savingDesignation}
                            onClick={() => handleDeleteCustomDesignation(desig)}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                            title="Remove custom designation from dropdown"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="px-5 py-3 border-t border-slate-200 bg-slate-50/70 flex justify-end">
              <button
                type="button"
                onClick={() => setDesignationModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
