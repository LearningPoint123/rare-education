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
      className="relative bg-gradient-to-r from-[#00152e] via-[#002147] to-[#062b59] py-7 sm:py-9 overflow-hidden border-y border-white/10"
    >
      {/* Subtle geometric background texture */}
      <div
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />

      <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
        {/* 4 Compact Stats Items */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {STATS.map((item, idx) => (
            <div
              key={item.label}
              className="group flex items-center justify-center sm:justify-start gap-3.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.10] border border-white/15 px-4 py-3.5 sm:px-5 sm:py-4 transition-all duration-200"
            >
              <div className="w-10 h-10 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                <StatIcon type={item.icon} />
              </div>

              <div className="min-w-0 text-left">
                <div className="font-tiempos text-2xl sm:text-3xl font-semibold text-white tracking-tight leading-none">
                  {counts[idx].toLocaleString("en-IN")}
                  <span className="text-[#ffdf00]">{item.suffix}</span>
                </div>
                <p className="mt-1 text-xs sm:text-sm font-semibold text-slate-200 truncate">
                  {item.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
