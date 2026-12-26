"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { IMAGE_BLUR_DATA_URL } from "@/lib/imagePlaceholder";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { resolveAdmissionStepHref } from "@/data/admissionStepPages";

interface StepItem {
  step: string;
  title: string;
  description: string;
  image: string;
  link: string;
}

const ADMISSION_STEPS: StepItem[] = [
  {
    step: "STEP 01",
    title: "Step 1: Apply Online with Official Contractor",
    description:
      "Fill out the application with your NEET scorecard and academic certificates for instant eligibility check.",
    image:
      "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=800&auto=format&fit=crop",
    link: "#admissions",
  },
  {
    step: "STEP 02",
    title: "Step 2: Receive Official Admission Letter",
    description:
      "Our direct university desk processes your application and the government medical college issues your verified admission letter.",
    image:
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?q=80&w=800&auto=format&fit=crop",
    link: "#admissions",
  },
  {
    step: "STEP 03",
    title: "Step 3: Visa Approval & MEA Apostille",
    description:
      "Complete documentation handling including Ministry of External Affairs (MEA) apostille and embassy student visa clearance.",
    image:
      "https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=800&auto=format&fit=crop",
    link: "#admissions",
  },
  {
    step: "STEP 04",
    title: "Step 4: Airport Reception & Hostel Settling",
    description:
      "Group departure from India, reception at airport by team Rare Education, direct hostel check-in, and local city orientation.",
    image:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=800&auto=format&fit=crop",
    link: "#admissions",
  },
  {
    step: "STEP 05",
    title: "Step 5: Campus Registration & Medical Checkup",
    description:
      "Completion of official university enrollment registers, state student ID issuance, and routine preventive health checkup.",
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=800&auto=format&fit=crop",
    link: "#admissions-guide",
  },
  {
    step: "STEP 06",
    title: "Step 6: Class Induction & Mess Allocation",
    description:
      "Orientation tour of digital anatomy labs, allocation of student wing rooms, and registration with North & South Indian mess chefs.",
    image:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=800&auto=format&fit=crop",
    link: "#admissions-guide",
  },
];

interface AdmissionProcessProps {
  title?: string;
  linkText?: string;
  linkHref?: string;
  items?: StepItem[];
}

export default function AdmissionProcess({
  title = "Admission Process: How to Apply with Rare Education",
  linkText = "Complete admission checklist",
  linkHref = "/admission-process",
  items = ADMISSION_STEPS,
}: AdmissionProcessProps) {
  const displayItems = items && items.length > 0 ? items : ADMISSION_STEPS;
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
    <section id="admissions" className="bg-[#F5F5F7] py-12 sm:py-16 border-b border-slate-200">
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
                aria-label="Previous step slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#002147] text-white flex items-center justify-center hover:bg-[#0c2e59] transition-all active:scale-95 shadow-xs cursor-pointer"
                aria-label="Next step slide"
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
              const targetHref = resolveAdmissionStepHref(item);
              return (
                <div
                  key={idx}
                  className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] shrink-0 space-y-3 group flex flex-col justify-between"
                >
                  <div>
                    <Link
                      href={targetHref}
                      onClick={(e) => {
                        if (hasDragged) e.preventDefault();
                      }}
                      className="block relative h-56 w-full overflow-hidden bg-slate-100 shadow-xs"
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
                        className="object-cover group-hover:scale-105 transition-transform duration-500 pointer-events-none"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                      <span className="absolute top-3 left-3 bg-[#ffdf00] text-slate-950 font-bold text-[10px] tracking-wider uppercase px-2 py-0.5 font-dm-sans pointer-events-none">
                        {item.step}
                      </span>
                    </Link>
                    <h3 className="heading-tiempos-card mt-3">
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
                    <p className="text-sm text-slate-600 leading-relaxed font-dm-sans mt-1.5">
                      {item.description}
                    </p>
                  </div>
                  <Link
                    href={targetHref}
                    onClick={(e) => {
                      if (hasDragged) e.preventDefault();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1e3e8a] hover:text-[#002147] pt-1"
                  >
                    <span>Read step details</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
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
