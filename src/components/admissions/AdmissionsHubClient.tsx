"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  AlertCircle,
  MapPin,
  Clock,
  ShieldCheck,
  Utensils,
  ArrowRight,
  Sparkles,
  Users,
} from "lucide-react";

export interface AdmissionDestinationCard {
  _id?: string;
  country: string;
  slug: string;
  flag: string;
  tag?: string;
  startingFee?: string;
  duration?: string;
  medium?: string;
  recognition?: string;
  heroHeading?: string;
  heroSubheading?: string;
  heroHighlight?: string;
  heroBgImage?: string;
}

export interface AdmissionUniversityCard {
  _id?: string;
  name: string;
  slug?: string;
  country: string;
  city: string;
  tuitionFeePerYear?: string;
  hostelFeePerYear?: string;
  courseDuration?: string;
  establishedYear?: number;
  totalQuotaSeats?: number;
  filledSeats?: number;
  nmcApproved?: boolean;
  whoRecognized?: boolean;
  mediumOfInstruction?: string;
  indianMessAvailable?: boolean;
  imageUrl?: string;
  logoUrl?: string;
  description?: string;
  ranking?: string;
  websiteUrl?: string;
  courses?: { name: string; isActive?: boolean }[];
}

interface AdmissionsHubClientProps {
  destinations: AdmissionDestinationCard[];
  universities: AdmissionUniversityCard[];
  whatsappClean: string;
}

function toUniversitySlug(u: AdmissionUniversityCard): string {
  if (u.slug) return u.slug;
  return (u.name || "")
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AdmissionsHubClient({
  destinations,
  universities,
  whatsappClean,
}: AdmissionsHubClientProps) {
  // Country Filter for Partner Universities
  const [selectedCountry, setSelectedCountry] = useState<string>("All");

  // Interactive 10-Second NMC Eligibility Calculator State
  const adminCountries = useMemo(() => {
    if (destinations.length > 0) {
      return destinations.map((d) => d.country).filter(Boolean);
    }
    return Array.from(
      new Set(universities.map((u) => u.country).filter(Boolean))
    );
  }, [destinations, universities]);

  const [category, setCategory] = useState<"General" | "Reserved">("General");
  const [pcbPercent, setPcbPercent] = useState<string>("62");
  const [neetStatus, setNeetStatus] = useState<
    "Qualified" | "Appearing" | "NotQualified"
  >("Qualified");
  const [age17Plus, setAge17Plus] = useState<boolean>(true);
  const [preferredCountry, setPreferredCountry] = useState<string>(
    adminCountries[0] || ""
  );

  const effectiveCountry =
    preferredCountry && adminCountries.includes(preferredCountry)
      ? preferredCountry
      : adminCountries[0] || "Target Destination";

  const countryTabs = useMemo(() => {
    return ["All", ...Array.from(new Set(adminCountries))];
  }, [adminCountries]);

  const filteredUniversities = useMemo(() => {
    if (selectedCountry === "All") return universities;
    const target = selectedCountry.toLowerCase().trim();
    return universities.filter(
      (u) => (u.country || "").toLowerCase().trim() === target
    );
  }, [universities, selectedCountry]);

  const eligibilityResult = useMemo(() => {
    const numericPcb = Number(pcbPercent) || 0;
    const minPcb = category === "General" ? 50 : 40;
    const pcbOk = numericPcb >= minPcb && numericPcb <= 100;
    const neetOk = neetStatus === "Qualified" || neetStatus === "Appearing";

    if (!age17Plus) {
      return {
        eligible: false,
        headline: "Minimum Age Requirement Not Met",
        detail:
          "As per NMC 2021 Gazette norms, applicants must complete 17 years of age on or before 31st December of the admission year.",
      };
    }
    if (!pcbOk) {
      return {
        eligible: false,
        headline: `Minimum ${minPcb}% in 12th PCB Required (${category})`,
        detail: `For ${category} category Indian students, at least ${minPcb}% aggregate in Physics, Chemistry & Biology (PCB) is mandatory under NMC guidelines.`,
      };
    }
    if (!neetOk) {
      return {
        eligible: false,
        headline: "NEET-UG Qualification Needed for Indian Practice",
        detail:
          "Indian citizens intending to appear for NExT / FMGE in India must hold a qualified NEET-UG score (valid for 3 years).",
      };
    }
    return {
      eligible: true,
      headline:
        neetStatus === "Appearing"
          ? `Provisional Seat Eligible for MBBS in ${effectiveCountry}`
          : `100% Eligible for Direct Government MBBS Seat in ${effectiveCountry}`,
      detail:
        neetStatus === "Appearing"
          ? `Your 12th PCB score (${numericPcb}%) meets NMC rules. You can reserve a provisional seat now and submit your NEET-UG scorecard upon declaration.`
          : `Your profile (${numericPcb}% PCB + NEET Qualified + 17+ age) satisfies all NMC 2021 Gazette criteria. Official offer letters are issued in 48–72 hours.`,
    };
  }, [pcbPercent, category, neetStatus, age17Plus, effectiveCountry]);

  const scrollToApplication = () => {
    const el = document.getElementById("admissions");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const controlClassName =
    "w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200/90 bg-white hover:border-slate-300 focus:border-[#002147] focus:outline-hidden focus:ring-2 focus:ring-[#002147]/10 text-slate-900 font-medium transition-colors";

  return (
    <div className="space-y-20">
      {/* 1. Minimal Light Interactive 10-Second NMC Eligibility Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_-6px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="px-6 sm:px-8 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
              <Sparkles className="w-3.5 h-3.5 text-[#002147]" />
              <span>Instant NMC 2021 Eligibility Audit</span>
            </span>
            <h2 className="font-tiempos font-light text-xl sm:text-2xl text-[#002147] mt-0.5">
              Check Your 2026–27 MBBS Seat Eligibility in 10 Seconds
            </h2>
          </div>
          <Link
            href="/eligibility-criteria"
            className="text-xs font-semibold text-[#002147] hover:text-sky-700 inline-flex items-center gap-1 shrink-0 transition-colors"
          >
            <span>Full NMC Eligibility Rules</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Controls (7 cols) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-slate-500 block">
                Student Category
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as "General" | "Reserved")
                }
                className={controlClassName}
              >
                <option value="General">General / Unreserved (50% PCB)</option>
                <option value="Reserved">OBC / SC / ST (40% PCB)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-slate-500 block">
                12th Class PCB Aggregate (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={pcbPercent}
                onChange={(e) => setPcbPercent(e.target.value)}
                placeholder="e.g. 65"
                className={controlClassName}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-slate-500 block">
                NEET-UG Status (Valid 3 Years)
              </label>
              <select
                value={neetStatus}
                onChange={(e) =>
                  setNeetStatus(
                    e.target.value as "Qualified" | "Appearing" | "NotQualified"
                  )
                }
                className={controlClassName}
              >
                <option value="Qualified">
                  NEET Qualified (2024 / 2025 / 2026)
                </option>
                <option value="Appearing">Appearing / Result Awaited</option>
                <option value="NotQualified">Not Qualified</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-slate-500 block">
                Target Study Country
              </label>
              <select
                value={effectiveCountry}
                onChange={(e) => setPreferredCountry(e.target.value)}
                className={controlClassName}
              >
                {adminCountries.length === 0 ? (
                  <option value="">No active countries</option>
                ) : (
                  adminCountries.map((country) => (
                    <option key={country} value={country}>
                      MBBS in {country}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="sm:col-span-2 pt-1">
              <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm text-slate-600 font-medium cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={age17Plus}
                  onChange={(e) => setAge17Plus(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-[#002147] focus:ring-[#002147]"
                />
                <span>
                  Student will be 17+ years old on or before 31 December of the
                  admission year
                </span>
              </label>
            </div>
          </div>

          {/* Minimal Live Verdict Card (5 cols) */}
          <div
            className={`lg:col-span-5 rounded-2xl p-5 sm:p-6 border ${
              eligibilityResult.eligible
                ? "bg-emerald-50/50 border-emerald-200/80"
                : "bg-amber-50/60 border-amber-200/80"
            }`}
          >
            <div className="flex items-start gap-3">
              {eligibilityResult.eligible ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1.5">
                <span
                  className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                    eligibilityResult.eligible
                      ? "bg-emerald-600 text-white"
                      : "bg-amber-600 text-white"
                  }`}
                >
                  {eligibilityResult.eligible
                    ? "Eligible Candidate"
                    : "Action Needed"}
                </span>
                <h3 className="font-semibold text-[#002147] text-sm sm:text-base leading-snug">
                  {eligibilityResult.headline}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {eligibilityResult.detail}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={scrollToApplication}
                className="px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Reserve Seat Online</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <a
                href={`${whatsappClean}?text=${encodeURIComponent(
                  `Hello Rare Education, I checked my MBBS eligibility (${pcbPercent}% PCB, ${category}, NEET: ${neetStatus}) for ${effectiveCountry}. Please guide me on seat availability.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <span>Verify on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Country Filter & Partner Medical Universities with Campus Images */}
      <section id="seat-quotas" className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200/80 pb-5">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Official Partner Quotas
            </span>
            <h2 className="font-tiempos font-light text-2xl sm:text-3xl lg:text-[34px] text-[#002147] tracking-tight mt-1">
              Medical Universities Open for 2026–27
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {countryTabs.map((tab) => {
              const active = selectedCountry === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSelectedCountry(tab)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                    active
                      ? "bg-[#002147] text-white border-[#002147] shadow-2xs"
                      : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-[#002147]"
                  }`}
                >
                  {tab === "All" ? `All (${universities.length})` : tab}
                </button>
              );
            })}
          </div>
        </div>

        {filteredUniversities.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-sm text-slate-500">
            No active universities listed for {selectedCountry}. Contact our
            admissions desk for updated seat availability.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredUniversities.map((uni, idx) => {
              const slug = toUniversitySlug(uni);
              const total = uni.totalQuotaSeats || 100;
              const filled = uni.filledSeats || 0;
              const remaining = Math.max(total - filled, 0);
              const coverImg = uni.imageUrl || "/images/campus.webp";

              return (
                <article
                  key={uni._id || `${uni.name}-${idx}`}
                  className="group bg-white rounded-2xl border border-slate-200/80 hover:border-[#002147]/30 shadow-[0_2px_12px_-6px_rgba(15,23,42,0.06)] hover:shadow-[0_16px_36px_-12px_rgba(0,33,71,0.14)] transition-all duration-300 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {/* Campus Cover Image */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                      <Image
                        src={coverImg}
                        alt={`${uni.name}, ${uni.country}`}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        unoptimized={
                          coverImg.startsWith("http") ||
                          coverImg.startsWith("/uploads")
                        }
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#00152e]/65 via-transparent to-transparent" />

                      <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/95 drop-shadow-xs">
                          <MapPin className="w-3.5 h-3.5 text-[#00c0f3] shrink-0" />
                          <span>
                            {uni.city ? `${uni.city}, ${uni.country}` : uni.country}
                          </span>
                        </span>
                        {uni.nmcApproved !== false && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/95 text-[#002147] text-[10px] font-bold tracking-wide shrink-0 shadow-2xs">
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            <span>NMC &amp; WHO</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Minimal Card Body */}
                    <div className="p-5 sm:p-6 pb-0 space-y-4">
                      <div className="flex items-start gap-3">
                        {uni.logoUrl && (
                          <div className="relative w-9 h-9 rounded-lg border border-slate-200/80 bg-white overflow-hidden shrink-0 mt-0.5">
                            <Image
                              src={uni.logoUrl}
                              alt={`${uni.name} crest`}
                              fill
                              className="object-contain p-1"
                              unoptimized
                            />
                          </div>
                        )}
                        <div className="min-w-0">
                          <h3 className="font-tiempos text-lg sm:text-[20px] font-medium text-[#002147] leading-snug group-hover:text-sky-900 transition-colors">
                            {uni.name}
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">
                            {uni.ranking || uni.mediumOfInstruction || "100% English Medium"}
                          </p>
                        </div>
                      </div>

                      {uni.description && (
                        <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                          {uni.description}
                        </p>
                      )}

                      {/* Clean Hairline Fee Split */}
                      <div className="grid grid-cols-2 divide-x divide-slate-100 py-3 border-y border-slate-100 text-xs">
                        <div className="pr-3">
                          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 block">
                            Annual Tuition
                          </span>
                          <span className="font-semibold text-slate-900 mt-0.5 block">
                            {uni.tuitionFeePerYear || "As per University"}
                          </span>
                        </div>
                        <div className="pl-3.5">
                          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 block">
                            Hostel / Year
                          </span>
                          <span className="font-semibold text-slate-900 mt-0.5 block">
                            {uni.hostelFeePerYear || "Optional"}
                          </span>
                        </div>
                      </div>

                      {/* Subtle Meta Row */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{uni.courseDuration || "5.8 Years"}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <Users className="w-3.5 h-3.5" />
                          <span>{remaining} Seats Open</span>
                        </span>
                        {uni.indianMessAvailable !== false && (
                          <span className="inline-flex items-center gap-1">
                            <Utensils className="w-3.5 h-3.5 text-slate-400" />
                            <span>Indian Mess</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Minimal Card Footer */}
                  <div className="px-5 sm:px-6 py-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <Link
                      href={`/university/${slug}`}
                      className="text-xs font-semibold text-slate-600 hover:text-[#002147] transition-colors"
                    >
                      University Details
                    </Link>
                    <button
                      type="button"
                      onClick={scrollToApplication}
                      className="px-3.5 py-2 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                    >
                      <span>Apply Seat</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
