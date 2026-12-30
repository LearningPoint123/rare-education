import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import dbConnect from "@/lib/dbConnect";
import University, { IUniversity } from "@/models/University";
import SiteSetting from "@/models/SiteSetting";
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
  formatWhatsAppDigits,
} from "@/lib/siteConfig";
import {
  Building2,
  MapPin,
  Calendar,
  Award,
  ShieldCheck,
  CheckCircle2,
  DollarSign,
  Utensils,
  GraduationCap,
  Users,
  FileCheck2,
  PhoneCall,
  Clock,
  ArrowRight,
  BookOpen,
  Sparkles,
  Stethoscope,
  Globe,
  Home,
  ChevronRight,
  Check,
  Plane,
} from "lucide-react";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const instant = false;

function cleanSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function getUniversity(slugParam: string) {
  "use cache";
  await dbConnect();
  const decoded = decodeURIComponent(slugParam).trim();

  // Legacy slug aliases (automatically 308 permanentRedirect to canonical slug)
  const LEGACY_SLUG_ALIASES: Record<string, string> = {
    "bukhara-state-university": "bukhara-state-medical-institute",
  };
  const lookupSlug = LEGACY_SLUG_ALIASES[decoded] || decoded;

  // Try finding by exact slug
  let uni = await University.findOne({ slug: lookupSlug }).lean();

  // If not found, try finding by MongoDB _id (if valid ObjectId)
  if (!uni && lookupSlug.match(/^[0-9a-fA-F]{24}$/)) {
    uni = await University.findById(lookupSlug).lean();
  }

  // If still not found, search all and compare generated slug
  if (!uni) {
    const allUnis = await University.find({}).lean();
    uni = allUnis.find((u: any) => cleanSlug(u.name) === lookupSlug || u.slug === lookupSlug) || null;
  }

  return uni ? JSON.parse(JSON.stringify(uni)) : null;
}

async function getRelatedUniversities(country: string, currentId: string) {
  "use cache";
  await dbConnect();
  try {
    const related = await University.find({
      country,
      _id: { $ne: currentId },
      isActive: { $ne: false },
    })
      .limit(3)
      .lean();
    return related ? JSON.parse(JSON.stringify(related)) : [];
  } catch {
    return [];
  }
}

async function getSiteSettings() {
  "use cache";
  await dbConnect();
  try {
    const settings = await SiteSetting.findOne().lean();
    return settings ? JSON.parse(JSON.stringify(settings)) : null;
  } catch {
    return null;
  }
}

export async function generateStaticParams() {
  await dbConnect();
  try {
    const unis = await University.find({ isActive: { $ne: false } }).select("slug name").lean();
    return unis.map((u: any) => ({
      slug: u.slug || cleanSlug(u.name),
    }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const uni = await getUniversity(slug);

  if (!uni) {
    return {
      title: "University Not Found | Rare Education",
    };
  }

  const canonicalSlug = uni.slug || cleanSlug(uni.name);
  const fullTitle = `${uni.name} MBBS Fees & Admission 2026–27`;
  const description = `${uni.name}, ${uni.city}, ${uni.country}. Annual tuition ${uni.tuitionFeePerYear}. English-medium MD/MBBS program with NMC & WDOMS recognition and Indian mess.`;

  return {
    title: {
      absolute: fullTitle.length <= 62 ? fullTitle : `${uni.name} | MBBS Admission`,
    },
    description: description.slice(0, 158),
    keywords: [
      uni.name,
      `${uni.name} MBBS fees`,
      `${uni.name} admission 2026`,
      `Study MBBS in ${uni.country}`,
      `MBBS in ${uni.city}`,
      "NMC approved medical universities",
      "Rare Education official contractor",
    ],
    alternates: {
      canonical: `/university/${canonicalSlug}`,
    },
    openGraph: {
      title: fullTitle,
      description: description.slice(0, 158),
      url: `/university/${canonicalSlug}`,
      siteName: "Rare Education",
      images: [
        {
          url: uni.imageUrl || "/images/logo/main-logo.webp",
          width: 1200,
          height: 630,
          alt: uni.name,
        },
      ],
    },
  };
}

export default async function UniversityDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const uni = await getUniversity(slug);

  if (!uni) {
    notFound();
  }

  const canonicalSlug = uni.slug || cleanSlug(uni.name);
  const decodedSlug = decodeURIComponent(slug).trim();
  if (canonicalSlug && decodedSlug !== canonicalSlug) {
    permanentRedirect(`/university/${canonicalSlug}`);
  }

  const [settings, relatedUnis] = await Promise.all([
    getSiteSettings(),
    getRelatedUniversities(uni.country, uni._id),
  ]);

  const logoUrl = settings?.logoUrl || "/images/logo/main-logo.webp";
  const siteName = settings?.siteName || DEFAULT_SITE_NAME;
  const officeAddress = settings?.address || DEFAULT_OFFICE_ADDRESS;
  const contactPhone = settings?.contactPhone || DEFAULT_CONTACT_PHONE;
  const contactPhoneHref = formatTelHref(contactPhone);
  const contactEmail = settings?.contactEmail || DEFAULT_CONTACT_EMAIL;
  const socialLinks = settings?.socialLinks || DEFAULT_SOCIAL_LINKS;
  const whatsappClean = formatWhatsAppUrl(socialLinks.whatsapp || contactPhone);
  const whatsappDigits = formatWhatsAppDigits(socialLinks.whatsapp || contactPhone);

  const countryUrl = uni.countrySlug
    ? `/${uni.countrySlug.replace(/^\//, "")}`
    : `/mbbs-in-${uni.country.toLowerCase().replace(/[^a-z0-9]/g, "-")}`;

  // JSON-LD Schema
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": "https://rareeducation.com",
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": `MBBS in ${uni.country}`,
            "item": `https://rareeducation.com${countryUrl}`,
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": uni.name,
            "item": `https://rareeducation.com/university/${uni.slug || cleanSlug(uni.name)}`,
          },
        ],
      },
      {
        "@type": "CollegeOrUniversity",
        "name": uni.name,
        "address": {
          "@type": "PostalAddress",
          "addressLocality": uni.city,
          "addressCountry": uni.country,
        },
        "description": uni.description,
        "image": uni.imageUrl,
        "url": uni.websiteUrl || `https://rareeducation.com/university/${uni.slug || cleanSlug(uni.name)}`,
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
        <nav aria-label="Breadcrumb" className="w-full bg-white border-b border-slate-200 py-1.5 sm:py-2">
          <div className="max-w-[1360px] mx-auto px-3 sm:px-6 md:px-10 flex items-center gap-1 sm:gap-2 text-[11px] sm:text-sm text-slate-500 min-w-0">
            <Link href="/" className="inline-flex items-center shrink-0 hover:text-[#002147] transition-colors">
              <Home className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-300 shrink-0" />
            <Link href={countryUrl} className="shrink-0 whitespace-nowrap hover:text-[#002147] transition-colors">
              MBBS in {uni.country}
            </Link>
            <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-300 shrink-0" />
            <span className="font-semibold text-[#002147] truncate min-w-0">{uni.name}</span>
          </div>
        </nav>

        {/* Hero Banner Section */}
        <section className="bg-[#00152e] text-white py-12 sm:py-20 relative overflow-hidden">
          <div className="absolute inset-0 z-0">
            <Image
              src={uni.imageUrl || "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1600&auto=format&fit=crop"}
              alt={uni.name}
              fill
              className="object-cover opacity-20 filter blur-xs"
              priority
              unoptimized
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#00152e] via-[#00152e]/90 to-[#00152e]/70" />
          </div>

          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Column Text (8 cols) */}
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#ffdf00]/20 text-[#ffdf00] border border-[#ffdf00]/30 backdrop-blur-xs">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{uni.ranking || "Top Government Medical University"}</span>
                  </span>

                  <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{uni.city}, {uni.country}</span>
                  </span>

                  <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 text-white/90 border border-white/20">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Est. {uni.establishedYear}</span>
                  </span>
                </div>

                <h1
                  className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight font-tiempos"
                  style={{ fontFamily: '"Newsreader", serif' }}
                >
                  {uni.name}
                </h1>

                <p className="text-white/80 text-sm sm:text-base leading-relaxed max-w-3xl font-dm-sans">
                  {uni.description}
                </p>

                {/* Accreditations Row */}
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <span className="text-xs font-semibold text-white/60 mr-1">Recognized by:</span>
                  <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-white/10 text-white border border-white/15">
                    NMC (India)
                  </span>
                  <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-white/10 text-white border border-white/15">
                    WHO (World Health Organization)
                  </span>
                  <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-white/10 text-white border border-white/15">
                    FAIMER &amp; ECFMG (USA)
                  </span>
                  <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-white/10 text-white border border-white/15">
                    Ministry of Health {uni.country}
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-4">
                  <a
                    href="#apply"
                    className="px-6 py-3 bg-[#ffdf00] hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-2"
                  >
                    <span>Apply for Official Seat</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  <a
                    href={`https://wa.me/${whatsappDigits}?text=Hello%20Rare%20Education,%20I%20am%20interested%20in%20MBBS%20at%20${encodeURIComponent(uni.name)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95"
                  >
                    <WhatsAppIcon className="w-4 h-4 text-white" />
                    <span>WhatsApp Counselor</span>
                  </a>
                </div>
              </div>

              {/* Right Column Thumbnail (4 cols) */}
              <div className="lg:col-span-4">
                <div className="relative rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl h-64 sm:h-80 bg-slate-900 group">
                  <Image
                    src={uni.imageUrl || "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop"}
                    alt={uni.name}
                    fill
                    loading="lazy"
                    decoding="async"
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-center">
                    <span className="text-xs font-bold text-[#ffdf00] bg-black/60 px-3 py-1 rounded-full border border-white/20 backdrop-blur-xs">
                      Official Contractor Admission Desk
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Highlights Bar */}
        <section className="bg-white border-b border-slate-200 py-6">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Tuition Fee</div>
                <div className="text-sm sm:text-base font-bold text-[#002147] mt-1">{uni.tuitionFeePerYear}</div>
                <div className="text-[10px] text-emerald-600 font-semibold">Per Academic Year</div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Hostel Fee</div>
                <div className="text-sm sm:text-base font-bold text-[#002147] mt-1">{uni.hostelFeePerYear}</div>
                <div className="text-[10px] text-slate-500">Heated &amp; Furnished</div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Course Duration</div>
                <div className="text-sm sm:text-base font-bold text-slate-800 mt-1">{uni.courseDuration}</div>
                <div className="text-[10px] text-blue-600 font-semibold">NMC 2021 Compliant</div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Medium</div>
                <div className="text-sm sm:text-base font-bold text-slate-800 mt-1">{uni.mediumOfInstruction}</div>
                <div className="text-[10px] text-slate-500">100% English Lectures</div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Quota Seats</div>
                <div className="text-sm sm:text-base font-bold text-slate-800 mt-1">{uni.totalQuotaSeats} Seats</div>
                <div className="text-[10px] text-rose-600 font-semibold">Filling Fast (Fall 2026)</div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Indian Mess</div>
                <div className="text-sm sm:text-base font-bold text-emerald-700 mt-1">Available 365 Days</div>
                <div className="text-[10px] text-slate-500">Veg &amp; Non-Veg Cooks</div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Content Grid: Detailed Info + Sidebar Form */}
        <section className="py-14 sm:py-20">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* Left Column Content (8 cols) */}
              <div className="lg:col-span-8 space-y-12">
                {/* 1. Academic Overview */}
                <div className="space-y-4">
                  <div className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>UNIVERSITY PROFILE &amp; RECOGNITION</span>
                  </div>

                  <h2 className="font-tiempos font-medium text-2xl sm:text-3xl text-[#002147] leading-tight">
                    About {uni.name}
                  </h2>

                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-dm-sans">
                    {uni.description}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
                    <div className="flex items-start space-x-3 p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
                      <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 shrink-0 mt-0.5">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-[#0d2139] uppercase tracking-wider">
                          NMC 2021 Gazette Mandate
                        </h4>
                        <p className="text-xs text-slate-600 mt-1">
                          Strictly adheres to 54 months academic course + 12 months clinical internship in the same university hospital.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3 p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
                      <div className="p-2 rounded-lg bg-blue-50 text-blue-600 shrink-0 mt-0.5">
                        <Utensils className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-[#0d2139] uppercase tracking-wider">
                          In-House Indian Mess
                        </h4>
                        <p className="text-xs text-slate-600 mt-1">
                          Fresh North &amp; South Indian meals prepared by Indian chefs daily with separate vegetarian facilities.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Courses Offered Table */}
                <div className="space-y-4">
                  <div className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>ACADEMIC PROGRAMS &amp; FEE SCHEDULE</span>
                  </div>

                  <h3 className="font-tiempos font-medium text-xl sm:text-2xl text-[#002147] leading-tight">
                    Medical Courses Offered at {uni.name}
                  </h3>

                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-[#002147] text-white text-xs uppercase tracking-wider">
                            <th className="p-4 font-bold">Course / Degree</th>
                            <th className="p-4 font-bold">Duration</th>
                            <th className="p-4 font-bold">Medium</th>
                            <th className="p-4 font-bold">Tuition Fee / Year</th>
                            <th className="p-4 font-bold">Eligibility</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                          <tr className="hover:bg-slate-50 transition-colors">
                            <td className="p-4 font-bold text-[#0d2139]">
                              General Medicine (MD / MBBS)
                            </td>
                            <td className="p-4 text-slate-700">{uni.courseDuration}</td>
                            <td className="p-4 text-emerald-700 font-semibold">{uni.mediumOfInstruction}</td>
                            <td className="p-4 font-bold text-[#002147]">{uni.tuitionFeePerYear}</td>
                            <td className="p-4 text-slate-600">50% in 12th (PCB) + NEET Qualified</td>
                          </tr>

                          {uni.courses && uni.courses.length > 0 &&
                            uni.courses.map((course: any, idx: number) => (
                              <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                <td className="p-4 font-bold text-[#0d2139]">{course.name}</td>
                                <td className="p-4 text-slate-700">{course.duration}</td>
                                <td className="p-4 text-slate-700">{course.medium || "English"}</td>
                                <td className="p-4 font-bold text-[#002147]">{course.tuitionFeePerYear}</td>
                                <td className="p-4 text-slate-600">{course.eligibility || "12th Science"}</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* 3. Clinical Training & Teaching Hospitals */}
                <div className="space-y-4 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-2xs">
                  <div className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-rose-700 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
                    <Stethoscope className="w-3.5 h-3.5" />
                    <span>BEDSIDE CLINICAL ROTATIONS</span>
                  </div>

                  <h3 className="font-tiempos font-medium text-xl sm:text-2xl text-[#002147] leading-tight">
                    Teaching Hospitals &amp; Practical Hands-on Training
                  </h3>

                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-dm-sans">
                    Students at {uni.name} undergo clinical rotations in multi-specialty affiliated government hospital clinics. Starting from the 3rd year, students spend regular hours on patient bedsides learning real-life diagnostic evaluations under the guidance of senior chief surgeons and physicians.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-center">
                      <div className="text-xl font-bold text-[#0d2139]">{uni.hospitalBeds || "2,500+"}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">Hospital Beds</div>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-center">
                      <div className="text-xl font-bold text-emerald-700">1:10</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">Doctor-to-Student Ratio</div>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-center">
                      <div className="text-xl font-bold text-blue-700">100%</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">Cadaver &amp; Lab Dissection</div>
                    </div>
                  </div>
                </div>

                {/* 4. Admission Process & Documentation */}
                <div className="space-y-4">
                  <h3 className="font-tiempos font-medium text-xl sm:text-2xl text-[#002147] leading-tight">
                    Admission Roadmap for {uni.name}
                  </h3>

                  <div className="space-y-3">
                    <div className="flex items-start space-x-3 p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
                      <div className="w-7 h-7 rounded-lg bg-[#0d2139] text-white flex items-center justify-center font-bold text-xs shrink-0">
                        1
                      </div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-[#0d2139]">
                          Submit Application &amp; NEET Scorecard
                        </h4>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Upload 10th/12th marksheets and NEET score. Document screening takes under 24 hours.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3 p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
                      <div className="w-7 h-7 rounded-lg bg-[#0d2139] text-white flex items-center justify-center font-bold text-xs shrink-0">
                        2
                      </div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-[#0d2139]">
                          Receive Official Provisional Admission Letter
                        </h4>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Issued directly by {uni.name} rectorate within 48 to 72 hours via Rare Education contractor desk.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3 p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
                      <div className="w-7 h-7 rounded-lg bg-[#0d2139] text-white flex items-center justify-center font-bold text-xs shrink-0">
                        3
                      </div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-[#0d2139]">
                          Ministry Invitation, Visa Stamping &amp; Flight Escort
                        </h4>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Rare Education handles MEA apostille, electronic Telex invitation, embassy student visa stamping, and airport reception in {uni.city}.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Direct Admission Application Desk (4 cols) */}
              <div className="lg:col-span-4" id="apply">
                <div className="sticky top-24 space-y-6">
                  {/* Quick Application Card */}
                  <div className="bg-[#00152e] text-white p-6 sm:p-7 rounded-2xl border border-white/10 shadow-2xl space-y-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#ffdf00] bg-[#ffdf00]/15 px-2.5 py-0.5 rounded border border-[#ffdf00]/30 inline-block">
                        OFFICIAL CONTRACTOR DESK
                      </span>
                      <h4 className="text-xl font-bold text-white font-tiempos">
                        Apply to {uni.name}
                      </h4>
                      <p className="text-xs text-white/75">
                        Direct admission letter issued within 48-72 hours. Zero middlemen markup.
                      </p>
                    </div>

                    {/* Pre-filled Direct Contact Options */}
                    <div className="space-y-3 pt-2">
                      <a
                        href={`https://wa.me/${whatsappDigits}?text=Hello%20Rare%20Education,%20I%20want%20to%20apply%20for%20${encodeURIComponent(uni.name)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md active:scale-95"
                      >
                        <WhatsAppIcon className="w-4 h-4 text-white" />
                        <span>Apply on WhatsApp</span>
                      </a>

                      <a
                        href={contactPhoneHref}
                        className="w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md active:scale-95"
                      >
                        <PhoneCall className="w-4 h-4 text-blue-600" />
                        <span>Call {contactPhone}</span>
                      </a>
                    </div>

                    {/* Quick Checklist */}
                    <div className="pt-4 border-t border-white/10 space-y-2 text-xs text-white/80">
                      <div className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>Direct University Fee Receipt</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>Separate Hostels &amp; Indian Mess</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>24/7 Rare Coordinator in {uni.city}</span>
                      </div>
                    </div>
                  </div>

                  {/* Related Universities Card */}
                  {relatedUnis.length > 0 && (
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Other Medical Colleges in {uni.country}
                      </h4>
                      <div className="divide-y divide-slate-100">
                        {relatedUnis.map((rUni: any) => (
                          <Link
                            key={rUni._id}
                            href={`/university/${rUni.slug || cleanSlug(rUni.name)}`}
                            className="py-2.5 flex items-center justify-between group hover:text-blue-600 transition-colors"
                          >
                            <div className="pr-2">
                              <p className="text-xs font-bold text-slate-800 group-hover:text-blue-600 line-clamp-1">
                                {rUni.name}
                              </p>
                              <span className="text-[11px] text-slate-400">{rUni.city}</span>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 shrink-0 group-hover:translate-x-1 transition-transform" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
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
