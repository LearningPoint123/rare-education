"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Handshake,
  UserPlus,
  ShieldCheck,
  UserCheck,
  UserX,
  Edit,
  RefreshCw,
  Phone,
  Mail,
  Building2,
  Globe,
  Search,
  X,
  Loader2,
  Trash2,
  Key,
  Check,
  Eye,
  EyeOff,
  Copy,
  ExternalLink,
} from "lucide-react";
import {
  ADMIN_PERMISSIONS,
  ALL_PERMISSION_KEYS,
  PERMISSION_GROUPS,
  PERMISSION_PRESETS,
  expandLegacyPermissions,
} from "@/lib/permissions";

interface PartnerAccount {
  _id: string;
  name: string;
  agencyName?: string;
  email: string;
  role: "admin" | "user";
  accountType?: "staff" | "partner";
  permissions?: string[];
  phone?: string;
  designation?: string;
  isActive?: boolean;
  assignedCountry?: string;
  assignedUniversity?: string;
  assignedUniversities?: string[];
  notes?: string;
  portalPassword?: string;
  createdAt: string;
}

const DEFAULT_COUNTRIES = ["Uzbekistan", "Mongolia", "Philippines"];

const DEFAULT_UNIVERSITIES_BY_COUNTRY: Record<string, string[]> = {
  Uzbekistan: [
    "Samarkand State Medical University",
    "Tashkent State Medical University",
    "Andijan State Medical Institute",
    "Bukhara State University (BSU)",
    "Karshi State University",
  ],
  Mongolia: [
    "Mongolian National University",
    "Ikh Zasag International University",
  ],
  Philippines: ["AMA School of Medicine"],
};

const DEFAULT_PARTNER_PERMISSIONS = [
  "dashboard",
  "students_directory",
  "students_register",
  "fee_structures",
  "university_fees",
  "notifications",
];

export default function OfficialPartnersPage() {
  const [partners, setPartners] = useState<PartnerAccount[]>([]);
  const [countries, setCountries] = useState<string[]>(DEFAULT_COUNTRIES);
  const [universitiesByCountry, setUniversitiesByCountry] = useState<
    Record<string, string[]>
  >(DEFAULT_UNIVERSITIES_BY_COUNTRY);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [copiedLoginLink, setCopiedLoginLink] = useState(false);

  // Add / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState<PartnerAccount | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form Fields
  const [name, setName] = useState("");
  const [agencyName, setAgencyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPasswordInput, setShowPasswordInput] = useState(false);
  const [showSavedPassword, setShowSavedPassword] = useState(true);
  const [copiedSavedPwd, setCopiedSavedPwd] = useState(false);
  const [permissions, setPermissions] = useState<string[]>(DEFAULT_PARTNER_PERMISSIONS);
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState("Official Partner");
  const [assignedCountry, setAssignedCountry] = useState("India");
  const [assignedUniversity, setAssignedUniversity] = useState("All Campuses");
  const [notes, setNotes] = useState("");

  // Quick Permissions Modal
  const [permModalPartner, setPermModalPartner] = useState<PartnerAccount | null>(null);
  const [permModalKeys, setPermModalKeys] = useState<string[]>([]);
  const [permSaving, setPermSaving] = useState(false);

  const fetchPartners = useCallback(async () => {
    const params = new URLSearchParams();
    params.set("accountType", "partner");
    if (search.trim()) params.set("search", search.trim());
    if (statusFilter !== "All") params.set("status", statusFilter);

    const res = await fetch(`/api/employees?${params.toString()}`, {
      cache: "no-store",
    });
    return res.json();
  }, [search, statusFilter]);

  const loadPartners = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchPartners();
      if (data.success && Array.isArray(data.employees)) {
        setPartners(data.employees);
      }
    } catch (err) {
      console.error("Failed to load partners:", err);
    } finally {
      setLoading(false);
    }
  }, [fetchPartners]);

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
        const data = await fetchPartners();
        if (!cancelled && data.success && Array.isArray(data.employees)) {
          setPartners(data.employees);
        }
      } catch (err) {
        console.error("Failed to load partners:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchPartners]);

  const handleOpenAdd = () => {
    setEditingPartner(null);
    setName("");
    setAgencyName("");
    setEmail("");
    setPassword("");
    setShowPasswordInput(false);
    setPermissions(DEFAULT_PARTNER_PERMISSIONS);
    setPhone("");
    setDesignation("Official Partner");
    setAssignedCountry("India");
    setAssignedUniversity("All Campuses");
    setNotes("");
    setModalOpen(true);
  };

  const handleOpenEdit = (partner: PartnerAccount) => {
    setEditingPartner(partner);
    setName(partner.name);
    setAgencyName(partner.agencyName || "");
    setEmail(partner.email);
    setPassword("");
    setShowPasswordInput(false);
    setPermissions(expandLegacyPermissions(partner.permissions));
    setPhone(partner.phone || "");
    setDesignation(partner.designation || "Official Partner");
    setAssignedCountry(partner.assignedCountry || "India");
    setAssignedUniversity(partner.assignedUniversity || "All Campuses");
    setNotes(partner.notes || "");
    setModalOpen(true);
  };

  const handleToggleStatus = async (id: string) => {
    if (!confirm("Change this Official Partner's active portal status?")) return;
    try {
      const res = await fetch("/api/employees", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, toggleStatus: true }),
      });
      const data = await res.json();
      if (data.success) {
        loadPartners();
      } else {
        alert(data.error || "Failed to update status");
      }
    } catch {
      alert("Error updating partner status");
    }
  };

  const handleOpenPermissionsModal = (partner: PartnerAccount) => {
    setPermModalPartner(partner);
    setPermModalKeys(expandLegacyPermissions(partner.permissions));
  };

  const handleSavePermissionsModal = async () => {
    if (!permModalPartner) return;
    setPermSaving(true);
    try {
      const res = await fetch("/api/employees", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: permModalPartner._id,
          updatePermissionsOnly: true,
          role: "user",
          permissions: permModalKeys,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setPermModalPartner(null);
        loadPartners();
      } else {
        alert(data.error || "Failed to update permissions");
      }
    } catch {
      alert("Error updating permissions");
    } finally {
      setPermSaving(false);
    }
  };

  const handleDeletePartner = async (partner: PartnerAccount) => {
    if (
      !confirm(
        `Are you sure you want to remove Official Partner "${partner.name}" (${partner.email})? Their portal access will stop immediately.`
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/employees?id=${partner._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        loadPartners();
      } else {
        alert(data.error || "Failed to remove official partner");
      }
    } catch {
      alert("Error removing official partner");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        name,
        agencyName,
        accountType: "partner",
        role: "user",
        permissions,
        phone,
        designation,
        assignedCountry,
        assignedUniversity: assignedUniversity || "All Campuses",
        assignedUniversities: [assignedUniversity || "All Campuses"],
        notes,
      };

      if (editingPartner) {
        payload.id = editingPartner._id;
        if (password.trim()) payload.password = password.trim();

        const res = await fetch("/api/employees", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data.success) {
          setModalOpen(false);
          loadPartners();
        } else {
          alert(data.error || "Failed to update Official Partner");
        }
      } else {
        payload.email = email;
        payload.password = password.trim() || "Rare@12345";

        const res = await fetch("/api/employees", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data.success) {
          setModalOpen(false);
          loadPartners();
        } else {
          alert(data.error || "Failed to register Official Partner");
        }
      }
    } catch {
      alert("Error saving Official Partner");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyPartnerLoginUrl = async () => {
    try {
      const url = `${window.location.origin}/admin/login?portal=official_partner`;
      await navigator.clipboard.writeText(url);
      setCopiedLoginLink(true);
      setTimeout(() => setCopiedLoginLink(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const activeCount = partners.filter((p) => p.isActive !== false).length;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-800 border border-indigo-200">
              <Handshake className="w-3.5 h-3.5 text-indigo-600" />
              Official Partner &amp; B2B Agent Onboarding
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Handshake className="w-5 h-5 text-[#002147]" />
            <span>Official Partners &amp; Agents Management</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Separately register agents &amp; official partners, assign custom module permissions, and share their dedicated Official Partner Sign-In link.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyPartnerLoginUrl}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:text-slate-900 shadow-2xs transition-all cursor-pointer"
          >
            {copiedLoginLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Partner Link Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-indigo-600" />
                <span>Copy Partner Login URL</span>
              </>
            )}
          </button>

          <a
            href="/admin/login?portal=official_partner"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-white text-indigo-700 border border-indigo-200 hover:bg-indigo-50 shadow-2xs transition-all"
          >
            <span>Partner Login</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#002147] hover:bg-[#003366] text-white shadow-xs transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-amber-400" />
            <span>Register Official Partner / Agent</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Total Official Partners</span>
            <Handshake className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">{partners.length}</div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>{activeCount} Active partner accounts</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Dedicated Portal Login</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-sm font-bold text-slate-900 mt-2">
            Official Partner Tab
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Partners sign in via /admin/login → Official Partner
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>University Network</span>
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
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search partner name, agency, email or phone..."
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#002147]/20 font-medium"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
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
            onClick={loadPartners}
            className="p-2 border border-slate-200 rounded-xl hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
            title="Refresh list"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Partners Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Partner / Agent &amp; Contacts</th>
                <th className="py-3 px-4">Tier, Scope &amp; Permissions</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#002147] mb-2" />
                    <span>Loading Official Partners &amp; Agents...</span>
                  </td>
                </tr>
              ) : partners.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-400 space-y-2">
                    <p>No Official Partners or Agents registered yet.</p>
                    <button
                      type="button"
                      onClick={handleOpenAdd}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#002147] text-white text-xs font-bold cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-amber-400" />
                      <span>Register First Official Partner</span>
                    </button>
                  </td>
                </tr>
              ) : (
                partners.map((partner) => (
                  <tr key={partner._id} className="hover:bg-slate-50/70 transition-colors">
                    {/* 1. Partner & Agency */}
                    <td className="py-3.5 px-4">
                      <div className="font-black text-slate-900 text-sm">{partner.name}</div>
                      {partner.agencyName && (
                        <div className="text-[11px] font-bold text-indigo-700 mt-0.5">
                          {partner.agencyName}
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-3 mt-1 text-[11px] text-slate-500">
                        <span className="flex items-center gap-1 font-mono">
                          <Mail className="w-3 h-3 text-slate-400" />
                          {partner.email}
                        </span>
                        {partner.phone && (
                          <span className="flex items-center gap-1 font-mono">
                            <Phone className="w-3 h-3 text-slate-400" />
                            {partner.phone}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* 2. Tier & Permissions */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">
                        {partner.designation || "Official Partner"}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <Building2 className="w-3 h-3 text-[#002147]" />
                        <span>
                          {partner.assignedUniversity || "All Campuses"} (
                          {partner.assignedCountry || "India"})
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1">
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                          Official Partner
                        </span>

                        {partner.permissions && partner.permissions.length > 0 ? (
                          <>
                            {partner.permissions.slice(0, 2).map((pKey) => {
                              const def = ADMIN_PERMISSIONS.find((d) => d.key === pKey);
                              return (
                                <span
                                  key={pKey}
                                  className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-semibold border ${
                                    def?.colorClass ||
                                    "bg-slate-100 text-slate-700 border-slate-200"
                                  }`}
                                >
                                  {def?.label.split(" ")[0] || pKey}
                                </span>
                              );
                            })}
                            {partner.permissions.length > 2 && (
                              <span className="text-[9px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                                +{partner.permissions.length - 2} more
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            No Permissions
                          </span>
                        )}
                      </div>
                    </td>

                    {/* 3. Active Status */}
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(partner._id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                          partner.isActive !== false
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                            : "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                        }`}
                      >
                        {partner.isActive !== false ? (
                          <UserCheck className="w-3 h-3" />
                        ) : (
                          <UserX className="w-3 h-3" />
                        )}
                        <span>{partner.isActive !== false ? "Active" : "Disabled"}</span>
                      </button>
                    </td>

                    {/* 6. Actions */}
                    <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleOpenPermissionsModal(partner)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200 transition-all cursor-pointer"
                        title="Assign or Remove Permissions"
                      >
                        <Key className="w-3 h-3" />
                        <span>Permissions</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenEdit(partner)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        title="Edit Partner Details"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeletePartner(partner)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Remove Official Partner"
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
          MODAL 1: REGISTER / EDIT OFFICIAL PARTNER & PERMISSIONS
          ======================================================== */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 max-h-[92vh] flex flex-col">
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Handshake className="w-4 h-4 text-indigo-600" />
                <span>
                  {editingPartner
                    ? `Edit Official Partner: ${editingPartner.name}`
                    : "Register New Official Partner / Agent"}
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

            <form
              onSubmit={handleSubmit}
              className="p-6 space-y-5 text-xs overflow-y-auto flex-1 font-sans"
            >
              {/* Group 1: Partner Identity */}
              <div>
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                  <span>1. Partner / Agent Identity &amp; Login Credentials</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">
                      Partner / Contact Person Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Amit Verma"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">
                      Consultancy / Agency Name
                    </label>
                    <input
                      type="text"
                      value={agencyName}
                      onChange={(e) => setAgencyName(e.target.value)}
                      placeholder="e.g. MedPath Global Consultancy"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">
                      Login Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      disabled={!!editingPartner}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. partner@medpath.in"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold disabled:bg-slate-100 disabled:text-slate-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Partner Tier / Title *</label>
                    <select
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                    >
                      <option value="Official Partner">Official Partner</option>
                      <option value="B2B Recruitment Agent">B2B Recruitment Agent</option>
                      <option value="Regional Associate">Regional Associate</option>
                      <option value="Authorized Admission Partner">Authorized Admission Partner</option>
                      <option value="Sub-Agent">Sub-Agent</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Mobile / WhatsApp *</label>
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +91 98765 43210"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono font-medium"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-700">
                      {editingPartner
                        ? "Change Password (leave blank to keep current)"
                        : "Partner Portal Password *"}
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswordInput ? "text" : "password"}
                        required={!editingPartner}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={
                          editingPartner ? "Enter new password to reset" : "Min 6 characters"
                        }
                        className="w-full px-3 pr-9 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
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

                    {editingPartner && (
                      <div className="mt-1.5 p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">
                            Current Saved Password (Super Admin View)
                          </span>
                          {editingPartner.portalPassword ? (
                            <span className="font-mono text-xs font-extrabold text-slate-900 select-all">
                              {showSavedPassword ? editingPartner.portalPassword : "••••••••••"}
                            </span>
                          ) : (
                            <span className="text-[10.5px] text-amber-900/80">
                              Save a password above once to display it here.
                            </span>
                          )}
                        </div>
                        {editingPartner.portalPassword && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => setShowSavedPassword((prev) => !prev)}
                              className="p-1.5 rounded-lg bg-white border border-amber-200 text-amber-800 hover:bg-amber-100 cursor-pointer"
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
                                navigator.clipboard.writeText(
                                  editingPartner.portalPassword || ""
                                );
                                setCopiedSavedPwd(true);
                                setTimeout(() => setCopiedSavedPwd(false), 1800);
                              }}
                              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#002147] text-white text-[10px] font-bold cursor-pointer"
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

              {/* Group 2: Territory & University */}
              <div className="pt-3 border-t border-slate-200">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-blue-600" />
                  <span>2. Territory &amp; University Scope</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Primary Country</label>
                    <select
                      value={assignedCountry}
                      onChange={(e) => {
                        const nextCountry = e.target.value;
                        setAssignedCountry(nextCountry);
                        if (nextCountry === "India") {
                          setAssignedUniversity("All Campuses");
                        } else {
                          const unis = universitiesByCountry[nextCountry] || [];
                          setAssignedUniversity(unis[0] || "All Campuses");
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
                    <label className="font-semibold text-slate-700">Assigned University / Scope</label>
                    <select
                      value={assignedUniversity}
                      onChange={(e) => setAssignedUniversity(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                    >
                      {Array.from(
                        new Set([
                          "All Campuses",
                          ...(assignedCountry === "India"
                            ? ["All India Partner Network"]
                            : universitiesByCountry[assignedCountry] || []),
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

              {/* Group 3: Portal Access & Permissions */}
              <div className="pt-3 border-t border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                    <span>3. Official Partner Portal Permissions *</span>
                  </h4>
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
                </div>

                {/* Quick Presets */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase mr-1">
                    Presets:
                  </span>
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

                {/* Grouped Checkboxes */}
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
                            {groupName} ({groupKeys.filter((k) => permissions.includes(k)).length}/
                            {groupKeys.length})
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
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Partner Agreement Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional territory terms, commission slab notes..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                />
              </div>

              {/* Submit */}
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
                    ? "Saving Partner..."
                    : editingPartner
                    ? "Update Official Partner"
                    : "Register Official Partner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 2: QUICK MANAGE PERMISSIONS
          ======================================================== */}
      {permModalPartner && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200 max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                  <Key className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Manage Partner Permissions: {permModalPartner.name}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Select which modules {permModalPartner.agencyName || permModalPartner.email} can access
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPermModalPartner(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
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
                            setPermModalKeys((prev) =>
                              Array.from(new Set([...prev, perm.key]))
                            );
                          } else {
                            setPermModalKeys((prev) =>
                              prev.filter((k) => k !== perm.key)
                            );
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
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-2 shrink-0">
              <span className="text-[11px] font-semibold text-slate-500">
                {permModalKeys.length} of {ADMIN_PERMISSIONS.length} modules granted
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPermModalPartner(null)}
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
