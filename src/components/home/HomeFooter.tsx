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
  companyTitle?: string;
  officeAddress?: string;
  contactPhone?: string;
  contactEmail?: string;
  destinations?: FooterDestination[];
  universities?: FooterUniversity[];
}

import {
  DEFAULT_SITE_NAME,
  DEFAULT_OFFICE_ADDRESS,
  DEFAULT_CONTACT_PHONE,
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_SOCIAL_LINKS,
  formatWhatsAppUrl,
} from "@/lib/siteConfig";

const DEFAULT_DESTINATIONS: FooterDestination[] = [
  { country: "Uzbekistan", slug: "mbbs-in-uzbekistan" },
  { country: "Mongolia", slug: "mbbs-in-mongolia" },
  { country: "Philippines", slug: "mbbs-in-philippines" },
];

const DEFAULT_UNIVERSITIES: FooterUniversity[] = [
  { name: "Samarkand State Medical University", slug: "samarkand-state-medical-university", country: "Uzbekistan", countrySlug: "mbbs-in-uzbekistan" },
  { name: "Andijan State Medical Institute", slug: "andijan-state-medical-institute", country: "Uzbekistan", countrySlug: "mbbs-in-uzbekistan" },
  { name: "Tashkent State Medical University", slug: "tashkent-state-medical-university", country: "Uzbekistan", countrySlug: "mbbs-in-uzbekistan" },
  { name: "Karshi State University", slug: "karshi-state-university", country: "Uzbekistan", countrySlug: "mbbs-in-uzbekistan" },
  { name: "Bukhara State Medical Institute", slug: "bukhara-state-medical-institute", country: "Uzbekistan", countrySlug: "mbbs-in-uzbekistan" },
  { name: "Mongolian National University", slug: "mongolian-national-university", country: "Mongolia", countrySlug: "mbbs-in-mongolia" },
  { name: "Ikh Zasag International University", slug: "ikh-zasag-international-university", country: "Mongolia", countrySlug: "mbbs-in-mongolia" },
  { name: "AMA School of Medicine", slug: "ama-school-of-medicine", country: "Philippines", countrySlug: "mbbs-in-philippines" },
];

export default function HomeFooter({
  socialLinks = DEFAULT_SOCIAL_LINKS,
  whatsappClean = formatWhatsAppUrl(),
  logoUrl,
  companyTitle,
  officeAddress,
  contactPhone,
  contactEmail,
  destinations,
  universities,
}: HomeFooterProps) {
  const [dynamicDestinations, setDynamicDestinations] = useState<FooterDestination[]>(
    destinations && destinations.length > 0 ? destinations : DEFAULT_DESTINATIONS
  );
  const [dynamicUniversities, setDynamicUniversities] = useState<FooterUniversity[]>(
    universities && universities.length > 0 ? universities : DEFAULT_UNIVERSITIES
  );
  const [dynamicTitle, setDynamicTitle] = useState<string>(companyTitle || DEFAULT_SITE_NAME);
  const [dynamicAddress, setDynamicAddress] = useState<string>(
    officeAddress || DEFAULT_OFFICE_ADDRESS
  );
  const [dynamicPhone, setDynamicPhone] = useState<string>(
    contactPhone || DEFAULT_CONTACT_PHONE
  );
  const [dynamicEmail, setDynamicEmail] = useState<string>(
    contactEmail || DEFAULT_CONTACT_EMAIL
  );
  const [dynamicWhatsappClean, setDynamicWhatsappClean] = useState<string>(whatsappClean);

  useEffect(() => {
    if (companyTitle) setDynamicTitle(companyTitle);
    if (officeAddress) setDynamicAddress(officeAddress);
    if (contactPhone) setDynamicPhone(contactPhone);
    if (contactEmail) setDynamicEmail(contactEmail);
    if (whatsappClean) setDynamicWhatsappClean(whatsappClean);
  }, [companyTitle, officeAddress, contactPhone, contactEmail, whatsappClean]);

  useEffect(() => {
    if (!officeAddress || !contactPhone || !contactEmail) {
      fetch("/api/settings")
        .then((res) => res.json())
        .then((data) => {
          const s = data?.settings;
          if (!s) return;
          if (!companyTitle && s.siteName) setDynamicTitle(s.siteName);
          if (!officeAddress && s.address) setDynamicAddress(s.address);
          if (!contactPhone && s.contactPhone) setDynamicPhone(s.contactPhone);
          if (!contactEmail && s.contactEmail) setDynamicEmail(s.contactEmail);
          if (s.socialLinks?.whatsapp || s.contactPhone) {
            setDynamicWhatsappClean(formatWhatsAppUrl(s.socialLinks?.whatsapp || s.contactPhone));
          }
        })
        .catch(() => {});
    }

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
      <footer className="bg-[#00152e] border-t border-white/10 pt-16 font-dm-sans text-white">
        <div className="max-w-[1360px] mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/15">
            {/* Rare Education Logo & Head Office Column */}
            <div className="space-y-4">
              <div className="inline-flex items-center bg-white px-3 py-1.5 rounded-lg">
                <Image
                  src={logoUrl || "/images/logo/main-logo.webp"}
                  alt="Rare Education Logo"
                  width={180}
                  height={55}
                  loading="lazy"
                  decoding="async"
                  className="h-11 w-auto object-contain"
                  unoptimized={logoUrl?.startsWith("http")}
                />
              </div>
              <h3 className="heading-tiempos-card !text-white">
                {dynamicTitle}
              </h3>
              <p className="text-sm text-white/85 leading-relaxed font-dm-sans whitespace-pre-line">
                {dynamicAddress}
              </p>
              <div className="text-sm text-white/90 space-y-1 font-dm-sans">
                <p>
                  <span className="font-semibold text-white">Phone:</span>{" "}
                  <a
                    href={`tel:${dynamicPhone.replace(/[^0-9+]/g, "")}`}
                    className="text-white/90 hover:text-white transition-colors"
                  >
                    {dynamicPhone}
                  </a>
                </p>
                <p>
                  <span className="font-semibold text-white">Email:</span>{" "}
                  <a
                    href={`mailto:${dynamicEmail}`}
                    className="text-white/90 hover:text-white transition-colors"
                  >
                    {dynamicEmail}
                  </a>
                </p>
              </div>
            </div>

            {/* Column 1: Top Destinations (Dynamic) */}
            <div>
              <h4 className="heading-tiempos-card !text-white mb-4">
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
                      <Link href={href} className="footer-link-dm-sans-white animated-underline">
                        <span>{label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Column 2: Partner Universities (Dynamic) */}
            <div>
              <h4 className="heading-tiempos-card !text-white mb-4">
                Partner Universities
              </h4>
              <ul className="space-y-3">
                {dynamicUniversities.map((uni) => {
                  const href = getUniLink(uni);
                  return (
                    <li key={uni._id || uni.name}>
                      <Link href={href} className="footer-link-dm-sans-white animated-underline">
                        <span>{uni.name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Column 3: Quick Links */}
            <div>
              <h4 className="heading-tiempos-card !text-white mb-4">
                Quick Links
              </h4>
              <ul className="space-y-3">
                <li>
                  <Link href="/why-choose-us" className="footer-link-dm-sans-white animated-underline">
                    <span>Why Choose Rare Education</span>
                  </Link>
                </li>
                <li>
                  <Link href="/our-partners-university" className="footer-link-dm-sans-white animated-underline">
                    <span>Our Partner Medical Universities</span>
                  </Link>
                </li>
                <li>
                  <Link href="/admissions" className="footer-link-dm-sans-white animated-underline">
                    <span>MBBS Admissions 2026–27</span>
                  </Link>
                </li>
                <li>
                  <Link href="/admission-process" className="footer-link-dm-sans-white animated-underline">
                    <span>Step-by-Step Admission Process</span>
                  </Link>
                </li>
                <li>
                  <Link href="/nmc-guidelines" className="footer-link-dm-sans-white animated-underline">
                    <span>NMC 2021 Gazette Guidelines</span>
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="footer-link-dm-sans-white animated-underline">
                    <span>About Rare Education</span>
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="footer-link-dm-sans-white animated-underline">
                    <span>Contact Admissions Desk</span>
                  </Link>
                </li>
                <li>
                  <Link href="/mbbs-fee-structures" className="footer-link-dm-sans-white animated-underline">
                    <span>MBBS Fee Structures</span>
                  </Link>
                </li>
                <li>
                  <Link href="/indian-hostels-mess" className="footer-link-dm-sans-white animated-underline">
                    <span>Indian Hostels &amp; Homely Mess</span>
                  </Link>
                </li>
                <li>
                  <Link href="/testimonials" className="footer-link-dm-sans-white animated-underline">
                    <span>Student &amp; Partner Testimonials</span>
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="footer-link-dm-sans-white animated-underline">
                    <span>Educational Blogs &amp; Guides</span>
                  </Link>
                </li>
                <li>
                  <Link href="/news-updates" className="footer-link-dm-sans-white animated-underline">
                    <span>News &amp; Official Updates</span>
                  </Link>
                </li>
                <li>
                  <Link href="/admin/login" rel="nofollow" className="footer-link-dm-sans-white font-semibold animated-underline">
                    <span>Admin Portal Login</span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </footer>

      {/* Deep Institutional Navy Copyright & White Social Links Bar */}
      <div className="bg-[#00152e] text-slate-300 text-xs py-5 border-t border-white/10">
        <div className="max-w-[1360px] mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 font-dm-sans">
          <p className="text-white/85">© 2026 Rare Education. All rights reserved.</p>
          <div className="flex items-center space-x-3">
            {socialLinks.whatsapp && (
              <a
                href={dynamicWhatsappClean}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-9 h-9 rounded-full bg-white/10 border border-white/20 hover:bg-emerald-500 hover:border-emerald-500 text-white flex items-center justify-center transition-all shadow-xs"
              >
                <WhatsAppIcon className="w-4 h-4 text-white" />
              </a>
            )}
            {socialLinks.facebook && (
              <a
                href={socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-9 h-9 rounded-full bg-white/10 border border-white/20 hover:bg-[#1877F2] hover:border-[#1877F2] text-white flex items-center justify-center transition-all shadow-xs"
              >
                <FacebookIcon className="w-4 h-4 text-white" />
              </a>
            )}
            {socialLinks.twitter && (
              <a
                href={socialLinks.twitter}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter / X"
                className="w-9 h-9 rounded-full bg-white/10 border border-white/20 hover:bg-slate-900 hover:border-slate-700 text-white flex items-center justify-center transition-all shadow-xs"
              >
                <TwitterIcon className="w-4 h-4 text-white" />
              </a>
            )}
            {socialLinks.instagram && (
              <a
                href={socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full bg-white/10 border border-white/20 hover:bg-rose-600 hover:border-rose-600 text-white flex items-center justify-center transition-all shadow-xs"
              >
                <InstagramIcon className="w-4 h-4 text-white" />
              </a>
            )}
            {socialLinks.youtube && (
              <a
                href={socialLinks.youtube}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="w-9 h-9 rounded-full bg-white/10 border border-white/20 hover:bg-[#FF0000] hover:border-[#FF0000] text-white flex items-center justify-center transition-all shadow-xs"
              >
                <YoutubeIcon className="w-4 h-4 text-white" />
              </a>
            )}
            {socialLinks.linkedin && (
              <a
                href={socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-9 h-9 rounded-full bg-white/10 border border-white/20 hover:bg-[#0A66C2] hover:border-[#0A66C2] text-white flex items-center justify-center transition-all shadow-xs"
              >
                <LinkedinIcon className="w-4 h-4 text-white" />
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
