"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { IMAGE_BLUR_DATA_URL } from "@/lib/imagePlaceholder";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface CampusCard {
  tag: string;
  tagColor: string;
  title: string;
  imageUrl: string;
  link: string;
}

const DEFAULT_CAMPUS_CARDS: CampusCard[] = [
  {
    tag: "UZBEKISTAN • 5 UNIVERSITIES",
    tagColor: "text-amber-300",
    title: "Samarkand, Tashkent, Bukhara & Andijan: Historic State Medical Campuses",
    imageUrl: "/images/campus.webp",
    link: "/mbbs-in-uzbekistan",
  },
  {
    tag: "MONGOLIA • 2 UNIVERSITIES",
    tagColor: "text-emerald-300",
    title: "Ulaanbaatar Medical Hub: Mongolian National University & Ikh Zasag International",
    imageUrl: "/images/campus.webp",
    link: "/mbbs-in-mongolia",
  },
  {
    tag: "PHILIPPINES • MANILA HUB",
    tagColor: "text-[#00c0f3]",
    title: "AMA School of Medicine, Makati: English-Speaking US-Patterned MD Campus",
    imageUrl: "/images/destinations/philippines-bg.webp",
    link: "/mbbs-in-philippines",
  },
  {
    tag: "ALL 8 PARTNER UNIVERSITIES",
    tagColor: "text-rose-300",
    title: "Modern Clinical Simulation Labs, Teaching Hospitals & Dedicated Indian Support",
    imageUrl: "/images/campus.webp",
    link: "/universities",
  },
];

export default function DiscoverCampuses({ cards }: { cards?: CampusCard[] }) {
  const displayCards = cards && cards.length > 0 ? cards : DEFAULT_CAMPUS_CARDS;
  const [currentIndex, setCurrentIndex] = useState(0);

  // Mouse & Touch Drag-to-slide state
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [hasDragged, setHasDragged] = useState(false);

  // Responsive: On desktop show 3 items, mobile 1 item
  const maxIndexMobile = displayCards.length - 1;
  const maxIndexDesktop = Math.max(0, displayCards.length - 3);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : maxIndexMobile));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev < maxIndexMobile ? prev + 1 : 0));
  };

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

  // Touch Handlers for Mobile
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
    <section className="bg-[#F5F5F7] py-12 sm:py-16 border-y border-slate-200">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-8 border-b border-slate-300 pb-3 sm:pb-4">
          <h2 className="heading-tiempos-h2-dark font-tiempos max-w-2xl">
            Discover Life at Rare Education Partner Campuses
          </h2>
          <div className="flex items-center justify-end space-x-1.5 shrink-0">
            <button
              type="button"
              onClick={prevSlide}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-white transition-all hover:scale-105 active:scale-95 shadow-xs cursor-pointer"
              aria-label="Previous campus slide"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#002147] text-white flex items-center justify-center hover:bg-[#0c2e59] transition-all hover:scale-105 active:scale-95 shadow-xs cursor-pointer"
              aria-label="Next campus slide"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Carousel Slider Container */}
        <div
          className={`overflow-hidden ${
            isDragging ? "select-none cursor-grabbing" : "cursor-grab"
          }`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Mobile Single View (1 card per slide with smooth translate) */}
          <div className="block md:hidden">
            <div
              className={`flex ${
                isDragging ? "" : "transition-transform duration-500 ease-out"
              }`}
              style={{
                transform: `translateX(calc(-${currentIndex * 100}% + ${dragOffset}px))`,
              }}
            >
              {displayCards.map((card, idx) => (
                <div key={idx} className="w-full shrink-0 px-1">
                  <Link
                    href={card.link}
                    onClick={(e) => {
                      if (hasDragged) e.preventDefault();
                    }}
                    className="relative block h-72 rounded-none overflow-hidden group shadow-md bg-slate-900"
                  >
                    <Image
                      src={card.imageUrl || "/images/campus.webp"}
                      alt={card.title}
                      fill
                      loading="lazy"
                      decoding="async"
                      placeholder="blur"
                      blurDataURL={IMAGE_BLUR_DATA_URL}
                      unoptimized={Boolean(
                        card.imageUrl?.startsWith("http") || card.imageUrl?.startsWith("/uploads")
                      )}
                      draggable={false}
                      className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 pointer-events-none"
                      sizes="100vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#00152e] via-[#00152e]/40 to-transparent pointer-events-none" />
                    <div className="absolute bottom-5 left-5 right-5 text-white pointer-events-none">
                      <span className={`text-[10px] font-bold ${card.tagColor} uppercase tracking-wider block mb-1 font-dm-sans`}>
                        {card.tag}
                      </span>
                      <h3 className="heading-tiempos-card-white leading-tight">
                        <span className="animated-underline">{card.title}</span>
                      </h3>
                    </div>
                  </Link>
                </div>
              ))}
            </div>

            {/* Mobile Dots */}
            <div className="flex justify-center items-center space-x-2 mt-5">
              {displayCards.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === currentIndex ? "w-6 bg-[#002147]" : "w-2 bg-slate-300"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Desktop Multi-Card View */}
          <div className="hidden md:block">
            <div
              className={`flex gap-6 ${
                isDragging ? "" : "transition-transform duration-500 ease-out"
              }`}
              style={{
                transform: `translateX(calc(-${Math.min(currentIndex, maxIndexDesktop) * (100 / 3 + 2)}% + ${dragOffset}px))`,
              }}
            >
              {displayCards.map((card, idx) => (
                <div key={idx} className="w-[calc(33.333%-1rem)] shrink-0">
                  <Link
                    href={card.link}
                    onClick={(e) => {
                      if (hasDragged) e.preventDefault();
                    }}
                    className="relative block h-72 rounded-none overflow-hidden group shadow-md bg-slate-900"
                  >
                    <Image
                      src={card.imageUrl || "/images/campus.webp"}
                      alt={card.title}
                      fill
                      loading="lazy"
                      decoding="async"
                      placeholder="blur"
                      blurDataURL={IMAGE_BLUR_DATA_URL}
                      unoptimized={Boolean(
                        card.imageUrl?.startsWith("http") || card.imageUrl?.startsWith("/uploads")
                      )}
                      draggable={false}
                      className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 pointer-events-none"
                      sizes="33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#00152e] via-[#00152e]/40 to-transparent pointer-events-none" />
                    <div className="absolute bottom-5 left-5 right-5 text-white pointer-events-none">
                      <span className={`text-[10px] font-bold ${card.tagColor} uppercase tracking-wider block mb-1 font-dm-sans`}>
                        {card.tag}
                      </span>
                      <h3 className="heading-tiempos-card-white leading-tight">
                        <span className="animated-underline">{card.title}</span>
                      </h3>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
