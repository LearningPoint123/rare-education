"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  X,
  User,
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  GraduationCap,
  Building2,
  Globe2,
  Award,
} from "lucide-react";

interface PopupConfig {
  isActive: boolean;
  title: string;
  subtitle: string;
  bannerBadge: string;
  bannerHeading: string;
  bannerText: string;
  bannerImageUrl: string;
  buttonText: string;
  targetAudience: "All" | "B2B Partners" | "Students & Parents";
  delaySeconds: number;
  showOncePerSession: boolean;
  fieldsConfig: {
    showCountrySelect: boolean;
    showInquiryType: boolean;
    showCity: boolean;
  };
}

interface DestinationOption {
  _id?: string;
  country: string;
  tag?: string;
  isActive?: boolean;
}

const DEFAULT_COUNTRIES: DestinationOption[] = [
  { country: "Uzbekistan", tag: "Direct Contractor Seat" },
  { country: "Mongolia", tag: "Emerging Medical Hub" },
  { country: "Philippines", tag: "US-Based Curriculum" },
];

export default function HomePopupModal() {
  const [config, setConfig] = useState<PopupConfig | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [countries, setCountries] = useState<DestinationOption[]>(DEFAULT_COUNTRIES);

  // Form states
  const [role, setRole] = useState<"student" | "b2b">("student");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [targetCountry, setTargetCountry] = useState("Uzbekistan");

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    // Load active countries from Admin Destinations
    fetch("/api/destinations")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.destinations) && data.destinations.length > 0) {
          const activeList = data.destinations.filter(
            (d: DestinationOption) => d.isActive !== false && d.country
          );
          if (activeList.length > 0) {
            setCountries(activeList);
            setTargetCountry(activeList[0].country);
          }
        }
      })
      .catch(() => {
        // Fallback to DEFAULT_COUNTRIES silently
      });

    // 1. Check if user already submitted before
    try {
      const alreadySubmitted = localStorage.getItem("rare_popup_submitted");
      if (alreadySubmitted === "true") return;

      // 2. Check if user dismissed it recently within 24 hours
      const dismissedUntil = localStorage.getItem("rare_popup_dismissed_until");
      if (dismissedUntil && Number(dismissedUntil) > Date.now()) return;

      const sessionClosed = sessionStorage.getItem("rare_popup_session_closed");
      if (sessionClosed === "true") return;
    } catch {
      // LocalStorage might be disabled in private mode
    }

    // 3. Fetch popup configuration from DB
    fetch("/api/popup-modal")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.popup && data.popup.isActive !== false) {
          setConfig(data.popup);
          const delay = (data.popup.delaySeconds ?? 3) * 1000;

          // If audience is specifically B2B, set role to B2B by default
          if (data.popup.targetAudience === "B2B Partners") {
            setRole("b2b");
          }

          const timer = setTimeout(() => {
            setIsOpen(true);
          }, delay);

          return () => clearTimeout(timer);
        }
      })
      .catch((err) => console.error("Popup config error:", err));
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    try {
      sessionStorage.setItem("rare_popup_session_closed", "true");
      // Dismiss for 24 hours
      const nextDismissTime = Date.now() + 24 * 60 * 60 * 1000;
      localStorage.setItem("rare_popup_dismissed_until", nextDismissTime.toString());
    } catch {
      // ignore
    }
  }, []);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullName.trim() || !phone.trim()) {
      setErrorMessage("Please enter your name and phone number.");
      return;
    }

    setLoading(true);
    try {
      const notesContent =
        role === "b2b"
          ? `[B2B Partner / Agency Enquiry]: ${fullName} from ${city || "Not specified"}. Interested in ${targetCountry} partnerships.`
          : `[Website Admission Popup]: Student enquiry for ${targetCountry}. City: ${city || "N/A"}.`;

      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          city: city.trim(),
          state: city.trim() || "India",
          targetCountry: targetCountry || "Uzbekistan",
          notes: notesContent,
          stage: "New Inquiry",
          counselor: "Senior Abroad Advisor",
          intakeYear: "2026-2027",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit enquiry. Please try again.");
      }

      setSubmitted(true);
      try {
        localStorage.setItem("rare_popup_submitted", "true");
      } catch {
        // ignore
      }

      // Auto close after 2.5 seconds
      setTimeout(() => {
        setIsOpen(false);
      }, 2500);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to submit. Please try again or WhatsApp us."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !config) return null;

  const defaultDoctorImage =
    "https://images.unsplash.com/photo-1594824813665-983050965e6d?q=80&w=800&auto=format&fit=crop";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      {/* Backdrop click to close */}
      <div className="fixed inset-0" onClick={handleClose} />

      {/* Main Modal Card Container (Left Doctor side + Clean Light Form side) */}
      <div className="relative z-10 w-full max-w-4xl max-h-[92dvh] overflow-y-auto overscroll-contain my-auto bg-white text-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xl grid grid-cols-1 md:grid-cols-12 animate-scale-in">
        
        {/* Top-Right Close Button (Always visible on mobile & desktop) */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close dialog"
          className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 z-30 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/95 hover:bg-slate-100 text-slate-700 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer border border-slate-200 shadow-md"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Left Column: Doctor + Medical Pattern + Angled Blue Ribbon (5 cols) */}
        <div className="md:col-span-5 relative bg-white overflow-hidden min-h-[172px] sm:min-h-[220px] md:min-h-[460px] flex flex-col justify-between shrink-0">
          
          {/* Medical Icons Pattern Background */}
          <div className="absolute inset-0 pointer-events-none opacity-20">
            <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="med-doodles" width="64" height="64" patternUnits="userSpaceOnUse">
                  {/* Medical Cross */}
                  <path d="M 26 18 H 38 V 26 H 46 V 38 H 38 V 46 H 26 V 38 H 18 V 26 H 26 Z" fill="#002147" opacity="0.4" />
                  {/* Pill */}
                  <rect x="6" y="44" width="16" height="8" rx="4" transform="rotate(-35 14 48)" fill="#002147" opacity="0.35" />
                  {/* Heartbeat pulse */}
                  <path d="M 38 54 L 42 54 L 45 46 L 49 60 L 52 50 L 55 54 L 60 54" stroke="#002147" strokeWidth="1.5" fill="none" opacity="0.45" />
                  {/* Stethoscope loop */}
                  <circle cx="14" cy="14" r="5" stroke="#002147" strokeWidth="1.2" fill="none" opacity="0.35" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#med-doodles)" />
            </svg>
          </div>

          {/* Doctor Photo Cutout on Left Side */}
          <div className="absolute left-0 bottom-0 top-0 w-[46%] sm:w-[52%] md:w-[55%] overflow-hidden z-0">
            <Image
              src={config.bannerImageUrl || defaultDoctorImage}
              alt="MBBS Admission Experts"
              fill
              loading="lazy"
              decoding="async"
              sizes="(max-width: 768px) 55vw, 420px"
              className="object-cover object-top"
              unoptimized
            />
            {/* Subtle bottom fade for natural transition */}
            <div className="absolute inset-x-0 bottom-0 h-12 sm:h-16 bg-gradient-to-t from-white/90 to-transparent" />
          </div>

          {/* Angled Rich Blue Geometric Ribbon Shape on Right Side */}
          <div
            className="absolute right-0 top-0 bottom-0 w-[66%] sm:w-[65%] md:w-[65%] bg-gradient-to-br from-[#0c2a52] via-[#081e3d] to-[#04142b] text-white pt-3.5 pb-9 pr-11 pl-10 sm:py-5 sm:pr-8 sm:pl-11 md:pt-6 md:pb-14 md:pr-4 md:pl-10 flex flex-col justify-center z-10"
            style={{
              clipPath: "polygon(12% 0%, 100% 0%, 100% 100%, 0% 100%)",
            }}
          >
            {/* Brand Label */}
            <p className="text-[9.5px] sm:text-[11px] font-semibold text-slate-300 tracking-wider uppercase mb-0.5 sm:mb-1">
              {config.bannerBadge || "Rare Education"}
            </p>

            {/* Bold Headline: MBBS in Yellow, Admission Experts in White */}
            <h3 className="font-sans leading-none tracking-tight">
              <span className="block text-[#ffc107] font-black text-2xl sm:text-4xl md:text-[40px] lg:text-[44px] uppercase drop-shadow-sm">
                MBBS
              </span>
              <span className="block text-white font-extrabold text-base sm:text-3xl md:text-[28px] lg:text-[32px] mt-0.5 sm:mt-1 leading-[1.08]">
                Admission<br />Experts
              </span>
            </h3>

            {/* Subtext description */}
            <p className="hidden sm:block text-[11px] sm:text-xs text-white/80 leading-relaxed mt-2.5 font-sans font-normal max-w-[210px]">
              {config.bannerText ||
                "Empowering medical aspirants with structured & transparent admission guidance in India and abroad."}
            </p>
          </div>

          {/* Bottom Brand Bar / Emblem */}
          <div className="relative z-20 mt-auto px-2.5 py-1.5 sm:p-2.5 flex flex-wrap items-center justify-between gap-1.5 bg-gradient-to-r from-[#002147] to-[#0d2a4a] border-t border-white/10">
            <div className="flex items-center space-x-1.5 sm:space-x-2">
              <div className="bg-[#00a8ff] text-[#002147] font-black text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded tracking-wider uppercase">
                RARE
              </div>
              <span className="text-[8px] sm:text-[10px] font-bold text-white tracking-wider uppercase">
                Education Service Centre
              </span>
            </div>
            <div className="flex items-center space-x-1 bg-amber-400/20 text-amber-300 border border-amber-400/30 px-1.5 sm:px-2 py-0.5 rounded text-[8px] sm:text-[9px] font-bold tracking-wider uppercase">
              <Award className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-300" />
              <span>Official Contractor</span>
            </div>
          </div>
        </div>

        {/* Right Column: Clean Light Form (7 cols) */}
        <div className="md:col-span-7 bg-white p-4 sm:p-6 md:p-8 flex flex-col justify-between">
          {submitted ? (
            <div className="py-10 sm:py-12 text-center space-y-4 animate-fade-in my-auto">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200 shadow-md">
                <CheckCircle2 className="w-8 h-8 sm:w-9 sm:h-9" />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  ENQUIRY REGISTERED SUCCESSFULLY
                </span>
                <h4 className="text-xl sm:text-2xl font-bold text-[#0d2139] mt-2 font-tiempos">
                  Thank You, {fullName}!
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto leading-relaxed font-dm-sans">
                  Your enquiry has been received. Our senior MBBS counsellor will contact you shortly.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
              {/* Header Titles */}
              <div className="pr-6 sm:pr-8">
                <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-[#0d2139] tracking-tight font-tiempos">
                  {config.title || "Admission Enquiry"}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5 sm:mt-1 font-dm-sans">
                  {config.subtitle || "Fill in your details and we'll get back to you"}
                </p>
              </div>

              {/* Inquiry Role Selector: Student vs B2B Partner (Light Version) */}
              {config.fieldsConfig?.showInquiryType && (
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setRole("student")}
                    className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      role === "student"
                        ? "bg-[#00a8ff] text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Student / Parent</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("b2b")}
                    className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      role === "b2b"
                        ? "bg-[#00a8ff] text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>B2B Partner / Agent</span>
                  </button>
                </div>
              )}

              {/* Error Alert */}
              {errorMessage && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 rounded-xl text-xs flex items-center gap-2 animate-fade-in">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* 2x2 Grid Form Input Fields (Clean Light Version) */}
              <div className="space-y-3 sm:space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  {/* Field 1: FULL NAME */}
                  <div>
                    <label className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1.5 font-sans">
                      {role === "b2b" ? "Consultant / Agency Name" : "FULL NAME"}
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={role === "b2b" ? "Enter agency name" : "Enter your full name"}
                        className="w-full pl-10 pr-3 py-2.5 sm:py-3 rounded-xl bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200 focus:border-[#00a8ff] focus:ring-2 focus:ring-[#00a8ff]/20 text-slate-900 placeholder-slate-400 text-xs sm:text-sm focus:outline-hidden transition-all font-sans"
                      />
                    </div>
                  </div>

                  {/* Field 2: EMAIL ADDRESS */}
                  <div>
                    <label className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1.5 font-sans">
                      EMAIL ADDRESS
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email address"
                        className="w-full pl-10 pr-3 py-2.5 sm:py-3 rounded-xl bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200 focus:border-[#00a8ff] focus:ring-2 focus:ring-[#00a8ff]/20 text-slate-900 placeholder-slate-400 text-xs sm:text-sm focus:outline-hidden transition-all font-sans"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  {/* Field 3: PHONE NUMBER */}
                  <div>
                    <label className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1.5 font-sans">
                      PHONE NUMBER
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Enter your phone number"
                        className="w-full pl-10 pr-3 py-2.5 sm:py-3 rounded-xl bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200 focus:border-[#00a8ff] focus:ring-2 focus:ring-[#00a8ff]/20 text-slate-900 placeholder-slate-400 text-xs sm:text-sm focus:outline-hidden transition-all font-sans"
                      />
                    </div>
                  </div>

                  {/* Field 4: CITY */}
                  {config.fieldsConfig?.showCity ? (
                    <div>
                      <label className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1.5 font-sans">
                        CITY
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Enter your city"
                          className="w-full pl-10 pr-3 py-2.5 sm:py-3 rounded-xl bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200 focus:border-[#00a8ff] focus:ring-2 focus:ring-[#00a8ff]/20 text-slate-900 placeholder-slate-400 text-xs sm:text-sm focus:outline-hidden transition-all font-sans"
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* Country Destination Selection (if enabled) */}
                {config.fieldsConfig?.showCountrySelect && (
                  <div>
                    <label className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1.5 font-sans">
                      {role === "b2b" ? "Partnership Country Interest" : "Target Study Destination"}
                    </label>
                    <div className="relative">
                      <Globe2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        value={targetCountry}
                        onChange={(e) => setTargetCountry(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 sm:py-3 rounded-xl bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200 focus:border-[#00a8ff] focus:ring-2 focus:ring-[#00a8ff]/20 text-slate-900 text-xs sm:text-sm focus:outline-hidden transition-all cursor-pointer font-sans"
                      >
                        {countries.map((c) => (
                          <option key={c._id || c.country} value={c.country} className="bg-white text-slate-900">
                            {c.country}
                            {c.country === "Uzbekistan"
                              ? " (Direct Contractor Seat)"
                              : c.tag
                              ? ` (${c.tag})`
                              : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* Big Vibrant Blue Submit CTA Button (Matching Reference) */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3.5 sm:py-4 rounded-xl bg-[#00a8ff] hover:bg-[#0096e6] active:bg-[#0084cc] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-[#00a8ff]/25 transition-all cursor-pointer active:scale-[0.99] disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-4 h-4 -rotate-12" />
                )}
                <span>{loading ? "Submitting..." : config.buttonText || "Submit Enquiry"}</span>
              </button>

              {/* Bottom Counsellor Contact Agreement Disclaimer */}
              <p className="text-[11px] sm:text-xs text-center text-slate-500 font-sans font-normal pt-1">
                By submitting, you agree to be contacted by our counsellors.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
