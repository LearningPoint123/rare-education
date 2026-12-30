"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { IMAGE_BLUR_DATA_URL } from "@/lib/imagePlaceholder";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

interface UniversityItem {
  name: string;
  description: string;
  image: string;
  link: string;
}

const UNIVERSITIES: UniversityItem[] = [
  {
    name: "Samarkand State Medical University",
    description:
      "One of the oldest and most prestigious medical universities in Central Asia with 6 teaching hospitals, 3,000+ beds, and separate Indian hostels.",
    image: "/images/campus.webp",
    link: "/university/samarkand-state-medical-university",
  },
  {
    name: "Tashkent State Medical University",
    description:
      "Apex government medical university located in Tashkent with advanced simulation centers, robotic surgery units, and international medical faculty.",
    image: "/images/campus.webp",
    link: "/university/tashkent-state-medical-university",
  },
  {
    name: "Bukhara State Medical Institute",
    description:
      "Historic university named after Avicenna in Bukhara, featuring modern clinical dissection labs, smart hospital wards, and high clinical patient exposure.",
    image: "/images/campus.webp",
    link: "/university/bukhara-state-medical-institute",
  },
  {
    name: "Andijan State Medical Institute",
    description:
      "Leading institute in the Fergana Valley with state-of-the-art diagnostic clinics, English medium faculty, and dedicated Indian student mess.",
    image: "/images/campus.webp",
    link: "/university/andijan-state-medical-institute",
  },
  {
    name: "Kursk State Medical University (KSMU)",
    description:
      "Renowned international branch in Tashkent providing European-standard clinical education, English-medium instruction, and dedicated Indian student support.",
    image: "/images/campus.webp",
    link: "/university/kursk-state-medical-university",
  },
];

interface TopUniversitiesProps {
  title?: string;
  linkText?: string;
  linkHref?: string;
  items?: UniversityItem[];
}

export default function TopUniversities({
  title = "Our Top Medical Universities for Studying Abroad",
  linkText = "Explore all universities",
  linkHref = "/universities",
  items = UNIVERSITIES,
}: TopUniversitiesProps) {
  const displayItems = items && items.length > 0 ? items : UNIVERSITIES;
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

  // Keep index within bounds on resize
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
    <section id="universities" className="bg-[#FFFFFF] py-12 sm:py-16 border-b border-slate-200">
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
                aria-label="Previous university slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#002147] text-white flex items-center justify-center hover:bg-[#0c2e59] transition-all active:scale-95 shadow-xs cursor-pointer"
                aria-label="Next university slide"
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
            {displayItems.map((univ, idx) => (
              <div
                key={idx}
                className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] shrink-0 space-y-3 group flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-56 w-full overflow-hidden bg-slate-100 shadow-xs rounded-t-[35px]">
                    <Image
                      src={univ.image || "/images/campus.webp"}
                      alt={univ.name}
                      fill
                      loading="lazy"
                      decoding="async"
                      placeholder="blur"
                      blurDataURL={IMAGE_BLUR_DATA_URL}
                      unoptimized={Boolean(
                        univ.image?.startsWith("http") || univ.image?.startsWith("/uploads")
                      )}
                      draggable={false}
                      className="object-cover rounded-t-[35px] group-hover:scale-105 transition-transform duration-500 pointer-events-none"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                  </div>
                  <h3 className="heading-tiempos-card mt-3">
                    <Link
                      href={univ.link || "#universities"}
                      onClick={(e) => {
                        if (hasDragged) e.preventDefault();
                      }}
                      className="animated-underline"
                    >
                      {univ.name}
                    </Link>
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed font-dm-sans mt-1.5">
                    {univ.description}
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
