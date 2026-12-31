import type { Metadata } from "next";
import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import HomeSection from "@/models/HomeSection";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import NewsUpdatesClient from "@/components/news/NewsUpdatesClient";
import {
  DEFAULT_NEWS_UPDATES_ITEMS,
  DEFAULT_NEWS_UPDATES_META,
  buildNewsUpdateDetailFromItem,
  type NewsUpdateCardItem,
  type NewsUpdatesPageMeta,
} from "@/data/newsUpdatesData";
import { getDynamicSiteUrl } from "@/lib/runtimeConfig";
import {
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_CONTACT_PHONE,
  DEFAULT_OFFICE_ADDRESS,
  DEFAULT_SITE_NAME,
  DEFAULT_SOCIAL_LINKS,
  DEFAULT_WHATSAPP_RAW,
  formatTelHref,
  formatWhatsAppUrl,
} from "@/lib/siteConfig";
import { ArrowRight, ChevronRight, Home, Newspaper, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";

export const metadata: Metadata = {
  title: "News & Official Admission Updates | MBBS Abroad 2026–27 | Rare Education",
  description:
    "Latest MBBS abroad circulars, NMC 2021 Gazette notifications, direct government medical seat openings, hostel upgrades, and visa departure schedules managed by Rare Education.",
  alternates: { canonical: "/news-updates" },
  openGraph: {
    title: "News & Official Admission Updates | Rare Education",
    description:
      "Official MBBS admission timelines, NMC compliance notices, campus announcements, and batch departure updates.",
    url: "/news-updates",
    type: "website",
  },
};

async function getLiveNewsUpdatesData() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("home-sections");
  try {
    await dbConnect();
    const [settings, section] = await Promise.all([
      SiteSetting.findOne().lean(),
      HomeSection.findOne({ sectionKey: "news_updates" }).lean(),
    ]);
    return {
      settings: settings
        ? (JSON.parse(JSON.stringify(settings)) as {
            logoUrl?: string;
            siteName?: string;
            officeAddress?: string;
            contactPhone?: string;
            contactEmail?: string;
            socialLinks?: {
              whatsapp?: string;
              facebook?: string;
              instagram?: string;
              youtube?: string;
              linkedin?: string;
            };
          })
        : null,
      section: section
        ? (JSON.parse(JSON.stringify(section)) as {
            sectionTitle?: string;
            pageMeta?: NewsUpdatesPageMeta;
            items?: NewsUpdateCardItem[];
          })
        : null,
    };
  } catch {
    return { settings: null, section: null };
  }
}

export default async function NewsUpdatesPage() {
  const [{ settings, section }, baseUrl] = await Promise.all([
    getLiveNewsUpdatesData(),
    getDynamicSiteUrl(),
  ]);

  const logoUrl = settings?.logoUrl || "/uploads/invoices/1795515166071-rare-logo.webp";
  const siteName = settings?.siteName || DEFAULT_SITE_NAME;
  const officeAddress = settings?.officeAddress || DEFAULT_OFFICE_ADDRESS;
  const contactPhone = settings?.contactPhone || DEFAULT_CONTACT_PHONE;
  const contactEmail = settings?.contactEmail || DEFAULT_CONTACT_EMAIL;
  const socialLinks = settings?.socialLinks || DEFAULT_SOCIAL_LINKS;
  const whatsappClean = formatWhatsAppUrl(socialLinks.whatsapp || contactPhone || DEFAULT_WHATSAPP_RAW);

  const pageMeta = {
    heroBadge: section?.pageMeta?.heroBadge?.trim() || DEFAULT_NEWS_UPDATES_META.heroBadge,
    heroSubtitle: section?.pageMeta?.heroSubtitle?.trim() || DEFAULT_NEWS_UPDATES_META.heroSubtitle,
    directoryBadge:
      section?.pageMeta?.directoryBadge?.trim() || DEFAULT_NEWS_UPDATES_META.directoryBadge,
    directoryTitle:
      section?.pageMeta?.directoryTitle?.trim() || DEFAULT_NEWS_UPDATES_META.directoryTitle,
    directorySubtitle:
      section?.pageMeta?.directorySubtitle?.trim() || DEFAULT_NEWS_UPDATES_META.directorySubtitle,
    ctaBadge: section?.pageMeta?.ctaBadge?.trim() || DEFAULT_NEWS_UPDATES_META.ctaBadge,
    ctaTitle: section?.pageMeta?.ctaTitle?.trim() || DEFAULT_NEWS_UPDATES_META.ctaTitle,
    ctaDescription:
      section?.pageMeta?.ctaDescription?.trim() || DEFAULT_NEWS_UPDATES_META.ctaDescription,
  };

  const heroTitle =
    section?.sectionTitle?.trim() || "Rare Education News & Official Updates";

  const sourceItems =
    section?.items && section.items.length > 0
      ? [...section.items]
          .filter((item) => item.isActive !== false)
          .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
      : DEFAULT_NEWS_UPDATES_ITEMS;

  const updateCards = sourceItems.map((item, idx) =>
    buildNewsUpdateDetailFromItem(item, idx)
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "News & Updates",
        item: `${baseUrl}/news-updates`,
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

      <nav aria-label="Breadcrumb" className="w-full bg-white border-b border-slate-200 py-2">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex items-center gap-2 text-xs sm:text-sm text-slate-500 overflow-x-auto whitespace-nowrap">
          <Link href="/" className="inline-flex items-center hover:text-[#002147] shrink-0 whitespace-nowrap">
            <Home className="w-3.5 h-3.5 mr-1" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
          <span className="font-semibold text-[#002147] truncate">News &amp; Updates</span>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#00152e] via-[#002147] to-[#082d5e] text-white py-10 sm:py-14">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#ffdf00] text-[11px] font-bold uppercase tracking-wider">
              <Newspaper className="w-3.5 h-3.5" />
              <span>{pageMeta.heroBadge}</span>
            </span>
            <h1 className="font-tiempos text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight leading-tight text-white">
              {heroTitle}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
              {pageMeta.heroSubtitle}
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white text-slate-800 border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xl">
              <div className="space-y-1.5">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-sky-50 text-[#002147] border border-sky-200/80 text-[11px] font-bold uppercase tracking-wider">
                  {pageMeta.ctaBadge}
                </span>
                <h2 className="font-tiempos text-xl sm:text-2xl font-normal text-[#002147] leading-snug">
                  {pageMeta.ctaTitle}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {pageMeta.ctaDescription}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href={whatsappClean}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs sm:text-sm font-bold transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4 text-emerald-600" />
                  <span>WhatsApp Desk</span>
                </a>
                <a
                  href={formatTelHref(contactPhone)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#f8fafc] hover:bg-slate-100 border border-slate-200 text-[#002147] text-xs sm:text-sm font-semibold transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#0077b6]" />
                  <span>{contactPhone}</span>
                </a>
                <Link
                  href="/admissions"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs sm:text-sm font-bold transition-colors"
                >
                  <span>Apply 2026–27</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Directory & Cards */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 md:px-10 py-10 sm:py-14 space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="space-y-1.5 max-w-2xl">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#0077b6]">
              {pageMeta.directoryBadge}
            </span>
            <h2 className="font-tiempos text-2xl sm:text-3xl text-[#002147] leading-snug">
              {pageMeta.directoryTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {pageMeta.directorySubtitle}
            </p>
          </div>
          <span className="inline-flex items-center px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold text-[#002147] shrink-0 self-start sm:self-auto">
            {updateCards.length} Published {updateCards.length === 1 ? "Update" : "Updates"}
          </span>
        </div>

        <NewsUpdatesClient items={updateCards} />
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
