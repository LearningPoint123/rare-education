"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  Send,
  CheckCircle2,
  ShieldCheck,
  GraduationCap,
  Sparkles,
  PhoneCall,
  Loader2,
  FileCheck2,
  Building2,
  Globe,
  Award,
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
    <section id="admissions" className="py-16 sm:py-24 bg-[#00152e] text-white relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#ffdf00]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-14 items-center">
          {/* Left Column: Institutional Value Proposition */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#ffdf00]/15 border border-[#ffdf00]/30 text-[#ffdf00] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Fall 2026-27 Direct Admissions</span>
            </div>

            <h2 className="heading-tiempos-h2 font-tiempos">
              Apply Online for Official Government Medical College Seat
            </h2>

            <p className="text-white/80 text-sm sm:text-base leading-relaxed font-dm-sans">
              Rare Education is the authorized international admission desk for top government medical universities across Central Asia &amp; Europe. Direct admission letters issued within 48–72 hours.
            </p>

            {/* Value Highlights */}
            <div className="space-y-3 pt-2">
              <div className="flex items-start space-x-3 p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 shrink-0 mt-0.5">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    Official Authorized Contractor
                  </h4>
                  <p className="text-[11px] text-white/70 mt-0.5">
                    Zero middlemen markup. Direct university tuition fee deposit receipts.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 shrink-0 mt-0.5">
                  <FileCheck2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    NMC &amp; WHO Gazette Compliant
                  </h4>
                  <p className="text-[11px] text-white/70 mt-0.5">
                    Full 5.8-year English medium degree eligible for FMGE / NExT licensing in India.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0 mt-0.5">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    Indian Hostels &amp; Homely Mess
                  </h4>
                  <p className="text-[11px] text-white/70 mt-0.5">
                    Dedicated separate boys &amp; girls hostels with 3 daily North/South Indian meals.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Lead Capture Form */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl p-6 sm:p-10 text-slate-900 shadow-2xl border border-white/20 relative">
              {submitted ? (
                <div className="text-center py-10 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto border-2 border-emerald-300">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-black text-slate-900">
                    Application Registered Successfully!
                  </h3>
                  <p className="text-xs text-slate-600 max-w-md mx-auto">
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
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md">
                      Free Official Career Counseling
                    </span>
                    <h3 className="text-xl font-black text-slate-900 tracking-tight mt-1.5">
                      Check Your MBBS Abroad Eligibility &amp; Reserve Seat
                    </h3>
                  </div>

                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                      {errorMsg}
                    </div>
                  )}

                  {/* Row 1: Name & Mobile */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label className="text-[10.5px] font-bold text-slate-700 uppercase tracking-wider">
                        Student Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Arham Khan"
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10.5px] font-bold text-slate-700 uppercase tracking-wider">
                        Mobile / WhatsApp No <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. +91 98765 43210"
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900"
                      />
                    </div>
                  </div>

                  {/* Row 2: Target Country & Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label className="text-[10.5px] font-bold text-slate-700 uppercase tracking-wider">
                        Preferred Country <span className="text-rose-500">*</span>
                      </label>
                      <select
                        value={targetCountry}
                        onChange={(e) => setTargetCountry(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900 font-semibold"
                      >
                        {countries.map((c) => (
                          <option key={c} value={c}>
                            MBBS in {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10.5px] font-bold text-slate-700 uppercase tracking-wider">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. student@gmail.com"
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900"
                      />
                    </div>
                  </div>

                  {/* Row 3: State & City */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label className="text-[10.5px] font-bold text-slate-700 uppercase tracking-wider">
                        Home State
                      </label>
                      <input
                        type="text"
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        placeholder="e.g. Uttar Pradesh"
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10.5px] font-bold text-slate-700 uppercase tracking-wider">
                        City
                      </label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g. Lucknow"
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900"
                      />
                    </div>
                  </div>

                  {/* Row 4: NEET Score & Passport Status */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label className="text-[10.5px] font-bold text-slate-700 uppercase tracking-wider">
                        NEET-UG Score (Estimated / Scored)
                      </label>
                      <input
                        type="number"
                        value={neetScore}
                        onChange={(e) => setNeetScore(e.target.value ? Number(e.target.value) : "")}
                        placeholder="e.g. 410"
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900 font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10.5px] font-bold text-slate-700 uppercase tracking-wider">
                        Passport Availability
                      </label>
                      <select
                        value={passportStatus}
                        onChange={(e) => setPassportStatus(e.target.value as any)}
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900"
                      >
                        <option value="Available">Passport Available (Ready)</option>
                        <option value="Applied">Passport Applied (In Progress)</option>
                        <option value="Not Applied">Not Applied Yet</option>
                      </select>
                    </div>
                  </div>

                  {/* Row 5: Notes */}
                  <div className="space-y-1">
                    <label className="text-[10.5px] font-bold text-slate-700 uppercase tracking-wider">
                      Target University / Questions
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Interested in Samarkand State Medical University or Tashkent Academy"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 rounded-2xl bg-[#002147] hover:bg-[#0c396d] text-white font-extrabold text-sm shadow-xl transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-[#ffdf00]" />
                          <span>Submitting Application to CRM...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 text-[#ffdf00]" />
                          <span>Submit Official Application Now</span>
                        </>
                      )}
                    </button>
                    <p className="text-[10.5px] text-slate-500 text-center mt-2">
                      🔒 Your contact information is strictly confidential and used solely for university seat counseling.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
