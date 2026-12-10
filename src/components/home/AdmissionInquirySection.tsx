"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  Send,
  CheckCircle2,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { useSiteContact } from "@/hooks/useSiteContact";

export default function AdmissionInquirySection() {
  const { whatsappDigits } = useSiteContact();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState("Delhi NCR");
  const [city, setCity] = useState("");
  const [targetCountry, setTargetCountry] = useState("Uzbekistan");
  const [targetUniversity, setTargetUniversity] = useState("");
  const [neetScore, setNeetScore] = useState<number | "">("");
  const [passportStatus, setPassportStatus] = useState<"Available" | "Applied" | "Not Applied">("Available");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [countries, setCountries] = useState<string[]>([
    "Uzbekistan",
    "Mongolia",
    "Philippines",
  ]);

  useEffect(() => {
    fetch("/api/destinations")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.destinations) && data.destinations.length > 0) {
          const active = data.destinations
            .filter((d: { isActive?: boolean; country?: string }) => d.isActive !== false && d.country)
            .map((d: { country: string }) => d.country);
          if (active.length > 0) {
            setCountries(active);
            setTargetCountry(active[0]);
          }
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          state,
          city,
          targetCountry,
          targetUniversity: targetUniversity || "Top Government Medical College",
          neetScore: neetScore || 0,
          passportStatus,
          notes,
          intakeYear: "2026-2027",
          stage: "New Inquiry",
          budget: "₹20 - ₹25 Lakhs",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit admission application.");
      }

      setSubmitted(true);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Error submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="admissions" className="py-14 sm:py-20 bg-[#F5F5F7]">
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 md:px-10">
        <div className="bg-white rounded-3xl shadow-[0_14px_40px_-12px_rgba(15,23,42,0.14)] border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Side: Full-Bleed Image */}
          <div className="lg:col-span-5 relative min-h-[340px] sm:min-h-[420px] lg:min-h-full bg-slate-100">
            <Image
              src="/images/admissions-counselor.webp"
              alt="Rare Education Academic Admissions Counselor"
              fill
              loading="lazy"
              decoding="async"
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover object-top"
            />
          </div>

          {/* Right Side: Clean Admission Inquiry Form */}
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
            {submitted ? (
              <div className="text-center py-10 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto border-2 border-emerald-300">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-black text-slate-900">
                  Application Registered Successfully!
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                  Thank you, <strong className="text-slate-900">{fullName}</strong>. Your medical admission profile has been assigned to a Senior Abroad Advisor. We will contact you at <strong className="text-slate-900">{phone}</strong> with complete fee breakdowns and seat quotas.
                </p>

                <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <a
                    href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                      `Hello Rare Education, I just submitted an application for ${targetCountry} (${fullName}). Please share the official university seat brochure.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#25D366] hover:bg-[#1ebd5a] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                  >
                    <span>Connect with Counselor on WhatsApp</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                  >
                    Submit Another Query
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="mb-2">
                  <h2 className="font-tiempos text-2xl sm:text-3xl font-bold text-[#00152e] tracking-tight">
                    Apply for Direct MBBS Seat
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed font-dm-sans">
                    Check your MBBS abroad eligibility and reserve your official university seat. Our senior counselors will reach out shortly.
                  </p>
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                    {errorMsg}
                  </div>
                )}

                {/* Row 1: Name & Mobile */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">
                      Student Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your Name (e.g. Arham Khan)"
                      className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#00152e]/15 text-slate-900"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">
                      Mobile / WhatsApp No <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone Number (e.g. +91 98765 43210)"
                      className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#00152e]/15 text-slate-900"
                    />
                  </div>
                </div>

                {/* Row 2: Target Country & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">
                      Preferred Country <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={targetCountry}
                      onChange={(e) => setTargetCountry(e.target.value)}
                      className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#00152e]/15 text-slate-900 font-medium"
                    >
                      {countries.map((c) => (
                        <option key={c} value={c}>
                          MBBS in {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">
                      Your Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Your Email (e.g. student@gmail.com)"
                      className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#00152e]/15 text-slate-900"
                    />
                  </div>
                </div>

                {/* Row 3: State & City */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">
                      Home State
                    </label>
                    <input
                      type="text"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="e.g. Uttar Pradesh"
                      className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#00152e]/15 text-slate-900"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">
                      City
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Lucknow"
                      className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#00152e]/15 text-slate-900"
                    />
                  </div>
                </div>

                {/* Row 4: NEET Score & Passport Status */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">
                      NEET-UG Score (Estimated / Scored)
                    </label>
                    <input
                      type="number"
                      value={neetScore}
                      onChange={(e) => setNeetScore(e.target.value ? Number(e.target.value) : "")}
                      placeholder="e.g. 410"
                      className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#00152e]/15 text-slate-900 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">
                      Passport Availability
                    </label>
                    <select
                      value={passportStatus}
                      onChange={(e) => setPassportStatus(e.target.value as any)}
                      className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#00152e]/15 text-slate-900"
                    >
                      <option value="Available">Passport Available (Ready)</option>
                      <option value="Applied">Passport Applied (In Progress)</option>
                      <option value="Not Applied">Not Applied Yet</option>
                    </select>
                  </div>
                </div>

                {/* Row 5: Message / Notes */}
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-600">
                    Target University / Message
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Interested in Samarkand State Medical University or any questions..."
                    className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#00152e]/15 text-slate-900 resize-none"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-xl bg-[#00152e] hover:bg-[#002147] text-white font-bold text-sm shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#ffdf00]" />
                        <span>Submitting Application...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 text-[#ffdf00]" />
                        <span>Send Enquiry</span>
                      </>
                    )}
                  </button>
                  <p className="text-[11px] text-slate-400 text-center mt-2">
                    Your contact information is strictly confidential and used solely for university seat counseling.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
