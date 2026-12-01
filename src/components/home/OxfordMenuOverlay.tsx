"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, X, ChevronRight, ChevronLeft, ArrowRight } from "lucide-react";

interface MenuItem {
  title: string;
  href?: string;
  badge?: string;
  children?: MenuItem[];
}

const MENU_DATA: MenuItem[] = [
  {
    title: "About Us",
    href: "/about",
    children: [
      { title: "About Rare Education", href: "/about" },
      { title: "Why Choose Us (10 Pillars)", href: "/why-choose-us" },
      { title: "Our Partner Universities", href: "/our-partners" },
      { title: "Admission Process 2026-27", href: "/admission-process" },
      { title: "NMC 2021 Regulations", href: "/nmc-guidelines" },
      { title: "Official Contractor Status", href: "/about#contractor" },
      { title: "Director Leadership & Vision", href: "/about#director" },
      { title: "Contact Admissions Desk", href: "/contact" },
    ],
  },
  {
    title: "MBBS Abroad",
    href: "#universities",
    children: [
      {
        title: "MBBS in Uzbekistan",
        href: "/mbbs-in-uzbekistan",
        children: [
          { title: "Overview & Fee Structure", href: "/mbbs-in-uzbekistan" },
          { title: "Samarkand State Medical University", href: "/university/samarkand-state-medical-university" },
          { title: "Andijan State Medical Institute", href: "/university/andijan-state-medical-institute" },
          { title: "Tashkent State Medical University", href: "/university/tashkent-state-medical-university" },
          { title: "Kursk State Medical University (KSMU)", href: "/university/kursk-state-medical-university" },
          { title: "Bukhara State University (BSU)", href: "/university/bukhara-state-university" },
        ],
      },
      {
        title: "MBBS in Mongolia",
        href: "/mbbs-in-mongolia",
        children: [
          { title: "Overview & Fee Structure", href: "/mbbs-in-mongolia" },
          { title: "Mongolian National University", href: "/university/mongolian-national-university" },
          { title: "Ikh Zasag International University", href: "/university/ikh-zasag-international-university" },
        ],
      },
      {
        title: "MBBS in Philippines",
        href: "/mbbs-in-philippines",
        children: [
          { title: "Overview & Fee Structure", href: "/mbbs-in-philippines" },
          { title: "AMA School of Medicine", href: "/university/ama-school-of-medicine" },
        ],
      },
    ],
  },
  {
    title: "Admissions",
    href: "/admission-process",
    children: [
      { title: "Step-by-Step Admission Process", href: "/admission-process" },
      { title: "NMC 2021 Gazette Guidelines", href: "/nmc-guidelines" },
      { title: "Why Choose Rare Education", href: "/why-choose-us" },
      { title: "Our Partner Medical Universities", href: "/our-partners" },
      { title: "MBBS Fee Structures & Living Cost", href: "/mbbs-fee-structures" },
      { title: "Apply Online with Official Contractor", href: "/contact" },
      { title: "Frequently Asked Questions (FAQ)", href: "/faq" },
    ],
  },
  {
    title: "Medical Courses",
    href: "#courses",
    children: [
      { title: "MBBS (General Medicine - MD Physician)", href: "#courses" },
      { title: "BDS (Dental Surgery)", href: "#courses" },
      { title: "BAMS (Ayurvedic Medicine & Surgery)", href: "#courses" },
      { title: "BHMS (Homeopathic Medicine)", href: "#courses" },
      { title: "Pharmacy (B.Pharm / M.Pharm)", href: "#courses" },
      { title: "Medical Laboratory Technology (MLT)", href: "#courses" },
      { title: "Allied Health Sciences", href: "#courses" },
    ],
  },
  {
    title: "Student Life",
    href: "#student-life",
    children: [
      { title: "Indian Student Community Abroad", href: "#student-life" },
      { title: "Hostel Accommodation & 24/7 Security", href: "#student-life" },
      { title: "Indian Mess, Food & Canteens", href: "#student-life" },
      { title: "Clinical Hospital Rotations & Practical Training", href: "#clinical" },
      { title: "FMGE / NExT Preparation Guidance", href: "#clinical" },
      { title: "Parent Communication & Regular Reports", href: "#student-life" },
    ],
  },
  {
    title: "News & Media",
    href: "#news",
    children: [
      { title: "NEET News & Cutoff Updates", href: "#news" },
      { title: "Educational Blogs & Articles", href: "/blog" },
      { title: "Campus Photo Gallery", href: "#news" },
      { title: "Student Video Testimonials", href: "#news" },
      { title: "Press Releases & Important Notices", href: "#news" },
    ],
  },
  {
    title: "Student Portal & Fees",
    href: "/student/login",
    children: [
      { title: "Student Portal Login", href: "/student/login" },
      { title: "Pay University & Hostel Fees Online", href: "/student/fees" },
      { title: "Download Verified Admission Letter", href: "/student/letters" },
      { title: "Fee Receipts & Dues Statement", href: "/student/fees" },
      { title: "24/7 On-Ground Emergency Coordinators", href: "/student" },
    ],
  },
  {
    title: "Contact Us",
    href: "/contact",
    children: [
      { title: "Direct Admission Helpline", href: "/contact" },
      { title: "WhatsApp Admission Desk", href: "https://wa.me/919707525025" },
      { title: "Office Locations & Branch Addresses", href: "/contact#offices" },
      { title: "Book a Free 1-on-1 Counselling Session", href: "/contact" },
    ],
  },
];

interface OxfordMenuOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSearch?: () => void;
  logoUrl?: string;
}

export default function OxfordMenuOverlay({
  isOpen,
  onClose,
  onOpenSearch,
  logoUrl,
}: OxfordMenuOverlayProps) {
  // Navigation drilldown stack
  const [navHistory, setNavHistory] = useState<MenuItem[]>([]);

  // Reset drilldown stack when menu opens or closes
  useEffect(() => {
    if (isOpen) {
      setNavHistory([]);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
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

  const currentMenu =
    navHistory.length > 0 ? navHistory[navHistory.length - 1] : null;

  const currentItems = currentMenu ? currentMenu.children || [] : MENU_DATA;

  const handleDrilldown = (item: MenuItem) => {
    if (item.children && item.children.length > 0) {
      setNavHistory((prev) => [...prev, item]);
    } else if (item.href) {
      onClose();
    }
  };

  const handleGoBack = () => {
    setNavHistory((prev) => prev.slice(0, -1));
  };

  return (
    <div
      id="menu-dropdown"
      className="fixed inset-0 z-50 bg-[#00152e] text-white flex flex-col overflow-y-auto animate-in fade-in duration-300"
      role="dialog"
      aria-modal="true"
      aria-label="Rare Education Navigation Menu"
    >
      {/* Background Dark Overlay */}
      <div className="absolute inset-0 bg-black/50 pointer-events-none" />

      {/* Large Background University Watermark Crest */}
      <div className="absolute left-0 lg:left-1/4 top-0 -translate-y-[8%] pointer-events-none select-none mix-blend-overlay opacity-15 overflow-hidden">
        <Image
          src="/images/oxford-crest.svg"
          alt="Rare Education Crest Watermark"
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

          {/* Right Pill: Search 🔍 and Menu ✕ (Exact Same Height 40px, Left/Right Padding 20px) */}
          <div className="flex items-center h-[40px] gap-5 sm:gap-6 bg-[#002147] border border-white/10 rounded-[5px] px-5 shadow-xl box-border">
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onOpenSearch) onOpenSearch();
              }}
              className="nav-header-pill-item inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors cursor-pointer group leading-none p-0 m-0 border-0 bg-transparent"
              aria-label="Open search"
            >
              <span className="animated-underline">Search</span>
              <Search
                className="w-4 h-4 text-white group-hover:text-amber-300 transition-colors shrink-0"
                strokeWidth={1.8}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="nav-header-pill-item inline-flex items-center gap-1.5 text-amber-300 transition-colors cursor-pointer group leading-none p-0 m-0 border-0 bg-transparent"
              aria-label="Close menu"
            >
              <span className="animated-underline">Menu</span>
              <X className="w-4 h-4 text-amber-300 shrink-0" strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================
          MENU CONTENT (2-COLUMN OXFORD-INSPIRED LAYOUT)
          ======================================================== */}
      <div className="relative z-20 flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 md:px-10 py-8 sm:py-12 flex flex-col justify-between">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start flex-1">
          {/* ====================================================
              LEFT COLUMN: DRILLDOWN MENU (NEWSREADER SERIF)
              ==================================================== */}
          <div className="col-span-full lg:col-span-7 flex flex-col justify-between h-full">
            <div className="w-full">
              {/* If drilled down into sub-level: Show "Go back" button & parent link */}
              {navHistory.length > 0 && (
                <div className="mb-4 pb-2 border-b border-white/15 animate-in fade-in slide-in-from-left-3 duration-200">
                  <button
                    type="button"
                    onClick={handleGoBack}
                    className="inline-flex items-center gap-2 text-white/80 hover:text-cyan-300 uppercase tracking-wider text-xs sm:text-sm font-semibold transition-colors cursor-pointer py-2 group"
                  >
                    <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1 text-cyan-400" />
                    <span className="animated-underline">Go back</span>
                  </button>

                  {/* Parent Title Heading with clickable link */}
                  <h3
                    className="mt-2 text-2xl sm:text-3xl font-medium text-white tracking-tight"
                    style={{
                      fontFamily: '"Newsreader", serif',
                      fontOpticalSizing: "auto",
                    }}
                  >
                    {currentMenu?.title}
                  </h3>
                </div>
              )}

              {/* Menu Items List */}
              <ul
                key={navHistory.map((n) => n.title).join("-") || "root"}
                className="flex flex-col border-b border-white/10 animate-in fade-in slide-in-from-right-3 duration-300"
              >
                {currentItems.map((item, idx) => {
                  const hasChildren = item.children && item.children.length > 0;

                  return (
                    <li
                      key={idx}
                      className="border-t border-white/10 transition-colors group"
                    >
                      {hasChildren ? (
                        <button
                          type="button"
                          onClick={() => handleDrilldown(item)}
                          className="w-full text-left py-3.5 sm:py-4 lg:py-5 flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:text-cyan-300"
                        >
                          <span
                            className="text-white group-hover:text-white animated-underline font-normal tracking-tight transition-colors"
                            style={{
                              fontFamily: '"Newsreader", serif',
                              fontOpticalSizing: "auto",
                              fontSize:
                                navHistory.length === 0
                                  ? "clamp(24px, 3vw, 36px)"
                                  : "clamp(18px, 2.2vw, 26px)",
                              lineHeight: 1.25,
                            }}
                          >
                            {item.title}
                          </span>

                          <span className="inline-flex items-center justify-center ml-4 text-cyan-400 group-hover:text-cyan-300 group-hover:translate-x-2 transition-all duration-300">
                            <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={1.8} />
                          </span>
                        </button>
                      ) : (
                        <Link
                          href={item.href || "#"}
                          onClick={onClose}
                          className="w-full text-left py-3.5 sm:py-4 lg:py-5 flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:text-cyan-300"
                        >
                          <span
                            className="text-white group-hover:text-white animated-underline font-normal tracking-tight transition-colors"
                            style={{
                              fontFamily: '"Newsreader", serif',
                              fontOpticalSizing: "auto",
                              fontSize:
                                navHistory.length === 0
                                  ? "clamp(24px, 3vw, 36px)"
                                  : "clamp(18px, 2.2vw, 26px)",
                              lineHeight: 1.25,
                            }}
                          >
                            {item.title}
                          </span>

                          <span className="inline-flex items-center justify-center ml-4 text-white/50 group-hover:text-cyan-300 group-hover:translate-x-2 transition-all duration-300">
                            <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={1.5} />
                          </span>
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Bottom Tertiary Links (Rare Education Portal Links) */}
            <div className="pt-8 sm:pt-10 flex flex-wrap items-center gap-x-6 sm:gap-x-8 gap-y-3 text-xs sm:text-sm font-medium text-white/70">
              <Link
                href="#universities"
                onClick={onClose}
                className="hover:text-white animated-underline transition-colors"
              >
                MBBS Abroad
              </Link>
              <span className="text-white/20 select-none">•</span>
              <Link
                href="#fees"
                onClick={onClose}
                className="hover:text-white animated-underline transition-colors"
              >
                Fee Structures
              </Link>
              <span className="text-white/20 select-none">•</span>
              <Link
                href="#news"
                onClick={onClose}
                className="hover:text-white animated-underline transition-colors"
              >
                NEET News
              </Link>
              <span className="text-white/20 select-none">•</span>
              <Link
                href="#student-life"
                onClick={onClose}
                className="hover:text-white animated-underline transition-colors"
              >
                Hostels & Mess
              </Link>
              <span className="text-white/20 select-none">•</span>
              <Link
                href="/admin"
                onClick={onClose}
                className="text-amber-300 hover:text-amber-200 animated-underline transition-colors font-semibold"
              >
                Admin Portal →
              </Link>
            </div>
          </div>

          {/* ====================================================
              RIGHT COLUMN: FEATURED SHOWCASE CARD (RARE EXCELLENCE)
              ==================================================== */}
          <div className="flex col-span-full lg:col-span-5 h-full flex-col justify-center mt-8 lg:mt-0">
            <div className="relative w-full rounded-[8px] overflow-hidden border border-white/10 shadow-2xl flex flex-col justify-end p-8 sm:p-10 min-h-[460px] sm:min-h-[520px] group">
              {/* Background Campus Building Image */}
              <Image
                src="/images/campus.jpg"
                alt="Rare Education Premier Medical Campus"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover object-center group-hover:scale-104 transition-transform duration-700 ease-out"
                priority
              />

              {/* Rich Bottom-to-Top Legibility Gradient */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(to top, rgba(0, 15, 35, 0.96) 0%, rgba(0, 21, 46, 0.75) 45%, rgba(0, 21, 46, 0.20) 75%, transparent 100%)",
                }}
              />

              {/* Subtle top vignette */}
              <div className="absolute inset-0 bg-black/20 pointer-events-none" />

              {/* Card Content Overlay */}
              <div className="relative z-10 space-y-3">
                <h3
                  className="font-normal text-white drop-shadow-md tracking-tight"
                  style={{
                    fontFamily: '"Newsreader", serif',
                    fontOpticalSizing: "auto",
                    fontSize: "clamp(28px, 2.5vw, 36px)",
                    lineHeight: 1.2,
                  }}
                >
                  Rare Excellence
                </h3>

                <p className="text-white/90 text-sm sm:text-[15px] leading-relaxed max-w-sm drop-shadow-xs font-normal">
                  Empowering aspiring doctors with direct admissions into premier NMC
                  &amp; WHO recognized government medical universities in Uzbekistan,
                  Mongolia, and the Philippines.
                </p>

                {/* Bright Cyan Action Button */}
                <div className="pt-3">
                  <a
                    href="/contact"
                    onClick={onClose}
                    className="inline-flex items-center justify-between w-full bg-[#00e5ff] hover:bg-[#33ebff] active:bg-[#00c8e0] text-[#00152e] font-semibold text-sm px-5 py-3.5 rounded-[5px] shadow-lg transition-all duration-200 group/btn cursor-pointer"
                  >
                    <span>Apply for MBBS Admission</span>
                    <ChevronRight
                      className="w-4 h-4 text-[#00152e] transition-transform group-hover/btn:translate-x-1"
                      strokeWidth={2.4}
                    />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
