"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  UserPlus,
  ShieldCheck,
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
  FileText,
  CheckCircle2,
  Clock,
  ArrowRight,
  Search,
  Filter,
  X,
  Loader2,
  History,
  Trash2,
  Key,
  Check,
  Eye,
  EyeOff,
  Copy,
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
  feeType?: "Monthly Fixed" | "Commission / Per Admission" | "Hybrid (Fixed + Commission)" | "Per Student Support Fee";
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

const DEFAULT_COUNTRIES = [
  "Uzbekistan",
  "Mongolia",
  "Philippines",
];

const DEFAULT_UNIVERSITIES_BY_COUNTRY: Record<string, string[]> = {
  Uzbekistan: [
    "Samarkand State Medical University",
    "Tashkent Medical Academy",
    "Bukhara State Medical Institute",
  ],
  Mongolia: [
    "Mongolian National University",
    "Ikh Zasag International University",
  ],
  Philippines: [
    "AMA School of Medicine",
  ],
};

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

  // Search & Filter
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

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
  const [permissions, setPermissions] = useState<string[]>(["dashboard", "students", "notifications"]);
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState("Local Coordinator");
  const [baseSalary, setBaseSalary] = useState<number>(50000);
  const [feeType, setFeeType] = useState<
    "Monthly Fixed" | "Commission / Per Admission" | "Hybrid (Fixed + Commission)" | "Per Student Support Fee"
  >("Monthly Fixed");
  const [commissionRate, setCommissionRate] = useState<number>(10000);
  const [assignedCountry, setAssignedCountry] = useState("Uzbekistan");
  const [assignedUniversity, setAssignedUniversity] = useState("Samarkand State Medical University");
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

  const loadEmployees = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (roleFilter !== "All") params.set("role", roleFilter);
      if (statusFilter !== "All") params.set("status", statusFilter);

      const res = await fetch(`/api/employees?${params.toString()}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.employees)) {
        setEmployees(data.employees);
        if (data.metrics) setMetrics(data.metrics);
      }
    } catch (err) {
      console.error("Failed to load employees:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Load active countries and universities dynamically from both CMS & Portal Master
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
    loadEmployees();
  }, [roleFilter, statusFilter]);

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
    setRole("user");
    setPermissions(["dashboard", "students", "notifications"]);
    setPhone("");
    setDesignation("Local Coordinator");
    setBaseSalary(50000);
    setFeeType("Monthly Fixed");
    setCommissionRate(10000);
    setAssignedCountry(defaultCountry);
    const primaryUni = defaultUnis[0] || "All Campuses";
    setAssignedUniversity(primaryUni);
    setAssignedUniversities([primaryUni]);
    setBankName("State Bank of India");
    setAccountNumber("");
    setIfscOrSwift("SBIN0001234");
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
    setRole(emp.role);
    setPermissions(
      emp.role === "admin"
        ? ALL_PERMISSION_KEYS
        : expandLegacyPermissions(emp.permissions)
    );
    setPhone(emp.phone || "");
    setDesignation(emp.designation || "Local Coordinator");
    setBaseSalary(emp.baseSalary || 0);
    setFeeType(emp.feeType || "Monthly Fixed");
    setCommissionRate(emp.commissionRate || 0);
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

  const handleToggleStatus = async (id: string) => {
    if (!confirm("Are you sure you want to change this employee's active status?")) return;
    try {
      const res = await fetch("/api/employees", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, toggleStatus: true }),
      });
      const data = await res.json();
      if (data.success) {
        loadEmployees();
      }
    } catch {
      alert("Error toggling status");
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
        setPermModalEmp(null);
        loadEmployees();
      } else {
        alert(data.error || "Failed to update permissions");
      }
    } catch {
      alert("Error updating permissions");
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
        loadEmployees();
      } else {
        alert(data.error || "Failed to remove employee");
      }
    } catch {
      alert("Error removing employee");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload: any = {
        name,
        role,
        permissions: role === "admin" ? ALL_PERMISSION_KEYS : permissions,
        phone,
        designation,
        baseSalary: Number(baseSalary) || 0,
        feeType,
        commissionRate: Number(commissionRate) || 0,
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
          loadEmployees();
        } else {
          alert(data.error || "Failed to update employee");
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
          loadEmployees();
        } else {
          alert(data.error || "Failed to create employee");
        }
      }
    } catch {
      alert("Error saving employee");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Staff Onboarding, Roles &amp; Access Control
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-[#002147]" />
            Staff Directory, Roles &amp; Permissions
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Single place to onboard Staff &amp; Super Admins, assign/remove portal permissions, set postings, and configure compensation terms.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/salaries"
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:text-slate-900 shadow-2xs transition-all"
          >
            <DollarSign className="w-4 h-4 text-emerald-600" />
            <span>Payroll &amp; Salary Slips</span>
          </Link>
          <button
            onClick={() => handleOpenAdd()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#002147] hover:bg-[#003366] text-white shadow-xs transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-amber-400" />
            <span>Add Staff / Admin</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Total Staff &amp; Coordinators</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            {metrics.totalEmployees}
          </div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>{metrics.activeEmployees} Active on duty</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Monthly Base Fee Commitment</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700 mt-2">
            ₹{metrics.totalMonthlyPayroll.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Fixed retainer budget across all countries
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Coverage &amp; Campuses</span>
            <Globe className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            {countries.length} {countries.length === 1 ? "Country" : "Countries"}
          </div>
          <div className="text-[11px] text-blue-600 font-semibold mt-1 truncate" title={countries.join(", ")}>
            {countries.join(", ")}
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, campus, email or phone..."
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#002147]/20 font-medium"
          />
        </form>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-500">Role:</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-2.5 py-1.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-700 font-bold"
            >
              <option value="All">All Roles</option>
              <option value="admin">Super Admin</option>
              <option value="user">Staff / Coordinator</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-500">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-700 font-bold"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <button
            type="button"
            onClick={loadEmployees}
            className="p-2 border border-slate-200 rounded-xl hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
            title="Refresh list"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Employees Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Staff Member &amp; Contacts</th>
                <th className="py-3 px-4">Role &amp; Posting</th>
                <th className="py-3 px-4">Fee Structure &amp; Retainer</th>
                <th className="py-3 px-4">Bank &amp; UPI Account</th>
                <th className="py-3 px-4">Payout Realized</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#002147] mb-2" />
                    <span>Loading staff directory &amp; fee profiles...</span>
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No employee profiles found matching your query.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp._id} className="hover:bg-slate-50/70 transition-colors">
                    {/* 1. Name & Contacts */}
                    <td className="py-3.5 px-4">
                      <div className="font-black text-slate-900 text-sm">{emp.name}</div>
                      <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-500">
                        <span className="flex items-center gap-1 font-mono">
                          <Mail className="w-3 h-3 text-slate-400" />
                          {emp.email}
                        </span>
                        {emp.phone && (
                          <span className="flex items-center gap-1 font-mono">
                            <Phone className="w-3 h-3 text-slate-400" />
                            {emp.phone}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* 2. Role & Posting */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{emp.designation || "Staff"}</div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <Building2 className="w-3 h-3 text-[#002147]" />
                        <span>
                          {emp.assignedUniversity || "All Campuses"} (
                          {emp.assignedCountry || "India"})
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1">
                        <span
                          className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-bold ${
                            emp.role === "admin"
                              ? "bg-purple-50 text-purple-700 border border-purple-200"
                              : "bg-blue-50 text-blue-700 border border-blue-200"
                          }`}
                        >
                          {emp.role === "admin" ? "Super Admin (All Access)" : "Consultant / Staff"}
                        </span>

                        {emp.role !== "admin" && (
                          emp.permissions && emp.permissions.length > 0 ? (
                            <>
                              {emp.permissions.slice(0, 2).map((pKey) => {
                                const def = ADMIN_PERMISSIONS.find((d) => d.key === pKey);
                                return (
                                  <span
                                    key={pKey}
                                    className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-semibold border ${
                                      def?.colorClass || "bg-slate-100 text-slate-700 border-slate-200"
                                    }`}
                                  >
                                    {def?.label.split(" ")[0] || pKey}
                                  </span>
                                );
                              })}
                              {emp.permissions.length > 2 && (
                                <span className="text-[9px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                                  +{emp.permissions.length - 2} more
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                              No Permissions
                            </span>
                          )
                        )}
                      </div>
                    </td>

                    {/* 3. Fee Structure */}
                    <td className="py-3.5 px-4">
                      <div className="font-extrabold text-slate-900 text-sm">
                        ₹{(emp.baseSalary || 0).toLocaleString()}
                        <span className="text-[10px] text-slate-400 font-normal"> / mo</span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-1.5 py-0.2 rounded">
                          {emp.feeType || "Monthly Fixed"}
                        </span>
                        {emp.commissionRate && emp.commissionRate > 0 ? (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                            +₹{emp.commissionRate.toLocaleString()}/adm
                          </span>
                        ) : null}
                      </div>
                    </td>

                    {/* 4. Bank & UPI */}
                    <td className="py-3.5 px-4 font-mono text-[11px]">
                      {emp.bankDetails?.bankName || emp.bankDetails?.upiId ? (
                        <div className="space-y-0.5">
                          <div className="font-bold text-slate-800 flex items-center gap-1">
                            <CreditCard className="w-3 h-3 text-slate-400" />
                            <span>{emp.bankDetails.bankName || "Bank Account"}</span>
                          </div>
                          {emp.bankDetails.accountNumber && (
                            <div className="text-slate-500 text-[10px]">
                              A/C: ••••{emp.bankDetails.accountNumber.slice(-4)} (
                              {emp.bankDetails.ifscOrSwift})
                            </div>
                          )}
                          {emp.bankDetails.upiId && (
                            <div className="text-indigo-600 text-[10px] font-semibold">
                              UPI: {emp.bankDetails.upiId}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Not configured</span>
                      )}
                    </td>

                    {/* 5. Payout Stats */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-emerald-700 text-sm">
                        ₹{(emp.payoutStats?.totalPaid || 0).toLocaleString()}
                      </div>
                      <div className="text-[10px] text-slate-500 font-medium">
                        {emp.payoutStats?.payoutCount || 0} Vouchers
                        {emp.payoutStats?.totalPending && emp.payoutStats.totalPending > 0 ? (
                          <span className="text-amber-600 font-bold ml-1">
                            (₹{emp.payoutStats.totalPending.toLocaleString()} due)
                          </span>
                        ) : null}
                      </div>
                    </td>

                    {/* 6. Active Status */}
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleStatus(emp._id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                          emp.isActive !== false
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                            : "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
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

                    {/* 7. Action Buttons */}
                    <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                      {/* Direct Link to Unified Payroll Page for this Employee */}
                      <Link
                        href={`/admin/salaries?staff=${encodeURIComponent(emp.name)}&empId=${emp._id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs transition-all"
                        title="Open Payroll & Salary Slips for this Employee"
                      >
                        <DollarSign className="w-3.5 h-3.5" />
                        <span>Payroll</span>
                      </Link>

                      {/* Permissions Quick Button */}
                      <button
                        type="button"
                        onClick={() => handleOpenPermissionsModal(emp)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200 transition-all cursor-pointer"
                        title="Assign or Remove Permissions"
                      >
                        <Key className="w-3 h-3" />
                        <span>Permissions</span>
                      </button>

                      {/* Edit Profile Button */}
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(emp)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        title="Edit Profile & Fee Terms"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>

                      {/* Remove Employee Button */}
                      <button
                        type="button"
                        onClick={() => handleDeleteEmployee(emp)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Permanently Remove Employee"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================
          MODAL 1: ADD / EDIT EMPLOYEE & FEE SETUP
          ======================================================== */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 max-h-[92vh] flex flex-col">
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-[#002147]" />
                <span>
                  {editingEmp ? `Edit Employee & Fee Structure: ${editingEmp.name}` : "Register New Staff / Coordinator"}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs overflow-y-auto flex-1 font-sans">
              {/* Group 1: Basic Identity */}
              <div>
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#002147]" />
                  <span>1. Identity &amp; Portal Role</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Dr. Farrukhbek Usmanov"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Email Address *</label>
                    <input
                      type="email"
                      required
                      disabled={!!editingEmp}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. farrukh.tashkent@rareeducation.com"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold disabled:bg-slate-100 disabled:text-slate-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Designation / Official Title *</label>
                    <select
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                    >
                      <option value="Local Coordinator">Local Coordinator (On-Ground)</option>
                      <option value="Hostel Warden">Hostel Warden (Indian Mess / Hostels)</option>
                      <option value="Senior Counselor">Senior Counselor (Admissions)</option>
                      <option value="University Liaison">University Liaison (Dean Office)</option>
                      <option value="Admission Officer">Admission Officer (Documentation)</option>
                      <option value="Faculty / FMGE Mentor">Faculty / FMGE Mentor</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">System Role *</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as "admin" | "user")}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                    >
                      <option value="user">Staff / Field Consultant</option>
                      <option value="admin">Super Admin (Full Management)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Mobile / WhatsApp</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +998 90 123 4567"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono font-medium"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-700">
                      {editingEmp ? "Change Password (leave blank to keep current)" : "Portal Login Password *"}
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswordInput ? "text" : "password"}
                        required={!editingEmp}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={editingEmp ? "Enter new password to reset" : "Min 6 characters"}
                        className="w-full px-3 pr-9 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswordInput((prev) => !prev)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                        title={showPasswordInput ? "Hide password" : "Show password"}
                      >
                        {showPasswordInput ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    {editingEmp && (
                      <div className="mt-1.5 p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">
                            Current Saved Password (Super Admin View)
                          </span>
                          {editingEmp.portalPassword ? (
                            <span className="font-mono text-xs font-extrabold text-slate-900 select-all">
                              {showSavedPassword ? editingEmp.portalPassword : "••••••••••"}
                            </span>
                          ) : (
                            <span className="text-[10.5px] text-amber-900/80">
                              Not stored for legacy accounts — enter &amp; save the password once above to display it here.
                            </span>
                          )}
                        </div>
                        {editingEmp.portalPassword && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => setShowSavedPassword((prev) => !prev)}
                              className="p-1.5 rounded-lg bg-white border border-amber-200 text-amber-800 hover:bg-amber-100 cursor-pointer"
                              title={showSavedPassword ? "Hide" : "Show"}
                            >
                              {showSavedPassword ? (
                                <EyeOff className="w-3.5 h-3.5" />
                              ) : (
                                <Eye className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(editingEmp.portalPassword || "");
                                setCopiedSavedPwd(true);
                                setTimeout(() => setCopiedSavedPwd(false), 1800);
                              }}
                              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#002147] text-white text-[10px] font-bold cursor-pointer"
                              title="Copy password"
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

              {/* Group 2: Station Posting */}
              <div className="pt-3 border-t border-slate-200">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-blue-600" />
                  <span>2. Station Posting &amp; University Liaison</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Assigned Country</label>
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
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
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
                    <label className="font-semibold text-slate-700">Primary Campus / Directorate</label>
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
                              new Set([
                                ...prev.filter((x) => x !== "All Campuses"),
                                val,
                              ])
                            )
                          );
                        }
                      }}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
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

              {/* Group 3: Compensation & Fee Structure */}
              <div className="pt-3 border-t border-slate-200">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                  <span>3. Remuneration, Fee Structure &amp; Commission Model</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Fee / Remuneration Type</label>
                    <select
                      value={feeType}
                      onChange={(e) => setFeeType(e.target.value as any)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                    >
                      <option value="Monthly Fixed">Monthly Fixed Retainer</option>
                      <option value="Commission / Per Admission">Commission / Per Admission</option>
                      <option value="Hybrid (Fixed + Commission)">Hybrid (Fixed + Commission)</option>
                      <option value="Per Student Support Fee">Per Student Support Fee</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Monthly Base Retainer (₹) *</label>
                    <input
                      type="number"
                      required
                      value={baseSalary}
                      onChange={(e) => setBaseSalary(Number(e.target.value))}
                      placeholder="e.g. 60000"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Commission per Enrolment (₹)</label>
                    <input
                      type="number"
                      value={commissionRate}
                      onChange={(e) => setCommissionRate(Number(e.target.value))}
                      placeholder="e.g. 15000"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">PAN Card No. (TDS Compliance)</label>
                    <input
                      type="text"
                      value={panNumber}
                      onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                      placeholder="e.g. ABCDE1234F"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono font-semibold uppercase"
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className="font-semibold text-slate-700">Date of Joining / Agreement</label>
                    <input
                      type="date"
                      value={joiningDate}
                      onChange={(e) => setJoiningDate(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Group 4: Bank Details */}
              <div className="pt-3 border-t border-slate-200">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
                  <span>4. Settlement Bank Account &amp; UPI Details</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Bank Name</label>
                    <input
                      type="text"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      placeholder="e.g. State Bank of India / HDFC Bank"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Account Number</label>
                    <input
                      type="text"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      placeholder="e.g. 389201928374"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">IFSC / SWIFT Code</label>
                    <input
                      type="text"
                      value={ifscOrSwift}
                      onChange={(e) => setIfscOrSwift(e.target.value.toUpperCase())}
                      placeholder="e.g. SBIN0001234 or IPAKUZ22"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono font-semibold uppercase"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">UPI ID (For Fast Disbursal)</label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="e.g. coordinator@okhdfcbank"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Group 5: Portal Access & Permissions */}
              <div className="pt-3 border-t border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                    <span>5. Portal Access &amp; Permissions</span>
                  </h4>
                  {role !== "admin" && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPermissions(ALL_PERMISSION_KEYS)}
                        className="px-2 py-0.5 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 text-[10px] font-bold border border-blue-200 cursor-pointer"
                      >
                        Grant All
                      </button>
                      <button
                        type="button"
                        onClick={() => setPermissions([])}
                        className="px-2 py-0.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-bold border border-rose-200 cursor-pointer"
                      >
                        Remove All
                      </button>
                    </div>
                  )}
                </div>

                {role === "admin" ? (
                  <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 text-purple-800 text-[11px] font-medium flex items-center gap-2">
                    <Crown className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>
                      <strong>Super Admin Role Selected:</strong> Full unrestricted access to every section is automatically granted. Switch Role to &ldquo;Consultant / Staff&rdquo; above to assign granular permissions.
                    </span>
                  </div>
                ) : (
                  <>
                    {/* Quick Role Presets */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-bold text-slate-400 uppercase mr-1">Presets:</span>
                      {PERMISSION_PRESETS.map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => setPermissions(preset.keys)}
                          className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold transition-colors cursor-pointer"
                        >
                          {preset.name}
                        </button>
                      ))}
                    </div>

                    {/* Permission Toggle Checkboxes — Grouped by Section (Separate Per Page) */}
                    <div className="space-y-3">
                      {PERMISSION_GROUPS.map((groupName) => {
                        const groupPerms = ADMIN_PERMISSIONS.filter((p) => p.group === groupName);
                        const groupKeys = groupPerms.map((p) => p.key);
                        const allGroupSelected = groupKeys.every((k) => permissions.includes(k));
                        return (
                          <div
                            key={groupName}
                            className="rounded-xl border border-slate-200 bg-white p-3 space-y-2"
                          >
                            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                              <span className="text-[11px] font-extrabold text-[#002147] uppercase tracking-wide">
                                {groupName} ({groupKeys.filter((k) => permissions.includes(k)).length}/{groupKeys.length})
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
                                className="text-[10px] font-bold text-blue-700 hover:underline cursor-pointer"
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
                                    className={`p-2 rounded-xl border cursor-pointer transition-all flex items-start gap-2 ${
                                      checked
                                        ? "bg-blue-50/70 border-blue-300 ring-1 ring-blue-500/20"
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
                                      className="mt-0.5 w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                                    />
                                    <div className="min-w-0">
                                      <div className="text-[11px] font-bold text-slate-900 leading-tight">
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

              {/* Special Contract Notes */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Contract / Remuneration Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Includes monthly student transit allowance, hostel inspection supervision..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-[#002147] hover:bg-[#003366] text-white font-bold rounded-xl shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  {submitting
                    ? "Saving Profile..."
                    : editingEmp
                    ? "Update Employee & Fee Terms"
                    : "Create Employee Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 5: QUICK MANAGE PERMISSIONS (ADD / REMOVE ACCESS)
          ======================================================== */}
      {permModalEmp && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200 max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                  <Key className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Manage Permissions: {permModalEmp.name}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Grant or remove module permissions immediately ({permModalEmp.email})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPermModalEmp(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              {/* Role Switcher */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="font-bold text-slate-800 block">Account Access Tier</span>
                  <span className="text-[10px] text-slate-500">
                    Choose Staff for custom permissions or Super Admin for full control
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
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-slate-900 cursor-pointer"
                >
                  <option value="user">Consultant / Staff (Custom Permissions)</option>
                  <option value="admin">Super Admin (Full Access)</option>
                </select>
              </div>

              {permModalRole === "admin" ? (
                <div className="p-4 rounded-xl bg-purple-50 border border-purple-200 text-purple-800 flex items-center gap-2.5">
                  <Crown className="w-5 h-5 text-purple-600 shrink-0" />
                  <span className="leading-relaxed">
                    <strong>Full Super Admin Access Enabled.</strong> Switch tier to &ldquo;Consultant / Staff&rdquo; above if you want to restrict or remove specific modules.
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
                          className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold cursor-pointer"
                        >
                          {preset.name}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPermModalKeys(ALL_PERMISSION_KEYS)}
                        className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[10px] font-bold border border-blue-200 cursor-pointer"
                      >
                        Select All
                      </button>
                      <button
                        type="button"
                        onClick={() => setPermModalKeys([])}
                        className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-bold border border-rose-200 cursor-pointer"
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
                          className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-2.5 ${
                            active
                              ? "bg-blue-50/70 border-blue-300 ring-1 ring-blue-500/20"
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
                            className="mt-0.5 w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                          />
                          <div>
                            <div className="font-bold text-slate-900 text-xs">{perm.label}</div>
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

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-2 shrink-0">
              <span className="text-[11px] font-semibold text-slate-500">
                {permModalRole === "admin"
                  ? "All 8 modules enabled"
                  : `${permModalKeys.length} of ${ADMIN_PERMISSIONS.length} modules granted`}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPermModalEmp(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={permSaving}
                  onClick={handleSavePermissionsModal}
                  className="px-5 py-2 rounded-xl bg-[#002147] hover:bg-[#003366] text-white text-xs font-bold shadow-xs disabled:opacity-50 cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5 text-[#ffdf00]" />
                  <span>{permSaving ? "Saving..." : "Save Permissions"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
