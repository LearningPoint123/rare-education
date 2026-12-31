"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, Menu, ChevronRight, ChevronLeft, X } from "lucide-react";
import { HeroSlide, DEFAULT_HERO_SLIDES } from "@/types/slider";
import OxfordMenuOverlay from "./OxfordMenuOverlay";
import OxfordSearchOverlay from "./OxfordSearchOverlay";
import { IMAGE_BLUR_DATA_URL } from "@/lib/imagePlaceholder";

interface HomeHeroProps {
  logoUrl?: string;
  slides?: HeroSlide[];
  bannerHeight?: string;
}

export default function HomeHero({ logoUrl, slides = DEFAULT_HERO_SLIDES, bannerHeight = "720px" }: HomeHeroProps) {
  const activeSlides = slides && slides.length > 0 ? slides : DEFAULT_HERO_SLIDES;
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef<number>(0);

  const totalSlides = activeSlides.length;

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goToSlide = (idx: number) => {
    setCurrentSlide(idx);
  };

  // Autoplay functionality (6s interval)
  useEffect(() => {
    if (isPaused || totalSlides <= 1) return;
    const interval = setInterval(() => {
      nextSlide();
    }, 6000);
    return () => clearInterval(interval);
  }, [isPaused, nextSlide, totalSlides]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prevSlide();
      if (e.key === "ArrowRight") nextSlide();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nextSlide, prevSlide]);

  // Touch Swipe for Mobile Responsiveness
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchDeltaX.current = 0;
    setIsPaused(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    touchDeltaX.current = e.touches[0].clientX - touchStartX.current;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current !== null) {
      if (touchDeltaX.current < -45) {
        // Swiped Left -> Next Slide
        nextSlide();
      } else if (touchDeltaX.current > 45) {
        // Swiped Right -> Previous Slide
        prevSlide();
      }
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
    setIsPaused(false);
  };

  const active = activeSlides[currentSlide] || activeSlides[0];

  return (
    <section
      className="relative w-full min-h-[580px] sm:min-h-[660px] md:min-h-[720px] flex flex-col justify-between overflow-hidden bg-[#00152e]"
      style={{ minHeight: bannerHeight || undefined }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      aria-roledescription="carousel"
      aria-label="Rare Education Premier Highlights Slider"
    >
      {/* Background Images with Smooth Crossfade */}
      {activeSlides.map((slide, index) => {
        const isCurrent = index === currentSlide;
        return (
          <div
            key={slide.id || index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              isCurrent ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            <Image
              src={slide.imageUrl}
              alt={slide.title}
              fill
              priority={index === 0}
              loading={index === 0 ? undefined : "lazy"}
              fetchPriority={index === 0 ? "high" : "low"}
              decoding="async"
              placeholder="blur"
              blurDataURL={IMAGE_BLUR_DATA_URL}
              unoptimized={slide.imageUrl.startsWith("/uploads/")}
              className={`object-cover object-center brightness-100 transition-transform duration-10000 ease-out ${
                isCurrent ? "scale-105" : "scale-100"
              }`}
              sizes="100vw"
            />
          </div>
        );
      })}

      {/* Bottom-only Overlay: 100% clean & transparent from the top; smooth legibility contrast rising only from the bottom */}
      <div
        className="absolute inset-0 pointer-events-none z-20"
        style={{
          background:
            "linear-gradient(to top, rgba(0, 15, 35, 0.92) 0%, rgba(0, 15, 35, 0.70) 25%, rgba(0, 15, 35, 0.35) 45%, rgba(0, 15, 35, 0.08) 58%, transparent 68%)",
        }}
      />

      {/* ========================================================
          TRANSPARENT OVERLAY HEADER
          ======================================================== */}
      <div className="relative z-30 w-full max-w-[1360px] mx-auto pt-5 sm:pt-6 px-4 sm:px-6 md:px-10 flex items-center justify-between">
        {/* Top-Left Logo Card (1px white border, 5px padding, 60px height on sm screens) */}
        <Link
          href="/"
          className="bg-[#002147] border border-white p-[5px] rounded-[5px] shadow-2xl flex items-center justify-center group transition-transform hover:scale-102"
        >
          <div className="relative h-10 sm:h-[60px] w-auto flex items-center justify-center">
            <Image
              src={logoUrl || "/images/logo/main-logo.webp"}
              alt="Rare Education Logo"
              width={240}
              height={60}
              priority
              className="h-9 sm:h-[60px] w-auto object-contain filter drop-shadow-md brightness-110"
              unoptimized={logoUrl?.startsWith("http")}
            />
          </div>
        </Link>

        {/* Top-Right Navigation Pills (Exact Gap and Height matching Oxford Design) */}
        <div className="flex items-center gap-[20px]">
          {/* Left Pill: Admissions, News, Universities (Exact Height 40px, Left/Right Padding 20px) */}
          <ul className="hidden md:flex items-center h-[40px] gap-6 sm:gap-7 bg-[#002147] border border-white/10 rounded-[5px] px-5 shadow-xl m-0 list-none box-border">
            <li className="group flex items-center">
              <Link href="/admissions" className="nav-header-pill-item animated-underline leading-none">
                <span>Admissions</span>
              </Link>
            </li>
            <li className="group flex items-center">
              <Link href="/blog" className="nav-header-pill-item animated-underline leading-none">
                <span>Blogs</span>
              </Link>
            </li>
            <li className="group flex items-center">
              <Link href="/universities" className="nav-header-pill-item animated-underline leading-none">
                <span>Universities</span>
              </Link>
            </li>
          </ul>

          {/* Right Pill: Search 🔍 and Menu ☰ (Exact Same Height 40px, Left/Right Padding 20px) */}
          <div className="flex items-center h-[40px] gap-5 sm:gap-6 bg-[#002147] border border-white/10 rounded-[5px] px-5 shadow-xl box-border">
            <button
              type="button"
              onClick={() => {
                setIsSearchOpen((prev) => !prev);
                setIsMenuOpen(false);
              }}
              className="nav-header-pill-item inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors cursor-pointer group leading-none p-0 m-0 border-0 bg-transparent"
              aria-label={isSearchOpen ? "Close search" : "Open search"}
            >
              <span className="animated-underline">Search</span>
              {isSearchOpen ? (
                <X className="w-4 h-4 text-amber-300 shrink-0" strokeWidth={2.2} />
              ) : (
                <Search className="w-4 h-4 text-white group-hover:text-amber-300 transition-colors shrink-0" strokeWidth={1.8} />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsMenuOpen((prev) => !prev);
                setIsSearchOpen(false);
              }}
              className="nav-header-pill-item inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors cursor-pointer group leading-none p-0 m-0 border-0 bg-transparent"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            >
              <span className="animated-underline">Menu</span>
              {isMenuOpen ? (
                <X className="w-4 h-4 text-amber-300 shrink-0" strokeWidth={2.2} />
              ) : (
                <Menu className="w-4 h-4 text-white group-hover:text-amber-300 transition-colors shrink-0" strokeWidth={1.8} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Oxford University Style Full-Screen Interactive Search Overlay */}
      <OxfordSearchOverlay
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onOpenMenu={() => {
          setIsSearchOpen(false);
          setIsMenuOpen(true);
        }}
        logoUrl={logoUrl}
      />

      {/* Oxford University Style Full-Screen Interactive Drilldown Menu */}
      <OxfordMenuOverlay
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onOpenSearch={() => {
          setIsMenuOpen(false);
          setIsSearchOpen(true);
        }}
        logoUrl={logoUrl}
      />

      {/* ========================================================
          DYNAMIC SLIDER EDITORIAL CONTENT
          ======================================================== */}
      <div className="relative z-30 max-w-[1360px] w-full mx-auto px-4 sm:px-6 md:px-10 pb-8 sm:pb-12 md:pb-16 pt-12 sm:pt-16 text-white flex-1 flex flex-col justify-end">
        <div className="max-w-xl md:max-w-2xl space-y-3.5 sm:space-y-4">
          {/* Warm Golden Yellow Badge (Exact Oxford Style) */}
          {active.badge && (
            <span className="bg-[#f5c32c] text-[#111827] font-semibold text-xs sm:text-[13px] px-3 py-1.5 rounded-[3px] inline-block font-dm-sans shadow-xs">
              {active.badge}
            </span>
          )}

          {/* Authentic Newsreader Serif, 42px, Medium 500, Pure White with Crisp Shadow (H1 for SEO) */}
          <h1
            className="font-medium text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)] tracking-tight"
            style={{
              fontFamily: '"Newsreader", serif',
              fontOpticalSizing: "auto",
              fontSize: "clamp(26px, 3.4vw, 42.478px)",
              lineHeight: 1.18,
            }}
          >
            {active.title}
          </h1>

          {/* Subtitle Paragraph */}
          <p className="body-dm-sans text-white/95 max-w-xl leading-relaxed text-xs sm:text-sm md:text-base font-normal drop-shadow-[0_1px_4px_rgba(0,0,0,0.4)]">
            {active.subtitle}
          </p>

          {/* Cyan Button with Chevron (Exact Oxford Spec) */}
          <div className="pt-2 sm:pt-3">
            <a
              href={active.buttonLink === "#admissions" || active.buttonLink === "/#admissions" || !active.buttonLink ? "/contact" : active.buttonLink}
              className="inline-flex items-center space-x-2 bg-[#00c0f3] hover:bg-[#00a8d6] text-[#002147] font-bold text-xs sm:text-sm px-6 py-3.5 rounded-[5px] shadow-md transition-all font-dm-sans cursor-pointer group"
            >
              <span>{active.buttonText || "Read the full news story"}</span>
              <ChevronRight className="w-4 h-4 text-[#002147] transition-transform group-hover:translate-x-1" strokeWidth={2.5} />
            </a>
          </div>
        </div>

        {/* ========================================================
            SLIDER CONTROLS (RESPONSIVE ON MOBILE & DESKTOP)
            ======================================================== */}
        <div className="mt-6 sm:mt-8 pt-4 border-t border-white/10 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4">
          {/* Slide Indicator Dots / Pills */}
          <div className="flex items-center space-x-2">
            {activeSlides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => goToSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 sm:h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === currentSlide
                    ? "w-8 sm:w-10 bg-[#00c0f3]"
                    : "w-2 sm:w-2.5 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>

          {/* Interactive Navigation (Arrows + Slide Counter) */}
          <div className="flex items-center justify-between sm:justify-end space-x-4">
            {/* Number Counter */}
            <div className="font-dm-sans text-xs sm:text-sm font-semibold tracking-wider text-white/80">
              <span className="text-white text-sm sm:text-base font-bold">
                {String(currentSlide + 1).padStart(2, "0")}
              </span>
              <span className="text-white/40 mx-1.5">/</span>
              <span>{String(totalSlides).padStart(2, "0")}</span>
            </div>

            {/* Left & Right Circular Arrow Buttons */}
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-white/20 bg-[#002147]/80 hover:bg-[#002147] text-white flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-md cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-white/20 bg-[#002147]/80 hover:bg-[#002147] text-white flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-md cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
