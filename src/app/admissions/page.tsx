import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import CountryDestination from "@/models/CountryDestination";
import University from "@/models/University";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import AdmissionsHubClient, {
  type AdmissionDestinationCard,
  type AdmissionUniversityCard,
} from "@/components/admissions/AdmissionsHubClient";
import HeroAdmissionForm from "@/components/admissions/HeroAdmissionForm";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import { getDynamicSiteUrl } from "@/lib/runtimeConfig";
import {
  DEFAULT_OFFICE_ADDRESS,
  DEFAULT_CONTACT_PHONE,
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_SOCIAL_LINKS,
  formatTelHref,
  formatWhatsAppUrl,
} from "@/lib/siteConfig";
import {
  Home,
  ChevronRight,
  ChevronDown,
  ShieldCheck,
  Clock,
  FileCheck2,
  CheckCircle2,
  ArrowRight,
  Phone,
  GraduationCap,
  Plane,
  BookOpenCheck,
  DollarSign,
  Utensils,
} from "lucide-react";

export const metadata: Metadata = {
  title: "MBBS Abroad Admissions 2026–27 | Direct Government Seats",
  description:
    "Apply online for Fall 2026–27 MBBS admissions in NMC & WHO recognized government medical universities. Official university contractor with 48–72 hour admission letters.",
  keywords: [
    "MBBS Abroad Admissions 2026",
    "Direct MBBS Admission Uzbekistan",
    "Rare Education Admissions",
    "Apply MBBS Abroad Online",
    "NMC Compliant MBBS Seats 2026",
    "MBBS Mongolia Philippines Admission",
  ],
  alternates: {
    canonical: "/admissions",
  },
  openGraph: {
    title: "MBBS Abroad Admissions 2026–27 | Rare Education",
    description:
      "Check NMC eligibility, compare partner university seat quotas, view documents required, and reserve your direct MBBS seat online.",
    url: "/admissions",
    type: "website",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "MBBS Abroad Admissions 2026–27 | Rare Education",
    description:
      "Direct contractor MBBS admissions in NMC & WHO recognized government medical universities for Indian students.",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
};

interface AdmissionsPageData {
  settings: {
    logoUrl?: string;
    siteName?: string;
    address?: string;
    contactPhone?: string;
    contactEmail?: string;
    socialLinks?: {
      whatsapp?: string;
      facebook?: string;
      instagram?: string;
      youtube?: string;
      linkedin?: string;
      twitter?: string;
    };
  } | null;
  destinations: AdmissionDestinationCard[];
  universities: AdmissionUniversityCard[];
}

async function getAdmissionsPageData(): Promise<AdmissionsPageData> {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag(
    "footer-data",
    "site-settings",
    "country-destinations",
    "universities",
    "destinations"
  );
  try {
    await dbConnect();
    const [settings, destinationsRaw, universitiesRaw] = await Promise.all([
      SiteSetting.findOne().lean(),
      CountryDestination.find({ isActive: true })
        .sort({ displayOrder: 1, country: 1 })
        .lean(),
      University.find({ isActive: { $ne: false } })
        .sort({ displayOrder: 1, country: 1, name: 1 })
        .lean(),
    ]);

    return {
      settings: settings ? JSON.parse(JSON.stringify(settings)) : null,
      destinations: JSON.parse(JSON.stringify(destinationsRaw || [])) as AdmissionDestinationCard[],
      universities: JSON.parse(JSON.stringify(universitiesRaw || [])) as AdmissionUniversityCard[],
    };
  } catch {
    return {
      settings: null,
      destinations: [],
      universities: [],
    };
  }
}

const ADMISSION_ROADMAP = [
  {
    num: "01",
    title: "Eligibility Audit & University Match",
    timeline: "Day 1",
    slug: "step-1-apply-online",
    summary:
      "Review 12th PCB %, NEET score, and annual budget to shortlist NMC-compliant universities.",
  },
  {
    num: "02",
    title: "Official Provisional Offer Letter",
    timeline: "48–72 Hrs",
    slug: "step-2-official-admission-letter",
    summary:
      "Direct contractor filing with the university rectorate for your verified seat letter.",
  },
  {
    num: "03",
    title: "MEA Apostille & Ministry Telex",
    timeline: "Day 7–18",
    slug: "step-3-visa-and-apostille",
    summary:
      "Government apostille legalization, translation, and official MFA electronic Telex code.",
  },
  {
    num: "04",
    title: "Embassy Student Visa Stamping",
    timeline: "Day 18–26",
    slug: "step-3-visa-and-apostille",
    summary:
      "End-to-end embassy visa submission with a 100% student visa clearance record.",
  },
  {
    num: "05",
    title: "Pre-Departure & Flight Escort",
    timeline: "Departure",
    slug: "step-4-airport-and-hostel",
    summary:
      "Forex setup, SIM orientation, and escorted group departure with airport reception.",
  },
  {
    num: "06",
    title: "Campus Registration & Mess",
    timeline: "Arrival Day 1",
    slug: "step-5-campus-registration",
    summary:
      "Biometric hostel allotment, North & South Indian mess onboarding, and student ID.",
  },
];

const ELIGIBILITY_RULES = [
  {
    label: "12th Class PCB Aggregate",
    value: "Minimum 50% in Physics, Chemistry & Biology (40% for SC/ST/OBC).",
  },
  {
    label: "NEET-UG Qualification",
    value: "Mandatory qualifying NEET score for Indian students (valid 3 years).",
  },
  {
    label: "Minimum Age Criteria",
    value: "17 years completed on or before 31st December of the admission year.",
  },
  {
    label: "NMC 2021 Gazette Compliance",
    value: "54+ months course + 12 months internship in English at the same university.",
  },
];

const REQUIRED_DOCS = [
  "10th & 12th Original Marksheets & Passing Certificates",
  "Qualified NEET-UG Scorecard (2024 / 2025 / 2026)",
  "Valid Indian Passport (minimum 18 months validity left)",
  "10 Matte-Finish Passport Photographs (white background)",
  "Medical Fitness Certificate + Negative HIV, Hep-B & Hep-C Reports",
  "Aadhar Card & Birth Certificate (for MEA Apostille)",
];

const ADMISSION_FAQS = [
  {
    q: "How does Rare Education issue official admission letters in 48–72 hours?",
    a: "Rare Education operates as an Official Authorized University Contractor with direct agreements with university rectorates. Your file goes straight to the university admissions office without sub-agent layers.",
  },
  {
    q: "Do I pay tuition fees to a consultancy or directly to the university?",
    a: "Tuition fees are paid directly into the official government university bank account on a semester or annual basis with verifiable official receipts — zero hidden markups.",
  },
  {
    q: "Can I apply now if my NEET result or passport renewal is pending?",
    a: "Yes. Students with 12th PCB eligibility can reserve a provisional university seat now and submit their NEET scorecard or renewed passport before the Ministry Telex and visa filing stage.",
  },
  {
    q: "Are Indian hostels, vegetarian food, and on-campus wardens guaranteed?",
    a: "Yes. Our partner campuses feature dedicated Indian-managed hostels with biometric security, separate boys and girls wings, 24/7 resident coordinators, and North & South Indian messes.",
  },
];

export default async function AdmissionsPage() {
  const [{ settings, destinations, universities }, baseUrl] = await Promise.all([
    getAdmissionsPageData(),
    getDynamicSiteUrl(),
  ]);

  const logoUrl = settings?.logoUrl || "/images/logo/main-logo.webp";
  const officeAddress = settings?.address || DEFAULT_OFFICE_ADDRESS;
  const contactPhone = settings?.contactPhone || DEFAULT_CONTACT_PHONE;
  const contactPhoneHref = formatTelHref(contactPhone);
  const contactEmail = settings?.contactEmail || DEFAULT_CONTACT_EMAIL;
  const socialLinks = settings?.socialLinks || DEFAULT_SOCIAL_LINKS;
  const whatsappClean = formatWhatsAppUrl(socialLinks.whatsapp || contactPhone);

  // Filter universities to active countries from /admin/universities
  const activeCountrySet = new Set(
    destinations.map((d) => (d.country || "").toLowerCase().trim())
  );
  const activeUniversities = universities.filter((u) =>
    activeCountrySet.size === 0
      ? true
      : activeCountrySet.has((u.country || "").toLowerCase().trim())
  );

  const uniCountByCountry = new Map<string, number>();
  for (const u of activeUniversities) {
    const key = (u.country || "").toLowerCase().trim();
    uniCountByCountry.set(key, (uniCountByCountry.get(key) || 0) + 1);
  }

  const activeCountryNames = destinations.map((d) => d.country).filter(Boolean);
  const countrySummaryText =
    activeCountryNames.length > 1
      ? `${activeCountryNames.slice(0, -1).join(", ")} & ${
          activeCountryNames[activeCountryNames.length - 1]
        }`
      : activeCountryNames[0] || "our official partner destinations";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Admissions 2026–27",
            item: `${baseUrl}/admissions`,
          },
        ],
      },
      {
        "@type": "WebPage",
        name: "MBBS Abroad Admissions 2026–27 | Rare Education",
        description:
          "Apply online for direct MBBS seats in NMC & WHO recognized government medical universities.",
        url: `${baseUrl}/admissions`,
      },
      {
        "@type": "FAQPage",
        mainEntity: ADMISSION_FAQS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-800 font-dm-sans selection:bg-[#002147] selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. Sticky Site Header */}
      <SiteHeader logoUrl={logoUrl} />

      {/* 2. Minimal White Breadcrumb Bar */}
      <nav
        aria-label="Breadcrumb"
        className="w-full bg-white border-b border-slate-200 py-2"
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex items-center justify-between gap-4">
          <ol className="flex items-center space-x-2 text-xs sm:text-sm text-slate-500">
            <li>
              <Link
                href="/"
                className="inline-flex items-center gap-1 hover:text-[#002147] transition-colors"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </Link>
            </li>
            <li>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            </li>
            <li className="font-semibold text-[#002147]">Admissions 2026–27</li>
          </ol>

          <span className="hidden sm:inline-flex items-center gap-2 text-xs font-medium text-slate-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Fall 2026–27 Intake Open</span>
          </span>
        </div>
      </nav>

      {/* 3. Refined Minimal Hero Banner + Quick Seat Form */}
      <section className="relative bg-gradient-to-br from-[#00142b] via-[#001e42] to-[#002756] text-white py-12 sm:py-16 lg:py-20 overflow-hidden">
        <div className="relative max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Intro (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/8 border border-white/15 text-cyan-200 text-[11px] font-semibold uppercase tracking-[0.12em]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00c0f3]" />
                <span>Official University Contractor • 2026–27</span>
              </div>

              <h1 className="font-tiempos font-light text-3xl sm:text-4xl lg:text-[46px] lg:leading-[1.14] tracking-[-0.015em] text-white">
                Direct MBBS Abroad Admissions Without Middlemen
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                Reserve your government medical seat across{" "}
                <strong className="text-white font-semibold">
                  {countrySummaryText}
                </strong>{" "}
                with transparent university-direct fees, 48–72 hour rectorate
                offer letters, and 100% NMC 2021 Gazette compliance.
              </p>

              {/* Minimal Action Links */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={whatsappClean}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm shadow-sm transition-all"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>WhatsApp Admissions</span>
                </a>
                <a
                  href={contactPhoneHref}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-white font-semibold text-xs sm:text-sm transition-all"
                >
                  <Phone className="w-4 h-4 text-[#00c0f3]" />
                  <span>{contactPhone}</span>
                </a>
              </div>
            </div>

            {/* Right Minimal Seat Application Card (5 cols) */}
            <div className="lg:col-span-5">
              <HeroAdmissionForm
                countries={activeCountryNames}
                universities={activeUniversities.map((u) => ({
                  name: u.name,
                  country: u.country,
                }))}
                whatsappClean={whatsappClean}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Separate White Minimal 4-Guarantee Strip */}
      <section className="bg-white border-b border-slate-200/80 py-6 sm:py-8">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-slate-100">
            <div className="py-3 sm:py-2 lg:pr-6 flex items-start gap-3.5">
              <Clock className="w-5 h-5 text-[#002147] shrink-0 mt-0.5" />
              <div>
                <div className="text-lg font-bold text-[#002147]">48–72 Hrs</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Official Provisional Admission Letter
                </div>
              </div>
            </div>
            <div className="py-3 sm:py-2 lg:px-6 flex items-start gap-3.5">
              <ShieldCheck className="w-5 h-5 text-[#002147] shrink-0 mt-0.5" />
              <div>
                <div className="text-lg font-bold text-[#002147]">100% NMC</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  54+12 Mo Gazette Compliant Programs
                </div>
              </div>
            </div>
            <div className="py-3 sm:py-2 lg:px-6 flex items-start gap-3.5">
              <DollarSign className="w-5 h-5 text-[#002147] shrink-0 mt-0.5" />
              <div>
                <div className="text-lg font-bold text-[#002147]">Zero Markup</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Direct University Bank Fee Deposit
                </div>
              </div>
            </div>
            <div className="py-3 sm:py-2 lg:pl-6 flex items-start gap-3.5">
              <Plane className="w-5 h-5 text-[#002147] shrink-0 mt-0.5" />
              <div>
                <div className="text-lg font-bold text-[#002147]">100% Visa</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  MEA Apostille &amp; Group Flight Escort
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Main Minimal Content Flow */}
      <main className="flex-1 max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-14 sm:py-18 space-y-20 w-full">
        {/* 5A. Choose Your MBBS Destination (Clean Image Cards) */}
        {destinations.length > 0 && (
          <section className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200/80 pb-5">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  Accredited Study Hubs
                </span>
                <h2 className="font-tiempos font-light text-2xl sm:text-3xl lg:text-[34px] text-[#002147] tracking-tight mt-1">
                  Choose Your MBBS Destination
                </h2>
              </div>
              <Link
                href="/mbbs-fee-structures"
                className="text-xs font-semibold text-[#002147] hover:text-sky-700 inline-flex items-center gap-1.5 transition-colors"
              >
                <span>Compare Full 6-Year Fee Table</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {destinations.map((dest) => {
                const count =
                  uniCountByCountry.get(
                    (dest.country || "").toLowerCase().trim()
                  ) || 0;
                const destImg = dest.heroBgImage || "/images/campus.webp";
                return (
                  <div
                    key={dest._id || dest.slug}
                    className="group rounded-2xl bg-white border border-slate-200/80 hover:border-[#002147]/30 shadow-[0_2px_12px_-6px_rgba(15,23,42,0.06)] hover:shadow-[0_16px_36px_-12px_rgba(0,33,71,0.14)] transition-all duration-300 overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                        <Image
                          src={destImg}
                          alt={`MBBS in ${dest.country}`}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          unoptimized={
                            destImg.startsWith("http") ||
                            destImg.startsWith("/uploads")
                          }
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#00152e]/70 via-transparent to-transparent" />

                        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white drop-shadow-xs">
                            <span>{dest.flag}</span>
                            <span>{dest.country}</span>
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-white/95 text-[#002147] text-[11px] font-bold shrink-0 shadow-2xs">
                            {dest.startingFee || "From ₹2.65L/yr"}
                          </span>
                        </div>
                      </div>

                      <div className="p-5 sm:p-6 pb-0 space-y-3.5">
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                            {dest.tag || "NMC & WHO Recognized"}
                          </span>
                          <h3 className="font-tiempos text-xl font-medium text-[#002147] mt-0.5">
                            MBBS in {dest.country}
                          </h3>
                          {dest.heroSubheading && (
                            <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                              {dest.heroSubheading}
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-2 divide-x divide-slate-100 py-3 border-y border-slate-100 text-xs">
                          <div className="pr-3">
                            <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 block">
                              Duration
                            </span>
                            <span className="font-semibold text-slate-800 mt-0.5 block">
                              {dest.duration || "5+1 Years"}
                            </span>
                          </div>
                          <div className="pl-3.5">
                            <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 block">
                              Universities
                            </span>
                            <span className="font-semibold text-slate-800 mt-0.5 block">
                              {count} Partner{count === 1 ? "" : "s"}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-500">
                          {dest.medium || "100% English Medium"}
                          {dest.recognition ? ` • ${dest.recognition}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 sm:px-6 py-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                      <Link
                        href={`/${
                          dest.slug.startsWith("mbbs-in-")
                            ? dest.slug
                            : `mbbs-in-${dest.slug}`
                        }`}
                        className="text-xs font-semibold text-slate-600 hover:text-[#002147] inline-flex items-center gap-1 transition-colors"
                      >
                        <span>Explore {dest.country}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <a
                        href="#admissions"
                        className="px-3.5 py-2 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-2xs"
                      >
                        <span>Apply Now</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 5B. Interactive NMC Eligibility Calculator + Partner Universities */}
        <AdmissionsHubClient
          destinations={destinations}
          universities={activeUniversities}
          whatsappClean={whatsappClean}
        />

        {/* 5C. Minimal 6-Stage Admission Roadmap */}
        <section className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200/80 pb-5">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Step-by-Step Timeline
              </span>
              <h2 className="font-tiempos font-light text-2xl sm:text-3xl lg:text-[34px] text-[#002147] tracking-tight mt-1">
                How Your MBBS Admission Works
              </h2>
            </div>
            <Link
              href="/admission-process"
              className="text-xs font-semibold text-[#002147] hover:text-sky-700 inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Complete Admission Guide</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {ADMISSION_ROADMAP.map((stage) => (
              <Link
                key={stage.title}
                href={`/admission-process/${stage.slug}`}
                className="group bg-white rounded-2xl border border-slate-200/80 hover:border-[#002147]/30 p-6 shadow-[0_2px_10px_-6px_rgba(15,23,42,0.05)] hover:shadow-[0_12px_28px_-12px_rgba(0,33,71,0.12)] transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-tiempos text-3xl font-light text-slate-200 group-hover:text-[#002147]/35 transition-colors leading-none">
                      {stage.num}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-50 border border-slate-200/80 text-[11px] font-medium text-slate-600">
                      {stage.timeline}
                    </span>
                  </div>
                  <h3 className="font-tiempos text-lg font-medium text-[#002147] group-hover:text-sky-900 transition-colors">
                    {stage.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    {stage.summary}
                  </p>
                </div>

                <span className="mt-5 pt-3 border-t border-slate-100 text-xs font-semibold text-[#002147] inline-flex items-center gap-1">
                  <span>View stage</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 5D. Clean Architectural Split: NMC Eligibility & Document Checklist */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/80 text-[#002147] flex items-center justify-center">
                  <BookOpenCheck className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                    Regulatory Compliance
                  </span>
                  <h2 className="font-tiempos text-xl sm:text-2xl font-medium text-[#002147]">
                    NMC 2021 Eligibility Criteria
                  </h2>
                </div>
              </div>

              <div className="divide-y divide-slate-100 border-y border-slate-100">
                {ELIGIBILITY_RULES.map((rule) => (
                  <div key={rule.label} className="py-3.5">
                    <div className="text-xs font-semibold text-[#002147]">
                      {rule.label}
                    </div>
                    <div className="text-xs sm:text-sm text-slate-500 mt-0.5">
                      {rule.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
              <Link
                href="/eligibility-criteria"
                className="text-[#002147] hover:text-sky-700 inline-flex items-center gap-1 transition-colors"
              >
                <span>Detailed Eligibility Rules</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <span className="text-slate-300">•</span>
              <Link
                href="/nmc-guidelines"
                className="text-slate-600 hover:text-[#002147] inline-flex items-center gap-1 transition-colors"
              >
                <span>NMC 2021 Gazette Checklist</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/80 text-[#002147] flex items-center justify-center">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                    Verification Dossier
                  </span>
                  <h2 className="font-tiempos text-xl sm:text-2xl font-medium text-[#002147]">
                    Documents Needed for Admission
                  </h2>
                </div>
              </div>

              <ul className="divide-y divide-slate-100 border-y border-slate-100">
                {REQUIRED_DOCS.map((doc) => (
                  <li
                    key={doc}
                    className="flex items-start gap-3 py-3 text-xs sm:text-sm text-slate-700"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-semibold">
              <Link
                href="/indian-hostels-mess"
                className="text-[#002147] hover:text-sky-700 inline-flex items-center gap-1.5 transition-colors"
              >
                <Utensils className="w-3.5 h-3.5" />
                <span>Indian Hostels &amp; Mess</span>
              </Link>
              <Link
                href="/why-choose-us"
                className="text-slate-600 hover:text-[#002147] inline-flex items-center gap-1 transition-colors"
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Why Rare Education</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 5E. Minimal Expandable FAQs */}
        <section className="max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Admissions Clarity
            </span>
            <h2 className="font-tiempos font-light text-2xl sm:text-3xl text-[#002147]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100">
            {ADMISSION_FAQS.map((faq) => (
              <details key={faq.q} className="group p-5 sm:p-6">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-sm sm:text-base text-[#002147]">
                  <span>{faq.q}</span>
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mt-3 pr-6">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>

          <div className="text-center">
            <Link
              href="/faq"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#002147] hover:text-sky-700 transition-colors"
            >
              <span>Browse All FAQs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </main>

      {/* 6. Global Dynamic Footer */}
      <HomeFooter
        logoUrl={logoUrl}
        companyTitle={settings?.siteName}
        officeAddress={officeAddress}
        contactPhone={contactPhone}
        contactEmail={contactEmail}
        socialLinks={socialLinks}
        whatsappClean={whatsappClean}
        destinations={
          destinations as unknown as Parameters<typeof HomeFooter>[0]["destinations"]
        }
        universities={
          activeUniversities as unknown as Parameters<
            typeof HomeFooter
          >[0]["universities"]
        }
      />

      {/* Floating WhatsApp Support Button */}
      <a
        href={whatsappClean}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Direct WhatsApp Admission Support"
        className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-14 h-14 rounded-full bg-emerald-500 text-white shadow-2xl hover:bg-emerald-600 hover:scale-105 active:scale-95 transition-all"
      >
        <WhatsAppIcon className="w-7 h-7" />
        <span className="sr-only">Chat on WhatsApp</span>
      </a>
    </div>
  );
}
