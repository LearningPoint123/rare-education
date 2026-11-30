"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, X, Menu } from "lucide-react";

interface OxfordSearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenMenu?: () => void;
  logoUrl?: string;
}

export default function OxfordSearchOverlay({
  isOpen,
  onClose,
  onOpenMenu,
  logoUrl,
}: OxfordSearchOverlayProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input and lock scroll on open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    } else {
      document.body.style.overflow = "";
      setQuery("");
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    onClose();
    const target = document.getElementById("search");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div
      id="search-dropdown"
      className="fixed inset-0 z-50 bg-[#00152e] text-white flex flex-col overflow-y-auto animate-in fade-in duration-300"
      role="dialog"
      aria-modal="true"
      aria-label="Search Rare Education"
    >
      {/* Background Dark Overlay */}
      <div className="absolute inset-0 bg-black/50 pointer-events-none" />

      {/* Large Background University Watermark Crest */}
      <div className="absolute left-0 lg:left-1/4 top-0 -translate-y-[8%] pointer-events-none select-none mix-blend-overlay opacity-15 overflow-hidden">
        <Image
          src="/images/oxford-crest.svg"
          alt="Rare Education Watermark"
          width={820}
          height={820}
          className="w-[500px] sm:w-[680px] lg:w-[860px] h-auto object-contain filter invert brightness-125"
          priority
        />
      </div>

      {/* ========================================================
          STICKY TOP HEADER BAR (STAYS PINNED)
          ======================================================== */}
      <div className="relative z-30 w-full max-w-[1360px] mx-auto pt-5 sm:pt-6 px-4 sm:px-6 md:px-10 flex items-center justify-between">
        {/* Top-Left Dark Navy Logo Card (1px white border, 5px padding, 60px height on sm screens) */}
        <Link
          href="/"
          onClick={onClose}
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

        {/* Top-Right Navigation Pills */}
        {/* Top-Right Navigation Pills (Exact Gap and Height matching Oxford Design) */}
        <div className="flex items-center gap-[20px]">
          {/* Left Pill: Admissions, News, Universities (Exact Height 40px, Left/Right Padding 20px) */}
          <ul className="hidden md:flex items-center h-[40px] gap-6 sm:gap-7 bg-[#002147] border border-white/10 rounded-[5px] px-5 shadow-xl m-0 list-none box-border">
            <li className="group flex items-center">
              <Link
                href="/contact"
                onClick={onClose}
                className="nav-header-pill-item animated-underline leading-none"
              >
                <span>Admissions</span>
              </Link>
            </li>
            <li className="group flex items-center">
              <Link
                href="#news"
                onClick={onClose}
                className="nav-header-pill-item animated-underline leading-none"
              >
                <span>News</span>
              </Link>
            </li>
            <li className="group flex items-center">
              <Link
                href="#universities"
                onClick={onClose}
                className="nav-header-pill-item animated-underline leading-none"
              >
                <span>Universities</span>
              </Link>
            </li>
          </ul>

          {/* Right Pill: Search ✕ and Menu ☰ (Exact Same Height 40px, Left/Right Padding 20px) */}
          <div className="flex items-center h-[40px] gap-5 sm:gap-6 bg-[#002147] border border-white/10 rounded-[5px] px-5 shadow-xl box-border">
            <button
              type="button"
              onClick={onClose}
              className="nav-header-pill-item inline-flex items-center gap-1.5 text-amber-300 transition-colors cursor-pointer group leading-none p-0 m-0 border-0 bg-transparent"
              aria-label="Close search"
            >
              <span className="animated-underline">Search</span>
              <X className="w-4 h-4 text-amber-300 shrink-0" strokeWidth={2.2} />
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onOpenMenu) onOpenMenu();
              }}
              className="nav-header-pill-item inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors cursor-pointer group leading-none p-0 m-0 border-0 bg-transparent"
              aria-label="Open menu"
            >
              <span className="animated-underline">Menu</span>
              <Menu
                className="w-4 h-4 text-white group-hover:text-amber-300 transition-colors shrink-0"
                strokeWidth={1.8}
              />
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================
          SEARCH OVERLAY BODY (RARE EDUCATION CONTENT)
          ======================================================== */}
      <div className="relative z-20 flex-1 max-w-[920px] w-full mx-auto px-4 sm:px-6 md:px-10 py-12 sm:py-20 flex flex-col items-center justify-center text-center">
        {/* Large Heading: Search Rare Education */}
        <h2
          className="text-white drop-shadow-md tracking-tight font-normal mb-4"
          style={{
            fontFamily: '"Newsreader", serif',
            fontOpticalSizing: "auto",
            fontSize: "clamp(34px, 4.5vw, 56px)",
            lineHeight: 1.15,
          }}
        >
          Search Rare Education
        </h2>

        {/* Explanatory Copy */}
        <p className="text-white/85 text-sm sm:text-base md:text-lg leading-relaxed max-w-2xl mb-8 font-normal font-sans">
          Search top NMC recognized government medical universities abroad, MBBS destinations in Uzbekistan, Mongolia &amp; Philippines, fee structures, and direct admission procedures.
        </p>

        {/* Central Search Form */}
        <form onSubmit={handleSearchSubmit} className="w-full max-w-2xl mb-8">
          <div className="relative flex items-center bg-[#001f42] border border-white/20 focus-within:border-cyan-400 rounded-[6px] shadow-2xl transition-all">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search MBBS in Uzbekistan, Mongolia, Philippines, universities, fees..."
              className="w-full bg-transparent px-5 py-4 text-white placeholder-white/50 text-base sm:text-lg focus:outline-none"
            />
            <button
              type="submit"
              className="mr-2 p-2.5 bg-[#00e5ff] hover:bg-[#33ebff] text-slate-950 rounded-[4px] transition-colors cursor-pointer flex items-center justify-center shadow-md"
              aria-label="Submit search"
            >
              <Search className="w-5 h-5 text-slate-950" strokeWidth={2.4} />
            </button>
          </div>
        </form>

        {/* 3 Action Buttons (Exact Numiko Spec with Rare Education Links) */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full">
          {/* 1. Search Programs (Primary Cyan CTA) */}
          <Link
            href="#search"
            onClick={onClose}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2.5 bg-[#00e5ff] hover:bg-[#33ebff] text-slate-950 font-semibold text-sm px-6 py-3.5 rounded-[5px] shadow-lg transition-all cursor-pointer group"
          >
            <Search className="w-4 h-4 text-slate-950" strokeWidth={2.4} />
            <span>Search Programs</span>
          </Link>

          {/* 2. MBBS in Uzbekistan (Secondary Button) */}
          <Link
            href="/mbbs-in-uzbekistan"
            onClick={onClose}
            className="w-full sm:w-auto inline-flex items-center justify-center bg-[#002147] hover:bg-[#002e63] border border-white/20 hover:border-white/50 text-white font-medium text-sm px-6 py-3.5 rounded-[5px] shadow-md transition-all cursor-pointer"
          >
            <span>MBBS in Uzbekistan</span>
          </Link>

          {/* 3. MBBS Fee Structures (Secondary Button) */}
          <Link
            href="#fees"
            onClick={onClose}
            className="w-full sm:w-auto inline-flex items-center justify-center bg-[#002147] hover:bg-[#002e63] border border-white/20 hover:border-white/50 text-white font-medium text-sm px-6 py-3.5 rounded-[5px] shadow-md transition-all cursor-pointer"
          >
            <span>MBBS Fee Structures</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
