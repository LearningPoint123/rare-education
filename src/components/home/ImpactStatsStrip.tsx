"use client";

import { useEffect, useRef, useState } from "react";
import { Globe2, Users, Building2, GraduationCap } from "lucide-react";

interface StatItem {
  target: number;
  suffix: string;
  label: string;
  sublabel: string;
  icon: "globe" | "counsellors" | "universities" | "students";
}

const STATS: StatItem[] = [
  {
    target: 35,
    suffix: "+",
    label: "Countries",
    sublabel: "Global Academic Reach",
    icon: "globe",
  },
  {
    target: 150,
    suffix: "+",
    label: "Expert Counsellors",
    sublabel: "Dedicated Admission Guides",
    icon: "counsellors",
  },
  {
    target: 500,
    suffix: "+",
    label: "Universities",
    sublabel: "Global Network & Tie-Ups",
    icon: "universities",
  },
  {
    target: 17500,
    suffix: "+",
    label: "Our Students",
    sublabel: "Successfully Guided & Enrolled",
    icon: "students",
  },
];

function StatIcon({ type }: { type: StatItem["icon"] }) {
  const cls = "w-5 h-5 sm:w-6 sm:h-6 text-[#ffdf00]";
  if (type === "globe") return <Globe2 className={cls} />;
  if (type === "counsellors") return <Users className={cls} />;
  if (type === "universities") return <Building2 className={cls} />;
  return <GraduationCap className={cls} />;
}

export default function ImpactStatsStrip() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [hasAnimated, setHasAnimated] = useState(false);
  const [counts, setCounts] = useState<number[]>(STATS.map((s) => s.target));

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || hasAnimated) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasAnimated(true);
          const duration = 1200;
          const start = performance.now();

          const step = (now: number) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCounts(STATS.map((s) => Math.round(s.target * eased)));
            if (progress < 1) {
              requestAnimationFrame(step);
            }
          };

          requestAnimationFrame(step);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasAnimated]);

  return (
    <section
      ref={sectionRef}
      id="rare-impact-stats"
      className="relative bg-gradient-to-br from-[#00152e] via-[#002147] to-[#062b59] py-14 sm:py-20 overflow-hidden border-t border-white/10"
    >
      {/* Subtle geometric background texture */}
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#ffdf00]/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-sky-400/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12 space-y-2.5">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-[#ffdf00] text-[11px] font-bold uppercase tracking-widest">
            Our Global Impact
          </span>
          <h2 className="heading-tiempos-h2 font-tiempos text-white">
            Trusted by Students &amp; Families Worldwide
          </h2>
        </div>

        {/* 4 Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {STATS.map((item, idx) => (
            <div
              key={item.label}
              className="group relative rounded-2xl bg-white/[0.06] hover:bg-white/[0.10] border border-white/15 backdrop-blur-xs p-5 sm:p-7 text-center transition-all duration-300 hover:-translate-y-1 shadow-lg shadow-black/10"
            >
              <div className="w-11 h-11 sm:w-12 sm:h-12 mx-auto mb-4 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center group-hover:scale-105 transition-transform">
                <StatIcon type={item.icon} />
              </div>

              <div className="font-tiempos text-3xl sm:text-4xl lg:text-5xl font-semibold text-white tracking-tight leading-none">
                {counts[idx].toLocaleString("en-IN")}
                <span className="text-[#ffdf00]">{item.suffix}</span>
              </div>

              <p className="mt-2.5 text-sm sm:text-base font-bold text-white tracking-wide">
                {item.label}
              </p>
              <p className="mt-1 text-[11px] sm:text-xs text-slate-300 font-dm-sans">
                {item.sublabel}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
