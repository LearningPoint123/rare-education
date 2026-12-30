import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import {
  STUDENT_LIFE_PAGES,
  getStudentLifePageBySlug,
} from "@/data/studentLifePages";
import { getDynamicSiteUrl } from "@/lib/runtimeConfig";
import {
  DEFAULT_CONTACT_PHONE,
  DEFAULT_WHATSAPP_RAW,
  formatTelHref,
  formatWhatsAppUrl,
} from "@/lib/siteConfig";
import { IMAGE_BLUR_DATA_URL } from "@/lib/imagePlaceholder";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Home,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";

interface StudentLifeSinglePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return STUDENT_LIFE_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: StudentLifeSinglePageProps): Promise<Metadata> {
  const { slug } = await params;
  const pageData = getStudentLifePageBySlug(slug);
  if (!pageData) {
    return {
      title: "Student Life Topic Not Found",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: pageData.seoTitle,
    description: pageData.seoDescription,
    alternates: { canonical: `/student-life/${pageData.slug}` },
    openGraph: {
      title: `${pageData.title} | Rare Education`,
      description: pageData.seoDescription,
      url: `/student-life/${pageData.slug}`,
      type: "article",
      images: [pageData.coverImage],
    },
    twitter: {
      card: "summary_large_image",
      title: `${pageData.title} | Rare Education`,
      description: pageData.seoDescription,
      images: [pageData.coverImage],
    },
  };
}

async function getSettingsData() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("footer-data");
  try {
    await dbConnect();
    const settings = await SiteSetting.findOne().lean();
    return settings
      ? (JSON.parse(JSON.stringify(settings)) as {
          logoUrl?: string;
          contactPhone?: string;
          socialLinks?: { whatsapp?: string };
        })
      : null;
  } catch {
    return null;
  }
}

export default async function StudentLifeSinglePage({
  params,
}: StudentLifeSinglePageProps) {
  const { slug } = await params;
  const pageData = getStudentLifePageBySlug(slug);
  if (!pageData) {
    notFound();
  }

  const [settings, baseUrl] = await Promise.all([
    getSettingsData(),
    getDynamicSiteUrl(),
  ]);

  const logoUrl = settings?.logoUrl || "/uploads/invoices/1795515166071-rare-logo.webp";
  const contactPhone = settings?.contactPhone || DEFAULT_CONTACT_PHONE;
  const socialLinks = settings?.socialLinks || { whatsapp: DEFAULT_WHATSAPP_RAW };
  const whatsappClean = formatWhatsAppUrl(socialLinks.whatsapp || contactPhone);

  const otherTopics = STUDENT_LIFE_PAGES.filter((p) => p.slug !== pageData.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Student Life",
        item: `${baseUrl}/student-life`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: pageData.title,
        item: `${baseUrl}/student-life/${pageData.slug}`,
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 font-dm-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader logoUrl={logoUrl} />

      {/* White Breadcrumb */}
      <nav aria-label="Breadcrumb" className="w-full bg-white border-b border-slate-200 py-1.5 sm:py-2">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 md:px-10 flex items-center gap-1 sm:gap-2 text-[11px] sm:text-sm text-slate-500 min-w-0">
          <Link href="/" className="inline-flex items-center shrink-0 hover:text-[#002147]">
            <Home className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-300 shrink-0" />
          <Link href="/student-life" className="shrink-0 whitespace-nowrap hover:text-[#002147]">
            Student Life
          </Link>
          <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-300 shrink-0" />
          <span className="font-semibold text-[#002147] truncate min-w-0">{pageData.title}</span>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#00152e] via-[#002147] to-[#072a57] text-white py-12 sm:py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#ffdf00] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{pageData.badge}</span>
            </span>
            <h1 className="heading-tiempos-h2 font-tiempos">{pageData.title}</h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
              {pageData.heroSummary}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
              {pageData.stats.map((st) => (
                <div
                  key={st.label}
                  className="bg-white/5 border border-white/15 rounded-xl p-3 text-center"
                >
                  <div className="text-base sm:text-lg font-bold text-[#ffdf00]">
                    {st.value}
                  </div>
                  <div className="text-[11px] text-slate-200 mt-0.5">{st.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-64 sm:h-80 w-full rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-slate-900">
              <Image
                src={pageData.coverImage}
                alt={pageData.title}
                fill
                priority
                placeholder="blur"
                blurDataURL={IMAGE_BLUR_DATA_URL}
                unoptimized={Boolean(
                  pageData.coverImage.startsWith("http") ||
                    pageData.coverImage.startsWith("/uploads")
                )}
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 42vw"
              />
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-12 sm:py-16 space-y-14 w-full">
        {/* Overview & Assurances */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1e3e8a]">
              Detailed Student Experience Overview
            </span>
            <h2 className="font-tiempos text-2xl sm:text-3xl text-[#002147]">
              Why Students &amp; Parents Trust This Facility
            </h2>
            <div className="space-y-4 text-sm sm:text-base text-slate-600 leading-relaxed">
              {pageData.overview.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#002147]">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <h3 className="text-base font-bold">{pageData.assurancesTitle}</h3>
            </div>
            <ul className="space-y-2.5">
              {pageData.assurances.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 4 Key Feature Highlights */}
        <section className="space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#1e3e8a]">
              Core Highlights
            </span>
            <h2 className="font-tiempos text-2xl sm:text-3xl text-[#002147] mt-1">
              Key Facilities &amp; On-Ground Standards
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {pageData.highlights.map((hl) => (
              <div
                key={hl.title}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2"
              >
                <h3 className="text-sm sm:text-base font-bold text-[#002147]">
                  {hl.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {hl.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Country-by-Country Availability */}
        <section className="space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#1e3e8a]">
              Across Partner Destinations
            </span>
            <h2 className="font-tiempos text-2xl sm:text-3xl text-[#002147] mt-1">
              Destination-Wise Student Arrangements
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {pageData.countryDetails.map((cd) => (
              <div
                key={cd.country}
                className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xl">{cd.flag}</span>
                  <h3 className="text-base font-bold text-[#002147]">
                    MBBS in {cd.country}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {cd.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Explore Other Student Life Topics */}
        <section className="space-y-5 pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-tiempos text-2xl text-[#002147]">
              Explore More Student Life Topics
            </h2>
            <Link
              href="/student-life"
              className="text-xs sm:text-sm font-bold text-[#1e3e8a] hover:underline shrink-0"
            >
              View all 6 topics →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {otherTopics.map((topic) => (
              <Link
                key={topic.slug}
                href={`/student-life/${topic.slug}`}
                className="group p-4 rounded-xl border border-slate-200 bg-white hover:border-[#002147] hover:shadow-md transition-all flex flex-col justify-between gap-2"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#1e3e8a]">
                    {topic.badge}
                  </span>
                  <h3 className="text-sm font-bold text-[#002147] mt-1 group-hover:text-[#1e3e8a]">
                    {topic.title}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 group-hover:text-[#002147]">
                  <span>Open page</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Counseling CTA */}
        <section className="bg-gradient-to-br from-[#00152e] via-[#002147] to-[#072a57] text-white rounded-2xl p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-tiempos text-2xl sm:text-3xl font-normal text-white">
              Plan Your MBBS Admission with Complete Family Confidence
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Talk to our senior counselors for official university fee breakdowns, hostel tours,
              and Fall 2026–27 seat availability.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={whatsappClean}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#1ebe5b] text-white text-xs sm:text-sm font-bold"
            >
              <WhatsAppIcon className="w-4 h-4 text-white" />
              <span>WhatsApp Desk</span>
            </a>
            <a
              href={formatTelHref(contactPhone)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-semibold"
            >
              <Phone className="w-4 h-4 text-cyan-300" />
              <span>{contactPhone}</span>
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#ffdf00] hover:bg-[#f2d200] text-[#002147] text-xs sm:text-sm font-bold"
            >
              <span>Apply Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>

      <HomeFooter
        socialLinks={socialLinks}
        whatsappClean={whatsappClean}
        logoUrl={logoUrl}
        contactPhone={contactPhone}
      />
    </div>
  );
}
