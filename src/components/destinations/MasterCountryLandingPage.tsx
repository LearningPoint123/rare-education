import Link from "next/link";
import Image from "next/image";
import { IMAGE_BLUR_DATA_URL } from "@/lib/imagePlaceholder";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import {
  CountryEnquiryForm,
  CountryBudgetCalculator,
  CountryEligibilityChecker,
  CountrySyllabusAccordion,
  CountryRegulatoryAccordion,
  CountryFaqAccordion,
  type BudgetPreset,
  type SyllabusGroup,
  type CountryFaqItem,
} from "@/components/destinations/DestinationInteractiveTools";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  ExternalLink,
  FileCheck2,
  FileText,
  Globe,
  GraduationCap,
  HeartHandshake,
  Home,
  Languages,
  MapPin,
  MessageSquareQuote,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Stethoscope,
  Sun,
  Users,
  Utensils,
} from "lucide-react";

export interface MasterCountryConfig {
  country: string;
  slug: string;
  heroBadge: string;
  heroHeading: string;
  heroSubheading: string;
  heroParagraphs: string[];
  heroBgImage: string;
  heroFootnote: string;
  quickFacts: { particular: string; details: string }[];
  introTitle: string;
  introParagraphs: string[];
  introHighlights: string[];
  whyStudyPillars: {
    code: string;
    title: string;
    desc: string;
    icon: "Globe" | "GraduationCap" | "Stethoscope" | "Award" | "Building2" | "HeartHandshake";
  }[];
  advantages: string[];
  considerations: string[];
  flagshipSection: {
    badge: string;
    title: string;
    summary: string;
    verifyPoints: string[];
    officialUrl: string;
    officialLabel: string;
    checklistTitle: string;
    checklistIntro: string;
    checklistItems: string[];
    cautionNote: string;
  };
  comparisonFactors: { factor: string; verify: string }[];
  feeComponents: { component: string; details: string }[];
  budgetPresets: BudgetPreset[];
  budgetDurationLabel: string;
  eligibilityItems: { num: string; title: string; desc: string }[];
  eligibilityExtraNote?: string;
  documentsRequired: string[];
  admissionStages: { step: string; title: string; desc: string }[];
  courseStructure: {
    intro: string;
    stages: string[];
    closing: string;
  };
  mediumDetails: {
    intro: string;
    checks: string[];
    caution: string;
  };
  syllabusGroups?: SyllabusGroup[];
  fmglCountryNote?: string;
  scholarships: string[];
  hostelPoints: string[];
  foodPoints: string[];
  foodClosing: string;
  studentLifePoints: { title: string; desc: string }[];
  climateInfo: {
    isTropical?: boolean;
    summary: string;
    chips: string[];
  };
  languageInfo: string;
  safetyInfo: string;
  careerPathways: { title: string; desc: string }[];
  vsIndiaRows: { factor: string; countryVal: string; indiaVal: string }[];
  countryComparisons: { country: string; focus: string }[];
  timelineHighlight: string;
  timelineNote: string;
  testimonialQuote: string;
  faqs: CountryFaqItem[];
  officialReferences: { label: string; href: string }[];
}

const QUICK_NAV = [
  { href: "#quick-facts", label: "Quick Facts" },
  { href: "#why-country", label: "Benefits" },
  { href: "#universities", label: "Universities" },
  { href: "#fees", label: "Fees & Budget" },
  { href: "#eligibility", label: "Eligibility & Docs" },
  { href: "#admission-process", label: "Admission" },
  { href: "#nmc-fmgl", label: "NMC / FMGL" },
  { href: "#hostel-life", label: "Hostel & Life" },
  { href: "#comparisons", label: "Comparisons" },
  { href: "#faqs", label: "FAQs" },
  { href: "#enquire-now", label: "Enquire Now" },
];

export default function MasterCountryLandingPage({
  config,
  dynamicUniversities,
  otherActiveDestinations,
  logoUrl,
  whatsappClean,
  adminHeroBgImage,
}: {
  config: MasterCountryConfig;
  dynamicUniversities: any[];
  otherActiveDestinations: any[];
  logoUrl: string;
  whatsappClean: string;
  adminHeroBgImage?: string;
}) {
  const defaultUniName =
    dynamicUniversities?.[0]?.name || config.flagshipSection.title;
  const effectiveHeroImg = adminHeroBgImage || config.heroBgImage;

  return (
    <div className="min-h-screen bg-white text-slate-900 font-dm-sans selection:bg-[#00c0f3] selection:text-[#002147]">
      {/* Structured Data JSON-LD: BreadcrumbList + FAQPage */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://rareeducation.com" },
              {
                "@type": "ListItem",
                position: 2,
                name: `MBBS in ${config.country}`,
                item: `https://rareeducation.com/${config.slug}`,
              },
            ],
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: config.faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }),
        }}
      />

      <SiteHeader logoUrl={logoUrl} />

      {/* Breadcrumb Strip */}
      <nav aria-label="Breadcrumb" className="bg-[#f8fafc] border-b border-slate-200 py-3">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex items-center text-xs sm:text-sm text-slate-600">
          <Link href="/" className="hover:text-[#002147] flex items-center gap-1 transition-colors">
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 mx-2 text-slate-400" />
          <Link href="/#destinations" className="hover:text-[#002147] transition-colors">
            MBBS Abroad
          </Link>
          <ChevronRight className="w-3.5 h-3.5 mx-2 text-slate-400" />
          <span className="font-semibold text-[#002147]">MBBS in {config.country}</span>
        </div>
      </nav>

      {/* SECTION 1: HERO BANNER + HERO COUNSELLING FORM */}
      <section className="relative bg-[#061833] text-white overflow-hidden">
        <Image
          src={effectiveHeroImg}
          alt={`Study MBBS in ${config.country} - International Medical Education`}
          fill
          priority
          unoptimized={Boolean(
            effectiveHeroImg.startsWith("http") || effectiveHeroImg.startsWith("/uploads")
          )}
          className="object-cover object-center opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#041226]/95 via-[#092145]/90 to-[#0d2d5e]/80" />
        <div className="absolute -top-28 -right-28 w-96 h-96 bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-amber-300 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{config.heroBadge}</span>
            </div>

            <h1 className="font-tiempos text-3xl sm:text-5xl font-medium tracking-tight leading-tight text-white">
              {config.heroHeading}
            </h1>
            <p className="text-lg sm:text-2xl font-medium text-[#e0edf9] leading-snug">
              {config.heroSubheading}
            </p>

            {config.heroParagraphs.map((p) => (
              <p key={p} className="text-sm sm:text-base text-slate-200 leading-relaxed">
                {p}
              </p>
            ))}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#universities"
                className="px-5 py-3 rounded-full bg-white hover:bg-slate-100 text-[#002147] text-xs sm:text-sm font-bold shadow-lg transition-all inline-flex items-center gap-2"
              >
                <span>Explore Medical Universities</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#enquire-now"
                className="px-5 py-3 rounded-full bg-[#ffdf00] hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-bold shadow-lg transition-all"
              >
                Get Free MBBS Counselling
              </a>
              <a
                href="#mid-enquiry"
                className="px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs sm:text-sm font-semibold backdrop-blur-md transition-all"
              >
                Enquire About Admission 2026–27
              </a>
            </div>

            <p className="text-xs text-slate-300 italic pt-1">{config.heroFootnote}</p>
          </div>

          <div className="lg:col-span-5">
            <CountryEnquiryForm
              id="hero-enquiry"
              countryName={config.country}
              defaultUniversity={defaultUniName}
              compact
              whatsappClean={whatsappClean}
            />
          </div>
        </div>
      </section>

      {/* Sticky Section Quick-Jump Nav */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {QUICK_NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-[#002147] hover:text-white text-slate-700 text-xs font-semibold whitespace-nowrap transition-colors"
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>

      {/* SECTION 2: QUICK FACTS */}
      <section id="quick-facts" className="py-12 sm:py-16 bg-[#f8fafc] border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-6">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
              Overview at a Glance
            </span>
            <h2 className="heading-tiempos-h2-dark mt-1">{config.country} MBBS – Quick Facts</h2>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#002147] text-white">
                <tr>
                  <th className="px-5 py-3.5 font-semibold w-1/3">Particular</th>
                  <th className="px-5 py-3.5 font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {config.quickFacts.map((row, idx) => (
                  <tr key={row.particular} className={idx % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                    <td className="px-5 py-3.5 font-bold text-[#0d2139]">{row.particular}</td>
                    <td className="px-5 py-3.5 text-slate-700">{row.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION 3: INTRODUCTION */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
              Student-First Perspective
            </span>
            <h2 className="heading-tiempos-h2-dark">{config.introTitle}</h2>
            {config.introParagraphs.map((p) => (
              <p key={p} className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {p}
              </p>
            ))}
          </div>

          <div className="lg:col-span-5 bg-[#f4f8ff] border border-blue-200 rounded-2xl p-6 sm:p-7 space-y-4">
            <h3 className="text-lg font-bold text-[#0d2139] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#0284c7]" />
              <span>What Matters Most Before Applying</span>
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
              {config.introHighlights.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* SECTION 4: WHY STUDY MBBS IN <COUNTRY> (6 CARDS) */}
      <section id="why-country" className="py-12 sm:py-16 bg-[#f8fafc] border-y border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-8">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
              Key Benefits &amp; Scope
            </span>
            <h2 className="heading-tiempos-h2-dark mt-1">Why Study MBBS in {config.country}?</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {config.whyStudyPillars.map((item) => (
              <div
                key={item.code}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-all space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-[#0284c7]">
                    {item.icon === "Globe" && <Globe className="w-5 h-5" />}
                    {item.icon === "GraduationCap" && <GraduationCap className="w-5 h-5" />}
                    {item.icon === "Stethoscope" && <Stethoscope className="w-5 h-5" />}
                    {item.icon === "Award" && <Award className="w-5 h-5" />}
                    {item.icon === "Building2" && <Building2 className="w-5 h-5" />}
                    {item.icon === "HeartHandshake" && <HeartHandshake className="w-5 h-5" />}
                  </span>
                  <span className="text-xs font-bold text-slate-400">{item.code}</span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#0d2139]">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: ADVANTAGES & CONSIDERATIONS */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-6">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
              Balanced Assessment
            </span>
            <h2 className="heading-tiempos-h2-dark mt-1">
              Advantages and Considerations of Studying MBBS in {config.country}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-6 space-y-4">
              <h3 className="text-lg font-bold text-[#0d2139] flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Key Advantages</span>
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-800">
                {config.advantages.map((adv) => (
                  <li key={adv} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{adv}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-6 space-y-4">
              <h3 className="text-lg font-bold text-[#0d2139] flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <span>Important Considerations to Evaluate</span>
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-800">
                {config.considerations.map((con) => (
                  <li key={con} className="flex items-start gap-2.5">
                    <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#002147] text-white text-xs sm:text-sm font-medium text-center">
            A sound admission decision requires checking both advantages and practical requirements
            before paying any university fees.
          </div>
        </div>
      </section>

      {/* SECTION 6 & 7: FEATURED UNIVERSITIES (LIVE MONGODB) + COMPARISON */}
      <section id="universities" className="py-12 sm:py-16 bg-[#f8fafc] border-y border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-10">
          <div className="space-y-2 max-w-4xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
              Partner Medical Universities
            </span>
            <h2 className="heading-tiempos-h2-dark">Top Medical Universities in {config.country}</h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              Review each university&apos;s official programme details, clinical teaching hospital
              affiliations, language of instruction and written fee schedule before applying.
            </p>
          </div>

          {/* Live Dynamic University Cards */}
          {dynamicUniversities.length > 0 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="heading-tiempos-card text-xl sm:text-2xl text-[#0d2139]">
                  Active Partner Universities in {config.country} ({dynamicUniversities.length})
                </h3>
                <Link
                  href="/universities"
                  className="text-xs font-bold text-[#002147] hover:underline inline-flex items-center gap-1"
                >
                  <span>Browse All Partner Universities</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {dynamicUniversities.map((u: any) => {
                  const uniSlug =
                    u.slug ||
                    u.name
                      .toLowerCase()
                      .replace(/\(.*?\)/g, "")
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/^-+|-+$/g, "");
                  const openSeats =
                    typeof u.totalQuotaSeats === "number" && typeof u.filledSeats === "number"
                      ? Math.max(0, u.totalQuotaSeats - u.filledSeats)
                      : null;

                  return (
                    <div
                      key={u._id}
                      className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col"
                    >
                      <div className="relative h-48 sm:h-52 w-full bg-[#0d2139]">
                        {(() => {
                          const uniImg = u.imageUrl || effectiveHeroImg || "/images/campus.webp";
                          return (
                            <Image
                              src={uniImg}
                              alt={u.name}
                              fill
                              loading="lazy"
                              decoding="async"
                              placeholder="blur"
                              blurDataURL={IMAGE_BLUR_DATA_URL}
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                              className="object-cover"
                              unoptimized={Boolean(
                                uniImg.startsWith("http") || uniImg.startsWith("/uploads")
                              )}
                            />
                          );
                        })()}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#041226]/90 via-[#041226]/35 to-transparent" />
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                          <span className="px-2.5 py-1 rounded-full bg-white/95 text-[#0d2139] text-[11px] font-bold flex items-center gap-1 shadow-xs">
                            <MapPin className="w-3 h-3 text-[#0284c7]" />
                            <span>
                              {u.city || config.country}, {config.country}
                            </span>
                          </span>
                          {u.establishedYear && (
                            <span className="px-2.5 py-1 rounded-full bg-[#002147]/90 text-amber-300 border border-white/20 text-[11px] font-bold">
                              Est. {u.establishedYear}
                            </span>
                          )}
                        </div>
                        <div className="absolute bottom-3 left-4 right-4 text-white">
                          <p className="text-[11px] font-semibold text-amber-300">
                            {u.ranking || `Accredited Medical University in ${config.country}`}
                          </p>
                          <h4 className="font-tiempos text-xl sm:text-2xl font-medium text-white leading-snug">
                            {u.name}
                          </h4>
                        </div>
                      </div>

                      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-4">
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            {u.description}
                          </p>

                          <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                            {u.nmcApproved && (
                              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                NMC Criteria Aligned
                              </span>
                            )}
                            {u.whoRecognized && (
                              <span className="px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                                WHO / WDOMS Listed
                              </span>
                            )}
                            {u.mediumOfInstruction && (
                              <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                                {u.mediumOfInstruction}
                              </span>
                            )}
                            {u.indianMessAvailable && (
                              <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                                Indian Food Options
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                              <span className="block text-[10px] text-slate-500 font-medium">
                                Tuition / Year
                              </span>
                              <span className="text-xs font-bold text-[#0d2139]">
                                {u.tuitionFeePerYear || "Verify Fee"}
                              </span>
                            </div>
                            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                              <span className="block text-[10px] text-slate-500 font-medium">
                                Hostel / Year
                              </span>
                              <span className="text-xs font-bold text-[#0d2139]">
                                {u.hostelFeePerYear || "Verify Hostel"}
                              </span>
                            </div>
                            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                              <span className="block text-[10px] text-slate-500 font-medium">
                                Duration
                              </span>
                              <span className="text-xs font-bold text-[#0d2139]">
                                {u.courseDuration || "5+1 Years"}
                              </span>
                            </div>
                            <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-200">
                              <span className="block text-[10px] text-blue-700 font-medium">
                                Open Seats
                              </span>
                              <span className="text-xs font-bold text-[#002147]">
                                {openSeats !== null
                                  ? `${openSeats} of ${u.totalQuotaSeats}`
                                  : "2026–27 Open"}
                              </span>
                            </div>
                          </div>

                          {Array.isArray(u.courses) && u.courses.length > 0 && (
                            <div className="space-y-1.5">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Programmes Offered ({u.courses.length})
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {u.courses.slice(0, 3).map((c: any) => (
                                  <span
                                    key={c._id || c.name}
                                    className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-[11px] font-medium"
                                  >
                                    {c.name} • {c.duration}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                          <Link
                            href={`/university/${uniSlug}`}
                            className="px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#0d2d58] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <span>View Full University Profile</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                          <div className="flex items-center gap-2">
                            <a
                              href="#mid-enquiry"
                              className="px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#002147] border border-sky-200 text-xs font-semibold transition-colors"
                            >
                              Enquire Seats
                            </a>
                            {u.websiteUrl && (
                              <a
                                href={u.websiteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Official University Website"
                                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-[#002147] hover:bg-slate-50 transition-colors"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Flagship Due Diligence & Document Verification Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#002147] border border-blue-200 text-xs font-semibold">
                <Building2 className="w-3.5 h-3.5" />
                <span>{config.flagshipSection.badge}</span>
              </div>
              <h3 className="heading-tiempos-card text-2xl text-[#0d2139]">
                {config.flagshipSection.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {config.flagshipSection.summary}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {config.flagshipSection.verifyPoints.map((item) => (
                  <div key={item} className="flex items-start gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={config.flagshipSection.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#0d2d58] text-white text-xs font-semibold transition-colors"
                >
                  <span>{config.flagshipSection.officialLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href="#mid-enquiry"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#002147] border border-sky-200 text-xs font-semibold transition-colors"
                >
                  <span>Request Verified Brochure &amp; Fee Sheet</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
              <h4 className="text-sm font-bold text-[#0d2139]">
                {config.flagshipSection.checklistTitle}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {config.flagshipSection.checklistIntro}
              </p>
              <ul className="space-y-2 text-xs text-slate-700">
                {config.flagshipSection.checklistItems.map((doc) => (
                  <li key={doc} className="flex items-center gap-2">
                    <FileCheck2 className="w-3.5 h-3.5 text-[#0284c7] shrink-0" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 font-medium">
                {config.flagshipSection.cautionNote}
              </div>
            </div>
          </div>

          {/* Section 7: University Comparison Table */}
          <div className="space-y-4">
            <div>
              <h3 className="heading-tiempos-card text-xl sm:text-2xl text-[#0d2139]">
                University Comparison – What Should Students Check?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Compare universities across these essential academic, hospital and regulatory criteria:
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#0d2139] text-white">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold w-1/3">Comparison Factor</th>
                    <th className="px-5 py-3.5 font-semibold">What to Verify</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {config.comparisonFactors.map((row, idx) => (
                    <tr key={row.factor} className={idx % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                      <td className="px-5 py-3 font-bold text-[#0d2139]">{row.factor}</td>
                      <td className="px-5 py-3 text-slate-700">{row.verify}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mid-Page CRM Enquiry Form */}
          <div id="mid-enquiry" className="pt-2">
            <CountryEnquiryForm
              countryName={config.country}
              defaultUniversity={defaultUniName}
              whatsappClean={whatsappClean}
              heading={`Request Verified ${config.country} University Comparison & Fee Sheet`}
              subheading="Connect with RARE GLOBAL counsellors for official brochures, accreditation confirmation and 2026–27 admission dates."
            />
          </div>
        </div>
      </section>

      {/* SECTION 8 & 9: FEES & INTERACTIVE BUDGET ESTIMATOR */}
      <section id="fees" className="py-12 sm:py-16 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-8">
          <div className="max-w-3xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
              Financial Planning
            </span>
            <h2 className="heading-tiempos-h2-dark">
              MBBS Fees in {config.country} &amp; Total Cost Breakdown
            </h2>
            <p className="text-sm text-slate-700">
              Total expenses depend on the university, programme structure, accommodation choice,
              living lifestyle and exchange rate. Always obtain a complete written fee schedule.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#002147] text-white">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Expense Component</th>
                    <th className="px-5 py-3.5 font-semibold">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {config.feeComponents.map((f, idx) => (
                    <tr key={f.component} className={idx % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                      <td className="px-5 py-3 font-bold text-[#0d2139]">{f.component}</td>
                      <td className="px-5 py-3 text-slate-700">{f.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:col-span-5 bg-[#f8fafc] border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <h3 className="text-lg font-bold text-[#0d2139]">Understanding the Total Cost</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Calculate the complete 5–6 year cost rather than only comparing first-year tuition:
                </p>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                  {[
                    "Tuition fees across all academic years & clinical internship",
                    "University registration & examination charges",
                    "Hostel & heating / utility charges",
                    "Daily Indian mess or self-cooking expenses",
                    "Mandatory medical insurance & visa renewals",
                    "Round-trip flights & local travel",
                  ].map((pt) => (
                    <li key={pt} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href="#enquire-now"
                className="w-full py-3 px-4 rounded-xl bg-[#002147] hover:bg-[#0d2d58] text-white text-xs sm:text-sm font-bold text-center transition-colors"
              >
                Request Official Written Fee Schedule
              </a>
            </div>
          </div>

          <CountryBudgetCalculator
            countryName={config.country}
            presets={config.budgetPresets}
            durationLabel={config.budgetDurationLabel}
          />
        </div>
      </section>

      {/* SECTION 10 & 11: ELIGIBILITY + CHECKER + DOCUMENTS */}
      <section id="eligibility" className="py-12 sm:py-16 bg-[#f8fafc] border-y border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-12">
          <div className="space-y-6">
            <div className="max-w-3xl">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
                Admission Requirements
              </span>
              <h2 className="heading-tiempos-h2-dark mt-1">
                Eligibility for MBBS in {config.country}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {config.eligibilityItems.map((el) => (
                <div
                  key={el.num}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2"
                >
                  <span className="text-xs font-bold text-[#0284c7]">{el.num}</span>
                  <h3 className="text-base font-bold text-[#0d2139]">{el.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{el.desc}</p>
                </div>
              ))}
            </div>

            <CountryEligibilityChecker
              countryName={config.country}
              extraNote={config.eligibilityExtraNote}
            />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-4">
              <h3 className="heading-tiempos-card text-2xl text-[#0d2139]">
                Documents Required for MBBS Admission in {config.country}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {config.documentsRequired.map((doc) => (
                  <div
                    key={doc}
                    className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 bg-slate-50 px-3 py-2.5 rounded-xl border border-slate-200"
                  >
                    <FileText className="w-4 h-4 text-[#002147] shrink-0 mt-0.5" />
                    <span>{doc}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#002147] text-white rounded-2xl p-6 space-y-3">
              <h4 className="text-lg font-bold text-white">Document Preparation Support</h4>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                RARE GLOBAL guides students in preparing, reviewing and apostilling academic
                documents according to university and embassy checklists before submission.
              </p>
              <a
                href="#enquire-now"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ffdf00] hover:underline"
              >
                <span>Get Document Checklist Review</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 12, 13, 14, 15: ADMISSION PROCESS, DURATION, MEDIUM, SYLLABUS */}
      <section id="admission-process" className="py-12 sm:py-16 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-14">
          <div className="space-y-6">
            <div className="max-w-3xl">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
                Step-by-Step Roadmap
              </span>
              <h2 className="heading-tiempos-h2-dark mt-1">
                MBBS Admission Process in {config.country}
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {config.admissionStages.map((st) => (
                <div
                  key={st.step}
                  className="bg-[#f8fafc] rounded-2xl border border-slate-200 p-5 space-y-2"
                >
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#002147] text-white text-[11px] font-bold">
                    {st.step}
                  </span>
                  <h3 className="text-base font-bold text-[#0d2139]">{st.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{st.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#f8fafc] rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="heading-tiempos-card text-xl text-[#0d2139] flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#0284c7]" />
                <span>Course Duration &amp; Academic Structure</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {config.courseStructure.intro}
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                {config.courseStructure.stages.map((s) => (
                  <li key={s} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs font-semibold text-[#0d2139]">{config.courseStructure.closing}</p>
            </div>

            <div className="bg-[#f8fafc] rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="heading-tiempos-card text-xl text-[#0d2139] flex items-center gap-2">
                <Languages className="w-5 h-5 text-[#0284c7]" />
                <span>Medium of Instruction</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {config.mediumDetails.intro}
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                {config.mediumDetails.checks.map((m) => (
                  <li key={m} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#0284c7] shrink-0 mt-0.5" />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
                {config.mediumDetails.caution}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="heading-tiempos-card text-xl sm:text-2xl text-[#0d2139]">
              MBBS Syllabus – Major Subjects
            </h3>
            <CountrySyllabusAccordion groups={config.syllabusGroups} />
          </div>
        </div>
      </section>

      {/* SECTION 16, 17, 18: NMC / FMGL GUIDELINES & SCHOLARSHIPS */}
      <section id="nmc-fmgl" className="py-12 sm:py-16 bg-[#f8fafc] border-y border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-10">
          <div className="space-y-4">
            <div className="max-w-3xl">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-600">
                Regulatory Compliance (India)
              </span>
              <h2 className="heading-tiempos-h2-dark mt-1">
                NMC Guidelines, FMGL Regulations (2021) &amp; FMGE / NExT
              </h2>
            </div>
            <CountryRegulatoryAccordion countrySpecificNote={config.fmglCountryNote} />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
            <h3 className="heading-tiempos-card text-xl text-[#0d2139] flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#0284c7]" />
              <span>Scholarships &amp; Financial Assistance</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {config.scholarships.map((sc) => (
                <div
                  key={sc}
                  className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-medium text-slate-800 flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{sc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 19–24: HOSTEL, FOOD, STUDENT LIFE, CLIMATE, LANGUAGE, SAFETY */}
      <section id="hostel-life" className="py-12 sm:py-16 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-10">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
              Campus &amp; Living Guide
            </span>
            <h2 className="heading-tiempos-h2-dark mt-1">
              Hostel, Indian Food, Climate, Language &amp; Student Support
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#f8fafc] rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="text-lg font-bold text-[#0d2139] flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#0284c7]" />
                <span>Hostel &amp; Accommodation Facilities</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                {config.hostelPoints.map((h) => (
                  <div key={h} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#f8fafc] rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="text-lg font-bold text-[#0d2139] flex items-center gap-2">
                <Utensils className="w-5 h-5 text-[#0284c7]" />
                <span>Indian Food &amp; Dietary Arrangements</span>
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                {config.foodPoints.map((fd) => (
                  <li key={fd} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{fd}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-slate-500">{config.foodClosing}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
              <h3 className="text-base sm:text-lg font-bold text-[#0d2139] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#0284c7]" />
                <span>Student Life in {config.country}</span>
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                {config.studentLifePoints.map((sl) => (
                  <li key={sl.title}>
                    <strong>{sl.title}:</strong> {sl.desc}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
              <h3 className="text-base sm:text-lg font-bold text-[#0d2139] flex items-center gap-2">
                {config.climateInfo.isTropical ? (
                  <Sun className="w-5 h-5 text-amber-500" />
                ) : (
                  <Snowflake className="w-5 h-5 text-[#0284c7]" />
                )}
                <span>Climate &amp; Living Conditions</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {config.climateInfo.summary}
              </p>
              <div className="flex flex-wrap gap-2 text-xs">
                {config.climateInfo.chips.map((c) => (
                  <span
                    key={c}
                    className="px-3 py-1 rounded-full bg-sky-50 text-sky-800 border border-sky-200 font-medium"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
              <h3 className="text-base sm:text-lg font-bold text-[#0d2139] flex items-center gap-2">
                <Languages className="w-5 h-5 text-[#0284c7]" />
                <span>Language &amp; Clinical Communication</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {config.languageInfo}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
              <h3 className="text-base sm:text-lg font-bold text-[#0d2139] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <span>Safety &amp; Student Support</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {config.safetyInfo}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 25, 26, 27: CAREER PATHWAYS & COMPARISONS */}
      <section id="comparisons" className="py-12 sm:py-16 bg-[#f8fafc] border-y border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-12">
          <div className="space-y-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
                Post-Graduation Scope
              </span>
              <h2 className="heading-tiempos-h2-dark mt-1">
                Career Opportunities After MBBS in {config.country}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {config.careerPathways.map((cp) => (
                <div
                  key={cp.title}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2"
                >
                  <Briefcase className="w-5 h-5 text-[#0284c7]" />
                  <h3 className="text-sm font-bold text-[#0d2139]">{cp.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{cp.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="heading-tiempos-card text-xl sm:text-2xl text-[#0d2139]">
              MBBS in {config.country} vs MBBS in India
            </h3>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm min-w-[640px]">
                <thead className="bg-[#002147] text-white">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Comparison Factor</th>
                    <th className="px-5 py-3.5 font-semibold">{config.country}</th>
                    <th className="px-5 py-3.5 font-semibold">India</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {config.vsIndiaRows.map((row, idx) => (
                    <tr key={row.factor} className={idx % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                      <td className="px-5 py-3 font-bold text-[#0d2139]">{row.factor}</td>
                      <td className="px-5 py-3 text-slate-700">{row.countryVal}</td>
                      <td className="px-5 py-3 text-slate-700">{row.indiaVal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="heading-tiempos-card text-xl sm:text-2xl text-[#0d2139]">
              {config.country} vs Other MBBS Abroad Destinations
            </h3>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#0d2139] text-white">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold w-1/4">Country</th>
                    <th className="px-5 py-3.5 font-semibold">What Students Should Evaluate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {config.countryComparisons.map((c, idx) => (
                    <tr key={c.country} className={idx % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                      <td className="px-5 py-3 font-bold text-[#0d2139]">{c.country}</td>
                      <td className="px-5 py-3 text-slate-700">{c.focus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 28, 29, 30: ADMISSION TIMELINE, WHY RARE GLOBAL, TESTIMONIALS */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-12">
          <div className="bg-[#0d2139] text-white rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Intake Planning
                </span>
                <h2 className="font-tiempos text-2xl sm:text-3xl font-medium text-white mt-1">
                  Admission Timeline for 2026–27
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-medium text-slate-200 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-300" />
                <span>{config.timelineHighlight}</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
              {config.admissionStages.map((st) => (
                <div key={st.step} className="bg-white/10 border border-white/15 rounded-xl p-3.5">
                  <span className="text-[11px] font-bold text-amber-300 block">{st.step}</span>
                  <p className="text-xs font-semibold text-white mt-1">{st.title}</p>
                </div>
              ))}
            </div>

            <p className="text-xs text-slate-200 leading-relaxed">{config.timelineNote}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-[#f8fafc] border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
                  Transparent Advisory
                </span>
                <h2 className="heading-tiempos-h2-dark mt-1">
                  Why Choose RARE GLOBAL for MBBS Abroad Counselling?
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    t: "Personalised Counselling",
                    d: "Understand academic profile, goals and budget before shortlisting options.",
                  },
                  {
                    t: "University Comparison",
                    d: "Review universities based on programme details, credentials and admission criteria.",
                  },
                  {
                    t: "Transparent Fee Guidance",
                    d: "Clarity on tuition, accommodation, living expenses and extra charges before committing.",
                  },
                  {
                    t: "Admission Documentation",
                    d: "Guided support on application forms, certificates and university checklists.",
                  },
                  {
                    t: "Visa & Pre-Departure Guidance",
                    d: "Structured briefing on visa documentation, insurance and travel readiness.",
                  },
                  {
                    t: "Parent Communication & Support",
                    d: "Parents receive full transparency on commitments, timelines and student transition.",
                  },
                ].map((item) => (
                  <div key={item.t} className="bg-white rounded-xl border border-slate-200 p-4 space-y-1">
                    <h3 className="text-sm font-bold text-[#0d2139]">{item.t}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.d}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-600 italic">
                Our Commitment: We focus on informed decisions, clear communication and responsible
                counselling. Admission, visa approval, licensing and career outcomes remain subject to
                the relevant university and government authorities.
              </p>
            </div>

            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                  <MessageSquareQuote className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#0d2139]">Student Experiences &amp; Stories</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Real Experiences. Informed Decisions. Stronger Futures. Our guidance emphasises clear
                  documentation, parent transparency and realistic expectations.
                </p>
                <blockquote className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 italic leading-relaxed">
                  &ldquo;{config.testimonialQuote}&rdquo;
                </blockquote>
              </div>
              <p className="text-[11px] text-slate-500">
                RARE GLOBAL publishes only verified student experiences with student consent.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 31: FREQUENTLY ASKED QUESTIONS */}
      <section id="faqs" className="py-12 sm:py-16 bg-[#f8fafc] border-y border-slate-200">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
              Clarifications
            </span>
            <h2 className="heading-tiempos-h2-dark">
              Frequently Asked Questions – MBBS in {config.country}
            </h2>
          </div>

          <CountryFaqAccordion faqs={config.faqs} />
        </div>
      </section>

      {/* SECTION 32: EXPLORE OTHER ACTIVE MBBS ABROAD DESTINATIONS */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
                Compare Countries
              </span>
              <h2 className="heading-tiempos-h2-dark mt-1">
                Explore Other MBBS Abroad Destinations
              </h2>
            </div>
            <span className="text-xs text-slate-500">
              Showing active partner destinations configured in Rare Education Admin
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {otherActiveDestinations.map((dest: any) => (
              <Link
                key={dest._id || dest.country}
                href={`/${dest.slug || `mbbs-in-${dest.country.toLowerCase()}`}`}
                className="group bg-[#f8fafc] hover:bg-white rounded-2xl border border-slate-200 hover:border-[#002147] p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{dest.flag || "🌐"}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-[#0284c7] border border-sky-200 text-[11px] font-semibold">
                      {dest.startingFee || "Compare Programme"}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#0d2139] group-hover:text-[#002147]">
                    MBBS in {dest.country}
                  </h3>
                  <p className="text-xs text-slate-600">
                    {dest.tag || "Compare medical university programmes, fees and eligibility."}
                  </p>
                </div>
                <div className="text-xs font-bold text-[#002147] flex items-center gap-1.5">
                  <span>Explore destination</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 33 & 34: FINAL CALL TO ACTION + LIVE ENQUIRY FORM */}
      <section
        id="enquire-now"
        className="relative overflow-hidden py-16 sm:py-20 bg-gradient-to-br from-[#041226] via-[#002147] to-[#0f3575] text-white"
      >
        <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-sky-400/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-amber-300">
              Start Your Medical Education Journey
            </span>
            <h2 className="font-tiempos text-3xl sm:text-4xl lg:text-[42px] font-medium text-white leading-tight">
              Your Medical Career Begins with the Right Decision
            </h2>
            <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed max-w-xl">
              Let RARE GLOBAL help you explore your {config.country} medical admission options with
              clarity and confidence:
            </p>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-100">
              {[
                `Get professional guidance for MBBS in ${config.country}`,
                "Discuss your academic & NEET eligibility",
                "Explore verified university options & official credentials",
                "Understand the complete written fee schedule",
                "Review admission, visa & pre-departure requirements",
              ].map((pt) => (
                <li
                  key={pt}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/10"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#ffdf00] shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(
                  `Hello RARE GLOBAL, I want free counselling for MBBS in ${config.country} 2026-27.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-bold shadow-lg shadow-emerald-950/30 inline-flex items-center gap-2 transition-all"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Speak on WhatsApp</span>
              </a>
              <Link
                href="/contact"
                className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Contact Admission Desk</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <CountryEnquiryForm
              countryName={config.country}
              defaultUniversity={defaultUniName}
              whatsappClean={whatsappClean}
            />
          </div>
        </div>
      </section>

      {/* SECTION 35: IMPORTANT DISCLAIMER & OFFICIAL REFERENCES */}
      <section className="py-10 bg-slate-100 border-t border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3">
            <h3 className="text-sm font-bold text-[#0d2139] uppercase tracking-wider">
              Important Disclaimer
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              The information provided on this page is intended for general educational guidance.
              University programmes, tuition fees, admission dates, eligibility requirements,
              accommodation facilities and other details may change. Students should independently
              verify all university information and applicable regulatory requirements before making an
              admission or payment decision. RARE GLOBAL does not guarantee admission, visa approval,
              licensing examination results or employment outcomes.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Official References for {config.country} Page
            </h4>
            <div className="flex flex-wrap gap-3 text-xs">
              {config.officialReferences.map((ref) => (
                <a
                  key={ref.label}
                  href={ref.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#002147] text-[#002147] font-medium transition-colors"
                >
                  <span>{ref.label}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <HomeFooter logoUrl={logoUrl} />
    </div>
  );
}
