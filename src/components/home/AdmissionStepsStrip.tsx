"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

const RARE_ADMISSION_STEPS = [
  {
    step: "Step - 1",
    title: "Free MBBS Counselling",
    description:
      "Speak 1-on-1 with our senior medical advisors to review your NEET score, family budget, and NMC eligibility for recognized government universities.",
  },
  {
    step: "Step - 2",
    title: "University Shortlisting",
    description:
      "Compare our 8 official partner universities across Uzbekistan, Mongolia, and the Philippines with clear written tuition and hostel fee schedules.",
  },
  {
    step: "Step - 3",
    title: "Direct Admission & Visa",
    description:
      "Get your official university admission letter, Ministry visa invitation, MEA apostille legalization, and end-to-end embassy visa filing.",
  },
  {
    step: "Step - 4",
    title: "Fly & Campus Onboarding",
    description:
      "Travel with our guided Indian student batch for airport pickup, separate hostel allotment, homely Indian mess onboarding, and 6-year local support.",
  },
];

export default function AdmissionStepsStrip() {
  return (
    <section
      id="four-step-journey"
      className="bg-white py-12 sm:py-16 border-t border-slate-200/80"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
        {/* Section Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-700 font-dm-sans">
              Simple 4-Step Roadmap
            </span>
            <h2 className="heading-tiempos-h2-dark font-tiempos">
              Your Path to Studying MBBS Abroad
            </h2>
          </div>

          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#1e3e8a] hover:text-[#002147] transition-colors shrink-0"
          >
            <span>Start Step 1 Free</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* All 4 Step Cards in One Row on Desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {RARE_ADMISSION_STEPS.map((item) => (
            <div
              key={item.step}
              className="flex flex-col bg-[#EAF9FF] border border-sky-200/70 py-6 px-6 rounded-2xl shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 space-y-4"
            >
              <span className="bg-[#002147] w-fit px-3 py-1.5 text-white text-xs font-bold rounded-lg tracking-wide">
                {item.step}
              </span>
              <div className="space-y-2">
                <h3 className="text-lg sm:text-xl font-bold text-[#0d2139] leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-dm-sans">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
