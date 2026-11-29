"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  WhatsAppIcon,
  InstagramIcon,
  FacebookIcon,
  YoutubeIcon,
  LinkedinIcon,
  TwitterIcon,
} from "@/components/icons/SocialIcons";

export interface FooterDestination {
  _id?: string;
  country: string;
  slug: string;
  isActive?: boolean;
}

export interface FooterUniversity {
  _id?: string;
  name: string;
  slug?: string;
  country: string;
  countrySlug?: string;
  isActive?: boolean;
}

export interface HomeFooterProps {
  socialLinks?: {
    whatsapp?: string;
    facebook?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
    twitter?: string;
  };
  whatsappClean?: string;
  logoUrl?: string;
  destinations?: FooterDestination[];
  universities?: FooterUniversity[];
}

const DEFAULT_DESTINATIONS: FooterDestination[] = [
  { country: "Uzbekistan", slug: "mbbs-in-uzbekistan" },
  { country: "Mongolia", slug: "mbbs-in-mongolia" },
  { country: "Philippines", slug: "mbbs-in-philippines" },
];

const DEFAULT_UNIVERSITIES: FooterUniversity[] = [
  { name: "Samarkand State Medical University", slug: "samarkand-state-medical-university", country: "Uzbekistan", countrySlug: "mbbs-in-uzbekistan" },
  { name: "Andijan State Medical Institute", slug: "andijan-state-medical-institute", country: "Uzbekistan", countrySlug: "mbbs-in-uzbekistan" },
  { name: "Tashkent State Medical University", slug: "tashkent-state-medical-university", country: "Uzbekistan", countrySlug: "mbbs-in-uzbekistan" },
  { name: "Kursk State Medical University (KSMU)", slug: "kursk-state-medical-university", country: "Uzbekistan", countrySlug: "mbbs-in-uzbekistan" },
  { name: "Bukhara State University (BSU)", slug: "bukhara-state-university", country: "Uzbekistan", countrySlug: "mbbs-in-uzbekistan" },
  { name: "Mongolian National University", slug: "mongolian-national-university", country: "Mongolia", countrySlug: "mbbs-in-mongolia" },
  { name: "Ikh Zasag International University", slug: "ikh-zasag-international-university", country: "Mongolia", countrySlug: "mbbs-in-mongolia" },
  { name: "AMA School of Medicine", slug: "ama-school-of-medicine", country: "Philippines", countrySlug: "mbbs-in-philippines" },
];

export default function HomeFooter({
  socialLinks = {
    whatsapp: "+919707525025",
    facebook: "https://facebook.com/rareeducation",
    instagram: "https://instagram.com/rareeducation",
    youtube: "https://youtube.com/@rareeducation",
    linkedin: "https://linkedin.com/company/rareeducation",
    twitter: "https://x.com/rareeducation",
  },
  whatsappClean = "https://wa.me/919707525025",
  logoUrl,
  destinations,
  universities,
}: HomeFooterProps) {
  const [dynamicDestinations, setDynamicDestinations] = useState<FooterDestination[]>(
    destinations && destinations.length > 0 ? destinations : DEFAULT_DESTINATIONS
  );
  const [dynamicUniversities, setDynamicUniversities] = useState<FooterUniversity[]>(
    universities && universities.length > 0 ? universities : DEFAULT_UNIVERSITIES
  );

  useEffect(() => {
    // If destinations prop was not supplied or empty, fetch from live API
    if (!destinations || destinations.length === 0) {
      fetch("/api/destinations")
        .then((res) => res.json())
        .then((data) => {
          if (data.success && Array.isArray(data.destinations) && data.destinations.length > 0) {
            setDynamicDestinations(data.destinations.filter((d: any) => d.isActive !== false));
          }
        })
        .catch((err) => console.error("Failed to load footer destinations:", err));
    } else {
      setDynamicDestinations(destinations);
    }

    // If universities prop was not supplied or empty, fetch from live API
    if (!universities || universities.length === 0) {
      fetch("/api/universities")
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data.universities) && data.universities.length > 0) {
            setDynamicUniversities(data.universities.filter((u: any) => u.isActive !== false));
          }
        })
        .catch((err) => console.error("Failed to load footer universities:", err));
    } else {
      setDynamicUniversities(universities);
    }
  }, [destinations, universities]);

  // Destination slug lookup map by country name lowercase
  const destSlugMap = useMemo(() => {
    const map: Record<string, string> = {};
    dynamicDestinations.forEach((d) => {
      if (d.country && d.slug) {
        map[d.country.trim().toLowerCase()] = d.slug.replace(/^\//, "");
      }
    });
    return map;
  }, [dynamicDestinations]);

  // Helper to determine destination URL for university
  const getUniLink = (uni: FooterUniversity) => {
    if (uni.slug) {
      return `/university/${uni.slug}`;
    }
    const cleanUniSlug = uni.name
      ? uni.name
          .toLowerCase()
          .replace(/\(.*?\)/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
      : "";
    if (cleanUniSlug) {
      return `/university/${cleanUniSlug}`;
    }
    if (uni.countrySlug) {
      const cleanSlug = uni.countrySlug.replace(/^\//, "");
      return `/${cleanSlug}#universities`;
    }
    const countryKey = (uni.country || "").trim().toLowerCase();
    if (destSlugMap[countryKey]) {
      return `/${destSlugMap[countryKey]}#universities`;
    }
    if (uni.country) {
      const formattedSlug = `mbbs-in-${uni.country.toLowerCase().replace(/\s+/g, "-")}`;
      return `/${formattedSlug}#universities`;
    }
    return "/#universities";
  };

  return (
    <>
      <footer className="bg-[#FFFFFF] border-t border-slate-200 pt-16 pb-12 font-dm-sans">
        <div className="max-w-[1360px] mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-200">
            {/* Rare Education Logo & Head Office Column */}
            <div className="space-y-4">
              <div className="relative h-14 w-auto flex items-center">
                <Image
                  src={logoUrl || "/images/logo/main-logo.webp"}
                  alt="Rare Education Logo"
                  width={180}
                  height={55}
                  className="h-12 w-auto object-contain"
                  unoptimized={logoUrl?.startsWith("http")}
                />
              </div>
              <h3 className="heading-tiempos-card">
                Rare Education
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed font-dm-sans">
                35, 2nd floor, Opp. Metropolitan Girls high school,<br />
                Six Mile, Panjabari Road, Guwahati,<br />
                Assam 7810022, India
              </p>
              <div className="text-sm text-slate-600 space-y-1 font-dm-sans">
                <p><span className="font-semibold text-[#002147]">Phone:</span> +91 97075 25025 / 51</p>
                <p><span className="font-semibold text-[#002147]">Email:</span> hello@rareeducation.in</p>
              </div>
            </div>

            {/* Column 1: Top Destinations (Dynamic) */}
            <div>
              <h4 className="heading-tiempos-card mb-4">
                Top Destinations
              </h4>
              <ul className="space-y-3">
                {dynamicDestinations.map((d) => {
                  const href = `/${d.slug.replace(/^\//, "")}`;
                  const label = d.country.toLowerCase().startsWith("mbbs in")
                    ? d.country
                    : `MBBS in ${d.country}`;
                  return (
                    <li key={d._id || d.slug}>
                      <Link href={href} className="footer-link-dm-sans animated-underline">
                        <span>{label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Column 2: Partner Universities (Dynamic) */}
            <div>
              <h4 className="heading-tiempos-card mb-4">
                Partner Universities
              </h4>
              <ul className="space-y-3">
                {dynamicUniversities.map((uni) => {
                  const href = getUniLink(uni);
                  return (
                    <li key={uni._id || uni.name}>
                      <Link href={href} className="footer-link-dm-sans animated-underline">
                        <span>{uni.name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Column 3: Quick Links */}
            <div>
              <h4 className="heading-tiempos-card mb-4">
                Quick Links
              </h4>
              <ul className="space-y-3">
                <li>
                  <Link href="/why-choose-us" className="footer-link-dm-sans animated-underline">
                    <span>Why Choose Rare Education</span>
                  </Link>
                </li>
                <li>
                  <Link href="/our-partners" className="footer-link-dm-sans animated-underline">
                    <span>Our Partner Medical Universities</span>
                  </Link>
                </li>
                <li>
                  <Link href="/admission-process" className="footer-link-dm-sans animated-underline">
                    <span>Step-by-Step Admission Process</span>
                  </Link>
                </li>
                <li>
                  <Link href="/nmc-guidelines" className="footer-link-dm-sans animated-underline">
                    <span>NMC 2021 Gazette Guidelines</span>
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="footer-link-dm-sans animated-underline">
                    <span>About Rare Education</span>
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="footer-link-dm-sans animated-underline">
                    <span>Contact Admissions Desk</span>
                  </Link>
                </li>
                <li>
                  <Link href="/#admissions" className="footer-link-dm-sans animated-underline">
                    <span>MBBS Fee Structures</span>
                  </Link>
                </li>
                <li>
                  <Link href="/#student-life" className="footer-link-dm-sans animated-underline">
                    <span>Indian Hostels &amp; Homely Mess</span>
                  </Link>
                </li>
                <li>
                  <Link href="/#clinical" className="footer-link-dm-sans animated-underline">
                    <span>Integrated FMGE / NExT Coaching</span>
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="footer-link-dm-sans animated-underline">
                    <span>Educational Blogs &amp; Guides</span>
                  </Link>
                </li>
                <li>
                  <Link href="#news" className="footer-link-dm-sans animated-underline">
                    <span>Student Testimonials &amp; News</span>
                  </Link>
                </li>
                <li>
                  <Link href="/#faqs" className="footer-link-dm-sans animated-underline">
                    <span>Frequently Asked Questions (FAQ)</span>
                  </Link>
                </li>
                <li>
                  <Link href="/admin/login" className="footer-link-dm-sans text-amber-600 font-bold hover:text-amber-800 animated-underline">
                    <span>Admin Portal Login</span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Dynamic Circular Social Media Icons Strip */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              CONNECT WITH RARE EDUCATION:
            </span>
            <div className="flex items-center space-x-3">
              {socialLinks.whatsapp && (
                <a
                  href={whatsappClean}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="w-9 h-9 rounded-full bg-[#002147] hover:bg-emerald-500 text-white flex items-center justify-center transition-all shadow-xs"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                </a>
              )}
              {socialLinks.facebook && (
                <a
                  href={socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-9 h-9 rounded-full bg-[#002147] hover:bg-[#1877F2] text-white flex items-center justify-center transition-all shadow-xs"
                >
                  <FacebookIcon className="w-4 h-4" />
                </a>
              )}
              {socialLinks.twitter && (
                <a
                  href={socialLinks.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Twitter / X"
                  className="w-9 h-9 rounded-full bg-[#002147] hover:bg-slate-900 text-white flex items-center justify-center transition-all shadow-xs"
                >
                  <TwitterIcon className="w-4 h-4" />
                </a>
              )}
              {socialLinks.instagram && (
                <a
                  href={socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-9 h-9 rounded-full bg-[#002147] hover:bg-rose-600 text-white flex items-center justify-center transition-all shadow-xs"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
              )}
              {socialLinks.youtube && (
                <a
                  href={socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="w-9 h-9 rounded-full bg-[#002147] hover:bg-[#FF0000] text-white flex items-center justify-center transition-all shadow-xs"
                >
                  <YoutubeIcon className="w-4 h-4" />
                </a>
              )}
              {socialLinks.linkedin && (
                <a
                  href={socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="w-9 h-9 rounded-full bg-[#002147] hover:bg-[#0A66C2] text-white flex items-center justify-center transition-all shadow-xs"
                >
                  <LinkedinIcon className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </footer>

      {/* Deep Institutional Navy Copyright Bar */}
      <div className="bg-[#00152e] text-slate-400 text-xs py-5 border-t border-white/10">
        <div className="max-w-[1360px] mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 font-dm-sans">
          <p>© 2026 Rare Education. All rights reserved. Designed and Developed by RARE EDUTECH.</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="#privacy" className="hover:text-white transition-colors">Privacy policy</Link>
            <Link href="#terms" className="hover:text-white transition-colors">Terms of service</Link>
            <Link href="#cookies" className="hover:text-white transition-colors">Cookie statement</Link>
            <Link href="/robots.txt" target="_blank" className="hover:text-white transition-colors">robots.txt</Link>
            <Link href="/sitemap.xml" target="_blank" className="hover:text-white transition-colors">sitemap.xml</Link>
          </div>
        </div>
      </div>
    </>
  );
}
