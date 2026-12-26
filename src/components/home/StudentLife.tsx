"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { IMAGE_BLUR_DATA_URL } from "@/lib/imagePlaceholder";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { resolveStudentLifeHref } from "@/data/studentLifePages";

export interface StudentLifeItem {
  title: string;
  description: string;
  image: string;
  link?: string;
}

interface StudentLifeProps {
  title?: string;
  linkText?: string;
  linkHref?: string;
  items?: StudentLifeItem[];
}

const DEFAULT_STUDENT_LIFE_ITEMS: StudentLifeItem[] = [
  {
    title: "Indian Hostels & Homely Mess (All 3 Countries)",
    description:
      "Separate student hostels and North & South Indian food options across Uzbekistan, Mongolia, and the Philippines — keeping students comfortable away from home.",
    image:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=800&auto=format&fit=crop",
    link: "/student-life/indian-hostels-homely-mess",
  },
  {
    title: "100% English-Medium Classes Across 8 Universities",
    description:
      "Structured English-medium MBBS/MD cohorts across Samarkand, Tashkent, Bukhara, Andijan, Kursk, Mongolian National, Ikh Zasag & AMA School of Medicine.",
    image:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=800&auto=format&fit=crop",
    link: "/student-life/separate-classes-for-indians",
  },
  {
    title: "Uzbekistan Student Cities (5 Partner Universities)",
    description:
      "Historic Silk Road living across Samarkand, Tashkent, Bukhara & Andijan with ~2.5 to 3 hour direct flights from New Delhi and vibrant Indian cohorts.",
    image:
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800&auto=format&fit=crop",
    link: "/student-life/direct-flights-travel",
  },
  {
    title: "Mongolia Campus Life (2 Partner Universities)",
    description:
      "International medical campus life in Ulaanbaatar at Mongolian National University & Ikh Zasag International University with centrally heated hostels and clinical labs.",
    image:
      "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop",
    link: "/student-life/safe-silk-road-culture",
  },
  {
    title: "Philippines English Immersion (AMA School of Medicine)",
    description:
      "Warm tropical student living in Makati, Metro Manila with 100% English-speaking hospital clerkships, US-patterned MD learning, and active Indian associations.",
    image:
      "https://images.unsplash.com/photo-1526676037777-05a232554f77?q=80&w=800&auto=format&fit=crop",
    link: "/student-life/recreation-sports-grounds",
  },
  {
    title: "24/7 On-Ground Coordinators & Parent Support",
    description:
      "Dedicated local wardens, biometric hostel safety, Diwali & Holi campus celebrations, sports facilities, and regular parent updates across all 3 countries.",
    image:
      "https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?q=80&w=800&auto=format&fit=crop",
    link: "/student-life/round-the-clock-indian-wardens",
  },
];

export default function StudentLife({
  title = "Student Life Across Our Partner Countries",
  linkText = "Student experience & culture",
  linkHref = "/student-life",
  items = DEFAULT_STUDENT_LIFE_ITEMS,
}: StudentLifeProps) {
  const displayItems = items && items.length > 0 ? items : DEFAULT_STUDENT_LIFE_ITEMS;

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
    <section id="student-life" className="bg-[#F5F5F7] py-12 sm:py-16 border-b border-slate-200">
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
                aria-label="Previous student life slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#002147] text-white flex items-center justify-center hover:bg-[#0c2e59] transition-all active:scale-95 shadow-xs cursor-pointer"
                aria-label="Next student life slide"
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
              const targetHref = resolveStudentLifeHref(item.title, item.link);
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
                      className="block relative h-56 w-full overflow-hidden bg-slate-100 shadow-xs rounded-t-[35px]"
                    >
                      <Image
                        src={item.image || "/images/campus.webp"}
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
                    <span>Explore details</span>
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
