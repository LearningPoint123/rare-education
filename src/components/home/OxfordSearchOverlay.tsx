"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  X,
  Menu,
  Building2,
  Globe,
  BookOpen,
  FileText,
  ArrowRight,
  Loader2,
} from "lucide-react";

interface OxfordSearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenMenu?: () => void;
  logoUrl?: string;
}

interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  category: "Universities" | "Destinations" | "Blogs" | "Pages";
  badge?: string;
}

const STATIC_PAGES: SearchResultItem[] = [
  {
    id: "page-admissions-hub",
    title: "MBBS Abroad Admissions 2026–27",
    subtitle: "Check NMC eligibility, compare partner seat quotas & apply online",
    href: "/admissions",
    category: "Pages",
    badge: "Admissions",
  },
  {
    id: "page-fees",
    title: "MBBS Fee Structures 2026–27",
    subtitle: "Compare tuition & hostel fees across all 8 partner universities",
    href: "/mbbs-fee-structures",
    category: "Pages",
    badge: "Fees",
  },
  {
    id: "page-hostels",
    title: "Indian Hostels & Homely Mess",
    subtitle: "Separate boys & girls hostels, Indian food & 24/7 security",
    href: "/indian-hostels-mess",
    category: "Pages",
    badge: "Hostels",
  },
  {
    id: "page-admission",
    title: "Step-by-Step Admission Process",
    subtitle: "Counselling, offer letter, apostille, visa & departure timeline",
    href: "/admission-process",
    category: "Pages",
    badge: "Admissions",
  },
  {
    id: "page-eligibility",
    title: "Eligibility Criteria (NEET & 12th PCB)",
    subtitle: "Minimum marks, age rules & required documents for MBBS abroad",
    href: "/eligibility-criteria",
    category: "Pages",
    badge: "Eligibility",
  },
  {
    id: "page-nmc",
    title: "NMC 2021 Gazette Guidelines",
    subtitle: "54+12 month FMGL compliance & NExT licensing roadmap",
    href: "/nmc-guidelines",
    category: "Pages",
    badge: "NMC Rules",
  },
  {
    id: "page-faq",
    title: "Frequently Asked Questions (FAQs)",
    subtitle: "Verified answers for Indian medical aspirants & parents",
    href: "/faq",
    category: "Pages",
    badge: "FAQ",
  },
  {
    id: "page-events",
    title: "Events, Seminars & Webinars",
    subtitle: "Upcoming MBBS abroad fairs & spot counselling dates",
    href: "/events",
    category: "Pages",
    badge: "Events",
  },
  {
    id: "page-gallery",
    title: "Campus & Student Life Gallery",
    subtitle: "Photos of campuses, hospitals, hostels & orientation",
    href: "/gallery",
    category: "Pages",
    badge: "Gallery",
  },
  {
    id: "page-contact",
    title: "Contact Admissions Desk",
    subtitle: "Free 1-on-1 counselling, WhatsApp & office address",
    href: "/contact",
    category: "Pages",
    badge: "Contact",
  },
];

export default function OxfordSearchOverlay({
  isOpen,
  onClose,
  onOpenMenu,
  logoUrl,
}: OxfordSearchOverlayProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState<"All" | "Universities" | "Destinations" | "Blogs" | "Pages">("All");
  const [loadingData, setLoadingData] = useState(false);
  const [dynamicItems, setDynamicItems] = useState<SearchResultItem[]>([]);
  const hasLoadedRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input, lock scroll, and load live search catalog once
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);

      if (!hasLoadedRef.current) {
        hasLoadedRef.current = true;
        setLoadingData(true);
        Promise.all([
          fetch("/api/destinations").then((r) => r.json()).catch(() => ({})),
          fetch("/api/universities").then((r) => r.json()).catch(() => ({})),
          fetch("/api/blogs").then((r) => r.json()).catch(() => ({})),
        ])
          .then(([destData, uniData, blogData]) => {
            const items: SearchResultItem[] = [];
            const activeCountrySet = new Set<string>();

            if (Array.isArray(destData?.destinations)) {
              destData.destinations
                .filter((d: any) => d.isActive !== false && d.country)
                .forEach((d: any) => {
                  activeCountrySet.add(d.country.toLowerCase().trim());
                  items.push({
                    id: `dest-${d._id || d.country}`,
                    title: `MBBS in ${d.country}`,
                    subtitle: d.feeRange || d.tagline || `Top NMC & WHO recognized universities in ${d.country}`,
                    href: `/${d.slug || `mbbs-in-${d.country.toLowerCase()}`}`,
                    category: "Destinations",
                    badge: d.flag || "Destination",
                  });
                });
            }

            if (Array.isArray(uniData?.universities)) {
              uniData.universities
                .filter((u: any) => {
                  if (u.isActive === false) return false;
                  if (activeCountrySet.size === 0) return true;
                  return activeCountrySet.has((u.country || "").toLowerCase().trim());
                })
                .forEach((u: any) => {
                  const slug =
                    u.slug ||
                    (u.name || "")
                      .toLowerCase()
                      .replace(/\(.*?\)/g, "")
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/^-+|-+$/g, "");
                  items.push({
                    id: `uni-${u._id || slug}`,
                    title: u.name,
                    subtitle: `${u.city ? `${u.city}, ` : ""}${u.country} • ${u.tuitionFeePerYear || "NMC Compliant MBBS"}`,
                    href: `/university/${slug}`,
                    category: "Universities",
                    badge: u.country,
                  });
                });
            }

            const blogsList = blogData?.blogs || blogData?.posts || [];
            if (Array.isArray(blogsList)) {
              blogsList.slice(0, 12).forEach((b: any) => {
                items.push({
                  id: `blog-${b._id || b.slug}`,
                  title: b.title,
                  subtitle: b.excerpt || b.category || "MBBS Abroad Study Guide",
                  href: `/blog/${b.slug}`,
                  category: "Blogs",
                  badge: b.category || "Blog",
                });
              });
            }

            setDynamicItems(items);
          })
          .finally(() => setLoadingData(false));
      }
    } else {
      document.body.style.overflow = "";
      setQuery("");
      setActiveCat("All");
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

  const allItems = useMemo(() => [...dynamicItems, ...STATIC_PAGES], [dynamicItems]);

  const filteredResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems
      .filter((item) => activeCat === "All" || item.category === activeCat)
      .filter((item) => {
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          (item.badge || "").toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      })
      .slice(0, 8);
  }, [allItems, activeCat, query]);

  if (!isOpen) return null;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filteredResults.length > 0) {
      const topHref = filteredResults[0].href;
      onClose();
      router.push(topHref);
      return;
    }
    onClose();
    router.push("/universities");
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

      {/* Large Background Rare Education Watermark */}
      <div className="absolute left-0 lg:left-1/4 top-0 -translate-y-[8%] pointer-events-none select-none opacity-10 overflow-hidden">
        <Image
          src="/uploads/invoices/1796110001033-main-logo-Copy.webp"
          alt="Rare Education Watermark"
          width={820}
          height={820}
          loading="lazy"
          decoding="async"
          className="w-[500px] sm:w-[680px] lg:w-[860px] h-auto object-contain filter brightness-110"
        />
      </div>

      {/* ========================================================
          STICKY TOP HEADER BAR
          ======================================================== */}
      <div className="relative z-30 w-full max-w-[1360px] mx-auto pt-5 sm:pt-6 px-4 sm:px-6 md:px-10 flex items-center justify-between">
        <Link
          href="/"
          onClick={onClose}
          className="bg-[#002147] border border-white p-[5px] rounded-[5px] shadow-2xl flex items-center justify-center group transition-transform hover:scale-102"
        >
          <div className="relative h-10 sm:h-[60px] w-auto flex items-center justify-center">
            <Image
              src={logoUrl || "/uploads/invoices/1795515166071-rare-logo.webp"}
              alt="Rare Education Logo"
              width={240}
              height={60}
              loading="lazy"
              decoding="async"
              className="h-9 sm:h-[60px] w-auto object-contain filter drop-shadow-md brightness-110"
              unoptimized
            />
          </div>
        </Link>

        <div className="flex items-center gap-[20px]">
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
                href="/blog"
                onClick={onClose}
                className="nav-header-pill-item animated-underline leading-none"
              >
                <span>Blogs</span>
              </Link>
            </li>
            <li className="group flex items-center">
              <Link
                href="/universities"
                onClick={onClose}
                className="nav-header-pill-item animated-underline leading-none"
              >
                <span>Universities</span>
              </Link>
            </li>
          </ul>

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
          SEARCH OVERLAY BODY (LIVE INTERACTIVE SEARCH)
          ======================================================== */}
      <div className="relative z-20 flex-1 max-w-[920px] w-full mx-auto px-4 sm:px-6 md:px-10 py-10 sm:py-16 flex flex-col items-center justify-start text-center">
        <h2
          className="text-white drop-shadow-md tracking-tight font-normal mb-3"
          style={{
            fontFamily: '"Tiempos Headline", sans-serif',
            fontWeight: 300,
            fontSize: "clamp(32px, 4.5vw, 52px)",
            lineHeight: 1.15,
          }}
        >
          Search Rare Education
        </h2>

        <p className="text-white/85 text-sm sm:text-base leading-relaxed max-w-2xl mb-7 font-normal font-dm-sans">
          Search top NMC recognized government medical universities abroad, MBBS destinations in Uzbekistan, Mongolia &amp; Philippines, fee structures, and direct admission procedures.
        </p>

        {/* Central Live Search Form */}
        <form onSubmit={handleSearchSubmit} className="w-full max-w-2xl mb-4">
          <div className="relative flex items-center bg-[#001f42] border border-white/20 focus-within:border-cyan-400 rounded-[8px] shadow-2xl transition-all">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search MBBS in Uzbekistan, Mongolia, Philippines, universities, fees..."
              className="w-full min-w-0 bg-transparent px-4 sm:px-5 py-3.5 sm:py-4 text-white placeholder-white/50 text-sm sm:text-base focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="p-2 text-white/60 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              className="mr-2 p-2.5 bg-[#00e5ff] hover:bg-[#33ebff] text-slate-950 rounded-[5px] transition-colors cursor-pointer flex items-center justify-center shadow-md shrink-0"
              aria-label="Submit search"
            >
              <Search className="w-5 h-5 text-slate-950" strokeWidth={2.4} />
            </button>
          </div>
        </form>

        {/* Live Search Results Panel (appears immediately when typing or filtering) */}
        {(query.trim().length > 0 || activeCat !== "All") && (
          <div className="w-full max-w-2xl mb-6 bg-[#001a38] border border-cyan-400/30 rounded-xl shadow-2xl overflow-hidden text-left">
            <div className="px-3 py-2 bg-[#001228] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                {(["All", "Universities", "Destinations", "Blogs", "Pages"] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCat(cat)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                      activeCat === cat
                        ? "bg-[#00c0f3] text-[#002147]"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-cyan-300 font-medium">
                {filteredResults.length} results
              </span>
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-white/10">
              {loadingData ? (
                <div className="p-6 text-center text-xs text-slate-300 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                  <span>Loading live universities &amp; guides...</span>
                </div>
              ) : filteredResults.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-300">
                  No matches found for &ldquo;{query}&rdquo;. Try searching Uzbekistan, Mongolia, Philippines, or Samarkand.
                </div>
              ) : (
                filteredResults.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={onClose}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-white/10 transition-colors group"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-white/10 text-cyan-300 flex items-center justify-center shrink-0 mt-0.5">
                        {item.category === "Universities" && <Building2 className="w-4 h-4" />}
                        {item.category === "Destinations" && <Globe className="w-4 h-4" />}
                        {item.category === "Blogs" && <BookOpen className="w-4 h-4" />}
                        {item.category === "Pages" && <FileText className="w-4 h-4" />}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-white group-hover:text-cyan-300 truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-300 truncate">{item.subtitle}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {item.badge && (
                        <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-white/10 text-[10px] font-bold text-cyan-200">
                          {item.badge}
                        </span>
                      )}
                      <ArrowRight className="w-4 h-4 text-cyan-400 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        )}

        {/* Quick Destination & Program Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 w-full pt-2">
          <Link
            href="/universities"
            onClick={onClose}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-[#00e5ff] hover:bg-[#33ebff] text-slate-950 font-semibold text-sm px-6 py-3 rounded-[5px] shadow-lg transition-all cursor-pointer"
          >
            <Search className="w-4 h-4 text-slate-950" strokeWidth={2.4} />
            <span>Search Programs</span>
          </Link>

          <Link
            href="/mbbs-in-uzbekistan"
            onClick={onClose}
            className="w-full sm:w-auto inline-flex items-center justify-center bg-[#002147] hover:bg-[#002e63] border border-white/20 hover:border-white/50 text-white font-medium text-sm px-6 py-3 rounded-[5px] shadow-md transition-all cursor-pointer"
          >
            <span>MBBS in Uzbekistan</span>
          </Link>

          <Link
            href="/mbbs-in-mongolia"
            onClick={onClose}
            className="w-full sm:w-auto inline-flex items-center justify-center bg-[#002147] hover:bg-[#002e63] border border-white/20 hover:border-white/50 text-white font-medium text-sm px-6 py-3 rounded-[5px] shadow-md transition-all cursor-pointer"
          >
            <span>MBBS in Mongolia</span>
          </Link>

          <Link
            href="/mbbs-in-philippines"
            onClick={onClose}
            className="w-full sm:w-auto inline-flex items-center justify-center bg-[#002147] hover:bg-[#002e63] border border-white/20 hover:border-white/50 text-white font-medium text-sm px-6 py-3 rounded-[5px] shadow-md transition-all cursor-pointer"
          >
            <span>MBBS in Philippines</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
