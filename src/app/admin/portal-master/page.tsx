"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Globe2,
  Building2,
  GraduationCap,
  Edit2,
  Trash2,
  Power,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  Upload,
} from "lucide-react";

interface CountryDoc {
  _id: string;
  name: string;
  countryCode: string;
  isoCode: string;
  currency: string;
  currencyCode: string;
  flag: string;
  isActive: boolean;
}

interface UniDoc {
  _id: string;
  name: string;
  countryId?: string;
  countryName: string;
  city: string;
  logoUrl?: string;
  website?: string;
  contactDetails?: string;
  partnershipStatus: "Official Contractor" | "Exclusive" | "Direct Partner" | "Active" | "Paused" | "Other";
  internalNotes?: string;
  isActive: boolean;
}

interface CourseDoc {
  _id: string;
  courseName: string;
  courseCode: string;
  countryName: string;
  universityId?: string;
  universityName: string;
  durationYears: number;
  teachingLanguage: string;
  isActive: boolean;
}

export default function AdminPortalMasterPage() {
  const [tab, setTab] = useState<"countries" | "universities" | "courses">("countries");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [countries, setCountries] = useState<CountryDoc[]>([]);
  const [universities, setUniversities] = useState<UniDoc[]>([]);
  const [courses, setCourses] = useState<CourseDoc[]>([]);

  // Country Form
  const [editCountryId, setEditCountryId] = useState<string | null>(null);
  const [countryForm, setCountryForm] = useState({
    name: "",
    countryCode: "",
    isoCode: "",
    currency: "US Dollar",
    currencyCode: "USD",
    flag: "🌐",
    isActive: true,
  });

  // University Form
  const [editUniId, setEditUniId] = useState<string | null>(null);
  const [uploadingLogoKey, setUploadingLogoKey] = useState<string | null>(null);
  const [uniForm, setUniForm] = useState({
    name: "",
    countryName: "",
    city: "",
    logoUrl: "",
    website: "",
    contactDetails: "",
    partnershipStatus: "Official Contractor" as UniDoc["partnershipStatus"],
    internalNotes: "",
    isActive: true,
  });

  const handleLogoUpload = async (file: File, targetUni?: UniDoc) => {
    const key = targetUni ? targetUni._id : "form";
    setUploadingLogoKey(key);
    try {
      const fd = new FormData();
      fd.append("files", file);
      fd.append("folder", "university_logos");
      fd.append("convertToWebp", "true");
      fd.append("persistInDb", "true");
      fd.append("quality", "85");
      fd.append("maxWidth", "400");

      const res = await fetch("/api/media", { method: "POST", body: fd });
      const data = await res.json();
      const uploadedUrl = data.uploaded?.[0]?.url;
      if (!data.success || !uploadedUrl) {
        notify(data.error || "Logo upload failed", "err");
        return;
      }

      if (targetUni) {
        await saveEntity("university", targetUni._id, { logoUrl: uploadedUrl }, () => {});
        notify(`Logo updated for ${targetUni.name}!`);
      } else {
        setUniForm((prev) => ({ ...prev, logoUrl: uploadedUrl }));
        notify("University logo uploaded (WebP)!");
      }
    } catch {
      notify("Error uploading university logo", "err");
    } finally {
      setUploadingLogoKey(null);
    }
  };

  // Course Form
  const [editCourseId, setEditCourseId] = useState<string | null>(null);
  const [courseForm, setCourseForm] = useState({
    courseName: "MBBS (General Medicine - MD Physician)",
    courseCode: "MBBS-6Y",
    countryName: "",
    universityName: "",
    durationYears: 6,
    teachingLanguage: "English",
    isActive: true,
  });

  const notify = (text: string, type: "ok" | "err" = "ok") => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const loadMaster = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/portal/master", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setCountries(data.countries || []);
        setUniversities(data.universities || []);
        setCourses(data.courses || []);
        if (!uniForm.countryName && data.countries?.[0]?.name) {
          setUniForm((p) => ({ ...p, countryName: data.countries[0].name }));
        }
        if (!courseForm.countryName && data.countries?.[0]?.name) {
          const firstC = data.countries[0].name;
          const firstU = (data.universities || []).find((u: UniDoc) => u.countryName === firstC)?.name || "";
          setCourseForm((p) => ({ ...p, countryName: firstC, universityName: firstU }));
        }
      }
    } catch {
      notify("Failed to load Portal Master Data", "err");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMaster();
  }, []);

  const filteredUnisForCourse = useMemo(() => {
    if (!courseForm.countryName) return universities;
    return universities.filter((u) => u.countryName === courseForm.countryName);
  }, [universities, courseForm.countryName]);

  const saveEntity = async (
    entity: "country" | "university" | "course",
    id: string | null,
    data: Record<string, unknown>,
    onDone: () => void
  ) => {
    try {
      const res = await fetch("/api/portal/master", {
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(id ? { entity, id, data } : { entity, data }),
      });
      const json = await res.json();
      if (!json.success) {
        notify(json.error || "Save failed", "err");
        return;
      }
      notify(`${entity.toUpperCase()} ${id ? "updated" : "added"} successfully!`);
      onDone();
      await loadMaster();
    } catch {
      notify("Network error saving record", "err");
    }
  };

  const toggleActive = async (entity: "country" | "university" | "course", id: string, current: boolean) => {
    await saveEntity(entity, id, { isActive: !current }, () => {});
  };

  const deleteEntity = async (entity: "country" | "university" | "course", id: string, label: string) => {
    if (!window.confirm(`Delete ${entity} "${label}" from Student Portal Master?`)) return;
    try {
      const res = await fetch(`/api/portal/master?entity=${entity}&id=${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        notify(`Deleted ${label}`);
        await loadMaster();
      }
    } catch {
      notify("Delete failed", "err");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/80 p-3 sm:p-6 lg:p-8 overflow-x-hidden">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg border text-xs sm:text-sm font-semibold ${
            toast.type === "ok"
              ? "bg-emerald-950 text-emerald-50 border-emerald-700"
              : "bg-rose-950 text-rose-50 border-rose-700"
          }`}
        >
          {toast.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold uppercase tracking-wider mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Student Portal Master (Separate from Public Website CMS)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Admissions Master: Countries, Universities &amp; Courses
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Add unlimited countries, universities &amp; courses exclusively for Student Registration and Year-Wise Fee Structures — does not affect your public website CMS.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadMaster}
              className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <Link
              href="/admin/fee-structures"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#002147] text-white text-xs font-bold"
            >
              <span>Next: Fee Structures</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
          {[
            { id: "countries" as const, label: `Countries (${countries.length})`, icon: Globe2 },
            { id: "universities" as const, label: `Universities (${universities.length})`, icon: Building2 },
            { id: "courses" as const, label: `Courses (${courses.length})`, icon: GraduationCap },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer ${
                  tab === t.id
                    ? "bg-[#002147] text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#002147]" />
          </div>
        ) : (
          <>
            {/* TAB 1: COUNTRIES */}
            {tab === "countries" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveEntity("country", editCountryId, countryForm, () => {
                      setEditCountryId(null);
                      setCountryForm({
                        name: "",
                        countryCode: "",
                        isoCode: "",
                        currency: "US Dollar",
                        currencyCode: "USD",
                        flag: "🌐",
                        isActive: true,
                      });
                    });
                  }}
                  className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3.5 h-fit text-xs"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900">
                      {editCountryId ? "Edit Portal Country" : "Add Portal Country"}
                    </h2>
                    {editCountryId && (
                      <button
                        type="button"
                        onClick={() => setEditCountryId(null)}
                        className="text-rose-600 font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Country Name *</label>
                    <input
                      required
                      value={countryForm.name}
                      onChange={(e) => setCountryForm({ ...countryForm, name: e.target.value })}
                      placeholder="e.g. Uzbekistan"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Code</label>
                      <input
                        value={countryForm.countryCode}
                        onChange={(e) => setCountryForm({ ...countryForm, countryCode: e.target.value })}
                        placeholder="+998"
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-200"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">ISO</label>
                      <input
                        value={countryForm.isoCode}
                        onChange={(e) => setCountryForm({ ...countryForm, isoCode: e.target.value })}
                        placeholder="UZ"
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-200 uppercase"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Flag</label>
                      <input
                        value={countryForm.flag}
                        onChange={(e) => setCountryForm({ ...countryForm, flag: e.target.value })}
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-200"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Currency</label>
                      <input
                        value={countryForm.currency}
                        onChange={(e) => setCountryForm({ ...countryForm, currency: e.target.value })}
                        placeholder="US Dollar"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Currency Code</label>
                      <input
                        value={countryForm.currencyCode}
                        onChange={(e) => setCountryForm({ ...countryForm, currencyCode: e.target.value })}
                        placeholder="USD"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 uppercase"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#002147] text-white font-bold cursor-pointer"
                  >
                    {editCountryId ? "Save Country" : "Add Country"}
                  </button>
                </form>

                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                        <th className="py-3 px-4">Country</th>
                        <th className="py-3 px-4">Code / ISO</th>
                        <th className="py-3 px-4">Currency</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {countries.map((c) => (
                        <tr key={c._id}>
                          <td className="py-3 px-4 font-bold text-slate-900">
                            {c.flag} {c.name}
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-600">
                            {c.countryCode} / {c.isoCode}
                          </td>
                          <td className="py-3 px-4 text-slate-700">
                            {c.currency} ({c.currencyCode})
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                c.isActive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                              }`}
                            >
                              {c.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right space-x-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditCountryId(c._id);
                                setCountryForm({
                                  name: c.name,
                                  countryCode: c.countryCode || "",
                                  isoCode: c.isoCode || "",
                                  currency: c.currency || "US Dollar",
                                  currencyCode: c.currencyCode || "USD",
                                  flag: c.flag || "🌐",
                                  isActive: c.isActive,
                                });
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-semibold cursor-pointer"
                            >
                              <Edit2 className="w-3 h-3" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleActive("country", c._id, c.isActive)}
                              className="p-1.5 rounded-lg bg-slate-100 text-slate-700 cursor-pointer"
                              title="Toggle Active"
                            >
                              <Power className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteEntity("country", c._id, c.name)}
                              className="p-1.5 rounded-lg bg-rose-50 text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 2: UNIVERSITIES */}
            {tab === "universities" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const matchedC = countries.find((c) => c.name === uniForm.countryName);
                    saveEntity(
                      "university",
                      editUniId,
                      { ...uniForm, countryId: matchedC?._id || null },
                      () => {
                        setEditUniId(null);
                        setUniForm({
                          name: "",
                          countryName: countries[0]?.name || "",
                          city: "",
                          logoUrl: "",
                          website: "",
                          contactDetails: "",
                          partnershipStatus: "Official Contractor",
                          internalNotes: "",
                          isActive: true,
                        });
                      }
                    );
                  }}
                  className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3.5 h-fit text-xs"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900">
                      {editUniId ? "Edit Portal University" : "Add Portal University"}
                    </h2>
                    {editUniId && (
                      <button
                        type="button"
                        onClick={() => setEditUniId(null)}
                        className="text-rose-600 font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Country *</label>
                    <select
                      required
                      value={uniForm.countryName}
                      onChange={(e) => setUniForm({ ...uniForm, countryName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                    >
                      <option value="">Select Country</option>
                      {countries.map((c) => (
                        <option key={c._id} value={c.name}>
                          {c.flag} {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">University Name *</label>
                    <input
                      required
                      value={uniForm.name}
                      onChange={(e) => setUniForm({ ...uniForm, name: e.target.value })}
                      placeholder="e.g. Samarkand State Medical University"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">City</label>
                      <input
                        value={uniForm.city}
                        onChange={(e) => setUniForm({ ...uniForm, city: e.target.value })}
                        placeholder="Samarkand"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Partnership</label>
                      <select
                        value={uniForm.partnershipStatus}
                        onChange={(e) =>
                          setUniForm({
                            ...uniForm,
                            partnershipStatus: e.target.value as UniDoc["partnershipStatus"],
                          })
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white"
                      >
                        <option value="Official Contractor">Official Contractor</option>
                        <option value="Exclusive">Exclusive</option>
                        <option value="Direct Partner">Direct Partner</option>
                        <option value="Active">Active</option>
                        <option value="Paused">Paused</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      University Logo (Displayed on Admission Letters)
                    </label>
                    <div className="flex items-center gap-2.5">
                      <div className="w-11 h-11 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
                        {uniForm.logoUrl ? (
                          <img
                            src={uniForm.logoUrl}
                            alt="University Logo"
                            className="w-full h-full object-contain p-1"
                          />
                        ) : (
                          <Building2 className="w-5 h-5 text-slate-300" />
                        )}
                      </div>
                      <input
                        value={uniForm.logoUrl}
                        onChange={(e) => setUniForm({ ...uniForm, logoUrl: e.target.value })}
                        placeholder="/uploads/university_logos/..."
                        className="flex-1 min-w-0 px-2.5 py-2 rounded-xl border border-slate-200"
                      />
                      <label className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer shrink-0">
                        {uploadingLogoKey === "form" ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploadingLogoKey === "form"}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleLogoUpload(f);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Website / Contact</label>
                    <input
                      value={uniForm.website}
                      onChange={(e) => setUniForm({ ...uniForm, website: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#002147] text-white font-bold cursor-pointer"
                  >
                    {editUniId ? "Save University" : "Add University"}
                  </button>
                </form>

                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                        <th className="py-3 px-4">University</th>
                        <th className="py-3 px-4">Country &amp; City</th>
                        <th className="py-3 px-4">Partnership</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {universities.map((u) => (
                        <tr key={u._id}>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              <div className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center overflow-hidden shrink-0">
                                {u.logoUrl ? (
                                  <img
                                    src={u.logoUrl}
                                    alt={u.name}
                                    className="w-full h-full object-contain p-0.5"
                                  />
                                ) : (
                                  <span className="text-[10px] font-bold text-slate-400">
                                    {u.name.slice(0, 2).toUpperCase()}
                                  </span>
                                )}
                              </div>
                              <span className="font-bold text-slate-900">{u.name}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-600">
                            {u.countryName} {u.city ? `• ${u.city}` : ""}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                u.partnershipStatus === "Exclusive"
                                  ? "bg-amber-50 text-amber-800 border border-amber-200"
                                  : u.partnershipStatus === "Other"
                                    ? "bg-slate-100 text-slate-700"
                                    : u.partnershipStatus === "Paused"
                                      ? "bg-rose-50 text-rose-700"
                                      : "bg-blue-50 text-blue-700"
                              }`}
                            >
                              {u.partnershipStatus}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                            <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold cursor-pointer">
                              {uploadingLogoKey === u._id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Upload className="w-3 h-3" />
                              )}
                              <span>Logo</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                disabled={uploadingLogoKey === u._id}
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) handleLogoUpload(f, u);
                                  e.target.value = "";
                                }}
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setEditUniId(u._id);
                                setUniForm({
                                  name: u.name,
                                  countryName: u.countryName,
                                  city: u.city || "",
                                  logoUrl: u.logoUrl || "",
                                  website: u.website || "",
                                  contactDetails: u.contactDetails || "",
                                  partnershipStatus: u.partnershipStatus,
                                  internalNotes: u.internalNotes || "",
                                  isActive: u.isActive,
                                });
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-semibold cursor-pointer"
                            >
                              <Edit2 className="w-3 h-3" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteEntity("university", u._id, u.name)}
                              className="p-1.5 rounded-lg bg-rose-50 text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 3: COURSES */}
            {tab === "courses" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const matchedU = universities.find((u) => u.name === courseForm.universityName);
                    saveEntity(
                      "course",
                      editCourseId,
                      { ...courseForm, universityId: matchedU?._id || null },
                      () => {
                        setEditCourseId(null);
                        setCourseForm({
                          courseName: "MBBS (General Medicine - MD Physician)",
                          courseCode: "MBBS-6Y",
                          countryName: countries[0]?.name || "",
                          universityName: universities[0]?.name || "",
                          durationYears: 6,
                          teachingLanguage: "English",
                          isActive: true,
                        });
                      }
                    );
                  }}
                  className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3.5 h-fit text-xs"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900">
                      {editCourseId ? "Edit Portal Course" : "Add Portal Course"}
                    </h2>
                    {editCourseId && (
                      <button
                        type="button"
                        onClick={() => setEditCourseId(null)}
                        className="text-rose-600 font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Country *</label>
                    <select
                      required
                      value={courseForm.countryName}
                      onChange={(e) => {
                        const nextC = e.target.value;
                        const firstU = universities.find((u) => u.countryName === nextC)?.name || "";
                        setCourseForm({ ...courseForm, countryName: nextC, universityName: firstU });
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                    >
                      <option value="">Select Country</option>
                      {countries.map((c) => (
                        <option key={c._id} value={c.name}>
                          {c.flag} {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">University *</label>
                    <select
                      required
                      value={courseForm.universityName}
                      onChange={(e) => setCourseForm({ ...courseForm, universityName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                    >
                      <option value="">Select University</option>
                      {filteredUnisForCourse.map((u) => (
                        <option key={u._id} value={u.name}>
                          {u.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Course Name *</label>
                    <input
                      required
                      value={courseForm.courseName}
                      onChange={(e) => setCourseForm({ ...courseForm, courseName: e.target.value })}
                      placeholder="MBBS / BDS / Nursing"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Code</label>
                      <input
                        value={courseForm.courseCode}
                        onChange={(e) => setCourseForm({ ...courseForm, courseCode: e.target.value })}
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-200 uppercase"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Years *</label>
                      <input
                        type="number"
                        min={1}
                        max={8}
                        value={courseForm.durationYears}
                        onChange={(e) =>
                          setCourseForm({ ...courseForm, durationYears: Number(e.target.value || 6) })
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-200"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Language</label>
                      <input
                        value={courseForm.teachingLanguage}
                        onChange={(e) => setCourseForm({ ...courseForm, teachingLanguage: e.target.value })}
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-200"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#002147] text-white font-bold cursor-pointer"
                  >
                    {editCourseId ? "Save Course" : "Add Course"}
                  </button>
                </form>

                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                        <th className="py-3 px-4">Course</th>
                        <th className="py-3 px-4">University</th>
                        <th className="py-3 px-4">Duration</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {courses.map((cr) => (
                        <tr key={cr._id}>
                          <td className="py-3 px-4 font-bold text-slate-900">
                            {cr.courseName}{" "}
                            <span className="font-mono text-[10px] text-slate-400">({cr.courseCode})</span>
                          </td>
                          <td className="py-3 px-4 text-slate-600">
                            {cr.universityName}
                            <p className="text-[10px] text-slate-400">{cr.countryName}</p>
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-800">
                            {cr.durationYears} Years ({cr.teachingLanguage})
                          </td>
                          <td className="py-3 px-4 text-right space-x-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditCourseId(cr._id);
                                setCourseForm({
                                  courseName: cr.courseName,
                                  courseCode: cr.courseCode,
                                  countryName: cr.countryName,
                                  universityName: cr.universityName,
                                  durationYears: cr.durationYears,
                                  teachingLanguage: cr.teachingLanguage,
                                  isActive: cr.isActive,
                                });
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-semibold cursor-pointer"
                            >
                              <Edit2 className="w-3 h-3" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteEntity("course", cr._id, cr.courseName)}
                              className="p-1.5 rounded-lg bg-rose-50 text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
