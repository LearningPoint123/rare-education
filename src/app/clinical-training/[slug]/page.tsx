import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import HomeSection from "@/models/HomeSection";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import {
  DEFAULT_CLINICAL_PAGES,
  buildClinicalDetailFromItem,
  resolveClinicalSlug,
  type ClinicalDetail,
  type HomeSectionClinicalInput,
} from "@/data/clinicalTrainingPages";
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

interface ClinicalSinglePageProps {
  params: Promise<{ slug: string }>;
}

async function getLiveClinicalData() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("home-sections");
  try {
    await dbConnect();
    const [settings, section] = await Promise.all([
      SiteSetting.findOne().lean(),
      HomeSection.findOne({ sectionKey: "clinical_training" }).lean(),
    ]);
    return {
      settings: settings
        ? (JSON.parse(JSON.stringify(settings)) as {
            logoUrl?: string;
            contactPhone?: string;
            socialLinks?: { whatsapp?: string };
          })
        : null,
      section: section
        ? (JSON.parse(JSON.stringify(section)) as {
            items?: HomeSectionClinicalInput[];
          })
        : null,
    };
  } catch {
    return { settings: null, section: null };
  }
}

function resolveAllClinical(sectionItems?: HomeSectionClinicalInput[]): ClinicalDetail[] {
  if (sectionItems && sectionItems.length > 0) {
    return sectionItems
      .filter((i) => i.isActive !== false)
      .map((item) => buildClinicalDetailFromItem(item));
  }
  return DEFAULT_CLINICAL_PAGES;
}

export async function generateStaticParams() {
  return DEFAULT_CLINICAL_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: ClinicalSinglePageProps): Promise<Metadata> {
  const { slug } = await params;
  const { section } = await getLiveClinicalData();
  const dbMatch = (section?.items || []).find(
    (i) => resolveClinicalSlug(i) === slug
  );
  const pageData = dbMatch
    ? buildClinicalDetailFromItem(dbMatch)
    : DEFAULT_CLINICAL_PAGES.find((p) => p.slug === slug);

  if (!pageData) {
    return {
      title: "Clinical Training Topic Not Found",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: pageData.seoTitle,
    description: pageData.seoDescription,
    alternates: { canonical: `/clinical-training/${pageData.slug}` },
    openGraph: {
      title: `${pageData.title} | Rare Education`,
      description: pageData.seoDescription,
      url: `/clinical-training/${pageData.slug}`,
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

export default async function ClinicalSinglePage({
  params,
}: ClinicalSinglePageProps) {
  const { slug } = await params;
  const [{ settings, section }, baseUrl] = await Promise.all([
    getLiveClinicalData(),
    getDynamicSiteUrl(),
  ]);

  const allTopics = resolveAllClinical(section?.items);
  const matchedFromAll = allTopics.find((p) => p.slug === slug);
  const fallbackDefault = DEFAULT_CLINICAL_PAGES.find((p) => p.slug === slug);
  const pageData = matchedFromAll || fallbackDefault;

  if (!pageData) {
    notFound();
  }

  const logoUrl = settings?.logoUrl || "/uploads/invoices/1795515166071-rare-logo.webp";
  const contactPhone = settings?.contactPhone || DEFAULT_CONTACT_PHONE;
  const socialLinks = settings?.socialLinks || { whatsapp: DEFAULT_WHATSAPP_RAW };
  const whatsappClean = formatWhatsAppUrl(socialLinks.whatsapp || contactPhone);

  const otherTopics = allTopics.filter((p) => p.slug !== pageData.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Clinical Training & Licensing",
        item: `${baseUrl}/clinical-training`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: pageData.title,
        item: `${baseUrl}/clinical-training/${pageData.slug}`,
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
          <Link href="/clinical-training" className="shrink-0 whitespace-nowrap hover:text-[#002147]">
            Clinical Training &amp; Licensing
          </Link>
          <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-300 shrink-0" />
          <span className="font-semibold text-[#002147] truncate min-w-0">{pageData.title}</span>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#00152e] via-[#002147] to-[#072a57] text-white py-12 sm:py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffdf00] text-slate-950 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{pageData.tag}</span>
            </span>
            <h1 className="heading-tiempos-h2 font-tiempos">{pageData.title}</h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
              {pageData.shortSummary}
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
        {/* Detailed Description + Assurances */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1e3e8a]">
              Clinical &amp; Licensing Details
            </span>
            <h2 className="font-tiempos text-2xl sm:text-3xl text-[#002147]">
              Practical Training &amp; Global Medical Standards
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

        {/* 4 Highlight Cards */}
        <section className="space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#1e3e8a]">
              Key Pillars
            </span>
            <h2 className="font-tiempos text-2xl sm:text-3xl text-[#002147] mt-1">
              Academic &amp; Clinical Advantages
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

        {/* Other Clinical Topics Switcher */}
        {otherTopics.length > 0 && (
          <section className="space-y-5 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-tiempos text-2xl text-[#002147]">
                Explore More Clinical &amp; Licensing Pages
              </h2>
              <Link
                href="/clinical-training"
                className="text-xs sm:text-sm font-bold text-[#1e3e8a] hover:underline shrink-0"
              >
                View all topics →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {otherTopics.slice(0, 5).map((topic) => (
                <Link
                  key={topic.slug}
                  href={`/clinical-training/${topic.slug}`}
                  className="group p-4 rounded-xl border border-slate-200 bg-white hover:border-[#002147] hover:shadow-md transition-all flex flex-col justify-between gap-2"
                >
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded bg-[#ffdf00] text-slate-950 text-[10px] font-bold uppercase tracking-wider">
                      {topic.tag}
                    </span>
                    <h3 className="text-sm font-bold text-[#002147] mt-2 group-hover:text-[#1e3e8a]">
                      {topic.title}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 group-hover:text-[#002147]">
                    <span>Read details</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Counseling CTA */}
        <section className="bg-gradient-to-br from-[#00152e] via-[#002147] to-[#072a57] text-white rounded-2xl p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-tiempos text-2xl sm:text-3xl font-normal text-white">
              Speak with Our Medical Academic Counselors
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Get detailed hospital affiliation lists, 6-year NMC compliance curriculum PDFs, and
              Fall 2026–27 admission dates.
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
