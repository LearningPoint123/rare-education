"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Building2, ChevronLeft, ChevronRight, ArrowRight, ShieldCheck } from "lucide-react";

export interface PartnerLogoUniversity {
  name: string;
  country: string;
  city?: string;
  logoUrl?: string;
  imageUrl?: string;
  slug: string;
}

interface PartnerUniversityLogosSliderProps {
  universities: PartnerLogoUniversity[];
}

export default function PartnerUniversityLogosSlider({
  universities,
}: PartnerUniversityLogosSliderProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  if (!universities || universities.length === 0) return null;

  const scrollByAmount = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -320 : 320,
      behavior: "smooth",
    });
  };

  // Duplicate list for seamless marquee feel on desktop while keeping manual scroll smooth
  const sliderItems = universities.length >= 4 ? [...universities, ...universities] : universities;

  return (
    <section
      id="partner-university-logos"
      className="bg-[#f8fafc] border-t border-slate-200/80 py-12 sm:py-16 overflow-hidden"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-[#1e3e8a] text-[11px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>NMC &amp; WHO Recognized Partners</span>
            </div>
            <h2 className="heading-tiempos-h2-dark font-tiempos">
              Our Official Partner Universities
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-dm-sans">
              Direct authorized admission partners across Uzbekistan, Mongolia &amp; the Philippines
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => scrollByAmount("left")}
              aria-label="Scroll partner logos left"
              className="w-9 h-9 rounded-full bg-white hover:bg-[#002147] text-slate-700 hover:text-white border border-slate-200 shadow-xs flex items-center justify-center transition-all cursor-pointer active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount("right")}
              aria-label="Scroll partner logos right"
              className="w-9 h-9 rounded-full bg-white hover:bg-[#002147] text-slate-700 hover:text-white border border-slate-200 shadow-xs flex items-center justify-center transition-all cursor-pointer active:scale-95"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <Link
              href="/universities"
              className="hidden sm:inline-flex items-center gap-1.5 ml-1 text-xs font-bold text-[#1e3e8a] hover:text-[#002147] transition-colors"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Interactive Horizontal Logo Slider */}
        <div
          ref={scrollRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="relative overflow-x-auto scrollbar-none pb-2"
        >
          <div
            className="flex items-stretch gap-4 sm:gap-5 w-max"
            style={{
              animation:
                universities.length >= 4
                  ? "partnerLogoMarquee 36s linear infinite"
                  : undefined,
              animationPlayState: isPaused ? "paused" : "running",
            }}
          >
            {sliderItems.map((uni, idx) => (
              <Link
                key={`${uni.slug}-${idx}`}
                href={`/university/${uni.slug}`}
                className="group w-[210px] sm:w-[240px] shrink-0 bg-white rounded-2xl border border-slate-200/90 hover:border-blue-300 shadow-2xs hover:shadow-lg transition-all duration-300 p-5 flex flex-col items-center text-center justify-between gap-3.5"
              >
                {/* Logo Container */}
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-slate-50/80 border border-slate-100 flex items-center justify-center p-3 overflow-hidden group-hover:scale-105 transition-transform duration-300">
                  {uni.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={uni.logoUrl}
                      alt={`${uni.name} logo`}
                      className="w-full h-full object-contain"
                    />
                  ) : uni.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={uni.imageUrl}
                      alt={uni.name}
                      className="w-full h-full object-cover rounded-xl"
                    />
                  ) : (
                    <div className="w-full h-full rounded-xl bg-[#002147]/5 flex items-center justify-center text-[#002147]">
                      <Building2 className="w-10 h-10" />
                    </div>
                  )}
                </div>

                {/* University Name & Country */}
                <div className="space-y-1 w-full">
                  <h3 className="text-xs sm:text-[13px] font-bold text-[#0d2139] group-hover:text-[#1e3e8a] transition-colors line-clamp-2 leading-snug">
                    {uni.name}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium truncate">
                    {uni.city ? `${uni.city}, ${uni.country}` : uni.country}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes partnerLogoMarquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </section>
  );
}
