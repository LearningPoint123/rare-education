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
  DEFAULT_NEWS_UPDATES_ITEMS,
  DEFAULT_NEWS_UPDATES_META,
  buildNewsUpdateDetailFromItem,
  resolveNewsUpdateSlug,
  type NewsUpdateCardItem,
  type NewsUpdateDetail,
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
import { IMAGE_BLUR_DATA_URL } from "@/lib/imagePlaceholder";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Home,
  Phone,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";

interface NewsUpdateDetailPageProps {
  params: Promise<{ slug: string }>;
}

async function getLiveNewsUpdateData() {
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

function resolveAllUpdates(sectionItems?: NewsUpdateCardItem[]): NewsUpdateDetail[] {
  if (sectionItems && sectionItems.length > 0) {
    return [...sectionItems]
      .filter((item) => item.isActive !== false)
      .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
      .map((item, idx) => buildNewsUpdateDetailFromItem(item, idx));
  }
  return DEFAULT_NEWS_UPDATES_ITEMS.map((item, idx) =>
    buildNewsUpdateDetailFromItem(item, idx)
  );
}

export async function generateStaticParams() {
  return DEFAULT_NEWS_UPDATES_ITEMS.map((item) => ({
    slug: resolveNewsUpdateSlug(item),
  }));
}

export async function generateMetadata({
  params,
}: NewsUpdateDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { section } = await getLiveNewsUpdateData();
  const dbMatch = (section?.items || []).find(
    (item) => resolveNewsUpdateSlug(item) === slug
  );
  const fallbackMatch = DEFAULT_NEWS_UPDATES_ITEMS.find(
    (item) => resolveNewsUpdateSlug(item) === slug
  );
  const pageData = dbMatch
    ? buildNewsUpdateDetailFromItem(dbMatch)
    : fallbackMatch
    ? buildNewsUpdateDetailFromItem(fallbackMatch)
    : null;

  if (!pageData) {
    return {
      title: "Update Not Found | Rare Education",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: pageData.seoTitle,
    description: pageData.seoDescription,
    alternates: { canonical: `/news-updates/${pageData.slug}` },
    openGraph: {
      title: `${pageData.title} | Rare Education`,
      description: pageData.seoDescription,
      url: `/news-updates/${pageData.slug}`,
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

export default async function NewsUpdateDetailPage({
  params,
}: NewsUpdateDetailPageProps) {
  const { slug } = await params;
  const [{ settings, section }, baseUrl] = await Promise.all([
    getLiveNewsUpdateData(),
    getDynamicSiteUrl(),
  ]);

  const allUpdates = resolveAllUpdates(section?.items);
  const matchedFromAll = allUpdates.find((u) => u.slug === slug);
  const fallbackItem = DEFAULT_NEWS_UPDATES_ITEMS.find(
    (u) => resolveNewsUpdateSlug(u) === slug
  );
  const pageData =
    matchedFromAll ||
    (fallbackItem ? buildNewsUpdateDetailFromItem(fallbackItem) : null);

  if (!pageData) {
    notFound();
  }

  const logoUrl = settings?.logoUrl || "/uploads/invoices/1795515166071-rare-logo.webp";
  const siteName = settings?.siteName || DEFAULT_SITE_NAME;
  const officeAddress = settings?.officeAddress || DEFAULT_OFFICE_ADDRESS;
  const contactPhone = settings?.contactPhone || DEFAULT_CONTACT_PHONE;
  const contactEmail = settings?.contactEmail || DEFAULT_CONTACT_EMAIL;
  const socialLinks = settings?.socialLinks || DEFAULT_SOCIAL_LINKS;
  const whatsappClean = formatWhatsAppUrl(
    socialLinks.whatsapp || contactPhone || DEFAULT_WHATSAPP_RAW
  );

  const highlightsHeading =
    section?.pageMeta?.highlightsHeading?.trim() ||
    DEFAULT_NEWS_UPDATES_META.highlightsHeading;
  const backLinkLabel =
    section?.pageMeta?.backLinkLabel?.trim() ||
    DEFAULT_NEWS_UPDATES_META.backLinkLabel;
  const relatedHeading =
    section?.pageMeta?.relatedHeading?.trim() ||
    DEFAULT_NEWS_UPDATES_META.relatedHeading;
  const sidebarBadge =
    section?.pageMeta?.sidebarBadge?.trim() ||
    DEFAULT_NEWS_UPDATES_META.sidebarBadge;
  const sidebarTitle =
    section?.pageMeta?.sidebarTitle?.trim() ||
    DEFAULT_NEWS_UPDATES_META.sidebarTitle;
  const sidebarDescription =
    section?.pageMeta?.sidebarDescription?.trim() ||
    DEFAULT_NEWS_UPDATES_META.sidebarDescription;
  const sidebarCtaLabel =
    section?.pageMeta?.sidebarCtaLabel?.trim() ||
    DEFAULT_NEWS_UPDATES_META.sidebarCtaLabel;
  const sidebarCtaHref =
    section?.pageMeta?.sidebarCtaHref?.trim() ||
    DEFAULT_NEWS_UPDATES_META.sidebarCtaHref;

  const otherUpdates = allUpdates.filter((u) => u.slug !== pageData.slug);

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
      {
        "@type": "ListItem",
        position: 3,
        name: pageData.title,
        item: `${baseUrl}/news-updates/${pageData.slug}`,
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

      <nav aria-label="Breadcrumb" className="w-full bg-white border-b border-slate-200 py-1.5 sm:py-2">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 md:px-10 flex items-center gap-1 sm:gap-2 text-[11px] sm:text-sm text-slate-500 overflow-hidden">
          <Link
            href="/"
            className="inline-flex items-center hover:text-[#002147] shrink-0 whitespace-nowrap"
          >
            <Home className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1 shrink-0" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-300 shrink-0" />
          <Link
            href="/news-updates"
            className="hover:text-[#002147] shrink-0 whitespace-nowrap"
          >
            News &amp; Updates
          </Link>
          <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-300 shrink-0" />
          <span className="font-semibold text-[#002147] truncate min-w-0">
            {pageData.title}
          </span>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#00152e] via-[#002147] to-[#082d5e] text-white py-10 sm:py-14">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#ffdf00] text-slate-950 font-bold uppercase tracking-wider">
                {pageData.badge}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-cyan-200 font-semibold">
                <Tag className="w-3.5 h-3.5" />
                <span>{pageData.category}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-200 font-medium">
                <Calendar className="w-3.5 h-3.5 text-[#00c0f3]" />
                <span>{pageData.date}</span>
              </span>
            </div>

            <h1 className="font-tiempos text-2xl sm:text-4xl lg:text-[42px] font-light tracking-tight leading-tight text-white">
              {pageData.title}
            </h1>

            <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
              {pageData.detailSummary}
            </p>

            {pageData.detailStats.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 max-w-lg">
                {pageData.detailStats.slice(0, 3).map((stat, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-white/8 border border-white/15 px-3.5 py-2.5"
                  >
                    <p className="text-sm sm:text-base font-bold text-[#ffdf00]">
                      {stat.value}
                    </p>
                    <p className="text-[11px] text-slate-300 mt-0.5 leading-tight">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-slate-900">
              <Image
                src={pageData.coverImage}
                alt={pageData.title}
                fill
                priority
                decoding="async"
                placeholder="blur"
                blurDataURL={IMAGE_BLUR_DATA_URL}
                unoptimized={Boolean(
                  pageData.coverImage.startsWith("http") ||
                    pageData.coverImage.startsWith("/uploads")
                )}
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Article & Counseling Sidebar */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 md:px-10 py-10 sm:py-14 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-8 space-y-8">
            <div className="space-y-4">
              {pageData.detailParagraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-sm sm:text-base text-slate-700 leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {pageData.detailHighlights.length > 0 && (
              <div className="bg-[#f8fafc] border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-4">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-[#002147]" />
                  <h2 className="font-tiempos text-xl sm:text-2xl text-[#002147]">
                    {highlightsHeading}
                  </h2>
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {pageData.detailHighlights.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 bg-white border border-slate-200/80 rounded-xl p-3.5 text-xs sm:text-sm text-slate-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="leading-snug">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-2">
              <Link
                href="/news-updates"
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#002147] hover:text-[#1e3e8a] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{backLinkLabel}</span>
              </Link>
            </div>
          </div>

          {/* Counseling Sidebar */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="bg-[#002147] text-white rounded-2xl p-6 space-y-4 shadow-lg">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-[#ffdf00] text-[10px] font-bold uppercase tracking-wider">
                {sidebarBadge}
              </span>
              <h3 className="font-tiempos text-xl sm:text-2xl font-normal text-white">
                {sidebarTitle}
              </h3>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {sidebarDescription}
              </p>

              <div className="space-y-2.5 pt-1">
                <a
                  href={`${whatsappClean}?text=${encodeURIComponent(
                    `Hello Rare Education, I am inquiring about: ${pageData.title}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#25D366] hover:bg-[#1ebe5b] text-white text-xs sm:text-sm font-bold transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4 text-white" />
                  <span>WhatsApp Admission Desk</span>
                </a>
                <a
                  href={formatTelHref(contactPhone)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <Phone className="w-4 h-4 text-cyan-300" />
                  <span>Call {contactPhone}</span>
                </a>
                <Link
                  href={sidebarCtaHref}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#ffdf00] hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-bold transition-colors"
                >
                  <span>{sidebarCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* More Updates */}
        {otherUpdates.length > 0 && (
          <section className="pt-8 border-t border-slate-200 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-tiempos text-2xl sm:text-3xl text-[#002147]">
                {relatedHeading}
              </h2>
              <Link
                href="/news-updates"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#002147] hover:text-[#1e3e8a]"
              >
                <span>View All Updates</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {otherUpdates.slice(0, 3).map((item) => (
                <Link
                  key={item.slug}
                  href={`/news-updates/${item.slug}`}
                  className="group bg-[#f8fafc] hover:bg-white rounded-2xl border border-slate-200 hover:border-[#002147]/40 hover:shadow-md transition-all p-5 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
                      <span className="px-2 py-0.5 rounded bg-[#ffdf00] text-slate-950 font-bold text-[10px] uppercase">
                        {item.badge}
                      </span>
                      <span>{item.date}</span>
                    </div>
                    <h3 className="font-tiempos text-lg text-[#002147] group-hover:text-[#1e3e8a] leading-snug line-clamp-2">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {item.description || item.detailSummary}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-bold text-[#002147]">
                    <span>Read Update</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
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
