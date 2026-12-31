"use client";

import React, { useMemo, useState } from "react";
import { Send, CheckCircle2, Loader2, ArrowRight } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";

export interface HeroUniversityOption {
  name: string;
  country: string;
}

interface HeroAdmissionFormProps {
  countries: string[];
  universities: HeroUniversityOption[];
  whatsappClean: string;
}

export default function HeroAdmissionForm({
  countries,
  universities,
  whatsappClean,
}: HeroAdmissionFormProps) {
  const countryOptions = useMemo(() => {
    if (countries.length > 0) return countries;
    return Array.from(
      new Set(universities.map((u) => u.country).filter(Boolean))
    );
  }, [countries, universities]);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [targetCountry, setTargetCountry] = useState(countryOptions[0] || "");
  const [targetUniversity, setTargetUniversity] = useState("");
  const [neetScore, setNeetScore] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const universityOptions = useMemo(() => {
    const selected = targetCountry.toLowerCase().trim();
    const matched = selected
      ? universities.filter(
          (u) => (u.country || "").toLowerCase().trim() === selected
        )
      : universities;
    return matched.map((u) => u.name);
  }, [universities, targetCountry]);

  const effectiveUniversity =
    targetUniversity && universityOptions.includes(targetUniversity)
      ? targetUniversity
      : universityOptions[0] || "";

  const handleCountryChange = (nextCountry: string) => {
    setTargetCountry(nextCountry);
    const nextUnis = universities.filter(
      (u) =>
        (u.country || "").toLowerCase().trim() ===
        nextCountry.toLowerCase().trim()
    );
    setTargetUniversity(nextUnis[0]?.name || "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!fullName.trim() || !phone.trim()) {
      setErrorMsg("Please enter student name and WhatsApp/mobile number.");
      return;
    }

    const chosenCountry = targetCountry || countryOptions[0] || "Not Specified";
    const chosenUni = effectiveUniversity || "Direct Government Medical Seat";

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
          state: "India",
          targetCountry: chosenCountry,
          targetUniversity: chosenUni,
          neetScore: Number(neetScore) || 0,
          passportStatus: "Available",
          notes: `[Admissions Page Hero Form]: Seat inquiry for ${chosenUni} (${chosenCountry})`,
          intakeYear: "2026-2027",
          stage: "New Inquiry",
          counselor: "Senior Abroad Advisor",
          budget: "₹20 - ₹25 Lakhs",
        }),
      });

      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Unable to submit admission request.");
      }

      setSubmitted(true);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClassName =
    "w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200/90 bg-white hover:border-slate-300 focus:border-[#002147] focus:outline-hidden focus:ring-2 focus:ring-[#002147]/10 text-slate-900 placeholder:text-slate-400/50 placeholder:opacity-100 transition-colors";

  const selectClassName =
    "w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200/90 bg-white hover:border-slate-300 focus:border-[#002147] focus:outline-hidden focus:ring-2 focus:ring-[#002147]/10 text-slate-900 font-medium transition-colors";

  return (
    <div
      id="admissions"
      className="scroll-mt-24 bg-white text-slate-800 rounded-2xl shadow-[0_24px_60px_-15px_rgba(0,0,0,0.45)] border border-white/15 p-6 sm:p-7"
    >
      {submitted ? (
        <div className="py-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-tiempos text-xl font-medium text-[#002147]">
              Application Received
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Thank you, <strong className="text-slate-800">{fullName}</strong>.
              Our senior advisor will reach out at{" "}
              <strong className="text-slate-800">{phone}</strong> with seat
              availability for{" "}
              <strong className="text-slate-800">
                {effectiveUniversity || targetCountry}
              </strong>
              .
            </p>
          </div>
          <div className="pt-2 flex flex-col gap-2">
            <a
              href={`${whatsappClean}?text=${encodeURIComponent(
                `Hello Rare Education, I just submitted an MBBS seat application for ${
                  effectiveUniversity ? `${effectiveUniversity}, ` : ""
                }${targetCountry} (${fullName}). Please share the fee structure & offer letter steps.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Continue on WhatsApp</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setFullName("");
                setPhone("");
                setEmail("");
                setCity("");
                setNeetScore("");
              }}
              className="text-xs font-medium text-slate-400 hover:text-[#002147] py-1 cursor-pointer transition-colors"
            >
              Submit another request
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Fall 2026–27 Intake
              </p>
              <h2 className="font-tiempos text-xl sm:text-[22px] font-medium text-[#002147] mt-0.5">
                Reserve Your MBBS Seat
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200/80 text-slate-600 text-[10px] font-semibold shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Free Audit</span>
            </span>
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-500 block">
                Student Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter full name"
                className={inputClassName}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-500 block">
                WhatsApp / Mobile <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className={inputClassName}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-500 block">
              Email Address (For Confirmation Mail)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@email.com"
              className={inputClassName}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-500 block">
                Preferred Country
              </label>
              <select
                value={targetCountry}
                onChange={(e) => handleCountryChange(e.target.value)}
                className={selectClassName}
              >
                {countryOptions.length === 0 ? (
                  <option value="">No active countries</option>
                ) : (
                  countryOptions.map((c) => (
                    <option key={c} value={c}>
                      MBBS in {c}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-500 block">
                Preferred University
              </label>
              <select
                value={effectiveUniversity}
                onChange={(e) => setTargetUniversity(e.target.value)}
                className={selectClassName}
              >
                {universityOptions.length === 0 ? (
                  <option value="">Direct Partner University</option>
                ) : (
                  universityOptions.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-500 block">
                City / State
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Delhi / Patna"
                className={inputClassName}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-500 block">
                NEET-UG Score
              </label>
              <input
                type="number"
                value={neetScore}
                onChange={(e) => setNeetScore(e.target.value)}
                placeholder="Optional (e.g. 385)"
                className={inputClassName}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white font-semibold text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-1"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#00c0f3]" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5 text-[#00c0f3]" />
                <span>Apply for Direct Seat</span>
              </>
            )}
          </button>

          <p className="text-[11px] text-slate-400 text-center">
            Official university fee sheet shared directly on WhatsApp.
          </p>
        </form>
      )}
    </div>
  );
}
