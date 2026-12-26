"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { IMAGE_BLUR_DATA_URL } from "@/lib/imagePlaceholder";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { resolveClinicalHref } from "@/data/clinicalTrainingPages";

export interface ClinicalItem {
  tag?: string;
  title: string;
  description: string;
  image: string;
  link?: string;
}

interface ClinicalTrainingProps {
  title?: string;
  linkText?: string;
  linkHref?: string;
  items?: ClinicalItem[];
}

const DEFAULT_CLINICAL_ITEMS: ClinicalItem[] = [
  {
    tag: "FMGE & NEXT SUPPORT",
    title: "From Admission to Licensure",
    description:
      "End-to-end guidance from first semester anatomy to rigorous Indian FMGE/NExT screening test coaching.",
    image:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=800&auto=format&fit=crop",
    link: "#licensing",
  },
  {
    tag: "CLINICAL ROTATIONS",
    title: "19+ Affiliated Clinical Hospitals",
    description:
      "Direct clinical hospital rotations, patient bedside case studies, and surgical theater observations.",
    image:
      "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=800&auto=format&fit=crop",
    link: "#licensing",
  },
  {
    tag: "NMC COMPLIANT",
    title: "NMC & WHO Aligned 6-Year Program",
    description:
      "5.5 years academic course + 12 months clinical internship fully compliant with NMC India Gazette rules.",
    image:
      "https://images.unsplash.com/photo-1579154204601-01588f351e67?q=80&w=800&auto=format&fit=crop",
    link: "#licensing",
  },
  {
    tag: "GLOBAL ACCREDITATION",
    title: "Global Medical Recognition (WDOMS)",
    description:
      "Degrees listed in WDOMS, ECFMG (USA), GMC (UK), and valid for medical licensure worldwide.",
    image:
      "https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=800&auto=format&fit=crop",
    link: "#licensing",
  },
  {
    tag: "SIMULATION LABS",
    title: "3D Digital Anatomy & Surgical Robotics",
    description:
      "Virtual dissection tables, high-fidelity emergency medical mannequins, and state-of-the-art diagnostic laboratories.",
    image:
      "https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=800&auto=format&fit=crop",
    link: "#licensing",
  },
  {
    tag: "EXPOSURE",
    title: "High Patient Inflow & Clinical Rotations",
    description:
      "Practical bedside patient case studies starting from 3rd year across government tertiary healthcare hospitals.",
    image:
      "https://images.unsplash.com/photo-1527613426441-4da17471b66d?q=80&w=800&auto=format&fit=crop",
    link: "#licensing",
  },
];

export default function ClinicalTraining({
  title = "Clinical Training & Medical Licensing Excellence",
  linkText = "Licensing & FMGE overview",
  linkHref = "/clinical-training",
  items = DEFAULT_CLINICAL_ITEMS,
}: ClinicalTrainingProps) {
  const displayItems = items && items.length > 0 ? items : DEFAULT_CLINICAL_ITEMS;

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
    <section id="research" className="bg-[#FFFFFF] py-12 sm:py-16 border-b border-slate-200">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
        {/* Header Row - Fully Responsive & Mobile-Optimized */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-8 border-b border-slate-200 pb-3 sm:pb-4">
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
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-all active:scale-95 cursor-pointer shadow-2xs"
                aria-label="Previous clinical slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#002147] text-white flex items-center justify-center hover:bg-[#0c2e59] transition-all active:scale-95 shadow-xs cursor-pointer"
                aria-label="Next clinical slide"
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
              const targetHref = resolveClinicalHref(item);
              return (
                <div
                  key={idx}
                  className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] shrink-0 border border-slate-200 bg-white rounded-t-[35px] overflow-hidden shadow-xs flex flex-col justify-between group"
                >
                  <div>
                    <Link
                      href={targetHref}
                      onClick={(e) => {
                        if (hasDragged) e.preventDefault();
                      }}
                      className="block relative h-44 w-full overflow-hidden bg-slate-100 rounded-t-[35px]"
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
                      {item.tag && (
                        <span className="absolute top-4 left-5 bg-[#ffdf00] text-slate-950 font-bold text-[10px] tracking-wider uppercase px-2 py-0.5 font-dm-sans pointer-events-none">
                          {item.tag}
                        </span>
                      )}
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
                      <p className="text-sm text-slate-600 leading-relaxed font-dm-sans">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-4">
                    <Link
                      href={targetHref}
                      onClick={(e) => {
                        if (hasDragged) e.preventDefault();
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1e3e8a] hover:text-[#002147]"
                    >
                      <span>View details</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>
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
