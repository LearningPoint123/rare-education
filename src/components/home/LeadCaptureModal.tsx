"use client";

import { useState, useEffect } from "react";
import {
  X,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  PhoneCall,
  Loader2,
  ShieldCheck,
  Send,
  ArrowRight,
} from "lucide-react";
import { useSiteContact } from "@/hooks/useSiteContact";

interface LeadCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedCountry?: string;
  preselectedUniversity?: string;
}

export default function LeadCaptureModal({
  isOpen,
  onClose,
  preselectedCountry,
  preselectedUniversity,
}: LeadCaptureModalProps) {
  const { whatsappDigits } = useSiteContact();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState("Delhi NCR");
  const [city, setCity] = useState("");
  const [targetCountry, setTargetCountry] = useState(preselectedCountry || "Uzbekistan");
  const [targetUniversity, setTargetUniversity] = useState(preselectedUniversity || "");
  const [neetScore, setNeetScore] = useState<number | "">("");
  const [pcbPercentage, setPcbPercentage] = useState<number | "">("");
  const [passportStatus, setPassportStatus] = useState<"Available" | "Applied" | "Not Applied">("Available");
  const [budget, setBudget] = useState("₹20 - ₹25 Lakhs");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (preselectedCountry) setTargetCountry(preselectedCountry);
    if (preselectedUniversity) setTargetUniversity(preselectedUniversity);
  }, [preselectedCountry, preselectedUniversity]);

  if (!isOpen) return null;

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
          pcbPercentage: pcbPercentage || 0,
          passportStatus,
          budget,
          notes,
          intakeYear: "2026-2027",
          stage: "New Inquiry",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit admission application.");
      }

      setSubmitted(true);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Submission error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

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
          }
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 my-8">
        {/* Header */}
        <div className="bg-[#002147] text-white p-5 sm:p-6 flex items-center justify-between border-b border-sky-400/20">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center border border-white/15">
              <GraduationCap className="w-5 h-5 text-[#ffdf00]" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#ffdf00] bg-white/10 px-2.5 py-0.5 rounded-full inline-block">
                Direct Contractor Admission 2026-27
              </span>
              <h3 className="text-base sm:text-lg font-black tracking-tight mt-0.5">
                Apply for MBBS Abroad Seat
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-7 text-xs font-sans text-slate-800">
          {submitted ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto border-2 border-emerald-300">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-black text-slate-900">
                  Admission Inquiry Submitted Successfully!
                </h4>
                <p className="text-xs text-slate-600 max-w-md mx-auto">
                  Thank you, <strong className="text-slate-900">{fullName}</strong>. Your profile has been assigned to a Senior Medical Admissions Advisor. We will contact you at <strong className="text-slate-900">{phone}</strong> within 2 hours.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-2 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-500">Destination:</span>
                  <span className="font-bold text-slate-900">{targetCountry}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Target University:</span>
                  <span className="font-bold text-slate-900">{targetUniversity || "To be counseled"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Intake Session:</span>
                  <span className="font-bold text-emerald-700">Fall 2026-27 (NMC Compliant)</span>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                    `Hello Rare Education, I just submitted an admission application for ${targetCountry} (${fullName}, Ph: ${phone}). Please share the official university seat brochure.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebd5a] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <span>Chat on WhatsApp Instantly</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    onClose();
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
                >
                  Close Window
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                  {errorMsg}
                </div>
              )}

              {/* Row 1: Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                    Student Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Arham Khan"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                    Mobile / WhatsApp No <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900"
                  />
                </div>
              </div>

              {/* Row 2: Email & Country */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. student@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                    Preferred Destination Country <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={targetCountry}
                    onChange={(e) => setTargetCountry(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900 font-medium"
                  >
                    {countries.map((c) => (
                      <option key={c} value={c}>
                        MBBS in {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 3: State & City */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                    Home State
                  </label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="e.g. Uttar Pradesh / Assam"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Lucknow / Guwahati"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900"
                  />
                </div>
              </div>

              {/* Row 4: NEET Score & Passport Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                    NEET Score (if appeared)
                  </label>
                  <input
                    type="number"
                    value={neetScore}
                    onChange={(e) => setNeetScore(e.target.value ? Number(e.target.value) : "")}
                    placeholder="e.g. 420"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                    Passport Status
                  </label>
                  <select
                    value={passportStatus}
                    onChange={(e) => setPassportStatus(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900"
                  >
                    <option value="Available">Passport Ready (Available)</option>
                    <option value="Applied">Passport Applied (Under Process)</option>
                    <option value="Not Applied">Not Applied Yet</option>
                  </select>
                </div>
              </div>

              {/* Remarks */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                  Any Specific University or Questions (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Interested in Samarkand State Medical University with Indian hostel accommodation..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900"
                />
              </div>

              {/* Contractor Guarantee Note */}
              <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex items-center gap-2 text-[11px] text-emerald-900">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  Official University Direct Desk • Zero Sub-Agents • Direct University Fee Payment
                </span>
              </div>

              {/* Submit Button */}
              <div className="pt-2 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white font-extrabold shadow-md transition-all cursor-pointer flex items-center space-x-2 disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#ffdf00]" />
                      <span>Submitting Application...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5 text-[#ffdf00]" />
                      <span>Submit Application Now</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
