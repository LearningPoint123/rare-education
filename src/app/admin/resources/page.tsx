"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Calendar,
  Camera,
  Briefcase,
  Plus,
  Edit2,
  Trash2,
  Loader2,
  Upload,
  ExternalLink,
  CheckCircle2,
  X,
} from "lucide-react";

type ResourceTab = "events" | "gallery" | "careers";

export default function AdminResourcesPage() {
  const [tab, setTab] = useState<ResourceTab>("events");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [events, setEvents] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);

  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [eventForm, setEventForm] = useState({
    title: "",
    category: "Admission Seminar",
    date: "",
    time: "11:00 AM – 4:00 PM IST",
    location: "",
    mode: "In-Person",
    countryFocus: "Uzbekistan, Mongolia & Philippines",
    description: "",
    imageUrl: "/images/about-rare-education.webp",
    status: "Upcoming",
  });
  const [galleryForm, setGalleryForm] = useState({
    title: "",
    category: "Campus Life",
    country: "Uzbekistan",
    caption: "",
    imageUrl: "",
  });
  const [jobForm, setJobForm] = useState({
    title: "",
    department: "Admissions & Counselling",
    location: "Guwahati, Assam",
    employmentType: "Full-Time",
    experience: "1 – 4 Years",
    salaryRange: "Competitive + Incentives",
    summary: "",
    responsibilitiesText: "",
  });

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [evRes, galRes, jobRes] = await Promise.all([
        fetch("/api/events", { cache: "no-store" }),
        fetch("/api/gallery", { cache: "no-store" }),
        fetch("/api/careers", { cache: "no-store" }),
      ]);
      const [evData, galData, jobData] = await Promise.all([
        evRes.json(),
        galRes.json(),
        jobRes.json(),
      ]);
      if (evData.success) setEvents(evData.events || []);
      if (galData.success) setGallery(galData.items || []);
      if (jobData.success) setJobs(jobData.jobs || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleUploadImage = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "event" | "gallery"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", target === "event" ? "events" : "gallery");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.success) {
        const url = data.url || data.secure_url || "";
        if (target === "event") setEventForm((p) => ({ ...p, imageUrl: url }));
        else setGalleryForm((p) => ({ ...p, imageUrl: url }));
        notify("Image uploaded!");
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setEventForm({
      title: "",
      category: "Admission Seminar",
      date: "",
      time: "11:00 AM – 4:00 PM IST",
      location: "",
      mode: "In-Person",
      countryFocus: "Uzbekistan, Mongolia & Philippines",
      description: "",
      imageUrl: "/images/about-rare-education.webp",
      status: "Upcoming",
    });
    setGalleryForm({
      title: "",
      category: "Campus Life",
      country: "Uzbekistan",
      caption: "",
      imageUrl: "",
    });
    setJobForm({
      title: "",
      department: "Admissions & Counselling",
      location: "Guwahati, Assam",
      employmentType: "Full-Time",
      experience: "1 – 4 Years",
      salaryRange: "Competitive + Incentives",
      summary: "",
      responsibilitiesText: "",
    });
    setShowAdd(true);
  };

  const openEditEvent = (ev: any) => {
    setEditingId(ev._id);
    setEventForm({
      title: ev.title || "",
      category: ev.category || "Admission Seminar",
      date: ev.date || "",
      time: ev.time || "11:00 AM – 4:00 PM IST",
      location: ev.location || "",
      mode: ev.mode || "In-Person",
      countryFocus: ev.countryFocus || "Uzbekistan, Mongolia & Philippines",
      description: ev.description || "",
      imageUrl: ev.imageUrl || "/images/about-rare-education.webp",
      status: ev.status || "Upcoming",
    });
    setShowAdd(true);
  };

  const openEditGallery = (item: any) => {
    setEditingId(item._id);
    setGalleryForm({
      title: item.title || "",
      category: item.category || "Campus Life",
      country: item.country || "Uzbekistan",
      caption: item.caption || "",
      imageUrl: item.imageUrl || "",
    });
    setShowAdd(true);
  };

  const openEditJob = (job: any) => {
    setEditingId(job._id);
    setJobForm({
      title: job.title || "",
      department: job.department || "Admissions & Counselling",
      location: job.location || "Guwahati, Assam",
      employmentType: job.employmentType || "Full-Time",
      experience: job.experience || "1 – 4 Years",
      salaryRange: job.salaryRange || "Competitive + Incentives",
      summary: job.summary || "",
      responsibilitiesText: Array.isArray(job.responsibilities)
        ? job.responsibilities.join("\n")
        : "",
    });
    setShowAdd(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const method = editingId ? "PATCH" : "POST";
    try {
      if (tab === "events") {
        const res = await fetch("/api/events", {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editingId ? { _id: editingId, ...eventForm } : eventForm),
        });
        if (res.ok) {
          notify(editingId ? "Event updated & synced live!" : "Event added & published live!");
          setEditingId(null);
          setShowAdd(false);
          await loadAll();
        }
      } else if (tab === "gallery") {
        const res = await fetch("/api/gallery", {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editingId ? { _id: editingId, ...galleryForm } : galleryForm),
        });
        if (res.ok) {
          notify(editingId ? "Gallery photo updated & synced live!" : "Gallery photo added & published live!");
          setEditingId(null);
          setShowAdd(false);
          await loadAll();
        }
      } else {
        const responsibilities = jobForm.responsibilitiesText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
        const payload = {
          title: jobForm.title,
          department: jobForm.department,
          location: jobForm.location,
          employmentType: jobForm.employmentType,
          experience: jobForm.experience,
          salaryRange: jobForm.salaryRange,
          summary: jobForm.summary,
          responsibilities,
        };
        const res = await fetch("/api/careers", {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editingId ? { _id: editingId, ...payload } : payload),
        });
        if (res.ok) {
          notify(editingId ? "Career opening updated & synced live!" : "Career opening added & published live!");
          setEditingId(null);
          setShowAdd(false);
          await loadAll();
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (endpoint: string, id: string) => {
    if (!confirm("Delete this item?")) return;
    const res = await fetch(`${endpoint}?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Deleted successfully!");
      await loadAll();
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
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Events, Gallery &amp; Careers CMS
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage dynamic content for /events, /gallery, and /career pages directly from one place.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={tab === "events" ? "/events" : tab === "gallery" ? "/gallery" : "/career"}
            target="_blank"
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <span>View Live Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={openAddModal}
            className="px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>
              Add {tab === "events" ? "Event" : tab === "gallery" ? "Photo" : "Job Opening"}
            </span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "events", label: `Events (${events.length})`, icon: Calendar },
          { key: "gallery", label: `Gallery (${gallery.length})`, icon: Camera },
          { key: "careers", label: `Careers (${jobs.length})`, icon: Briefcase },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key as ResourceTab)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-all ${
                active
                  ? "bg-[#002147] text-white shadow-xs"
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* List */}
      {loading ? (
        <div className="bg-white p-14 rounded-2xl border border-slate-200 text-center">
          <Loader2 className="w-7 h-7 animate-spin mx-auto text-[#002147]" />
        </div>
      ) : tab === "events" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {events.map((ev) => (
            <div
              key={ev._id}
              className="bg-white rounded-2xl border border-slate-200 p-4 flex gap-4 items-start justify-between"
            >
              <div className="flex gap-3 min-w-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ev.imageUrl || "/images/campus.webp"}
                  alt={ev.title}
                  className="w-20 h-20 rounded-xl object-cover shrink-0 border border-slate-200"
                />
                <div className="min-w-0 space-y-1">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-800">
                    {ev.status} • {ev.date}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 line-clamp-2">{ev.title}</h3>
                  <p className="text-xs text-slate-500 truncate">{ev.location}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditEvent(ev)}
                  title="Edit Event"
                  className="p-2 rounded-lg text-slate-500 hover:text-[#002147] hover:bg-blue-50 cursor-pointer"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete("/api/events", ev._id)}
                  title="Delete Event"
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : tab === "gallery" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {gallery.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.imageUrl} alt={item.title} className="w-full h-40 object-cover" />
              <div className="p-4 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold text-blue-700 uppercase">
                    {item.category} • {item.country}
                  </p>
                  <h3 className="text-xs font-bold text-slate-900 truncate mt-0.5">{item.title}</h3>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditGallery(item)}
                    title="Edit Gallery Photo"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-[#002147] hover:bg-blue-50 cursor-pointer"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete("/api/gallery", item._id)}
                    title="Delete Gallery Photo"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <div
              key={job._id}
              className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start justify-between gap-4"
            >
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800">
                  {job.department} • {job.employmentType}
                </span>
                <h3 className="text-sm font-bold text-slate-900">{job.title}</h3>
                <p className="text-xs text-slate-500">
                  {job.location} • Exp: {job.experience} • {job.salaryRange}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditJob(job)}
                  title="Edit Career Opening"
                  className="p-2 rounded-lg text-slate-500 hover:text-[#002147] hover:bg-blue-50 cursor-pointer"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete("/api/careers", job._id)}
                  title="Delete Career Opening"
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showAdd && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto"
          onClick={(e) => e.target === e.currentTarget && setShowAdd(false)}
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90dvh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">
                {editingId ? "Edit" : "Add New"}{" "}
                {tab === "events" ? "Event" : tab === "gallery" ? "Gallery Photo" : "Career Opening"}
              </h3>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-5 space-y-3.5 overflow-y-auto text-xs">
              {tab === "events" ? (
                <>
                  <input
                    required
                    placeholder="Event Title *"
                    value={eventForm.title}
                    onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      required
                      placeholder="Date (e.g. 25 Dec 2026) *"
                      value={eventForm.date}
                      onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                    />
                    <input
                      placeholder="Time"
                      value={eventForm.time}
                      onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                    />
                  </div>
                  <input
                    required
                    placeholder="Location (e.g. Guwahati / Zoom Online) *"
                    value={eventForm.location}
                    onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                  />
                  <div className="flex gap-2">
                    <input
                      placeholder="Image URL"
                      value={eventForm.imageUrl}
                      onChange={(e) => setEventForm({ ...eventForm, imageUrl: e.target.value })}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                    />
                    <label className="px-3 py-2 rounded-xl bg-[#002147] text-white font-bold inline-flex items-center gap-1 cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploading ? "..." : "Upload"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleUploadImage(e, "event")}
                      />
                    </label>
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Event Description"
                    value={eventForm.description}
                    onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                  />
                </>
              ) : tab === "gallery" ? (
                <>
                  <input
                    required
                    placeholder="Photo Title *"
                    value={galleryForm.title}
                    onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      placeholder="Category (e.g. Campus Life)"
                      value={galleryForm.category}
                      onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                    />
                    <input
                      placeholder="Country (Uzbekistan / Mongolia / Philippines)"
                      value={galleryForm.country}
                      onChange={(e) => setGalleryForm({ ...galleryForm, country: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                    />
                  </div>
                  {galleryForm.imageUrl && (
                    <div className="rounded-xl overflow-hidden border border-slate-200 h-36 bg-slate-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={galleryForm.imageUrl}
                        alt="Gallery Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex gap-2">
                    <input
                      required
                      placeholder="Photo URL *"
                      value={galleryForm.imageUrl}
                      onChange={(e) => setGalleryForm({ ...galleryForm, imageUrl: e.target.value })}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                    />
                    <label className="px-3 py-2 rounded-xl bg-[#002147] text-white font-bold inline-flex items-center gap-1 cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploading ? "..." : "Upload"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleUploadImage(e, "gallery")}
                      />
                    </label>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Short Caption"
                    value={galleryForm.caption}
                    onChange={(e) => setGalleryForm({ ...galleryForm, caption: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                  />
                </>
              ) : (
                <>
                  <input
                    required
                    placeholder="Job Title *"
                    value={jobForm.title}
                    onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      placeholder="Department"
                      value={jobForm.department}
                      onChange={(e) => setJobForm({ ...jobForm, department: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                    />
                    <input
                      placeholder="Location"
                      value={jobForm.location}
                      onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      placeholder="Experience (e.g. 1-3 Years)"
                      value={jobForm.experience}
                      onChange={(e) => setJobForm({ ...jobForm, experience: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                    />
                    <input
                      placeholder="Salary Range"
                      value={jobForm.salaryRange}
                      onChange={(e) => setJobForm({ ...jobForm, salaryRange: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Role Summary"
                    value={jobForm.summary}
                    onChange={(e) => setJobForm({ ...jobForm, summary: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                  />
                  <textarea
                    rows={3}
                    placeholder="Key Responsibilities (one per line)"
                    value={jobForm.responsibilitiesText}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, responsibilitiesText: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                  />
                </>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save & Publish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
