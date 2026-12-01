"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Briefcase,
  Plus,
  Edit2,
  Trash2,
  Loader2,
  ExternalLink,
  CheckCircle2,
  X,
  MapPin,
  Users,
} from "lucide-react";

interface CareerJobItem {
  _id: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  experience: string;
  salaryRange?: string;
  summary: string;
  responsibilities?: string[];
  requirements?: string[];
  isActive?: boolean;
}

const EMPTY_FORM = {
  title: "",
  department: "Admissions & Counselling",
  location: "Guwahati, Assam",
  employmentType: "Full-Time",
  experience: "1 – 4 Years",
  salaryRange: "Competitive + Incentives",
  summary: "",
  responsibilitiesText: "",
  requirementsText: "",
  isActive: true,
};

export default function AdminCareersPage() {
  const [jobs, setJobs] = useState<CareerJobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadJobs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/careers", { cache: "no-store" });
      const data = await res.json();
      if (data.success) setJobs(data.jobs || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (job: CareerJobItem) => {
    setEditingId(job._id);
    setForm({
      title: job.title || "",
      department: job.department || "Admissions & Counselling",
      location: job.location || "Guwahati, Assam",
      employmentType: job.employmentType || "Full-Time",
      experience: job.experience || "1 – 4 Years",
      salaryRange: job.salaryRange || "Competitive + Incentives",
      summary: job.summary || "",
      responsibilitiesText: (job.responsibilities || []).join("\n"),
      requirementsText: (job.requirements || []).join("\n"),
      isActive: job.isActive !== false,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        department: form.department,
        location: form.location,
        employmentType: form.employmentType,
        experience: form.experience,
        salaryRange: form.salaryRange,
        summary: form.summary,
        responsibilities: form.responsibilitiesText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        requirements: form.requirementsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        isActive: form.isActive,
      };

      const res = await fetch("/api/careers", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingId ? { _id: editingId, ...payload } : payload),
      });

      if (res.ok) {
        notify(editingId ? "Job opening updated live!" : "New job opening published live!");
        setModalOpen(false);
        setEditingId(null);
        await loadJobs();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this career opening?")) return;
    const res = await fetch(`/api/careers?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Job opening deleted!");
      await loadJobs();
    }
  };

  const toggleActive = async (job: CareerJobItem) => {
    const res = await fetch("/api/careers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ _id: job._id, isActive: job.isActive === false }),
    });
    if (res.ok) {
      notify(job.isActive === false ? "Job activated!" : "Job hidden from public page!");
      await loadJobs();
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2.5">
            <Briefcase className="w-6 h-6 text-[#002147]" />
            <span>Careers &amp; Job Openings Manager</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Publish, edit, pause, or delete open roles displayed live on the /career page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/career"
            target="_blank"
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <span>View Live /career</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={openAdd}
            className="px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Job Opening</span>
          </button>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#002147] flex items-center justify-center">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Job Openings</p>
            <p className="text-xl font-black text-slate-900">{jobs.length}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Active &amp; Hiring</p>
            <p className="text-xl font-black text-slate-900">
              {jobs.filter((j) => j.isActive !== false).length}
            </p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">Applications</p>
              <p className="text-xs font-bold text-slate-800">Saved in Leads CRM</p>
            </div>
          </div>
          <Link
            href="/admin/leads"
            className="text-xs font-bold text-[#1e3e8a] hover:underline shrink-0"
          >
            View →
          </Link>
        </div>
      </div>

      {/* Jobs List */}
      {loading ? (
        <div className="bg-white p-14 rounded-2xl border border-slate-200 text-center">
          <Loader2 className="w-7 h-7 animate-spin mx-auto text-[#002147]" />
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-white p-14 rounded-2xl border border-slate-200 text-center space-y-3">
          <Briefcase className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-800">No Career Openings Yet</p>
          <button
            type="button"
            onClick={openAdd}
            className="px-4 py-2 rounded-xl bg-[#002147] text-white text-xs font-bold cursor-pointer"
          >
            + Add First Job Opening
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <div
              key={job._id}
              className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 shadow-2xs hover:shadow-md transition-all"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                    {job.department}
                  </span>
                  <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {job.employmentType}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleActive(job)}
                    className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full cursor-pointer border ${
                      job.isActive !== false
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-100 text-slate-500 border-slate-200"
                    }`}
                  >
                    {job.isActive !== false ? "Active" : "Paused"}
                  </button>
                </div>
                <h3 className="text-base font-bold text-slate-900">{job.title}</h3>
                <p className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {job.location}
                  </span>
                  <span>•</span>
                  <span>Exp: {job.experience}</span>
                  {job.salaryRange && (
                    <>
                      <span>•</span>
                      <span className="font-semibold text-emerald-700">{job.salaryRange}</span>
                    </>
                  )}
                </p>
                {job.summary && (
                  <p className="text-xs text-slate-600 line-clamp-2 pt-1">{job.summary}</p>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(job)}
                  title="Edit Job"
                  className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-[#002147] border border-slate-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(job._id)}
                  title="Delete Job"
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto"
          onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[92dvh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">
                {editingId ? "Edit Career Opening" : "Add New Career Opening"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3.5 overflow-y-auto text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Job Title *</label>
                <input
                  required
                  placeholder="e.g. Senior MBBS Abroad Counsellor"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Department</label>
                  <input
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Location</label>
                  <input
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Employment Type</label>
                  <input
                    value={form.employmentType}
                    onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Experience</label>
                  <input
                    value={form.experience}
                    onChange={(e) => setForm({ ...form, experience: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Salary Range</label>
                  <input
                    value={form.salaryRange}
                    onChange={(e) => setForm({ ...form, salaryRange: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Role Summary</label>
                <textarea
                  rows={2}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Key Responsibilities (one per line)
                </label>
                <textarea
                  rows={3}
                  value={form.responsibilitiesText}
                  onChange={(e) => setForm({ ...form, responsibilitiesText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Requirements (one per line)
                </label>
                <textarea
                  rows={2}
                  value={form.requirementsText}
                  onChange={(e) => setForm({ ...form, requirementsText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingId ? "Update Opening" : "Publish Opening"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
