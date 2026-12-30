"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { IMAGE_BLUR_DATA_URL } from "@/lib/imagePlaceholder";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

interface CampusItem {
  name: string;
  description: string;
  image: string;
  link: string;
}

const PARTNER_CAMPUSES: CampusItem[] = [
  {
    name: "Tashkent Medical Academy",
    description:
      "Capital city campus with ultra-modern simulation centers, advanced diagnostic labs, and referral clinical hospitals.",
    image:
      "https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?q=80&w=800&auto=format&fit=crop",
    link: "/university/tashkent-state-medical-university",
  },
  {
    name: "Samarkand State Medical University",
    description:
      "Centuries-old medical legacy with state-of-the-art digital 3D anatomy tables and 19 affiliated hospitals.",
    image:
      "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop",
    link: "/university/samarkand-state-medical-university",
  },
  {
    name: "Karshi State University",
    description:
      "Sprawling green university campus with exclusive Indian student hostels, sports grounds, and research faculties.",
    image:
      "https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=800&auto=format&fit=crop",
    link: "/mbbs-in-uzbekistan#universities",
  },
  {
    name: "Bukhara State Medical Institute",
    description:
      "Integrated medical campus featuring on-site hostels, clinics, sports complexes, and extensive medical libraries.",
    image:
      "https://images.unsplash.com/photo-1581056771107-24ca5f033842?q=80&w=800&auto=format&fit=crop",
    link: "/university/bukhara-state-medical-institute",
  },
  {
    name: "Andijan State Medical Institute",
    description:
      "Premier Fergana Valley medical campus with dedicated 700+ bed clinical training complex and Indian hostel mess.",
    image:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=800&auto=format&fit=crop",
    link: "/university/andijan-state-medical-institute",
  },
  {
    name: "Fergana Public Health Medical Institute",
    description:
      "Contemporary healthcare campus offering English-medium MBBS, modern anatomy simulation labs, and peaceful study zones.",
    image:
      "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?q=80&w=800&auto=format&fit=crop",
    link: "/mbbs-in-uzbekistan#universities",
  },
  {
    name: "Termez Branch of TMA",
    description:
      "Southern regional medical academy featuring direct faculty mentorship and high clinical patient inflow.",
    image:
      "https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=800&auto=format&fit=crop",
    link: "/mbbs-in-uzbekistan#universities",
  },
  {
    name: "Urgench Branch of TMA",
    description:
      "Khorezm region medical center with cutting-edge emergency care simulation suites and comprehensive library facilities.",
    image:
      "https://images.unsplash.com/photo-1527613426441-4da17471b66d?q=80&w=800&auto=format&fit=crop",
    link: "/mbbs-in-uzbekistan#universities",
  },
];

interface ExploreCampusesProps {
  title?: string;
  linkText?: string;
  linkHref?: string;
  items?: CampusItem[];
}

export default function ExploreCampuses({
  title = "Explore Our Premier Partner Medical Campuses",
  linkText = "All partner universities",
  linkHref = "#universities",
  items = PARTNER_CAMPUSES,
}: ExploreCampusesProps) {
  const displayItems = items && items.length > 0 ? items : PARTNER_CAMPUSES;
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
    <section id="campuses" className="bg-[#FFFFFF] py-12 sm:py-16 border-b border-slate-200">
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
                aria-label="Previous campus slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#002147] text-white flex items-center justify-center hover:bg-[#0c2e59] transition-all active:scale-95 shadow-xs cursor-pointer"
                aria-label="Next campus slide"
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
            {displayItems.map((campus, idx) => (
              <div
                key={idx}
                className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] shrink-0 space-y-3 group flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-56 w-full overflow-hidden bg-slate-100 shadow-xs">
                    <Image
                      src={campus.image}
                      alt={campus.name}
                      fill
                      loading="lazy"
                      decoding="async"
                      placeholder="blur"
                      blurDataURL={IMAGE_BLUR_DATA_URL}
                      draggable={false}
                      className="object-cover group-hover:scale-105 transition-transform duration-500 pointer-events-none"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                  </div>
                  <h3 className="heading-tiempos-card mt-3">
                    <Link
                      href={campus.link || "#universities"}
                      onClick={(e) => {
                        if (hasDragged) e.preventDefault();
                      }}
                      className="animated-underline"
                    >
                      {campus.name}
                    </Link>
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed font-dm-sans mt-1.5">
                    {campus.description}
                  </p>
                </div>
              </div>
            ))}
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
