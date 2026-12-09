"use client";

import { useState, useEffect } from "react";
import {
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Phone,
  Mail,
  User,
  MapPin,
  GraduationCap,
  Award,
  Calendar,
} from "lucide-react";
import { useSiteContact } from "@/hooks/useSiteContact";

const DEFAULT_TARGET_COUNTRIES = [
  "Uzbekistan",
  "Mongolia",
  "Philippines",
  "Not Decided Yet (Need Guidance)",
];

export default function ContactForm() {
  const { whatsappClean } = useSiteContact();
  const [targetCountries, setTargetCountries] = useState<string[]>(DEFAULT_TARGET_COUNTRIES);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [targetCountry, setTargetCountry] = useState("Uzbekistan");
  const [neetScore, setNeetScore] = useState("");
  const [pcbPercentage, setPcbPercentage] = useState("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/destinations")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.destinations) && data.destinations.length > 0) {
          const active = data.destinations
            .filter((d: { isActive?: boolean; country?: string }) => d.isActive !== false && d.country)
            .map((d: { country: string }) => d.country);
          if (active.length > 0) {
            setTargetCountries([...active, "Not Decided Yet (Need Guidance)"]);
            setTargetCountry(active[0]);
          }
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !phone.trim()) {
      setError("Please provide your full name and phone number.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          state: state.trim() || "India",
          city: city.trim(),
          targetCountry: targetCountry === "Not Decided Yet (Need Guidance)" ? "Uzbekistan" : targetCountry,
          neetScore: Number(neetScore) || 0,
          pcbPercentage: Number(pcbPercentage) || 0,
          notes: message.trim() ? `[Contact Page Message]: ${message.trim()}` : "Inquiry from website Contact Us page",
          stage: "New Inquiry",
          counselor: "Senior Abroad Advisor",
          intakeYear: "2026-2027",
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSubmitted(true);
      } else {
        setError(data.error || "Failed to submit your message. Please try again or WhatsApp us directly.");
      }
    } catch {
      setError("Network error occurred. Please try again or reach us via WhatsApp.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-white p-8 sm:p-10 rounded-2xl border border-emerald-300 shadow-xl text-center space-y-5 animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            INQUIRY REGISTERED SUCCESSFULLY
          </span>
          <h3 className="heading-tiempos-card text-2xl text-slate-900 mt-3">
            Thank You, {fullName}!
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto mt-2 leading-relaxed">
            Your medical admission inquiry for <strong className="text-slate-900">{targetCountry}</strong> has been received. A Senior Rare Education Counselor will reach out to you on <strong className="text-slate-900">{phone}</strong> within 2 hours with verified fee breakdowns and university options.
          </p>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setFullName("");
              setPhone("");
              setEmail("");
              setMessage("");
            }}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Send Another Message
          </button>
          <a
            href={whatsappClean}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebd5a] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center space-x-1.5"
          >
            <span>Instant Chat on WhatsApp</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-6 sm:p-8 lg:p-10 rounded-3xl border border-slate-200 shadow-xl space-y-4"
    >
      <div className="border-b border-slate-200 pb-4 mb-4">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Direct Admission Desk Inquiry</span>
        </span>
        <h3 className="heading-tiempos-card text-2xl text-slate-900 mt-1">
          Send Us a Message
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Fill out this form and our academic team will provide an official university catalog, fee structures, and seat matrix.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Row 1: Full Name & Phone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Student / Parent Full Name *
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              required
              placeholder="e.g. Asif Sheikh"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 font-medium"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            WhatsApp / Mobile Number *
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="tel"
              required
              placeholder="e.g. +91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 font-medium"
            />
          </div>
        </div>
      </div>

      {/* Row 2: Email & Country of Interest */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="email"
              placeholder="e.g. student@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 font-medium"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Target Destination *
          </label>
          <div className="relative">
            <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <select
              value={targetCountry}
              onChange={(e) => setTargetCountry(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 font-bold cursor-pointer"
            >
              {targetCountries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Row 3: City & State */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            City / Town
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              placeholder="e.g. Guwahati or Patna"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 font-medium"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            State
          </label>
          <input
            type="text"
            placeholder="e.g. Assam, Bihar, UP, West Bengal"
            value={state}
            onChange={(e) => setState(e.target.value)}
            className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 font-medium"
          />
        </div>
      </div>

      {/* Row 4: NEET Score & 12th PCB (Optional) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            NEET Score (Estimated / Expected)
          </label>
          <input
            type="number"
            placeholder="e.g. 380"
            value={neetScore}
            onChange={(e) => setNeetScore(e.target.value)}
            className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 font-medium"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            12th PCB Percentage (%)
          </label>
          <input
            type="number"
            placeholder="e.g. 75%"
            value={pcbPercentage}
            onChange={(e) => setPcbPercentage(e.target.value)}
            className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 font-medium"
          />
        </div>
      </div>

      {/* Message Textarea */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Your Question or Specific Requirements
        </label>
        <textarea
          rows={3}
          placeholder="Ask anything regarding university hostels, mess food, flight batches, NMC 2021 gazette compliance, or scholarship eligibility..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 font-medium resize-none"
        />
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-6 rounded-xl bg-[#002147] hover:bg-[#001733] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl transition-all cursor-pointer active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-[#00c0f3]" />
              <span>Sending Inquiry...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4 text-[#ffdf00]" />
              <span>Submit Inquiry &amp; Request Callback</span>
            </>
          )}
        </button>
      </div>

      <p className="text-[10px] text-slate-400 text-center pt-1 font-dm-sans">
        🔒 Your contact information is strictly confidential and protected by Rare Education privacy guidelines. No spam.
      </p>
    </form>
  );
}
