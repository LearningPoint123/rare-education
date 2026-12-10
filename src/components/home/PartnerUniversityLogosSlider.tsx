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

  // Never show campus building photos here — only show uploaded university logos
  const universitiesWithLogos = universities.filter((u) => Boolean(u.logoUrl && u.logoUrl.trim()));
  const activeList = universitiesWithLogos.length > 0 ? universitiesWithLogos : universities;

  const getInitials = (name: string) => {
    const paren = name.match(/\(([^)]+)\)/);
    if (paren && paren[1].length <= 6) return paren[1].toUpperCase();
    return name
      .split(/\s+/)
      .filter((w) => w.length > 2 && !/^(of|and|the|for)$/i.test(w))
      .slice(0, 4)
      .map((w) => w[0].toUpperCase())
      .join("");
  };

  const scrollByAmount = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -320 : 320,
      behavior: "smooth",
    });
  };

  // Duplicate list for seamless marquee feel on desktop while keeping manual scroll smooth
  const sliderItems = activeList.length >= 4 ? [...activeList, ...activeList] : activeList;

  return (
    <section
      id="partner-university-logos"
      className="bg-[#F5F5F7] border-t border-slate-200/80 py-12 sm:py-16 overflow-hidden"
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
                activeList.length >= 4
                  ? "partnerLogoMarquee 36s linear infinite"
                  : undefined,
              animationPlayState: isPaused ? "paused" : "running",
            }}
          >
            {sliderItems.map((uni, idx) => (
              <Link
                key={`${uni.slug}-${idx}`}
                href={`/university/${uni.slug}`}
                title={uni.name}
                aria-label={uni.name}
                className="group w-[150px] h-[110px] sm:w-[180px] sm:h-[126px] shrink-0 bg-white rounded-2xl border border-slate-200/90 hover:border-blue-300 shadow-2xs hover:shadow-lg transition-all duration-300 p-4 flex items-center justify-center overflow-hidden"
              >
                {uni.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={uni.logoUrl}
                    alt={`${uni.name} logo`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-1.5 text-[#002147]">
                    <div className="w-12 h-12 rounded-full bg-blue-50 border border-blue-200/80 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Building2 className="w-6 h-6 text-[#1e3e8a]" />
                    </div>
                    <span className="text-xs font-extrabold tracking-widest uppercase text-[#002147]">
                      {getInitials(uni.name)}
                    </span>
                  </div>
                )}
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
