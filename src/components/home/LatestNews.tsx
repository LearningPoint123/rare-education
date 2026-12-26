"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { IMAGE_BLUR_DATA_URL } from "@/lib/imagePlaceholder";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

export interface NewsItem {
  badge: string;
  badgeBg: string;
  title: string;
  description: string;
  date: string;
  category: string;
  categoryColor: string;
  image: string;
  link?: string;
}

const NEWS_SLUG_MAP: { keywords: string[]; href: string }[] = [
  { keywords: ["rekib uddin", "mou", "tashkent medical academy"], href: "/blog/dr-rekib-uddin-mou-tashkent-medical-academy" },
  { keywords: ["samarkand university hostels", "settles into secure"], href: "/blog/indian-students-settle-samarkand-university-hostels" },
  { keywords: ["integrated fmge", "next coaching classes"], href: "/blog/integrated-fmge-next-coaching-2026-batch" },
  { keywords: ["direct admission & visa processing open", "uzbekistan govt universities"], href: "/blog/direct-admission-visa-uzbekistan-govt-universities" },
  { keywords: ["nmc gazette guidelines"], href: "/blog/nmc-gazette-rules-mbbs-abroad" },
];

function resolveNewsHref(title?: string, link?: string): string {
  const clean = (link || "").trim();
  if (clean && clean !== "/blog" && clean !== "#" && !clean.startsWith("#")) {
    return clean;
  }
  const t = (title || "").toLowerCase();
  for (const m of NEWS_SLUG_MAP) {
    if (m.keywords.every((kw) => t.includes(kw)) || m.keywords.some((kw) => t.includes(kw))) {
      return m.href;
    }
  }
  return "/blog";
}

const NEWS_ITEMS: NewsItem[] = [
  {
    badge: "OFFICIAL MOU",
    badgeBg: "bg-[#ffdf00] text-slate-950",
    title: "Dr. Rekib Uddin signs strategic MOU with Rector of Tashkent Medical Academy",
    description:
      "Exclusive bilateral agreement expands direct clinical training quotas and English-medium seats for Indian medical aspirants.",
    date: "19 Nov 2026",
    category: "University Partnerships",
    categoryColor: "text-blue-700",
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=800&auto=format&fit=crop",
    link: "/blog/dr-rekib-uddin-mou-tashkent-medical-academy",
  },
  {
    badge: "CAMPUS LIFE",
    badgeBg: "bg-[#ffdf00] text-slate-950",
    title: "New batch of Indian students settles into secure Samarkand University hostels",
    description:
      "Comfortable living with dedicated North & South Indian mess, biometric 24/7 security, and local Indian caretakers.",
    date: "18 Nov 2026",
    category: "Student Welfare",
    categoryColor: "text-emerald-700",
    image:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=800&auto=format&fit=crop",
    link: "/blog/indian-students-settle-samarkand-university-hostels",
  },
  {
    badge: "ACADEMIC",
    badgeBg: "bg-[#ffdf00] text-slate-950",
    title: "Integrated FMGE & NExT coaching classes commence for 2026 batch",
    description:
      "Specialized medical licensing preparation starting from 1st year led by top Indian faculties alongside hospital rotations.",
    date: "16 Nov 2026",
    category: "Medical Licensing",
    categoryColor: "text-indigo-700",
    image:
      "https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=800&auto=format&fit=crop",
    link: "/blog/integrated-fmge-next-coaching-2026-batch",
  },
  {
    badge: "ADMISSIONS",
    badgeBg: "bg-[#ffdf00] text-slate-950",
    title: "Direct Admission & Visa processing open for Uzbekistan Govt Universities",
    description:
      "Streamlined admissions without sub-agents, complete MEA apostille, official university invitation letters, and airport reception.",
    date: "14 Nov 2026",
    category: "Admissions 2026-27",
    categoryColor: "text-amber-700",
    image:
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800&auto=format&fit=crop",
    link: "/blog/direct-admission-visa-uzbekistan-govt-universities",
  },
  {
    badge: "NMC UPDATE",
    badgeBg: "bg-[#ffdf00] text-slate-950",
    title: "NMC Gazette Guidelines 2026: 100% compliance verified across partner colleges",
    description:
      "Rigorous alignment with 54 months English-medium curriculum, bedside clinical rotations, and license to practice verification.",
    date: "12 Nov 2026",
    category: "Regulatory Advisory",
    categoryColor: "text-purple-700",
    image:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=800&auto=format&fit=crop",
    link: "/blog",
  },
  {
    badge: "EVENT",
    badgeBg: "bg-[#ffdf00] text-slate-950",
    title: "Rare Education hosts national parent orientation & student felicitation meet",
    description:
      "Parents connect live with hostel wardens, Indian mess chefs, and senior scholars currently pursuing clinical years in Uzbekistan.",
    date: "09 Nov 2026",
    category: "Parent Desk",
    categoryColor: "text-teal-700",
    image:
      "https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=800&auto=format&fit=crop",
    link: "/blog",
  },
  {
    badge: "BILATERAL",
    badgeBg: "bg-[#ffdf00] text-slate-950",
    title: "Uzbek Ministry of Higher Education delegation visits Rare Education corporate desk",
    description:
      "High-level bilateral dialogue establishing expanded hostel blocks, student safety protocols, and direct fee payment channels.",
    date: "05 Nov 2026",
    category: "Government Relations",
    categoryColor: "text-blue-700",
    image:
      "https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=800&auto=format&fit=crop",
    link: "/blog",
  },
  {
    badge: "SCHOLARSHIP",
    badgeBg: "bg-[#ffdf00] text-slate-950",
    title: "Merit scholarships announced for NEET 2026 qualifiers from Assam & North East",
    description:
      "Exclusive grants providing tuition fee waivers for meritorious medical aspirants joining government medical universities.",
    date: "02 Nov 2026",
    category: "Student Grants",
    categoryColor: "text-emerald-700",
    image:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=800&auto=format&fit=crop",
    link: "/blog",
  },
];

interface LatestNewsProps {
  title?: string;
  linkText?: string;
  linkHref?: string;
  items?: NewsItem[];
}

export default function LatestNews({
  title = "Latest News & Admission Announcements",
  linkText = "Read all blogs & articles",
  linkHref = "/blog",
  items = NEWS_ITEMS,
}: LatestNewsProps) {
  const displayItems = items && items.length > 0 ? items : NEWS_ITEMS;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(4);
  const [isHovered, setIsHovered] = useState(false);

  // Mouse & Touch Drag-to-slide state
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [hasDragged, setHasDragged] = useState(false);

  // Responsive items count detector
  useEffect(() => {
    const updateVisible = () => {
      if (window.innerWidth < 640) {
        setVisibleCount(1);
      } else if (window.innerWidth < 1024) {
        setVisibleCount(2);
      } else {
        setVisibleCount(4);
      }
    };
    updateVisible();
    window.addEventListener("resize", updateVisible);
    return () => window.removeEventListener("resize", updateVisible);
  }, []);

  const maxIndex = Math.max(0, displayItems.length - visibleCount);

  useEffect(() => {
    if (currentIndex > maxIndex) {
      setCurrentIndex(maxIndex);
    }
  }, [maxIndex, currentIndex]);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  // Autoplay (5s cycle, paused on hover)
  useEffect(() => {
    if (isHovered || maxIndex === 0) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(interval);
  }, [isHovered, maxIndex]);

  // Mouse Drag Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    setDragStartX(e.clientX);
    setDragOffset(0);
    setHasDragged(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const diff = e.clientX - dragStartX;
    setDragOffset(diff);
    if (Math.abs(diff) > 8) {
      setHasDragged(true);
    }
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    const threshold = 40;
    if (dragOffset < -threshold) {
      nextSlide();
    } else if (dragOffset > threshold) {
      prevSlide();
    }
    setDragOffset(0);
    setTimeout(() => {
      setHasDragged(false);
    }, 100);
  };

  const handleMouseLeave = () => {
    if (isDragging) {
      handleMouseUp();
    }
  };

  // Touch Swipe Handlers for Mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    setDragStartX(e.touches[0].clientX);
    setDragOffset(0);
    setHasDragged(false);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const diff = e.touches[0].clientX - dragStartX;
    setDragOffset(diff);
    if (Math.abs(diff) > 8) {
      setHasDragged(true);
    }
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    const threshold = 40;
    if (dragOffset < -threshold) {
      nextSlide();
    } else if (dragOffset > threshold) {
      prevSlide();
    }
    setDragOffset(0);
    setTimeout(() => {
      setHasDragged(false);
    }, 100);
  };

  return (
    <section id="news" className="bg-[#F5F5F7] py-12 sm:py-16 border-b border-slate-200">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
        {/* Header Row - Fully Responsive & Mobile-Optimized */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-8 border-b border-slate-300 pb-3 sm:pb-4">
          <h2 className="heading-tiempos-h2-dark font-tiempos max-w-2xl">{title}</h2>

          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 w-full sm:w-auto">
            <Link
              href={linkHref}
              className="nav-link-dm-sans animated-underline flex items-center space-x-1 text-xs font-semibold text-slate-700 hover:text-[#002147]"
            >
              <span>{linkText}</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1 inline" />
            </Link>

            {/* Slider Controls */}
            <div className="flex items-center space-x-1.5 shrink-0">
              <button
                type="button"
                onClick={prevSlide}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-white transition-all active:scale-95 cursor-pointer shadow-2xs"
                aria-label="Previous news slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#002147] text-white flex items-center justify-center hover:bg-[#0c2e59] transition-all active:scale-95 shadow-xs cursor-pointer"
                aria-label="Next news slide"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Carousel Slider Viewport */}
        <div
          className={`overflow-hidden ${
            isDragging ? "select-none cursor-grabbing" : "cursor-grab"
          }`}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => {
            setIsHovered(false);
            handleMouseLeave();
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className={`flex gap-6 ${
              isDragging ? "" : "transition-transform duration-500 ease-out"
            }`}
            style={{
              transform: `translateX(calc(-${currentIndex} * ((100% + 24px) / ${visibleCount}) + ${dragOffset}px))`,
            }}
          >
            {displayItems.map((item, idx) => {
              const targetHref = resolveNewsHref(item.title, item.link);
              return (
                <article
                  key={idx}
                  className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] shrink-0 bg-white border border-slate-200 rounded-t-[35px] overflow-hidden shadow-xs flex flex-col justify-between group"
                >
                  <div>
                    <Link
                      href={targetHref}
                      onClick={(e) => {
                        if (hasDragged) e.preventDefault();
                      }}
                      className="block relative h-48 w-full overflow-hidden bg-slate-100 rounded-t-[35px]"
                    >
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        loading="lazy"
                        decoding="async"
                        placeholder="blur"
                        blurDataURL={IMAGE_BLUR_DATA_URL}
                        unoptimized={Boolean(
                          item.image?.startsWith("http") || item.image?.startsWith("/uploads")
                        )}
                        draggable={false}
                        className="object-cover rounded-t-[35px] group-hover:scale-105 transition-transform duration-500 pointer-events-none"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                      <span
                        className={`absolute top-4 left-5 ${item.badgeBg} font-bold text-[10px] tracking-wider uppercase px-2 py-0.5`}
                      >
                        {item.badge}
                      </span>
                    </Link>
                    <div className="p-5">
                      <h3 className="heading-tiempos-card mb-2">
                        <Link
                          href={targetHref}
                          onClick={(e) => {
                            if (hasDragged) e.preventDefault();
                          }}
                          className="animated-underline"
                        >
                          {item.title}
                        </Link>
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-3">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold text-slate-400">
                    <span>{item.date}</span>
                    <span className={`${item.categoryColor} font-bold`}>
                      {item.category}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Pagination Dots */}
        {maxIndex > 0 && (
          <div className="flex justify-center items-center space-x-2 mt-8">
            {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === currentIndex
                    ? "w-7 bg-[#002147]"
                    : "w-2 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
