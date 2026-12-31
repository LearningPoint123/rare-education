"use client";

import { useState } from "react";
import {
  X,
  ZoomIn,
  MapPin,
  Briefcase,
  CheckCircle2,
  Send,
  Loader2,
  Search,
  ChevronDown,
} from "lucide-react";

/* =========================================================
   1. INTERACTIVE GALLERY GRID + LIGHTBOX
   ========================================================= */
export interface GalleryItemView {
  _id?: string;
  title: string;
  category: string;
  country: string;
  caption?: string;
  imageUrl: string;
}

export function GalleryClientView({ items }: { items: GalleryItemView[] }) {
  const categories = ["All", ...Array.from(new Set(items.map((i) => i.category).filter(Boolean)))];
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedItem, setSelectedItem] = useState<GalleryItemView | null>(null);

  const filtered =
    activeCategory === "All" ? items : items.filter((i) => i.category === activeCategory);

  return (
    <div className="space-y-8">
      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeCategory === cat
                ? "bg-[#002147] text-white shadow-xs"
                : "bg-slate-100 hover:bg-slate-200 text-slate-700"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Photo Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((item, idx) => (
          <div
            key={item._id || idx}
            onClick={() => setSelectedItem(item)}
            className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl hover:border-blue-200 transition-all cursor-pointer flex flex-col"
          >
            <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.imageUrl}
                alt={item.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                <span className="opacity-0 group-hover:opacity-100 transition-opacity w-10 h-10 rounded-full bg-white/95 text-[#002147] flex items-center justify-center shadow-lg">
                  <ZoomIn className="w-5 h-5" />
                </span>
              </div>
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#002147]/90 text-white text-[10px] font-bold uppercase tracking-wider">
                {item.category}
              </span>
            </div>
            <div className="p-4 sm:p-5 space-y-1.5 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#002147] group-hover:text-[#1e3e8a] line-clamp-1">
                  {item.title}
                </h3>
                <span className="text-[10px] font-semibold text-slate-500 shrink-0 flex items-center gap-0.5">
                  <MapPin className="w-3 h-3" />
                  {item.country}
                </span>
              </div>
              {item.caption && (
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {item.caption}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              aria-label="Close lightbox"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/95 hover:bg-slate-100 text-slate-800 flex items-center justify-center shadow-md cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="bg-slate-950 flex items-center justify-center max-h-[72vh] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedItem.imageUrl}
                alt={selectedItem.title}
                loading="lazy"
                decoding="async"
                className="max-h-[72vh] w-auto object-contain"
              />
            </div>
            <div className="p-4 sm:p-5 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-base font-bold text-[#002147]">{selectedItem.title}</h4>
                <span className="text-xs font-semibold text-blue-800 bg-blue-50 px-2.5 py-0.5 rounded-full">
                  {selectedItem.category} • {selectedItem.country}
                </span>
              </div>
              {selectedItem.caption && (
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5">{selectedItem.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   2. INTERACTIVE CAREER JOBS + APPLY FORM
   ========================================================= */
export interface CareerJobView {
  _id?: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  experience: string;
  salaryRange?: string;
  summary: string;
  responsibilities?: string[];
  requirements?: string[];
}

export function CareerClientView({ jobs }: { jobs: CareerJobView[] }) {
  const [selectedJob, setSelectedJob] = useState<string>(jobs[0]?.title || "General Application");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [experienceNote, setExperienceNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!fullName.trim() || !phone.trim()) {
      setErrorMsg("Please enter your full name and phone number.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          city: city.trim(),
          state: city.trim() || "India",
          targetCountry: "Career Application",
          targetUniversity: selectedJob,
          notes: `[Career Application — ${selectedJob}]: ${experienceNote || "Submitted via /career page"}`,
          stage: "New Inquiry",
          counselor: "HR & Operations Desk",
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        error?: string;
      };
      if (!res.ok || !data.success) {
        throw new Error(
          data.error || "Unable to submit application right now. Please try again."
        );
      }
      setSubmitted(true);
      setFullName("");
      setPhone("");
      setEmail("");
      setCity("");
      setExperienceNote("");
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Network error while submitting application. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Open Roles List */}
      <div className="lg:col-span-7 space-y-5">
        {jobs.map((job, idx) => (
          <div
            key={job._id || idx}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md hover:border-blue-200 transition-all space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1e3e8a] border border-blue-200 text-[11px] font-bold">
                  <Briefcase className="w-3 h-3" />
                  <span>{job.department}</span>
                </span>
                <h3 className="font-tiempos text-xl sm:text-2xl text-[#002147] mt-2">
                  {job.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {job.location} • {job.employmentType} • Experience: {job.experience}
                </p>
              </div>
              {job.salaryRange && (
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                  {job.salaryRange}
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{job.summary}</p>

            {job.responsibilities && job.responsibilities.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Key Responsibilities:
                </p>
                <ul className="space-y-1">
                  {job.responsibilities.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedJob(job.title);
                  setSubmitted(false);
                  document.getElementById("career-apply-form")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-[#002147] text-[#1e3e8a] hover:text-white border border-blue-200 font-bold text-xs transition-colors cursor-pointer"
              >
                Apply for this Role →
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Right: Sticky Job Application Form */}
      <div
        id="career-apply-form"
        className="lg:col-span-5 lg:sticky lg:top-24 bg-white rounded-2xl border border-slate-200 shadow-lg p-6 sm:p-7 space-y-5"
      >
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
            Join Rare Education
          </span>
          <h3 className="font-tiempos text-2xl text-[#002147] mt-1">
            Apply Now
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Submit your details and our HR team will connect with you directly.
          </p>
        </div>

        {submitted ? (
          <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-2.5">
            <CheckCircle2 className="w-9 h-9 text-emerald-600 mx-auto" />
            <h4 className="text-sm font-bold text-emerald-900">Application Received!</h4>
            <p className="text-xs text-emerald-700">
              Thank you for applying for <strong>{selectedJob}</strong>. Our HR team will review your
              profile and contact you shortly.
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="text-xs font-bold text-emerald-800 hover:underline cursor-pointer"
            >
              Submit another application
            </button>
          </div>
        ) : (
          <form onSubmit={handleApply} className="space-y-3.5 text-xs">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {errorMsg}
              </div>
            )}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Position Applying For</label>
              <select
                value={selectedJob}
                onChange={(e) => setSelectedJob(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
              >
                {jobs.map((j) => (
                  <option key={j._id || j.title} value={j.title}>
                    {j.title}
                  </option>
                ))}
                <option value="General Application">General Application</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400/70 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Phone / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400/70 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400/70 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
                />
              </div>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Current City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Guwahati, New Delhi, Jaipur"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400/70 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Experience &amp; Brief Note</label>
              <textarea
                rows={3}
                value={experienceNote}
                onChange={(e) => setExperienceNote(e.target.value)}
                placeholder="Share your relevant experience, notice period, or portfolio/LinkedIn URL..."
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400/70 focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer disabled:opacity-60"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{submitting ? "Submitting..." : "Submit Application"}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   3. INTERACTIVE FAQ SEARCH & ACCORDION
   ========================================================= */
export interface FaqItemView {
  _id?: string;
  question: string;
  answer: string;
  category?: string;
}

export function FaqClientView({ faqs }: { faqs: FaqItemView[] }) {
  const [search, setSearch] = useState("");
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const filtered = faqs.filter((f) =>
    `${f.question} ${f.answer}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="relative max-w-xl">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search questions about NEET, NMC rules, fees, hostels, visa..."
          className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-hidden focus:ring-2 focus:ring-[#002147]"
        />
      </div>

      {/* Accordion List */}
      <div className="space-y-3">
        {filtered.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={faq._id || idx}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs transition-all"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
              >
                <span className="text-sm sm:text-base font-bold text-[#002147]">
                  {faq.question}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-[#002147]" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="text-sm text-slate-500 py-6">
            No matching questions found. Please contact our counselling desk directly.
          </p>
        )}
      </div>
    </div>
  );
}
