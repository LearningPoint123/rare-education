"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  BookOpen,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Edit3,
  Trash2,
  GraduationCap,
  Building2,
  Clock,
  DollarSign,
  Loader2,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  X,
  Save,
} from "lucide-react";

interface CourseItem {
  _id: string;
  courseName: string;
  courseCode: string;
  degreeLevel: "Undergraduate" | "Postgraduate" | "Doctorate" | "Diploma";
  duration: string;
  studyMode: string;
  status: number; // 1 = Active, 0 = Inactive
  tuitionFeeUSD?: number;
  tuitionFeeINR?: number;
  description?: string;
  enrolledCount?: number;
}

interface CourseStats {
  total: number;
  active: number;
  ug: number;
  pg: number;
}

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [stats, setStats] = useState<CourseStats>({ total: 0, active: 0, ug: 0, pg: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("All");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<CourseItem | null>(null);

  // Form State
  const [courseName, setCourseName] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [degreeLevel, setDegreeLevel] = useState<"Undergraduate" | "Postgraduate" | "Doctorate" | "Diploma">("Undergraduate");
  const [duration, setDuration] = useState("5.8 Years (NMC Compliant)");
  const [studyMode, setStudyMode] = useState("Full-Time (English Medium)");
  const [tuitionFeeUSD, setTuitionFeeUSD] = useState(3400);
  const [tuitionFeeINR, setTuitionFeeINR] = useState(285000);
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState(1);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const loadCourses = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (levelFilter && levelFilter !== "All") params.set("level", levelFilter);

      const res = await fetch(`/api/admin/courses?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setCourses(data.data || []);
        if (data.stats) setStats(data.stats);
      }
    } catch (err) {
      console.error("Error loading courses:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, [levelFilter]);

  const openCreateModal = () => {
    setEditingCourse(null);
    setCourseName("");
    setCourseCode("");
    setDegreeLevel("Undergraduate");
    setDuration("5.8 Years (NMC Compliant)");
    setStudyMode("Full-Time (English Medium)");
    setTuitionFeeUSD(3400);
    setTuitionFeeINR(285000);
    setDescription("");
    setStatus(1);
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (c: CourseItem) => {
    setEditingCourse(c);
    setCourseName(c.courseName);
    setCourseCode(c.courseCode);
    setDegreeLevel(c.degreeLevel);
    setDuration(c.duration);
    setStudyMode(c.studyMode);
    setTuitionFeeUSD(c.tuitionFeeUSD || 3400);
    setTuitionFeeINR(c.tuitionFeeINR || 285000);
    setDescription(c.description || "");
    setStatus(c.status);
    setFormError("");
    setIsModalOpen(true);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);

    try {
      if (editingCourse) {
        // PUT
        const res = await fetch("/api/admin/courses", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: editingCourse._id,
            courseName,
            courseCode,
            degreeLevel,
            duration,
            studyMode,
            tuitionFeeUSD: Number(tuitionFeeUSD),
            tuitionFeeINR: Number(tuitionFeeINR),
            description,
            status,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to update course.");
        }
      } else {
        // POST
        const res = await fetch("/api/admin/courses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            courseName,
            courseCode,
            degreeLevel,
            duration,
            studyMode,
            tuitionFeeUSD: Number(tuitionFeeUSD),
            tuitionFeeINR: Number(tuitionFeeINR),
            description,
            status,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to create course.");
        }
      }

      setIsModalOpen(false);
      loadCourses();
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Error saving program.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (id: string) => {
    try {
      const res = await fetch("/api/admin/courses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        loadCourses();
      }
    } catch (err) {
      console.error("Toggle error:", err);
    }
  };

  const handleDeleteCourse = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete curriculum program "${name}"?`)) return;
    try {
      const res = await fetch(`/api/admin/courses?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        loadCourses();
      } else {
        alert(data.error || "Failed to delete course.");
      }
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200">
              Curriculum &amp; Program Registry
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs text-slate-500 font-mono">NMC / WHO Gazette Standards</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1">
            Global Medical Academic Programs
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure centralized medical degrees, licensing durations, and tuition structures recognized across all abroad campuses.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/universities"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
          >
            <Building2 className="w-4 h-4 text-emerald-600" />
            <span>Campus Allocations</span>
          </Link>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white font-extrabold text-xs shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#ffdf00]" />
            <span>Add Academic Program</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase">Total Curricula</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{stats.total}</div>
          <p className="text-[11px] text-slate-500 mt-0.5">Medical &amp; allied programs</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase">Active Programs</span>
          <div className="text-2xl font-black text-emerald-700 mt-1">{stats.active}</div>
          <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Available for admissions</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase">Undergraduate (MBBS/MD)</span>
          <div className="text-2xl font-black text-blue-700 mt-1">{stats.ug}</div>
          <p className="text-[11px] text-slate-500 mt-0.5">Primary medical degrees</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase">Postgraduate / Residencies</span>
          <div className="text-2xl font-black text-purple-700 mt-1">{stats.pg}</div>
          <p className="text-[11px] text-slate-500 mt-0.5">Clinical specializations</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadCourses()}
              placeholder="Search program, code (e.g. MBBS, MD)..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white text-xs"
            />
          </div>
          <button
            onClick={loadCourses}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 cursor-pointer"
          >
            Search
          </button>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <span className="text-slate-500 font-bold text-[11px]">Degree Level:</span>
          {["All", "Undergraduate", "Postgraduate"].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setLevelFilter(lvl)}
              className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer transition-colors ${
                levelFilter === lvl
                  ? "bg-[#002147] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Programs List Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Program Name &amp; Code</th>
                <th className="py-3 px-4">Degree Level</th>
                <th className="py-3 px-4">Duration &amp; Mode</th>
                <th className="py-3 px-4">Standard Tuition Fee</th>
                <th className="py-3 px-4 text-center">Enrolled Students</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={7} className="py-12 text-center text-slate-400">Loading academic programs...</td></tr>
              ) : courses.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-slate-400">No courses registered.</td></tr>
              ) : (
                courses.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                          {c.courseCode}
                        </span>
                        <p className="font-bold text-slate-900 text-xs sm:text-sm">{c.courseName}</p>
                      </div>
                      {c.description && (
                        <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">{c.description}</p>
                      )}
                    </td>

                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        {c.degreeLevel}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900">{c.duration}</p>
                      <p className="text-[10px] text-slate-500">{c.studyMode}</p>
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-extrabold text-slate-900">₹{(c.tuitionFeeINR || 0).toLocaleString()} / yr</p>
                      <p className="text-[10px] text-slate-500 font-mono">${c.tuitionFeeUSD || 0} USD</p>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-slate-100 text-slate-800">
                        <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                        <span>{c.enrolledCount || 0}</span>
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(c._id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${
                          c.status === 1
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200"
                        }`}
                      >
                        {c.status === 1 ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3 text-slate-400" />
                            <span>Inactive</span>
                          </>
                        )}
                      </button>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(c)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer"
                          title="Edit Program"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteCourse(c._id, c.courseName)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Delete Program"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Program Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 my-8">
            <div className="bg-[#002147] text-white p-5 flex items-center justify-between border-b border-sky-400/20">
              <div className="flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-[#ffdf00]" />
                <h3 className="text-base font-black">
                  {editingCourse ? "Edit Academic Program" : "Add New Medical Academic Program"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-white/70 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCourse} className="p-6 space-y-4 text-xs font-sans text-slate-800">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                  {formError}
                </div>
              )}

              <div className="space-y-1">
                <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                  Program Full Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  placeholder="e.g. Bachelor of Medicine and Bachelor of Surgery (MBBS)"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-slate-900 font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                    Unique Code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value.toUpperCase())}
                    placeholder="e.g. MBBS / MD"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white font-mono font-bold text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                    Degree Level
                  </label>
                  <select
                    value={degreeLevel}
                    onChange={(e) => setDegreeLevel(e.target.value as any)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-slate-900 font-semibold"
                  >
                    <option value="Undergraduate">Undergraduate</option>
                    <option value="Postgraduate">Postgraduate</option>
                    <option value="Doctorate">Doctorate</option>
                    <option value="Diploma">Diploma</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                    Duration
                  </label>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="e.g. 5.8 Years (NMC Compliant)"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                    Instruction Medium
                  </label>
                  <input
                    type="text"
                    value={studyMode}
                    onChange={(e) => setStudyMode(e.target.value)}
                    placeholder="e.g. Full-Time (English Medium)"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                    Tuition Fee (INR / yr)
                  </label>
                  <input
                    type="number"
                    value={tuitionFeeINR}
                    onChange={(e) => setTuitionFeeINR(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white font-mono text-slate-900 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                    Tuition Fee (USD / yr)
                  </label>
                  <input
                    type="number"
                    value={tuitionFeeUSD}
                    onChange={(e) => setTuitionFeeUSD(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white font-mono text-slate-900 font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                  Curriculum Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Full English medium general medicine curriculum recognized by WHO, WFME, and NMC."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-slate-900"
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white font-extrabold shadow-md transition-all cursor-pointer flex items-center space-x-2 disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#ffdf00]" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 text-[#ffdf00]" />
                      <span>{editingCourse ? "Update Program" : "Create Academic Program"}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
