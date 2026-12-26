import type { Metadata } from "next";
import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import HomeSection from "@/models/HomeSection";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import {
  DEFAULT_TESTIMONIALS,
  type TestimonialItem,
} from "@/components/home/StudentTestimonials";
import { DEFAULT_AGENT_TESTIMONIALS } from "@/components/home/AgentTestimonials";
import TestimonialsClientView from "@/components/testimonials/TestimonialsClientView";
import { getDynamicSiteUrl } from "@/lib/runtimeConfig";
import {
  DEFAULT_CONTACT_PHONE,
  DEFAULT_WHATSAPP_RAW,
  formatWhatsAppUrl,
} from "@/lib/siteConfig";
import { Home, ChevronRight, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Student & Partner Video Testimonials",
  description:
    "Watch verified MBBS student video reviews, parent feedback, and authorized partner testimonials for Rare Education across Uzbekistan, Mongolia, and the Philippines.",
  alternates: { canonical: "/testimonials" },
  openGraph: {
    title: "Student & Partner Testimonials | Rare Education",
    description:
      "Real experiences from MBBS students, parents, and regional education partners.",
    url: "/testimonials",
    type: "website",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Student & Partner Testimonials | Rare Education",
    description: "Watch verified student, parent & partner video testimonials.",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
};

interface SectionPayload {
  sectionKey: string;
  sectionTitle?: string;
  items?: TestimonialItem[];
}

async function getPageData() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("home-sections");
  try {
    await dbConnect();
    const [settings, sections] = await Promise.all([
      SiteSetting.findOne().lean(),
      HomeSection.find({
        sectionKey: { $in: ["student_testimonials", "agent_testimonials"] },
      }).lean(),
    ]);
    const map: Record<string, SectionPayload> = {};
    (sections || []).forEach((s) => {
      const parsed = JSON.parse(JSON.stringify(s)) as SectionPayload;
      map[parsed.sectionKey] = parsed;
    });
    return {
      settings: settings
        ? (JSON.parse(JSON.stringify(settings)) as {
            logoUrl?: string;
            contactPhone?: string;
            socialLinks?: { whatsapp?: string };
          })
        : null,
      studentSec: map["student_testimonials"] || null,
      agentSec: map["agent_testimonials"] || null,
    };
  } catch {
    return { settings: null, studentSec: null, agentSec: null };
  }
}

export default async function TestimonialsPage() {
  const [{ settings, studentSec, agentSec }, baseUrl] = await Promise.all([
    getPageData(),
    getDynamicSiteUrl(),
  ]);

  const logoUrl = settings?.logoUrl || "/uploads/invoices/1795515166071-rare-logo.webp";
  const contactPhone = settings?.contactPhone || DEFAULT_CONTACT_PHONE;
  const socialLinks = settings?.socialLinks || { whatsapp: DEFAULT_WHATSAPP_RAW };
  const whatsappClean = formatWhatsAppUrl(socialLinks.whatsapp || contactPhone);

  const studentItems: TestimonialItem[] =
    studentSec?.items && studentSec.items.length > 0
      ? studentSec.items
      : DEFAULT_TESTIMONIALS;

  const agentItems: TestimonialItem[] =
    agentSec?.items && agentSec.items.length > 0
      ? agentSec.items
      : DEFAULT_AGENT_TESTIMONIALS;

  const totalStories = studentItems.length + agentItems.length;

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
            name: "Testimonials",
            item: `${baseUrl}/testimonials`,
          },
        ],
      },
      {
        "@type": "EducationalOrganization",
        name: "Rare Education",
        url: baseUrl,
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.9",
          reviewCount: String(totalStories),
          bestRating: "5",
          worstRating: "1",
        },
        review: studentItems.slice(0, 5).map((item) => ({
          "@type": "Review",
          author: {
            "@type": "Person",
            name: item.name || "Verified MBBS Student / Parent",
          },
          reviewBody: item.description,
          reviewRating: {
            "@type": "Rating",
            ratingValue: "5",
            bestRating: "5",
          },
        })),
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
          <span className="font-semibold text-[#002147]">Testimonials</span>
        </div>
      </nav>

      <section className="bg-gradient-to-br from-[#00152e] via-[#002147] to-[#072a57] text-white py-12 sm:py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-6">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#ffdf00] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Real Student, Parent &amp; Partner Stories</span>
            </span>
            <h1 className="heading-tiempos-h2 font-tiempos">
              Verified Student &amp; Partner Testimonials
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Hear directly from Indian MBBS students studying in Uzbekistan, Mongolia &amp; the
              Philippines, their parents, and our nationwide authorized admission partners.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 max-w-3xl">
            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5 text-center">
              <div className="text-xl sm:text-2xl font-bold text-[#ffdf00]">4.9 / 5</div>
              <div className="text-[11px] text-slate-200 mt-0.5">Average Parent Rating</div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5 text-center">
              <div className="text-xl sm:text-2xl font-bold text-emerald-400">
                {totalStories}+
              </div>
              <div className="text-[11px] text-slate-200 mt-0.5">Verified Stories</div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5 text-center">
              <div className="text-xl sm:text-2xl font-bold text-cyan-300">5,000+</div>
              <div className="text-[11px] text-slate-200 mt-0.5">Graduated Doctors</div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5 text-center">
              <div className="text-xl sm:text-2xl font-bold text-[#ffdf00]">100%</div>
              <div className="text-[11px] text-slate-200 mt-0.5">Fee Transparency</div>
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-12 sm:py-16 w-full">
        <TestimonialsClientView
          studentItems={studentItems}
          agentItems={agentItems}
          whatsappClean={whatsappClean}
          contactPhone={contactPhone}
        />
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
