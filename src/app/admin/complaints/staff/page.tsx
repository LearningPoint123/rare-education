"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Edit2,
  Globe,
  KeyRound,
  Loader2,
  Mail,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";

interface ComplaintStaffRecord {
  _id: string;
  name: string;
  email: string;
  phone: string;
  teamType: "india" | "overseas";
  assignedCountry: string;
  permittedUniversities: string[];
  designation: string;
  isActive: boolean;
  createdAt?: string;
}

export default function ComplaintStaffPage() {
  const [indiaStaff, setIndiaStaff] = useState<ComplaintStaffRecord[]>([]);
  const [overseasStaff, setOverseasStaff] = useState<ComplaintStaffRecord[]>([]);
  const [countries, setCountries] = useState<string[]>([
    "Mongolia",
    "Philippines",
    "Uzbekistan",
  ]);
  const [universitiesByCountry, setUniversitiesByCountry] = useState<
    Record<string, string[]>
  >({});
  const [canManage, setCanManage] = useState(false);

  const [activeTab, setActiveTab] = useState<"india" | "overseas">("india");
  const [countryFilter, setCountryFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [copiedText, setCopiedText] = useState("");
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<ComplaintStaffRecord | null>(null);
  const [teamType, setTeamType] = useState<"india" | "overseas">("india");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState("");
  const [assignedCountry, setAssignedCountry] = useState("Mongolia");
  const [permittedUniversities, setPermittedUniversities] = useState<string[]>([]);
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");

  const fetchStaff = useCallback(async () => {
    const res = await fetch("/api/complaints/staff", { cache: "no-store" });
    const data = await res.json();
    return { ok: res.ok, data };
  }, []);

  const reloadStaff = useCallback(async () => {
    try {
      const { ok, data } = await fetchStaff();
      if (ok && data.success) {
        setIndiaStaff(data.indiaStaff || []);
        setOverseasStaff(data.overseasStaff || []);
        setCanManage(Boolean(data.canManage));
        if (Array.isArray(data.countries) && data.countries.length > 0) {
          setCountries(data.countries);
        }
        if (data.universitiesByCountry) {
          setUniversitiesByCountry(data.universitiesByCountry);
        }
      }
    } catch {
      setBanner({ type: "error", text: "Failed to refresh complaint staff." });
    } finally {
      setLoading(false);
    }
  }, [fetchStaff]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { ok, data } = await fetchStaff();
        if (cancelled) return;
        if (ok && data.success) {
          setIndiaStaff(data.indiaStaff || []);
          setOverseasStaff(data.overseasStaff || []);
          setCanManage(Boolean(data.canManage));
          if (Array.isArray(data.countries) && data.countries.length > 0) {
            setCountries(data.countries);
          }
          if (data.universitiesByCountry) {
            setUniversitiesByCountry(data.universitiesByCountry);
          }
        } else {
          setBanner({ type: "error", text: data.error || "Unable to load complaint staff." });
        }
      } catch {
        if (!cancelled) {
          setBanner({ type: "error", text: "Network error loading complaint staff." });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchStaff]);

  const handleCopy = async (val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedText(val);
      setTimeout(() => setCopiedText(""), 1600);
    } catch {
      // Ignore
    }
  };

  const openCreateModal = (type: "india" | "overseas") => {
    setEditingStaff(null);
    setTeamType(type);
    setName("");
    setEmail("");
    setPhone("");
    setDesignation(
      type === "india" ? "India Support Executive" : "University Support Coordinator"
    );
    const defaultCountry = countries[0] || "Mongolia";
    setAssignedCountry(type === "india" ? "India" : defaultCountry);
    const unis = universitiesByCountry[defaultCountry] || [];
    setPermittedUniversities(
      type === "india" ? ["India Head Office"] : unis.length > 0 ? [unis[0]] : ["All Campuses"]
    );
    setPassword("");
    setModalError("");
    setModalOpen(true);
  };

  const openEditModal = (staff: ComplaintStaffRecord) => {
    setEditingStaff(staff);
    setTeamType(staff.teamType);
    setName(staff.name);
    setEmail(staff.email);
    setPhone(staff.phone);
    setDesignation(staff.designation || "");
    setAssignedCountry(staff.assignedCountry || (staff.teamType === "india" ? "India" : "Mongolia"));
    setPermittedUniversities(
      Array.isArray(staff.permittedUniversities) ? staff.permittedUniversities : []
    );
    setPassword("");
    setModalError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError("");
    if (teamType === "overseas" && permittedUniversities.length === 0) {
      setModalError("Please select at least one permitted University (or All Campuses).");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/complaints/staff", {
        method: editingStaff ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editingStaff
            ? {
                id: editingStaff._id,
                name,
                phone,
                designation,
                ...(teamType === "overseas"
                  ? { assignedCountry, permittedUniversities }
                  : {}),
                ...(password.trim() ? { password: password.trim() } : {}),
              }
            : {
                teamType,
                name,
                email,
                phone,
                designation,
                assignedCountry: teamType === "india" ? "India" : assignedCountry,
                permittedUniversities:
                  teamType === "india" ? ["India Head Office"] : permittedUniversities,
                password,
              }
        ),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setModalError(data.error || "Failed to save employee.");
      } else {
        setModalOpen(false);
        setActiveTab(teamType);
        setBanner({
          type: "success",
          text: editingStaff
            ? `${name} updated successfully.`
            : `${name} registered! They can log in at /admin/login with ${email}.`,
        });
        await reloadStaff();
      }
    } catch {
      setModalError("Network error while saving employee.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (staff: ComplaintStaffRecord) => {
    try {
      const res = await fetch("/api/complaints/staff", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: staff._id, toggleStatus: true }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setBanner({
          type: "success",
          text: `${staff.name} is now ${staff.isActive ? "Inactive" : "Active"}.`,
        });
        await reloadStaff();
      } else {
        setBanner({ type: "error", text: data.error || "Failed to update status." });
      }
    } catch {
      setBanner({ type: "error", text: "Network error updating status." });
    }
  };

  const handleDelete = async (staff: ComplaintStaffRecord) => {
    if (!confirm(`Delete ${staff.name} (${staff.email}) from Complaint Staff?`)) return;
    try {
      const res = await fetch(`/api/complaints/staff?id=${staff._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setBanner({ type: "success", text: `${staff.name} removed from Complaint Staff.` });
        await reloadStaff();
      } else {
        setBanner({ type: "error", text: data.error || "Failed to delete." });
      }
    } catch {
      setBanner({ type: "error", text: "Network error deleting staff." });
    }
  };

  const displayedList = useMemo(() => {
    const source = activeTab === "india" ? indiaStaff : overseasStaff;
    const q = search.trim().toLowerCase();
    return source.filter((s) => {
      if (
        activeTab === "overseas" &&
        countryFilter !== "All" &&
        s.assignedCountry.toLowerCase() !== countryFilter.toLowerCase()
      ) {
        return false;
      }
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q) ||
        s.assignedCountry.toLowerCase().includes(q) ||
        (s.permittedUniversities || []).some((u) => u.toLowerCase().includes(q))
      );
    });
  }, [activeTab, indiaStaff, overseasStaff, countryFilter, search]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <Link
            href="/admin/complaints"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to India Support Panel</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Users className="w-6 h-6 text-[#002147]" />
              <span>Complaint Support Staff (Dedicated — No Salary / Payroll)</span>
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Separate registry only for Student Complaint teams: India Support Employees and Overseas Country / University Employees with login, email, mobile &amp; university permissions.
          </p>
        </div>

        {canManage && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => openCreateModal("india")}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#002147] hover:bg-[#001733] text-white text-xs font-bold shadow-xs cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-[#ffdf00]" />
              <span>+ Register India Employee</span>
            </button>
            <button
              type="button"
              onClick={() => openCreateModal("overseas")}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold shadow-xs cursor-pointer"
            >
              <Globe className="w-4 h-4" />
              <span>+ Register Country / Uni Employee</span>
            </button>
          </div>
        )}
      </div>

      {banner && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs sm:text-sm font-medium flex items-center justify-between gap-2 ${
            banner.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {banner.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{banner.text}</span>
          </div>
          <button type="button" onClick={() => setBanner(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Two Separate Team Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => setActiveTab("india")}
          className={`text-left rounded-2xl border p-5 transition-all cursor-pointer ${
            activeTab === "india"
              ? "bg-[#002147] text-white border-[#002147] shadow-md"
              : "bg-white text-slate-900 border-slate-200 hover:border-blue-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                activeTab === "india"
                  ? "bg-white/15 text-[#ffdf00]"
                  : "bg-blue-50 text-blue-700"
              }`}
            >
              INDIA SUPPORT TEAM
            </span>
            <span className="text-2xl font-bold">{indiaStaff.length}</span>
          </div>
          <div className="text-base font-bold mt-2">India Complaint Employees</div>
          <p
            className={`text-xs mt-1 ${
              activeTab === "india" ? "text-slate-200" : "text-slate-500"
            }`}
          >
            Login goes straight to India Support Panel to register, assign &amp; monitor complaints.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("overseas")}
          className={`text-left rounded-2xl border p-5 transition-all cursor-pointer ${
            activeTab === "overseas"
              ? "bg-amber-500 text-slate-950 border-amber-500 shadow-md"
              : "bg-white text-slate-900 border-slate-200 hover:border-amber-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                activeTab === "overseas"
                  ? "bg-slate-950 text-[#ffdf00]"
                  : "bg-amber-50 text-amber-800"
              }`}
            >
              OTHER COUNTRIES &amp; UNIVERSITIES
            </span>
            <span className="text-2xl font-bold">{overseasStaff.length}</span>
          </div>
          <div className="text-base font-bold mt-2">
            Country / University Complaint Employees
          </div>
          <p
            className={`text-xs mt-1 ${
              activeTab === "overseas" ? "text-slate-900" : "text-slate-500"
            }`}
          >
            Login goes straight to their University Panel — only receives complaints, notifications &amp; emails for permitted universities.
          </p>
        </button>
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, mobile number, country, or permitted university..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-900"
          />
        </div>

        {activeTab === "overseas" && (
          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-semibold text-slate-800"
          >
            <option value="All">All Countries</option>
            {Array.from(
              new Set([
                ...countries,
                ...overseasStaff.map((s) => s.assignedCountry).filter(Boolean),
              ])
            ).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Staff Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 flex flex-col items-center justify-center gap-2 text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin text-[#002147]" />
          <span className="text-xs font-medium">Loading complaint staff...</span>
        </div>
      ) : displayedList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <Users className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">
            No {activeTab === "india" ? "India" : "Country / University"} complaint employees registered yet
          </h3>
          <p className="text-xs text-slate-500">
            Register fresh complaint employees here with their email, mobile &amp; login password — completely separate from HR/Payroll.
          </p>
          {canManage && (
            <button
              type="button"
              onClick={() => openCreateModal(activeTab)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#002147] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#ffdf00]" />
              <span>
                Register {activeTab === "india" ? "India" : "Country / University"} Employee
              </span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {displayedList.map((staff) => (
            <div
              key={staff._id}
              className={`bg-white rounded-2xl border p-5 shadow-xs space-y-4 ${
                staff.isActive ? "border-slate-200" : "border-rose-200 bg-rose-50/30 opacity-80"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl font-bold text-sm flex items-center justify-center shrink-0 ${
                      staff.teamType === "india"
                        ? "bg-[#002147] text-white"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {staff.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 truncate">{staff.name}</h3>
                    <p className="text-[11px] text-slate-500 truncate">
                      {staff.designation} • {staff.assignedCountry}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                    staff.isActive
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-rose-50 text-rose-700 border-rose-200"
                  }`}
                >
                  {staff.isActive ? "Active" : "Paused"}
                </span>
              </div>

              {/* Permitted Universities */}
              {staff.teamType === "overseas" && (
                <div className="space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Permitted Universities
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(staff.permittedUniversities || []).map((uni) => (
                      <span
                        key={uni}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-semibold"
                      >
                        <Building2 className="w-3 h-3 shrink-0" />
                        <span>{uni}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Email & Mobile Box */}
              <div className="space-y-2 bg-slate-50 rounded-xl p-3 border border-slate-200 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <a
                    href={`mailto:${staff.email}`}
                    className="flex items-center gap-1.5 text-blue-700 hover:underline font-medium truncate"
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{staff.email}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(staff.email)}
                    className="p-1 text-slate-400 hover:text-slate-800 cursor-pointer shrink-0"
                    title="Copy email"
                  >
                    {copiedText === staff.email ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <a
                    href={`tel:${staff.phone}`}
                    className="flex items-center gap-1.5 font-mono font-bold text-emerald-700 hover:underline"
                  >
                    <Phone className="w-3.5 h-3.5 shrink-0" />
                    <span>{staff.phone}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(staff.phone)}
                    className="p-1 text-slate-400 hover:text-slate-800 cursor-pointer shrink-0"
                    title="Copy mobile"
                  >
                    {copiedText === staff.phone ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {canManage && (
                <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(staff)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold cursor-pointer inline-flex items-center gap-1"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(staff)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 font-semibold cursor-pointer"
                    >
                      {staff.isActive ? "Pause" : "Enable"}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(staff)}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Register / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
            <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
              <div>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                  <ShieldCheck className="w-3 h-3" />
                  {teamType === "india"
                    ? "India Support Account (Complaints Only)"
                    : "Overseas University Account (Complaints Only)"}
                </span>
                <h3 className="text-sm font-bold text-slate-900 mt-1">
                  {editingStaff
                    ? `Edit Complaint Staff: ${editingStaff.name}`
                    : teamType === "india"
                    ? "Register India Support Employee"
                    : "Register Country / University Employee"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto text-xs">
              {modalError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-medium">
                  {modalError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={
                      teamType === "india" ? "e.g. Priya Sharma" : "e.g. Dr. Alisher"
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Designation</label>
                  <input
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">
                    Login &amp; Notification Email *
                  </label>
                  <input
                    type="email"
                    required
                    disabled={Boolean(editingStaff)}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="support@rareeducation.in"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-medium disabled:bg-slate-100 disabled:text-slate-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">
                    Mobile / WhatsApp Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={
                      teamType === "india" ? "+91 98765 43210" : "+976 9911 2233"
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-mono font-semibold"
                  />
                </div>
              </div>

              {teamType === "overseas" && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 block">Primary Country *</label>
                    <select
                      value={assignedCountry}
                      onChange={(e) => {
                        const nextCountry = e.target.value;
                        setAssignedCountry(nextCountry);
                        const matchingEntry = Object.entries(universitiesByCountry).find(
                          ([cName]) => cName.toLowerCase() === nextCountry.toLowerCase()
                        );
                        const countryUnis = matchingEntry ? matchingEntry[1] : [];
                        setPermittedUniversities(
                          countryUnis.length > 0 ? [countryUnis[0]] : ["All Campuses"]
                        );
                      }}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold"
                    >
                      {countries.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  {(() => {
                    const matchingEntry = Object.entries(universitiesByCountry).find(
                      ([cName]) => cName.toLowerCase() === assignedCountry.toLowerCase()
                    );
                    const countryUnis = matchingEntry ? matchingEntry[1] : [];

                    return (
                      <div className="p-3 rounded-xl bg-amber-50/50 border border-amber-200 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="text-[11px] font-bold text-slate-900 block">
                              Permitted Universities in {assignedCountry} *
                            </span>
                            <span className="text-[10px] text-slate-500">
                              Only selected {assignedCountry} universities&apos; complaints will go to this employee&apos;s panel, notifications &amp; email.
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {countryUnis.length > 1 && (
                              <button
                                type="button"
                                onClick={() => setPermittedUniversities([...countryUnis])}
                                className="px-2 py-1 rounded-lg text-[10px] font-bold border bg-white hover:bg-slate-50 text-blue-700 border-blue-200 cursor-pointer"
                              >
                                Select All ({countryUnis.length})
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setPermittedUniversities(["All Campuses"])}
                              className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                                permittedUniversities.includes("All Campuses")
                                  ? "bg-[#002147] text-white border-[#002147]"
                                  : "bg-white text-slate-700 border-slate-200"
                              }`}
                            >
                              All Campuses
                            </button>
                          </div>
                        </div>

                        <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2 max-h-60 overflow-y-auto">
                          <div className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700">
                            {assignedCountry} ({countryUnis.length}{" "}
                            {countryUnis.length === 1 ? "University" : "Universities"})
                          </div>
                          {countryUnis.length === 0 ? (
                            <p className="text-[11px] text-slate-500">
                              No universities added for {assignedCountry} yet.
                            </p>
                          ) : (
                            countryUnis.map((uni) => {
                              const checked = permittedUniversities.includes(uni);
                              return (
                                <label
                                  key={uni}
                                  className="flex items-start gap-2 text-[11px] text-slate-800 cursor-pointer py-0.5"
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setPermittedUniversities((prev) =>
                                          Array.from(
                                            new Set([
                                              ...prev.filter((x) => x !== "All Campuses"),
                                              uni,
                                            ])
                                          )
                                        );
                                      } else {
                                        setPermittedUniversities((prev) =>
                                          prev.filter((x) => x !== uni)
                                        );
                                      }
                                    }}
                                    className="mt-0.5 w-3.5 h-3.5 rounded border-slate-300 text-blue-600"
                                  />
                                  <span className="leading-snug font-medium">{uni}</span>
                                </label>
                              );
                            })
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              <div className="space-y-1 pt-2 border-t border-slate-100">
                <label className="font-bold text-slate-700 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-slate-500" />
                  <span>
                    {editingStaff
                      ? "Reset Login Password (leave blank to keep current)"
                      : "Portal Login Password (min 6 chars) *"}
                  </span>
                </label>
                <input
                  type="text"
                  required={!editingStaff}
                  minLength={editingStaff ? undefined : 6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={editingStaff ? "Optional new password" : "e.g. Support@2026"}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#002147] hover:bg-[#001733] text-white font-bold disabled:opacity-50 cursor-pointer inline-flex items-center gap-1.5"
                >
                  {saving ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#ffdf00]" />
                  )}
                  <span>
                    {saving
                      ? "Saving..."
                      : editingStaff
                      ? "Save Changes"
                      : "Register Complaint Employee"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
