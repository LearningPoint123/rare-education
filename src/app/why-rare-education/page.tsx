import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { cacheLife, cacheTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import HomeSection from "@/models/HomeSection";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import {
  DEFAULT_WHY_CHOOSE_PAGES,
  buildWhyChooseDetailFromItem,
  type HomeSectionPromiseInput,
} from "@/data/whyChooseUsPages";
import { getDynamicSiteUrl } from "@/lib/runtimeConfig";
import {
  DEFAULT_CONTACT_PHONE,
  DEFAULT_WHATSAPP_RAW,
  formatTelHref,
  formatWhatsAppUrl,
} from "@/lib/siteConfig";
import { IMAGE_BLUR_DATA_URL } from "@/lib/imagePlaceholder";
import { ArrowRight, ChevronRight, Home, Phone, Sparkles } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";

export const metadata: Metadata = {
  title: "Our Student Promises | Why Choose Rare Education",
  description:
    "Explore why Indian medical students and parents trust Rare Education — official government contractor seats, Indian hostels & mess, NExT coaching, and 24/7 local coordinators.",
  alternates: { canonical: "/why-rare-education" },
  openGraph: {
    title: "Why Aspiring Doctors Choose Rare Education",
    description:
      "Official contractor assurances, separate Indian hostels, homely Indian mess & 24/7 on-ground support.",
    url: "/why-rare-education",
    type: "website",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Our Student Promises | Rare Education",
    description:
      "Direct contractor seats, Indian hostels, homely meals & 24/7 support abroad.",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
};

async function getPageData() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("home-sections");
  try {
    await dbConnect();
    const [settings, section] = await Promise.all([
      SiteSetting.findOne().lean(),
      HomeSection.findOne({ sectionKey: "why_choose_us" }).lean(),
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
            sectionTitle?: string;
            items?: HomeSectionPromiseInput[];
          })
        : null,
    };
  } catch {
    return { settings: null, section: null };
  }
}

export default async function WhyRareEducationOverviewPage() {
  const [{ settings, section }, baseUrl] = await Promise.all([
    getPageData(),
    getDynamicSiteUrl(),
  ]);

  const logoUrl = settings?.logoUrl || "/uploads/invoices/1795515166071-rare-logo.webp";
  const contactPhone = settings?.contactPhone || DEFAULT_CONTACT_PHONE;
  const socialLinks = settings?.socialLinks || { whatsapp: DEFAULT_WHATSAPP_RAW };
  const whatsappClean = formatWhatsAppUrl(socialLinks.whatsapp || contactPhone);

  const items =
    section?.items && section.items.length > 0
      ? section.items
          .filter((i) => i.isActive !== false)
          .map((item) => buildWhyChooseDetailFromItem(item))
      : DEFAULT_WHY_CHOOSE_PAGES;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Our Student Promises",
        item: `${baseUrl}/why-rare-education`,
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
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex items-center gap-2 text-xs sm:text-sm text-slate-500">
          <Link href="/" className="inline-flex items-center hover:text-[#002147]">
            <Home className="w-3.5 h-3.5 mr-1" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
          <span className="font-semibold text-[#002147]">Our Student Promises</span>
        </div>
      </nav>

      <section className="bg-gradient-to-br from-[#00152e] via-[#002147] to-[#072a57] text-white py-12 sm:py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#ffdf00] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Verified Admission Commitments</span>
          </span>
          <h1 className="heading-tiempos-h2 font-tiempos">
            {section?.sectionTitle || "Why Aspiring Doctors Choose Rare Education"}
          </h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            Every promise below represents our on-ground commitment — from direct government
            university authorization to separate Indian hostels, homely Indian mess &amp; 24/7
            local coordinators.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-12 sm:py-16 space-y-12 w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item) => (
            <Link
              key={item.slug}
              href={`/why-rare-education/${item.slug}`}
              className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl hover:border-blue-200 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                  <Image
                    src={item.coverImage}
                    alt={item.title}
                    fill
                    loading="lazy"
                    decoding="async"
                    placeholder="blur"
                    blurDataURL={IMAGE_BLUR_DATA_URL}
                    unoptimized={Boolean(
                      item.coverImage.startsWith("http") ||
                        item.coverImage.startsWith("/uploads")
                    )}
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                  <span className="absolute top-3 left-3 bg-[#ffdf00] text-slate-950 font-bold text-[10px] tracking-wider uppercase px-2.5 py-0.5 rounded-sm">
                    {item.tag}
                  </span>
                </div>

                <div className="p-5 space-y-2">
                  <h2 className="font-tiempos text-lg text-[#002147] group-hover:text-[#1e3e8a] leading-snug transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                    {item.shortSummary}
                  </p>
                </div>
              </div>

              <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs font-bold text-[#002147] group-hover:text-[#1e3e8a]">
                <span>View Full Details</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>

        <div className="bg-[#002147] text-white rounded-2xl p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-tiempos text-2xl sm:text-3xl font-normal text-white">
              Ready to Start Your Direct MBBS Admission?
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Talk with our senior counselors for verified fee structures, university authorization
              details, and Fall 2026–27 seat availability.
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
          </div>
        </div>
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
