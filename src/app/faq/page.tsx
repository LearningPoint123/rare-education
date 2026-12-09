import type { Metadata } from "next";
import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import Faq from "@/models/Faq";
import { DEFAULT_FAQS } from "@/app/api/faqs/route";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import { FaqClientView } from "@/components/resources/ResourceInteractiveViews";
import { Home, ChevronRight, HelpCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "MBBS Abroad Frequently Asked Questions (FAQs)",
  description:
    "Find answers to common questions about MBBS in Uzbekistan, Mongolia, and the Philippines — NEET rules, NMC FMGL compliance, fees, Indian hostels, and visas.",
  alternates: { canonical: "/faq" },
  openGraph: {
    title: "MBBS Abroad FAQs | Rare Education",
    description:
      "Verified answers on NMC 2021 guidelines, NEET requirements, tuition fees, Indian mess & visa process for MBBS in Uzbekistan, Mongolia & Philippines.",
    url: "/faq",
    type: "website",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "MBBS Abroad FAQs | Rare Education",
    description:
      "Clear answers on NMC 2021 compliance, NEET eligibility, fees & hostels for MBBS abroad.",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
};

async function getPageData() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("faqs-page");
  try {
    await dbConnect();
    const [settings, faqs] = await Promise.all([
      SiteSetting.findOne().lean(),
      Faq.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean(),
    ]);
    return {
      settings: settings ? JSON.parse(JSON.stringify(settings)) : null,
      faqs: faqs && faqs.length > 0 ? JSON.parse(JSON.stringify(faqs)) : DEFAULT_FAQS,
    };
  } catch {
    return { settings: null, faqs: DEFAULT_FAQS };
  }
}

export default async function FaqPage() {
  const { settings, faqs } = await getPageData();
  const logoUrl = settings?.logoUrl || "/uploads/invoices/1795515166071-rare-logo.webp";
  const socialLinks = settings?.socialLinks || { whatsapp: "+917717782184" };
  const whatsappClean = socialLinks.whatsapp?.startsWith("http")
    ? socialLinks.whatsapp
    : `https://wa.me/${(socialLinks.whatsapp || "917717782184").replace(/[^0-9]/g, "")}`;

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://rareeducation.com").replace(/\/+$/, "");
  const faqSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: (faqs || []).map((item: { question: string; answer: string }) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "FAQs", item: `${siteUrl}/faq` },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 font-dm-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <SiteHeader logoUrl={logoUrl} />

      <nav aria-label="Breadcrumb" className="w-full bg-[#f8fafc] border-b border-slate-200 py-3">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex items-center gap-2 text-xs sm:text-sm text-slate-500">
          <Link href="/" className="inline-flex items-center hover:text-[#002147]">
            <Home className="w-3.5 h-3.5 mr-1" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
          <span className="font-semibold text-[#002147]">FAQs</span>
        </div>
      </nav>

      <section className="bg-gradient-to-br from-[#00152e] via-[#002147] to-[#072a57] text-white py-12 sm:py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#ffdf00] text-xs font-bold uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Student &amp; Parent Help Center</span>
          </span>
          <h1 className="heading-tiempos-h2 font-tiempos">Frequently Asked Questions</h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            Verified answers on NMC 2021 Gazette guidelines, NEET requirements, tuition &amp; hostel
            costs, Indian mess, and admissions across Uzbekistan, Mongolia, and the Philippines.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 md:px-10 py-12 sm:py-16 w-full">
        <FaqClientView faqs={faqs} />
      </main>

      <HomeFooter socialLinks={socialLinks} whatsappClean={whatsappClean} logoUrl={logoUrl} />
    </div>
  );
}
