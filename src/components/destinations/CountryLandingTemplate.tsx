import Image from "next/image";
import Link from "next/link";
import { IMAGE_BLUR_DATA_URL } from "@/lib/imagePlaceholder";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import {
  CountryPageData,
  ALL_DESTINATIONS,
  BenefitItem,
} from "@/data/countryPagesData";
import {
  CheckCircle2,
  GraduationCap,
  Award,
  Globe,
  DollarSign,
  FileCheck2,
  Plane,
  ChevronDown,
  ArrowRight,
  ShieldCheck,
  Utensils,
  BookOpen,
  PhoneCall,
  Sparkles,
  Stethoscope,
  Home,
  ChevronRight,
} from "lucide-react";

interface CountryLandingTemplateProps {
  data: CountryPageData;
  logoUrl: string;
  whatsappClean: string;
  settings?: any;
  dynamicUniversities?: any[];
}

export default function CountryLandingTemplate({
  data,
  logoUrl,
  whatsappClean,
  settings,
  dynamicUniversities,
}: CountryLandingTemplateProps) {
  // Compute universities to display (Dynamic from MongoDB with static fallback)
  const unisToDisplay =
    dynamicUniversities && dynamicUniversities.length > 0
      ? dynamicUniversities.map((u: any) => ({
          name: u.name,
          slug:
            u.slug ||
            u.name
              .toLowerCase()
              .replace(/\(.*?\)/g, "")
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-+|-+$/g, ""),
          established: String(u.establishedYear || "1930"),
          ranking: u.ranking || "Top Government Medical University",
          city: `${u.city}`,
          tuitionUSD: u.tuitionFeePerYear,
          tuitionINR: u.tuitionFeePerYear.includes("₹") ? "" : "~₹2.8 Lakhs / Year",
          image:
            u.imageUrl ||
            "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop",
          features:
            u.courses && u.courses.length > 0
              ? u.courses
                  .slice(0, 4)
                  .map(
                    (c: any) =>
                      `${c.name} (${c.duration}): ${c.tuitionFeePerYear}`
                  )
              : [
                  "NMC & WHO Recognized Medical Curriculum",
                  "100% English Medium instruction with clinical training",
                  "Separate Indian hostel accommodation with daily Indian mess",
                  "High FMGE / NExT screening exam passing track record",
                ],
          courses: u.courses || [],
        }))
      : data.universities.map((u: any) => ({
          ...u,
          slug:
            u.slug ||
            u.name
              .toLowerCase()
              .replace(/\(.*?\)/g, "")
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-+|-+$/g, ""),
        }));
  // Helper to render icon by name
  const renderIcon = (name: BenefitItem["iconName"]) => {
    switch (name) {
      case "Award": return <Award className="w-6 h-6 text-[#0284c7]" />;
      case "Globe": return <Globe className="w-6 h-6 text-[#0284c7]" />;
      case "DollarSign": return <DollarSign className="w-6 h-6 text-[#0284c7]" />;
      case "Utensils": return <Utensils className="w-6 h-6 text-[#0284c7]" />;
      case "BookOpen": return <BookOpen className="w-6 h-6 text-[#0284c7]" />;
      case "Plane": return <Plane className="w-6 h-6 text-[#0284c7]" />;
      case "ShieldCheck": return <ShieldCheck className="w-6 h-6 text-[#0284c7]" />;
      case "Stethoscope": return <Stethoscope className="w-6 h-6 text-[#0284c7]" />;
      default: return <Award className="w-6 h-6 text-[#0284c7]" />;
    }
  };

  const otherDestinations = ALL_DESTINATIONS.filter(
    (d) => d.country.toLowerCase() !== data.country.toLowerCase()
  );

  return (
    <div className="min-h-screen bg-white text-slate-900 font-dm-sans selection:bg-[#00c0f3] selection:text-[#002147]">
      {/* 1. Header with exact Oxford styling & overlays */}
      <SiteHeader logoUrl={logoUrl} />

      {/* 2. Structured Breadcrumb Navigation Bar */}
      <nav aria-label="Breadcrumb" className="bg-[#f8fafc] border-b border-slate-200 py-3 font-dm-sans">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex items-center text-xs sm:text-sm text-slate-600">
          <Link
            href="/"
            className="inline-flex items-center space-x-1.5 text-slate-600 hover:text-[#002147] transition-colors font-medium group"
          >
            <Home className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#002147] transition-colors" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 mx-2 text-slate-400 shrink-0" />
          <Link
            href="/#universities"
            className="text-slate-600 hover:text-[#002147] transition-colors font-medium"
          >
            MBBS Abroad
          </Link>
          <ChevronRight className="w-3.5 h-3.5 mx-2 text-slate-400 shrink-0" />
          <span className="text-[#002147] font-semibold bg-white border border-slate-200 px-2.5 py-0.5 rounded-[4px] shadow-2xs">
            {data.heroHeading.split(" 2026")[0]}
          </span>
        </div>
      </nav>

      {/* 3. Hero Section with Country Background Image & Light Overlay */}
      <section className="relative text-slate-900 overflow-hidden pt-8 sm:pt-12 pb-16 sm:pb-24 border-b border-slate-200">
        {/* Background Image of Destination with Light Overlay */}
        <div className="absolute inset-0 z-0">
          <Image
            src={data.heroBgImage}
            alt={`${data.country} Medical Campus Background`}
            fill
            priority
            className="object-cover object-center"
          />
          {/* Light High-Legibility Overlays */}
          <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/88 to-white/70" />
          <div className="absolute inset-0 bg-gradient-to-b from-white/50 via-transparent to-white" />
        </div>

        <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-5 sm:space-y-6">
              {/* Blue/Cyan Tag */}
              <div className="inline-flex items-center space-x-2 bg-[#e0f2fe]/95 backdrop-blur-xs text-[#0369a1] border border-[#bae6fd] font-bold text-xs uppercase px-3.5 py-1.5 rounded-[4px] tracking-wider shadow-xs font-dm-sans">
                <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
                <span>{data.heroTag}</span>
              </div>

              {/* Main Headline (Newsreader Serif Dark) */}
              <h1 className="heading-tiempos-h1 text-3xl sm:text-4xl md:text-5xl lg:text-[52px] leading-[1.15] text-[#002147] font-medium">
                {data.heroHeading}
              </h1>

              {/* Subtitle Description */}
              <p className="text-slate-700 text-base sm:text-lg md:text-xl leading-relaxed font-normal max-w-2xl">
                {data.heroSubheading}{" "}
                <span className="text-[#0284c7] font-bold">{data.heroHighlight}</span>, with separate Indian hostels and authentic Indian mess.
              </p>

              {/* Quick Feature Badges (Light Card Style) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="bg-white/95 backdrop-blur-xs border border-slate-200 rounded-[6px] p-3 text-center shadow-xs hover:shadow-md transition-shadow">
                  <div className="text-[#002147] font-bold text-lg sm:text-xl">{data.stats.duration}</div>
                  <div className="text-slate-600 text-xs">{data.stats.durationSub}</div>
                </div>
                <div className="bg-white/95 backdrop-blur-xs border border-slate-200 rounded-[6px] p-3 text-center shadow-xs hover:shadow-md transition-shadow">
                  <div className="text-[#002147] font-bold text-lg sm:text-xl">{data.stats.medium}</div>
                  <div className="text-slate-600 text-xs">{data.stats.mediumSub}</div>
                </div>
                <div className="bg-white/95 backdrop-blur-xs border border-slate-200 rounded-[6px] p-3 text-center shadow-xs hover:shadow-md transition-shadow">
                  <div className="text-[#002147] font-bold text-lg sm:text-xl">{data.stats.recognition}</div>
                  <div className="text-slate-600 text-xs">{data.stats.recognitionSub}</div>
                </div>
                <div className="bg-white/95 backdrop-blur-xs border border-slate-200 rounded-[6px] p-3 text-center shadow-xs hover:shadow-md transition-shadow">
                  <div className="text-[#002147] font-bold text-lg sm:text-xl">{data.stats.startingFee}</div>
                  <div className="text-slate-600 text-xs">{data.stats.startingFeeSub}</div>
                </div>
              </div>

              {/* Call to Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-3">
                <a
                  href={`https://wa.me/${whatsappClean}?text=Hello%20Rare%20Education,%20I%20want%20to%20apply%20for%20MBBS%20in%20${encodeURIComponent(data.country)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center space-x-2.5 bg-[#00c0f3] hover:bg-[#00a8d6] text-[#002147] font-bold text-sm sm:text-base px-7 py-4 rounded-[5px] shadow-md transition-all hover:scale-102 cursor-pointer font-dm-sans"
                >
                  <Stethoscope className="w-5 h-5 text-[#002147]" />
                  <span>Apply for 2026-27 Admission</span>
                </a>
                <a
                  href="#fee-structure"
                  className="inline-flex items-center justify-center space-x-2 bg-white/95 hover:bg-white border border-slate-300 text-[#002147] font-semibold text-sm sm:text-base px-6 py-4 rounded-[5px] shadow-xs transition-all cursor-pointer font-dm-sans"
                >
                  <FileCheck2 className="w-4 h-4 text-[#002147]" />
                  <span>View Complete Fee Structure</span>
                </a>
              </div>
            </div>

            {/* Right Side Visual Showcase: Soft Circular Blue Background */}
            <div className="lg:col-span-5 relative flex justify-center items-center">
              <div className="relative w-80 h-80 sm:w-96 sm:h-96 rounded-full bg-[#dbeafe]/80 backdrop-blur-xs flex items-center justify-center p-4 shadow-inner">
                <div className="relative w-full h-full rounded-full overflow-hidden border-4 border-white shadow-xl">
                  <Image
                    src={data.circleImage}
                    alt={`Indian Medical Students in ${data.country}`}
                    fill
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-0 right-0 text-center px-4">
                    <span className="bg-[#002147] text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                      {data.circleBadge}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. About Study MBBS in {Country} Section */}
      <section className="py-16 sm:py-20 bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Image */}
            <div className="lg:col-span-5 relative">
              <div className="relative h-[380px] sm:h-[440px] w-full rounded-xl overflow-hidden shadow-xl border border-slate-200">
                <Image
                  src={data.about.image}
                  alt={`Study MBBS in ${data.country}`}
                  fill
                  loading="lazy"
                  decoding="async"
                  placeholder="blur"
                  blurDataURL={IMAGE_BLUR_DATA_URL}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="absolute -bottom-5 -right-5 bg-white text-slate-900 p-5 rounded-xl shadow-xl border border-slate-200 hidden sm:block max-w-[220px]">
                <div className="text-2xl font-bold text-[#002147]">{data.about.heritageYears}</div>
                <div className="text-xs text-slate-600 font-medium">{data.about.heritageLabel}</div>
              </div>
            </div>

            {/* Right Editorial Copy */}
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#002147] bg-slate-100 px-3 py-1 rounded-[4px] inline-block font-dm-sans">
                {data.about.badge}
              </span>
              <h2 className="heading-tiempos-h2-dark font-tiempos text-2xl sm:text-3xl md:text-4xl text-[#0d2139] font-medium">
                {data.about.heading}
              </h2>
              {data.about.paragraphs.map((para, pIdx) => (
                <p key={pIdx} className="text-slate-700 text-sm sm:text-base leading-relaxed">
                  {para}
                </p>
              ))}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {data.about.bulletPoints.map((bp, bIdx) => (
                  <div key={bIdx} className="flex items-start space-x-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="text-sm text-slate-800 font-medium">{bp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Key Information Table (Light Spec) */}
      <section className="py-16 sm:py-20 bg-[#F8FAFC] border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-[#002147] bg-white border border-slate-300 px-3 py-1 rounded-[4px] inline-block font-dm-sans mb-3 shadow-2xs">
              Essential Overview
            </span>
            <h2 className="heading-tiempos-h2-dark font-tiempos text-2xl sm:text-3xl md:text-4xl text-[#0d2139] font-medium">
              Key Information for MBBS in {data.country}
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-2">
              Everything you need to know about pursuing an undergraduate medical program in {data.country}.
            </p>
          </div>

          <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
            <div className="bg-[#002147] text-white px-6 py-4 flex items-center justify-between">
              <span className="font-bold text-base font-dm-sans tracking-wide">Particulars</span>
              <span className="font-bold text-base font-dm-sans tracking-wide">Details & Guidelines</span>
            </div>
            <div className="divide-y divide-slate-200">
              {data.quickFacts.map((item, idx) => (
                <div
                  key={idx}
                  className={`grid grid-cols-1 sm:grid-cols-12 px-6 py-4 items-center transition-colors hover:bg-slate-50 ${
                    idx % 2 === 0 ? "bg-white" : "bg-slate-50/70"
                  }`}
                >
                  <div className="sm:col-span-5 font-semibold text-slate-900 text-sm sm:text-base">
                    {item.label}
                  </div>
                  <div className="sm:col-span-7 text-slate-700 text-sm sm:text-base font-normal mt-1 sm:mt-0">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Top Medical Universities Cards */}
      <section id="universities" className="scroll-mt-20 py-16 sm:py-24 bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#002147] bg-slate-100 px-3 py-1 rounded-[4px] inline-block font-dm-sans mb-3">
                Government & Accredited Institutions
              </span>
              <h2 className="heading-tiempos-h2-dark font-tiempos text-2xl sm:text-3xl md:text-4xl text-[#0d2139] font-medium">
                Top Medical Universities in {data.country}
              </h2>
              <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-xl">
                Partner institutions with high FMGE passing track records, modern simulation labs, and accredited teaching hospitals.
              </p>
            </div>
            <div className="mt-4 md:mt-0">
              <span className="text-xs text-slate-500 font-medium">
                Showing {unisToDisplay.length} Premier Campuses
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {unisToDisplay.map((uni: any, idx: number) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col group hover:-translate-y-1"
              >
                {/* University Image */}
                <Link
                  href={`/university/${uni.slug}`}
                  className="relative h-56 w-full overflow-hidden bg-slate-100 block group/img"
                >
                  <Image
                    src={uni.image}
                    alt={uni.name}
                    fill
                    loading="lazy"
                    decoding="async"
                    placeholder="blur"
                    blurDataURL={IMAGE_BLUR_DATA_URL}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-[#002147] text-white text-xs font-bold px-2.5 py-1 rounded-[4px] shadow-sm">
                    Est. {uni.established}
                  </div>
                  <div className="absolute bottom-3 right-3 bg-[#ffdf00] text-slate-950 text-xs font-bold px-2.5 py-1 rounded-[4px] shadow-sm">
                    {uni.city}
                  </div>
                </Link>

                {/* Card Details */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <span className="text-[11px] font-bold text-cyan-700 uppercase tracking-wide block mb-1">
                      {uni.ranking}
                    </span>
                    <Link href={`/university/${uni.slug}`} className="hover:text-[#002147] transition-colors">
                      <h3 className="heading-tiempos-card text-[#0d2139] font-tiempos text-xl font-medium leading-snug hover:underline">
                        {uni.name}
                      </h3>
                    </Link>

                    {/* Offered Courses Pills */}
                    {uni.courses && uni.courses.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-2">
                        {uni.courses.slice(0, 3).map((c: any, cIdx: number) => (
                          <span
                            key={cIdx}
                            className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#002147]/5 text-[#002147] border border-[#002147]/10"
                          >
                            {c.code || c.name}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Features list */}
                    <ul className="mt-4 space-y-2">
                      {uni.features.map((feat: string, fIdx: number) => (
                        <li key={fIdx} className="flex items-start text-xs text-slate-600 space-x-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Pricing and Action */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] text-slate-500">Tuition Fee:</div>
                      <div className="text-base font-bold text-[#002147]">{uni.tuitionUSD}</div>
                      <div className="text-[11px] text-slate-600">({uni.tuitionINR})</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/university/${uni.slug}`}
                        className="inline-flex items-center justify-center space-x-1 border border-[#002147] text-[#002147] hover:bg-[#002147] hover:text-white font-semibold text-xs px-3.5 py-2.5 rounded-[5px] transition-colors"
                      >
                        <span>Details</span>
                      </Link>
                      <a
                        href={`https://wa.me/${whatsappClean}?text=Hello%20Rare%20Education,%20I%20want%20to%20apply%20for%20${encodeURIComponent(uni.name)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1.5 bg-[#002147] hover:bg-[#003366] text-white font-semibold text-xs px-3.5 py-2.5 rounded-[5px] transition-colors cursor-pointer"
                      >
                        <span>Apply</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Why Study MBBS in {Country} Benefits Section */}
      <section className="py-16 sm:py-24 bg-[#F8FAFC] text-slate-900 border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-[#002147] bg-white border border-slate-300 px-3 py-1 rounded-[4px] inline-block font-dm-sans mb-3 shadow-2xs">
              Strategic Advantages
            </span>
            <h2 className="heading-tiempos-h2-dark font-tiempos text-2xl sm:text-3xl md:text-4xl text-[#0d2139] font-medium">
              Why Study MBBS in {data.country}?
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-2">
              Combining international medical curricula, clinical hospital exposure, and dedicated Indian student care.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {data.benefits.map((item, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-xl p-7 shadow-xs hover:shadow-md space-y-4 transition-all"
              >
                <div className="w-12 h-12 rounded-lg bg-sky-50 border border-sky-100 flex items-center justify-center text-[#002147]">
                  {renderIcon(item.iconName)}
                </div>
                <h3 className="heading-tiempos-card text-[#0d2139] font-tiempos font-medium text-xl">
                  {item.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed font-normal">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Eligibility & Documents Section */}
      <section className="py-16 sm:py-20 bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#002147] bg-slate-100 px-3 py-1 rounded-[4px] inline-block font-dm-sans mb-3">
              Admission Requirements
            </span>
            <h2 className="heading-tiempos-h2-dark font-tiempos text-2xl sm:text-3xl md:text-4xl text-[#0d2139] font-medium">
              Eligibility Criteria & Documents Required
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-2">
              Clear, transparent guidelines set by the National Medical Commission (NMC) and {data.country} education authorities.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Eligibility Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 shadow-xs space-y-5">
              <div className="flex items-center space-x-3 text-[#002147]">
                <GraduationCap className="w-6 h-6 text-[#0284c7]" />
                <h3 className="text-xl font-bold font-dm-sans">Eligibility Criteria</h3>
              </div>
              <ul className="space-y-4 text-slate-700 text-sm sm:text-base">
                {data.eligibility.map((el, elIdx) => (
                  <li key={elIdx} className="flex items-start space-x-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{el}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Documents Required Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 shadow-xs space-y-5">
              <div className="flex items-center space-x-3 text-[#002147]">
                <FileCheck2 className="w-6 h-6 text-[#0284c7]" />
                <h3 className="text-xl font-bold font-dm-sans">Documents Required</h3>
              </div>
              <ul className="space-y-3 text-slate-700 text-sm sm:text-base">
                {data.documents.map((doc, docIdx) => (
                  <li key={docIdx} className="flex items-start space-x-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Fee Structure Section */}
      <section id="fee-structure" className="scroll-mt-20 py-16 sm:py-24 bg-white text-slate-900 border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#002147] bg-slate-100 px-3 py-1 rounded-[4px] inline-block font-dm-sans mb-3">
              Transparent Tuition & Packages
            </span>
            <h2 className="heading-tiempos-h2-dark font-tiempos text-2xl sm:text-3xl md:text-4xl text-[#0d2139] font-medium">
              MBBS in {data.country} Fee Structure 2026-27
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-2">
              Official university fees with zero donation, zero capitation fee, and transparent yearly installment options.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse bg-white border border-slate-200 rounded-xl overflow-hidden shadow-md">
              <thead>
                <tr className="bg-[#002147] text-white text-xs sm:text-sm font-bold">
                  <th className="py-4 px-5">University Name</th>
                  <th className="py-4 px-5">Tuition Fee / Year</th>
                  <th className="py-4 px-5">Hostel Fee / Year</th>
                  <th className="py-4 px-5">1st Year Package</th>
                  <th className="py-4 px-5">Approx Total (INR)</th>
                  <th className="py-4 px-5 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs sm:text-sm text-slate-800">
                {data.feeTable.map((row, idx) => (
                  <tr key={idx} className={`hover:bg-slate-50 transition-colors ${idx % 2 === 0 ? "bg-white" : "bg-slate-50/60"}`}>
                    <td className="py-4 px-5 font-semibold text-slate-900">{row.university}</td>
                    <td className="py-4 px-5 text-[#0284c7] font-semibold">{row.tuition}</td>
                    <td className="py-4 px-5 text-slate-600">{row.hostel}</td>
                    <td className="py-4 px-5 font-medium text-slate-800">{row.firstYear}</td>
                    <td className="py-4 px-5 text-[#002147] font-bold">{row.totalINR}</td>
                    <td className="py-4 px-5 text-center">
                      <a
                        href={`https://wa.me/${whatsappClean}?text=I%20want%20to%20get%20the%20detailed%20fee%20breakup%20for%20${encodeURIComponent(row.university)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block bg-[#00c0f3] hover:bg-[#00a8d6] text-[#002147] font-bold text-xs px-3.5 py-1.5 rounded-[4px] transition-colors cursor-pointer"
                      >
                        Enquire
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600 space-y-1">
            {data.feeNotes.map((note, nIdx) => (
              <p key={nIdx}>• {note}</p>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Step-by-Step Admission Process */}
      <section className="py-16 sm:py-24 bg-[#F8FAFC] border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-[#002147] bg-white border border-slate-300 px-3 py-1 rounded-[4px] inline-block font-dm-sans mb-3 shadow-2xs">
              Hassle-Free Roadmap
            </span>
            <h2 className="heading-tiempos-h2-dark font-tiempos text-2xl sm:text-3xl md:text-4xl text-[#0d2139] font-medium">
              Step-by-Step Admission Procedure
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-2">
              Our structured process ensures 100% visa success and on-ground student safety from India to {data.country}.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {data.admissionSteps.map((item, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-xl p-7 shadow-xs hover:shadow-md transition-shadow relative"
              >
                <div className="text-3xl font-extrabold text-[#002147]/10 absolute top-5 right-5 font-dm-sans">
                  {item.step}
                </div>
                <div className="w-10 h-10 rounded-full bg-[#002147] text-white flex items-center justify-center font-bold text-sm mb-4">
                  {item.step}
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2 font-dm-sans">
                  {item.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Student Life & Indian Mess Section */}
      <section className="py-16 sm:py-20 bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#002147] bg-slate-100 px-3 py-1 rounded-[4px] inline-block font-dm-sans">
                {data.studentLife.badge}
              </span>
              <h2 className="heading-tiempos-h2-dark font-tiempos text-2xl sm:text-3xl md:text-4xl text-[#0d2139] font-medium">
                {data.studentLife.title}
              </h2>
              <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                {data.studentLife.description}
              </p>
              <div className="space-y-3 pt-2">
                <div className="flex items-start space-x-3">
                  <Utensils className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{data.studentLife.messTitle}</h4>
                    <p className="text-xs text-slate-600">{data.studentLife.messDesc}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{data.studentLife.securityTitle}</h4>
                    <p className="text-xs text-slate-600">{data.studentLife.securityDesc}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Sparkles className="w-5 h-5 text-cyan-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{data.studentLife.communityTitle}</h4>
                    <p className="text-xs text-slate-600">{data.studentLife.communityDesc}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              {data.studentLife.galleryImages.map((imgSrc, gIdx) => (
                <div key={gIdx} className="relative h-48 sm:h-56 rounded-xl overflow-hidden shadow-md">
                  <Image
                    src={imgSrc}
                    alt={`Campus and student life in ${data.country}`}
                    fill
                    loading="lazy"
                    decoding="async"
                    placeholder="blur"
                    blurDataURL={IMAGE_BLUR_DATA_URL}
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 12. FAQ Accordion Section */}
      <section className="py-16 sm:py-24 bg-[#F8FAFC] border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#002147] bg-white border border-slate-300 px-3 py-1 rounded-[4px] inline-block font-dm-sans mb-3 shadow-2xs">
              Common Inquiries
            </span>
            <h2 className="heading-tiempos-h2-dark font-tiempos text-2xl sm:text-3xl md:text-4xl text-[#0d2139] font-medium">
              Frequently Asked Questions (FAQ)
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-2">
              Direct, accurate answers to the most important questions parents and students ask before applying to {data.country}.
            </p>
          </div>

          <div className="max-w-4xl mx-auto space-y-4">
            {data.faqs.map((faq, idx) => (
              <details
                key={idx}
                className="group bg-white border border-slate-200 rounded-xl p-5 [&_summary::-webkit-details-marker]:hidden cursor-pointer open:bg-slate-50 transition-colors shadow-xs"
              >
                <summary className="flex items-center justify-between text-base sm:text-lg font-bold text-slate-900 font-dm-sans">
                  <span>{faq.q}</span>
                  <ChevronDown className="w-5 h-5 text-slate-500 group-open:rotate-180 transition-transform duration-200 shrink-0 ml-3" />
                </summary>
                <p className="mt-3 text-slate-700 text-sm sm:text-base leading-relaxed border-t border-slate-100 pt-3">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 13. Other Top MBBS Destinations */}
      <section className="py-16 sm:py-20 bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#002147] bg-slate-100 px-3 py-1 rounded-[4px] inline-block font-dm-sans mb-3">
                Explore More Countries
              </span>
              <h2 className="heading-tiempos-h2-dark font-tiempos text-2xl sm:text-3xl text-slate-900 font-medium">
                Other Popular MBBS Destinations
              </h2>
            </div>
            <Link href="/#universities" className="text-cyan-700 font-bold text-sm hover:underline mt-2 sm:mt-0 flex items-center gap-1">
              <span>View all countries</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {otherDestinations.map((dest, idx) => (
              <Link
                key={idx}
                href={dest.link}
                className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center hover:shadow-md hover:bg-white transition-all group flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-bold text-slate-900 group-hover:text-cyan-700 transition-colors text-base font-dm-sans">
                    {dest.country}
                  </h3>
                  <div className="text-[11px] text-slate-500 mt-1">{dest.tag}</div>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-200 text-xs font-semibold text-[#002147]">
                  {dest.fee}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 14. Final Call to Action Banner (Light/Navy Contrast Card) */}
      <section className="py-16 sm:py-20 bg-[#F1F5F9]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="bg-[#002147] rounded-2xl p-8 sm:p-14 text-white text-center space-y-6 shadow-xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#ffdf00] bg-white/10 px-3 py-1 rounded-[4px] inline-block font-dm-sans">
              Start Your Medical Journey Today
            </span>
            <h2 className="heading-tiempos-h2 font-medium text-3xl sm:text-4xl md:text-5xl text-white max-w-3xl mx-auto">
              Ready to Secure Your MBBS Seat in {data.country}?
            </h2>
            <p className="text-white/80 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
              Speak directly with Rare Education&apos;s authorized admission desk. Get free career counselling, university selection guidance, and dedicated hostel accommodation support.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <a
                href={`https://wa.me/${whatsappClean}?text=Hello%20Rare%20Education,%20I%20want%20to%20apply%20for%20MBBS%20in%20${encodeURIComponent(data.country)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2.5 bg-[#25D366] hover:bg-[#1ebd5a] text-white font-bold text-sm sm:text-base px-8 py-4 rounded-[5px] shadow-lg transition-transform hover:scale-105 cursor-pointer font-dm-sans"
              >
                <WhatsAppIcon className="w-5 h-5 fill-current" />
                <span>Chat on WhatsApp</span>
              </a>
              <a
                href={`tel:+${whatsappClean}`}
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-transparent hover:bg-white/10 border border-white/25 text-white font-semibold text-sm sm:text-base px-8 py-4 rounded-[5px] transition-colors cursor-pointer font-dm-sans"
              >
                <PhoneCall className="w-4 h-4 text-cyan-300" />
                <span>Call Admission Desk</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 15. Footer */}
      <HomeFooter
        socialLinks={{
          whatsapp: `https://wa.me/${whatsappClean}`,
          facebook: settings?.socialFacebook || "https://facebook.com/rareeducation",
          twitter: settings?.socialTwitter || "https://x.com/rareeducation",
          instagram: settings?.socialInstagram || "https://instagram.com/rareeducation",
          youtube: settings?.socialYoutube || "https://youtube.com/@rareeducation",
          linkedin: settings?.socialLinkedin || "https://linkedin.com/company/rareeducation",
        }}
        whatsappClean={whatsappClean}
        logoUrl={logoUrl}
      />

      {/* 16. Floating Circular Pulsing WhatsApp Button */}
      <a
        href={`https://wa.me/${whatsappClean}?text=Hello%20Rare%20Education,%20I%20have%20an%20enquiry%20about%20MBBS%20in%20${encodeURIComponent(data.country)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Direct WhatsApp Admission Help"
        className="fixed bottom-6 left-6 z-50 flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#25D366] hover:bg-[#1ebd5a] text-white shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer border-2 border-white whatsapp-glow-pulse group"
      >
        <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-30 pointer-events-none" />
        <span className="absolute -inset-1 rounded-full bg-[#25D366]/40 blur-xs animate-pulse pointer-events-none" />
        <WhatsAppIcon className="w-7 h-7 sm:w-8 sm:h-8 relative z-10 fill-current drop-shadow-md group-hover:rotate-6 transition-transform" />
        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
          <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-400 border border-white" />
        </span>
      </a>
    </div>
  );
}
