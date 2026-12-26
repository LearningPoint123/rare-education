"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, Menu, X } from "lucide-react";
import OxfordMenuOverlay from "@/components/home/OxfordMenuOverlay";
import OxfordSearchOverlay from "@/components/home/OxfordSearchOverlay";

interface SiteHeaderProps {
  logoUrl?: string;
}

export default function SiteHeader({ logoUrl }: SiteHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#002147]/95 backdrop-blur-md border-b border-white/10 shadow-lg">
        <div className="w-full max-w-[1360px] mx-auto py-3 sm:py-4 px-4 sm:px-6 md:px-10 flex items-center justify-between gap-4">
          {/* Top-Left Logo Card (Exact match with Home Hero Header) */}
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

          {/* Top-Right Navigation Pills (Exact match with Home Hero Header) */}
          <div className="flex items-center gap-[20px]">
            {/* Left Pill: Admissions, News, Universities */}
            <ul className="hidden md:flex items-center h-[40px] gap-6 sm:gap-7 bg-[#002147] border border-white/10 rounded-[5px] px-5 shadow-xl m-0 list-none box-border">
              <li className="group flex items-center">
                <Link
                  href="/admissions"
                  className="nav-header-pill-item animated-underline leading-none"
                >
                  <span>Admissions</span>
                </Link>
              </li>
              <li className="group flex items-center">
                <Link
                  href="/#news"
                  className="nav-header-pill-item animated-underline leading-none"
                >
                  <span>News</span>
                </Link>
              </li>
              <li className="group flex items-center">
                <Link
                  href="/#universities"
                  className="nav-header-pill-item animated-underline leading-none"
                >
                  <span>Universities</span>
                </Link>
              </li>
            </ul>

            {/* Right Pill: Search & Menu */}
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

      {/* Interactive Search & Menu Overlays */}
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
