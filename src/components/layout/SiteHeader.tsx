"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Search,
  Menu,
  X,
  ChevronDown,
  Building2,
  Award,
  Handshake,
  Globe,
  GraduationCap,
  FileCheck2,
  Compass,
  ShieldCheck,
  BookOpen,
  HelpCircle,
  PhoneCall,
  Send,
  UserCheck,
  Plane,
} from "lucide-react";
import OxfordMenuOverlay from "@/components/home/OxfordMenuOverlay";
import OxfordSearchOverlay from "@/components/home/OxfordSearchOverlay";
import { useDestinations } from "@/hooks/useDestinations";

interface SiteHeaderProps {
  logoUrl?: string;
}

type DropdownKey = "about" | "abroad" | "services" | "resources" | "contact" | null;

export default function SiteHeader({ logoUrl }: SiteHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const { destinations } = useDestinations();

  // Close dropdown on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenDropdown(null);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const activeDestinations =
    destinations && destinations.length > 0
      ? destinations
      : [
          { country: "Uzbekistan", slug: "mbbs-in-uzbekistan", flag: "🇺🇿", tag: "5 Partner Universities" },
          { country: "Mongolia", slug: "mbbs-in-mongolia", flag: "🇲🇳", tag: "2 Partner Universities" },
          { country: "Philippines", slug: "mbbs-in-philippines", flag: "🇵🇭", tag: "US-Patterned MD" },
        ];

  const toggleMenu = (key: DropdownKey) => {
    setOpenDropdown((prev) => (prev === key ? null : key));
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#00152e]/95 backdrop-blur-md border-b border-white/10 shadow-lg">
        <div className="w-full max-w-[1360px] mx-auto py-3 sm:py-4 px-4 sm:px-6 md:px-10 flex items-center justify-between gap-4">
          {/* Top-Left Dark Navy Logo Card */}
          <Link
            href="/"
            className="bg-[#002147] border border-white p-[5px] rounded-[5px] shadow-2xl flex items-center justify-center group transition-transform hover:scale-102 shrink-0"
          >
            <div className="relative h-10 sm:h-[60px] w-auto flex items-center justify-center">
              <Image
                src={logoUrl || "/images/logo/main-logo.webp"}
                alt="Rare Education Logo"
                width={240}
                height={60}
                priority
                className="h-9 sm:h-[60px] w-auto object-contain filter drop-shadow-md brightness-110"
                unoptimized={Boolean(logoUrl?.startsWith("http") || logoUrl?.startsWith("/uploads"))}
              />
            </div>
          </Link>

          {/* Top-Right Navigation Pills */}
          <div ref={navRef} className="flex items-center gap-4 lg:gap-[20px]">
            {/* Primary 5 Dropdown Navigation Bar */}
            <div className="hidden lg:flex items-center h-[42px] bg-[#002147] border border-white/15 rounded-[6px] px-5 shadow-xl">
              <ul className="flex gap-6 items-center list-none m-0 p-0 text-sm font-medium text-white">
                {/* 1. About */}
                <li
                  className="relative group"
                  onMouseEnter={() => setOpenDropdown("about")}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    className="flex items-center gap-1 py-2 hover:text-blue-400 focus:outline-none cursor-pointer transition-colors"
                    type="button"
                    onClick={() => toggleMenu("about")}
                    aria-expanded={openDropdown === "about"}
                  >
                    <span>About</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        openDropdown === "about" ? "rotate-180 text-blue-400" : ""
                      }`}
                    />
                  </button>

                  {openDropdown === "about" && (
                    <div className="absolute left-0 top-full pt-2 w-64 z-50">
                      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 space-y-1 text-slate-800">
                        <Link
                          href="/about"
                          onClick={() => setOpenDropdown(null)}
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                          <Building2 className="w-4 h-4 text-[#002147] mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-[#0d2139]">About Rare Education</p>
                            <p className="text-[11px] text-slate-500">Our mission, leadership &amp; global vision</p>
                          </div>
                        </Link>
                        <Link
                          href="/why-choose-us"
                          onClick={() => setOpenDropdown(null)}
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                          <Award className="w-4 h-4 text-[#0284c7] mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-[#0d2139]">Why Choose Us</p>
                            <p className="text-[11px] text-slate-500">10 pillars of transparent MBBS guidance</p>
                          </div>
                        </Link>
                        <Link
                          href="/our-partners"
                          onClick={() => setOpenDropdown(null)}
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                          <Handshake className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-[#0d2139]">Our Partners</p>
                            <p className="text-[11px] text-slate-500">Direct university tie-ups &amp; B2B network</p>
                          </div>
                        </Link>
                      </div>
                    </div>
                  )}
                </li>

                {/* 2. Abroad Studies */}
                <li
                  className="relative group"
                  onMouseEnter={() => setOpenDropdown("abroad")}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    className="flex items-center gap-1 py-2 hover:text-blue-400 focus:outline-none cursor-pointer transition-colors"
                    type="button"
                    onClick={() => toggleMenu("abroad")}
                    aria-expanded={openDropdown === "abroad"}
                  >
                    <span>Abroad Studies</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        openDropdown === "abroad" ? "rotate-180 text-blue-400" : ""
                      }`}
                    />
                  </button>

                  {openDropdown === "abroad" && (
                    <div className="absolute left-0 top-full pt-2 w-72 z-50">
                      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 space-y-1 text-slate-800">
                        <p className="px-2.5 pt-1.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Active MBBS Destinations
                        </p>
                        {activeDestinations.map((dest) => (
                          <Link
                            key={dest.slug || dest.country}
                            href={`/${dest.slug || `mbbs-in-${dest.country.toLowerCase()}`}`}
                            onClick={() => setOpenDropdown(null)}
                            className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="text-base">{dest.flag || "🌐"}</span>
                              <div>
                                <p className="text-xs font-bold text-[#0d2139]">
                                  MBBS in {dest.country}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {dest.tag || "NMC & WHO Recognized"}
                                </p>
                              </div>
                            </div>
                          </Link>
                        ))}
                        <div className="border-t border-slate-100 my-1 pt-1">
                          <Link
                            href="/universities"
                            onClick={() => setOpenDropdown(null)}
                            className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-blue-50/70 transition-colors"
                          >
                            <GraduationCap className="w-4 h-4 text-[#002147] mt-0.5 shrink-0" />
                            <div>
                              <p className="text-xs font-bold text-[#002147]">All Partner Universities</p>
                              <p className="text-[11px] text-slate-500">Compare fees, seats &amp; campuses</p>
                            </div>
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </li>

                {/* 3. Services */}
                <li
                  className="relative group"
                  onMouseEnter={() => setOpenDropdown("services")}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    className="flex items-center gap-1 py-2 hover:text-blue-400 focus:outline-none cursor-pointer transition-colors"
                    type="button"
                    onClick={() => toggleMenu("services")}
                    aria-expanded={openDropdown === "services"}
                  >
                    <span>Services</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        openDropdown === "services" ? "rotate-180 text-blue-400" : ""
                      }`}
                    />
                  </button>

                  {openDropdown === "services" && (
                    <div className="absolute left-0 top-full pt-2 w-72 z-50">
                      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 space-y-1 text-slate-800">
                        <Link
                          href="/services"
                          onClick={() => setOpenDropdown(null)}
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                          <Plane className="w-4 h-4 text-[#002147] mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-[#0d2139]">All Student Services</p>
                            <p className="text-[11px] text-slate-500">Counselling, visa, forex, hostel &amp; escort</p>
                          </div>
                        </Link>
                        <Link
                          href="/admission-process"
                          onClick={() => setOpenDropdown(null)}
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                          <Compass className="w-4 h-4 text-[#0284c7] mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-[#0d2139]">Admission Process</p>
                            <p className="text-[11px] text-slate-500">Step-by-step 2026–27 intake roadmap</p>
                          </div>
                        </Link>
                        <Link
                          href="/student/login"
                          onClick={() => setOpenDropdown(null)}
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-amber-50/70 transition-colors"
                        >
                          <UserCheck className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-[#0d2139]">Student Portal Login</p>
                            <p className="text-[11px] text-slate-500">Track admission letters, fees &amp; visa</p>
                          </div>
                        </Link>
                      </div>
                    </div>
                  )}
                </li>

                {/* 4. Resources */}
                <li
                  className="relative group"
                  onMouseEnter={() => setOpenDropdown("resources")}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    className="flex items-center gap-1 py-2 hover:text-blue-400 focus:outline-none cursor-pointer transition-colors"
                    type="button"
                    onClick={() => toggleMenu("resources")}
                    aria-expanded={openDropdown === "resources"}
                  >
                    <span>Resources</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        openDropdown === "resources" ? "rotate-180 text-blue-400" : ""
                      }`}
                    />
                  </button>

                  {openDropdown === "resources" && (
                    <div className="absolute left-0 top-full pt-2 w-72 z-50">
                      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 space-y-1 text-slate-800">
                        <Link
                          href="/eligibility-criteria"
                          onClick={() => setOpenDropdown(null)}
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                          <FileCheck2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-[#0d2139]">Eligibility Criteria</p>
                            <p className="text-[11px] text-slate-500">NEET, PCB %, age &amp; document rules</p>
                          </div>
                        </Link>
                        <Link
                          href="/nmc-guidelines"
                          onClick={() => setOpenDropdown(null)}
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4 text-[#002147] mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-[#0d2139]">NMC &amp; FMGL Guidelines</p>
                            <p className="text-[11px] text-slate-500">2021 FMGL rules, 54+12 months &amp; NExT</p>
                          </div>
                        </Link>
                        <Link
                          href="/blog"
                          onClick={() => setOpenDropdown(null)}
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                          <BookOpen className="w-4 h-4 text-[#0284c7] mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-[#0d2139]">Blogs &amp; Study Guides</p>
                            <p className="text-[11px] text-slate-500">Latest MBBS abroad news &amp; fee guides</p>
                          </div>
                        </Link>
                        <Link
                          href="/#faq"
                          onClick={() => setOpenDropdown(null)}
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                          <HelpCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-[#0d2139]">FAQs</p>
                            <p className="text-[11px] text-slate-500">Common parent &amp; student questions</p>
                          </div>
                        </Link>
                      </div>
                    </div>
                  )}
                </li>

                {/* 5. Contact */}
                <li
                  className="relative group"
                  onMouseEnter={() => setOpenDropdown("contact")}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    className="flex items-center gap-1 py-2 hover:text-blue-400 focus:outline-none cursor-pointer transition-colors"
                    type="button"
                    onClick={() => toggleMenu("contact")}
                    aria-expanded={openDropdown === "contact"}
                  >
                    <span>Contact</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        openDropdown === "contact" ? "rotate-180 text-blue-400" : ""
                      }`}
                    />
                  </button>

                  {openDropdown === "contact" && (
                    <div className="absolute right-0 top-full pt-2 w-64 z-50">
                      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 space-y-1 text-slate-800">
                        <Link
                          href="/contact"
                          onClick={() => setOpenDropdown(null)}
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                          <PhoneCall className="w-4 h-4 text-[#002147] mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-[#0d2139]">Contact Admission Desk</p>
                            <p className="text-[11px] text-slate-500">Call, WhatsApp or visit our offices</p>
                          </div>
                        </Link>
                        <Link
                          href="/#admissions"
                          onClick={() => setOpenDropdown(null)}
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-emerald-50/70 transition-colors"
                        >
                          <Send className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-[#0d2139]">Apply Online 2026–27</p>
                            <p className="text-[11px] text-slate-500">Submit free counselling enquiry</p>
                          </div>
                        </Link>
                        <Link
                          href="/universities"
                          onClick={() => setOpenDropdown(null)}
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                          <Globe className="w-4 h-4 text-[#0284c7] mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-[#0d2139]">Compare Destinations</p>
                            <p className="text-[11px] text-slate-500">Uzbekistan, Mongolia &amp; Philippines</p>
                          </div>
                        </Link>
                      </div>
                    </div>
                  )}
                </li>
              </ul>
            </div>

            {/* Right Pill: Search 🔍 and Menu ☰ */}
            <div className="flex items-center h-[42px] gap-4 sm:gap-5 bg-[#002147] border border-white/15 rounded-[6px] px-4 sm:px-5 shadow-xl box-border">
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
                  <Search
                    className="w-4 h-4 text-white group-hover:text-amber-300 transition-colors shrink-0"
                    strokeWidth={1.8}
                  />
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
                  <Menu
                    className="w-4 h-4 text-white group-hover:text-amber-300 transition-colors shrink-0"
                    strokeWidth={1.8}
                  />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Oxford University Style Full-Screen Interactive Overlays */}
      <OxfordSearchOverlay
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        logoUrl={logoUrl}
        onOpenMenu={() => {
          setIsSearchOpen(false);
          setIsMenuOpen(true);
        }}
      />
      <OxfordMenuOverlay
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        logoUrl={logoUrl}
        onOpenSearch={() => {
          setIsMenuOpen(false);
          setIsSearchOpen(true);
        }}
      />
    </>
  );
}
