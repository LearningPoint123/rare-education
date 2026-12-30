import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import University from "@/models/University";
import CountryDestination from "@/models/CountryDestination";
import HomeSection, {
  type IHomeSectionItem,
  type IHomeSectionPageMeta,
} from "@/models/HomeSection";
import { cacheLife, cacheTag } from "next/cache";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import {
  DEFAULT_SITE_NAME,
  DEFAULT_OFFICE_ADDRESS,
  DEFAULT_CONTACT_PHONE,
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_SOCIAL_LINKS,
  formatTelHref,
  formatWhatsAppUrl,
} from "@/lib/siteConfig";
import {
  ShieldCheck,
  Building2,
  Award,
  CheckCircle2,
  ArrowRight,
  PhoneCall,
  Utensils,
  GraduationCap,
  FileCheck2,
  MapPin,
  Home,
  ChevronRight,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Our Partner Medical Universities Abroad",
  description:
    "Explore partner government medical universities in Uzbekistan, Mongolia, and the Philippines. NMC FMGL 2021 & WDOMS listed English-medium MBBS programs.",
  keywords: [
    "MBBS abroad partner universities",
    "Rare Education official university contractor",
    "Government medical universities abroad",
    "NMC compliant medical colleges",
    "Samarkand State Medical University official contractor",
    "Study MBBS in Uzbekistan government college",
    "MBBS in Mongolia partner universities",
    "AMA School of Medicine Philippines",
  ],
  alternates: {
    canonical: "https://rareeducation.com/our-partners-university",
  },
  openGraph: {
    title: "Official Partner Medical Universities | Rare Education",
    description:
      "Direct admission desk & official university contractor for premier government medical universities in Uzbekistan, Mongolia, and the Philippines.",
    url: "https://rareeducation.com/our-partners-university",
    siteName: "Rare Education",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/images/mbbs-abroad-consultancy-in-india-best.webp",
        width: 1200,
        height: 630,
        alt: "Rare Education Official Partner Universities",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Official Partner Medical Universities | Rare Education",
    description:
      "Direct university contractor for top government medical colleges abroad. NMC 2021 compliant, English medium, Indian mess facilities.",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
};

interface DbUniversityDoc {
  _id?: string;
  name: string;
  slug?: string;
  country: string;
  countrySlug?: string;
  city?: string;
  establishedYear?: number;
  ranking?: string;
  universityType?: string;
  hospitalBeds?: string;
  accreditations?: string[];
  features?: string[];
  tuitionFeePerYear?: string;
  courseDuration?: string;
  totalQuotaSeats?: number;
  nmcApproved?: boolean;
  whoRecognized?: boolean;
  mediumOfInstruction?: string;
  indianMessAvailable?: boolean;
  imageUrl?: string;
  description?: string;
}

interface PartnerCard {
  id: string;
  slug: string;
  name: string;
  country: string;
  city: string;
  established: string;
  type: string;
  description: string;
  duration: string;
  tuitionFee: string;
  beds: string;
  image: string;
  countrySlug: string;
  accreditations: string[];
  features: string[];
}

interface CmsSectionPayload {
  sectionTitle?: string;
  isActive?: boolean;
  pageMeta?: IHomeSectionPageMeta;
  items?: IHomeSectionItem[];
}

const DEFAULT_PAGE_META: Required<IHomeSectionPageMeta> = {
  heroBadge: "OFFICIAL AUTHORIZED ADMISSION CONTRACTOR",
  heroSubtitle:
    "Rare Education holds direct bilateral agreements and exclusive admission mandates with premier government medical universities across {countries}. Zero middlemen markup, direct university fee deposits, and 100% NMC 2021 Gazette compliance.",
  stat2Value: "100%",
  stat2Label: "NMC & WHO Recognized",
  stat3Value: "5,000+",
  stat3Label: "Doctors Placed",
  bannerTitle: "Official University Authorization Stamped Letters",
  bannerDescription:
    "Admission letters and Ministry Telex invitations are issued directly by university rectorates with no third-party sub-agents.",
  directoryBadge: "ACCREDITED GLOBAL DIRECTORY",
  directoryTitle: "Explore Partner Government Medical Colleges",
  directorySubtitle:
    "Click on any university to view comprehensive fee structures, hostel videos, and eligibility criteria.",
  selectionBadge: "100% REGULATORY ASSURANCE",
  selectionTitle: "How We Select Our Partner Medical Universities",
  selectionSubtitle:
    "Every partner university on Rare Education's roster undergoes stringent verification according to National Medical Commission (NMC) Gazette 2021 norms.",
  ctaBadge: "DIRECT RECTORATE ALLOTMENT",
  ctaTitle: "Want Direct Admission in a Government Medical Seat?",
  ctaDescription:
    "Official university admission letters issued within 48 to 72 hours. Talk directly to our Senior Abroad Admissions Counselor.",
};

const DEFAULT_SELECTION_POINTS: IHomeSectionItem[] = [
  {
    title: "Full NMC 2021 Gazette Compliance",
    tag: "shield",
    description:
      "All institutions strictly follow the 54-month academic course duration plus 12-month clinical internship in the same teaching hospital, conducted 100% in the English medium.",
    image: "",
    link: "/nmc-guidelines",
    isActive: true,
  },
  {
    title: "Dedicated In-House Indian Mess & Hostels",
    tag: "utensils",
    description:
      "Rare Education manages separate boys and girls hostels on campus with 24x7 security, Indian wardens, and authentic North & South Indian meal plans prepared by native Indian chefs.",
    image: "",
    link: "/indian-hostels-mess",
    isActive: true,
  },
  {
    title: "Integrated NExT / FMGE / USMLE Coaching",
    tag: "graduation",
    description:
      "Students receive integrated medical licensing exam prep starting from the 1st year with leading Indian clinical faculty and specialized mock test series.",
    image: "",
    link: "/clinical-training",
    isActive: true,
  },
];

function formatUsdOnlyFee(raw?: string | null, fallback = "Direct University Fee"): string {
  const val = (raw || "").trim();
  if (!val) return fallback;
  const cleaned = val
    .replace(/\s*\([^)]*(?:₹|INR|Rs\.?|Lakh|Lac)[^)]*\)/gi, "")
    .replace(/\s*[-/|•]\s*(?:~?\s*(?:₹|INR|Rs\.?)[^/|•]*)/gi, "")
    .trim();
  if (!cleaned || /(?:₹|\bINR\b|\bRs\.?\b|\bLakhs?\b|\bLacs?\b)/i.test(cleaned)) {
    return fallback;
  }
  return cleaned;
}

function buildFeaturesFromUniversity(u: DbUniversityDoc): string[] {
  if (Array.isArray(u.features) && u.features.length > 0) {
    return u.features.map((f) => f.trim()).filter(Boolean);
  }
  const derived: string[] = [];
  if (u.mediumOfInstruction) {
    derived.push(u.mediumOfInstruction);
  } else {
    derived.push("100% English Medium Instruction");
  }
  if (u.indianMessAvailable !== false) {
    derived.push("Dedicated Indian Hostels & Hygienic Indian Mess");
  } else {
    derived.push("Verified International Student Hostels");
  }
  if (u.courseDuration) {
    derived.push(`${u.courseDuration} Academic Track`);
  }
  if (u.totalQuotaSeats) {
    derived.push(`${u.totalQuotaSeats}+ Official Direct Contractor Seats`);
  }
  return derived.slice(0, 4);
}

function buildAccreditationsFromUniversity(u: DbUniversityDoc): string[] {
  if (Array.isArray(u.accreditations) && u.accreditations.length > 0) {
    return u.accreditations.map((a) => a.trim()).filter(Boolean);
  }
  const badges: string[] = [];
  badges.push(u.whoRecognized !== false ? "WHO" : "State Approved");
  badges.push(u.nmcApproved !== false ? "NMC" : "Ministry Recognized");
  badges.push("WDOMS");
  return badges;
}

function renderPointIcon(tag?: string, idx = 0) {
  const key = (tag || "").toLowerCase();
  if (key.includes("utensil") || key.includes("mess") || key.includes("hostel")) {
    return {
      bg: "bg-emerald-100 text-emerald-700",
      icon: <Utensils className="w-6 h-6" />,
    };
  }
  if (key.includes("grad") || key.includes("coach") || key.includes("fmge") || key.includes("next")) {
    return {
      bg: "bg-amber-100 text-amber-700",
      icon: <GraduationCap className="w-6 h-6" />,
    };
  }
  if (key.includes("award") || key.includes("rank")) {
    return {
      bg: "bg-indigo-100 text-indigo-700",
      icon: <Award className="w-6 h-6" />,
    };
  }
  if (key.includes("build") || key.includes("campus") || key.includes("uni")) {
    return {
      bg: "bg-sky-100 text-sky-700",
      icon: <Building2 className="w-6 h-6" />,
    };
  }
  if (key.includes("shield") || key.includes("nmc") || key.includes("compliance")) {
    return {
      bg: "bg-blue-100 text-blue-700",
      icon: <ShieldCheck className="w-6 h-6" />,
    };
  }
  const cycle = [
    { bg: "bg-blue-100 text-blue-700", icon: <ShieldCheck className="w-6 h-6" /> },
    { bg: "bg-emerald-100 text-emerald-700", icon: <Utensils className="w-6 h-6" /> },
    { bg: "bg-amber-100 text-amber-700", icon: <GraduationCap className="w-6 h-6" /> },
  ];
  return cycle[idx % cycle.length];
}

async function getSiteSettings() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("site-settings");
  try {
    await dbConnect();
    const settings = await SiteSetting.findOne().lean();
    return settings ? JSON.parse(JSON.stringify(settings)) : null;
  } catch {
    return null;
  }
}

async function getPartnerCatalogAndCms() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("country-destinations", "home-sections");
  try {
    await dbConnect();
    const [destDocs, uniDocs, cmsDoc] = await Promise.all([
      CountryDestination.find({ isActive: { $ne: false } }).sort({ displayOrder: 1 }).lean(),
      University.find({ isActive: { $ne: false } }).sort({ displayOrder: 1 }).lean(),
      HomeSection.findOne({ sectionKey: "partner_universities" }).lean(),
    ]);

    const typedDest = JSON.parse(JSON.stringify(destDocs)) as Array<{ country?: string }>;
    const typedUnis = JSON.parse(JSON.stringify(uniDocs)) as DbUniversityDoc[];
    const typedCms = cmsDoc
      ? (JSON.parse(JSON.stringify(cmsDoc)) as CmsSectionPayload)
      : null;

    const activeCountries = typedDest.map((d) => d.country || "").filter(Boolean);
    const filteredUnis =
      activeCountries.length > 0
        ? typedUnis.filter((u) => activeCountries.includes(u.country))
        : typedUnis;

    return {
      activeCountries:
        activeCountries.length > 0
          ? activeCountries
          : Array.from(new Set(typedUnis.map((u) => u.country).filter(Boolean))),
      dbUniversities: filteredUnis,
      cmsSection: typedCms,
    };
  } catch {
    return {
      activeCountries: [] as string[],
      dbUniversities: [] as DbUniversityDoc[],
      cmsSection: null as CmsSectionPayload | null,
    };
  }
}

export default async function OurPartnersUniversityPage() {
  const [settings, catalog] = await Promise.all([
    getSiteSettings(),
    getPartnerCatalogAndCms(),
  ]);

  const logoUrl = settings?.logoUrl || "/images/logo/main-logo.webp";
  const siteName = settings?.siteName || DEFAULT_SITE_NAME;
  const officeAddress = settings?.address || DEFAULT_OFFICE_ADDRESS;
  const contactPhone = settings?.contactPhone || DEFAULT_CONTACT_PHONE;
  const contactPhoneHref = formatTelHref(contactPhone);
  const contactEmail = settings?.contactEmail || DEFAULT_CONTACT_EMAIL;
  const socialLinks = settings?.socialLinks || DEFAULT_SOCIAL_LINKS;
  const whatsappClean = formatWhatsAppUrl(socialLinks.whatsapp || contactPhone);

  const cms = catalog.cmsSection;
  const meta: Required<IHomeSectionPageMeta> = {
    heroBadge: cms?.pageMeta?.heroBadge || DEFAULT_PAGE_META.heroBadge,
    heroSubtitle: cms?.pageMeta?.heroSubtitle || DEFAULT_PAGE_META.heroSubtitle,
    stat2Value: cms?.pageMeta?.stat2Value || DEFAULT_PAGE_META.stat2Value,
    stat2Label: cms?.pageMeta?.stat2Label || DEFAULT_PAGE_META.stat2Label,
    stat3Value: cms?.pageMeta?.stat3Value || DEFAULT_PAGE_META.stat3Value,
    stat3Label: cms?.pageMeta?.stat3Label || DEFAULT_PAGE_META.stat3Label,
    bannerTitle: cms?.pageMeta?.bannerTitle || DEFAULT_PAGE_META.bannerTitle,
    bannerDescription:
      cms?.pageMeta?.bannerDescription || DEFAULT_PAGE_META.bannerDescription,
    directoryBadge: cms?.pageMeta?.directoryBadge || DEFAULT_PAGE_META.directoryBadge,
    directoryTitle: cms?.pageMeta?.directoryTitle || DEFAULT_PAGE_META.directoryTitle,
    directorySubtitle:
      cms?.pageMeta?.directorySubtitle || DEFAULT_PAGE_META.directorySubtitle,
    selectionBadge: cms?.pageMeta?.selectionBadge || DEFAULT_PAGE_META.selectionBadge,
    selectionTitle: cms?.pageMeta?.selectionTitle || DEFAULT_PAGE_META.selectionTitle,
    selectionSubtitle:
      cms?.pageMeta?.selectionSubtitle || DEFAULT_PAGE_META.selectionSubtitle,
    ctaBadge: cms?.pageMeta?.ctaBadge || DEFAULT_PAGE_META.ctaBadge,
    ctaTitle: cms?.pageMeta?.ctaTitle || DEFAULT_PAGE_META.ctaTitle,
    ctaDescription: cms?.pageMeta?.ctaDescription || DEFAULT_PAGE_META.ctaDescription,
  };

  const heroTitle =
    cms?.sectionTitle || "Official Partner Medical Universities & Global Colleges";
  const countriesLabel =
    catalog.activeCountries.length > 0
      ? catalog.activeCountries.join(", ")
      : "our partner destinations";
  const resolvedHeroSubtitle = meta.heroSubtitle.replace(
    /\{countries\}/gi,
    countriesLabel
  );

  const selectionPoints =
    cms?.items && cms.items.length > 0
      ? cms.items.filter((item) => item.isActive !== false)
      : DEFAULT_SELECTION_POINTS;

  const partnerCards: PartnerCard[] = catalog.dbUniversities.map((u) => {
    const slug =
      (u.slug || "").trim() ||
      (u.name || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    return {
      id: String(u._id || slug),
      name: u.name,
      slug,
      city: u.city || "Main Campus",
      country: u.country,
      countrySlug:
        u.countrySlug ||
        `mbbs-in-${(u.country || "").toLowerCase().replace(/\s+/g, "-")}`,
      established: String(u.establishedYear || "Govt."),
      type:
        u.universityType?.trim() ||
        u.ranking?.trim() ||
        "Government Medical University",
      description:
        u.description?.trim() ||
        `${u.city || "Main Campus"}, ${u.country} • ${u.mediumOfInstruction || "English Medium MBBS"}`,
      accreditations: buildAccreditationsFromUniversity(u),
      tuitionFee: formatUsdOnlyFee(u.tuitionFeePerYear, "Direct University Fee"),
      duration: u.courseDuration || "5.8 Years (NMC Compliant)",
      beds: u.hospitalBeds?.trim() || "Affiliated Teaching Hospital",
      image:
        u.imageUrl ||
        "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1000&auto=format&fit=crop",
      features: buildFeaturesFromUniversity(u),
    };
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://rareeducation.com",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Our Partner Universities",
            item: "https://rareeducation.com/our-partners-university",
          },
        ],
      },
      {
        "@type": "EducationalOrganization",
        name: siteName,
        url: "https://rareeducation.com",
        logo: "https://rareeducation.com/images/logo/main-logo.webp",
        description:
          "Official international admission contractor for top government medical universities across Uzbekistan, Mongolia, and the Philippines.",
        telephone: contactPhone,
        address: {
          "@type": "PostalAddress",
          streetAddress: officeAddress,
          addressLocality: "Noida",
          addressRegion: "Uttar Pradesh",
          postalCode: "201309",
          addressCountry: "IN",
        },
      },
      {
        "@type": "ItemList",
        name: "Partner Medical Universities Abroad",
        description:
          "List of NMC & WHO recognized government medical universities partnered with Rare Education.",
        numberOfItems: partnerCards.length,
        itemListElement: partnerCards.map((uni, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: uni.name,
          description: `${uni.type} in ${uni.city}, ${uni.country}. ${uni.duration}. Tuition fee: ${uni.tuitionFee}.`,
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col font-dm-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader logoUrl={logoUrl} />

      <main className="flex-1">
        {/* Breadcrumb Navigation Bar */}
        <nav aria-label="Breadcrumb" className="w-full bg-white border-b border-slate-200 py-2">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex items-center gap-2 text-xs sm:text-sm text-slate-500">
            <Link href="/" className="inline-flex items-center hover:text-[#002147] transition-colors">
              <Home className="w-3.5 h-3.5 mr-1" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            <span className="font-semibold text-[#002147]">Our Partner Universities</span>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="bg-[#00152e] text-white py-14 sm:py-20 relative overflow-hidden">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#ffdf00]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 relative z-10">
            <div className="max-w-3xl space-y-4">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#ffdf00]/15 border border-[#ffdf00]/30 text-[#ffdf00] text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>{meta.heroBadge}</span>
              </div>

              <h1
                className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-white leading-tight font-tiempos"
                style={{ fontFamily: '"Newsreader", serif' }}
              >
                {heroTitle}
              </h1>

              <p className="text-white/80 text-sm sm:text-base leading-relaxed">
                {resolvedHeroSubtitle}
              </p>

              {/* Fast Trust Metric Pills */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-[#ffdf00]">{partnerCards.length}+</div>
                  <div className="text-[11px] text-white/70 mt-0.5">Partner Universities</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-emerald-400">{meta.stat2Value}</div>
                  <div className="text-[11px] text-white/70 mt-0.5">{meta.stat2Label}</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-cyan-300">{meta.stat3Value}</div>
                  <div className="text-[11px] text-white/70 mt-0.5">{meta.stat3Label}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contractor Guarantee Banner */}
        <section className="bg-[#002147] text-white py-6 border-b border-white/10">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-3 text-center md:text-left">
                <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 shrink-0">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
                    {meta.bannerTitle}
                  </h4>
                  <p className="text-xs text-white/75 mt-0.5">
                    {meta.bannerDescription}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <Link
                  href="/contact"
                  className="px-4 py-2 bg-[#ffdf00] hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95"
                >
                  Apply For Quota Seat
                </Link>
                <a
                  href={whatsappClean}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5 text-white" />
                  <span>Verify Authorization</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Partner Universities Catalog Grid */}
        <section className="py-12 sm:py-16">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
            {/* Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-4 border-b border-slate-200">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                  {meta.directoryBadge}
                </span>
                <h2 className="font-tiempos font-medium text-2xl sm:text-3xl text-[#002147] mt-2 leading-tight">
                  {meta.directoryTitle}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  {meta.directorySubtitle}
                </p>
              </div>

              <div className="text-xs text-slate-500 font-semibold bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-2xs shrink-0">
                Showing {partnerCards.length} Premier Medical Institutions ({catalog.activeCountries.length} Countries)
              </div>
            </div>

            {partnerCards.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
                <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
                <h3 className="text-base font-bold text-slate-800">
                  No active partner universities published yet
                </h3>
                <p className="text-xs text-slate-500">
                  Add or activate partner universities from Website CMS → Countries &amp; Universities.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                {partnerCards.map((uni) => (
                  <div
                    key={uni.id}
                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group hover:border-[#002147]/40"
                  >
                    {/* University Thumbnail Header */}
                    <div>
                      <div className="relative w-full h-48 bg-slate-900 overflow-hidden">
                        <Image
                          src={uni.image}
                          alt={uni.name}
                          fill
                          loading="lazy"
                          decoding="async"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                          unoptimized
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30" />

                        {/* Top Badges */}
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                          <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#002147]/90 text-white border border-white/20 backdrop-blur-xs flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#ffdf00]" />
                            <span>{uni.city}, {uni.country}</span>
                          </span>

                          <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-600/90 text-white border border-emerald-400/30 backdrop-blur-xs">
                            Est. {uni.established}
                          </span>
                        </div>

                        {/* Bottom Title on Image */}
                        <div className="absolute bottom-3 left-3 right-3">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#ffdf00] drop-shadow-xs">
                            {uni.type}
                          </span>
                          <h3 className="text-base sm:text-lg font-bold text-white leading-snug drop-shadow-sm font-tiempos">
                            {uni.name}
                          </h3>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 space-y-4">
                        {uni.description && (
                          <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 font-dm-sans">
                            {uni.description}
                          </p>
                        )}

                        {/* Fees & Hospital Beds Bar */}
                        <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <div>
                            <div className="text-[10px] text-slate-400 font-semibold uppercase">Tuition Fee</div>
                            <div className="text-xs sm:text-sm font-bold text-[#002147] mt-0.5">{uni.tuitionFee}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-slate-400 font-semibold uppercase">Hospital Bed Capacity</div>
                            <div className="text-xs sm:text-sm font-bold text-emerald-700 mt-0.5">{uni.beds}</div>
                          </div>
                        </div>

                        {/* Key Features Bullet List */}
                        <div className="space-y-1.5">
                          {uni.features.map((feat, i) => (
                            <div key={i} className="flex items-start space-x-2 text-xs text-slate-600 font-dm-sans">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{feat}</span>
                            </div>
                          ))}
                        </div>

                        {/* Accreditation Badges */}
                        <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-1.5">
                          {uni.accreditations.map((acc, i) => (
                            <span
                              key={i}
                              className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200"
                            >
                              {acc}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="p-5 pt-0">
                      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100">
                        <Link
                          href={uni.slug ? `/university/${uni.slug}` : `/${uni.countrySlug}#universities`}
                          className="w-full py-2.5 px-3 text-center bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors inline-flex items-center justify-center gap-1"
                        >
                          <span>Full Details</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>

                        <Link
                          href="/contact"
                          className="w-full py-2.5 px-3 text-center bg-[#002147] hover:bg-[#0c396d] text-white font-bold text-xs rounded-xl transition-colors shadow-xs"
                        >
                          Apply Online
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Why Rare Education Partner Universities Section (CMS Controlled Points) */}
        <section className="py-16 bg-white border-y border-slate-200">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                {meta.selectionBadge}
              </span>
              <h2 className="font-tiempos font-medium text-2xl sm:text-3xl text-[#002147] mt-3 leading-tight">
                {meta.selectionTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2 font-dm-sans">
                {meta.selectionSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {selectionPoints.map((point, idx) => {
                const { bg, icon } = renderPointIcon(point.tag || point.title, idx);
                const pointTitle = point.title || point.name || "Verified Standard";
                return (
                  <div
                    key={String((point as { _id?: string })._id || idx)}
                    className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center shadow-xs`}>
                        {icon}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 font-tiempos">
                        {pointTitle}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-dm-sans">
                        {point.description}
                      </p>
                    </div>

                    {point.link && point.link !== "#" && (
                      <div className="pt-2">
                        <Link
                          href={point.link}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#002147] hover:underline"
                        >
                          <span>Learn more</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom Fast Action Banner */}
        <section className="py-14 bg-[#00152e] text-white">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
            <div className="p-8 sm:p-10 rounded-2xl bg-[#002147] border border-white/10 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 text-center md:text-left">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#ffdf00] bg-[#ffdf00]/10 px-3 py-1 rounded-full border border-[#ffdf00]/20 inline-block">
                  {meta.ctaBadge}
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold text-white font-tiempos">
                  {meta.ctaTitle}
                </h3>
                <p className="text-xs sm:text-sm text-white/75 max-w-xl font-dm-sans">
                  {meta.ctaDescription}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
                <a
                  href={contactPhoneHref}
                  className="inline-flex items-center space-x-2 bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-xl transition-all shadow-md active:scale-95"
                >
                  <PhoneCall className="w-4 h-4 text-blue-600" />
                  <span>Call {contactPhone}</span>
                </a>

                <a
                  href={whatsappClean}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-xl transition-all shadow-md active:scale-95"
                >
                  <WhatsAppIcon className="w-4 h-4 text-white" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <HomeFooter
        socialLinks={socialLinks}
        whatsappClean={whatsappClean}
        logoUrl={logoUrl}
        companyTitle={siteName}
        officeAddress={officeAddress}
        contactPhone={contactPhone}
        contactEmail={contactEmail}
      />
    </div>
  );
}
