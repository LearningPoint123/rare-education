import type { Metadata } from "next";
import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import HomeSection from "@/models/HomeSection";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import StudentTestimonials from "@/components/home/StudentTestimonials";
import AgentTestimonials from "@/components/home/AgentTestimonials";
import { Home, ChevronRight, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Student & Partner Video Testimonials",
  description:
    "Watch MBBS student video reviews and authorized partner testimonials for Rare Education across Uzbekistan, Mongolia, and the Philippines.",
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
    title: "Student Testimonials | Rare Education",
    description: "Watch verified student & partner video testimonials.",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
};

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
    const map: Record<string, any> = {};
    (sections || []).forEach((s: any) => {
      map[s.sectionKey] = JSON.parse(JSON.stringify(s));
    });
    return {
      settings: settings ? JSON.parse(JSON.stringify(settings)) : null,
      studentSec: map["student_testimonials"] || null,
      agentSec: map["agent_testimonials"] || null,
    };
  } catch {
    return { settings: null, studentSec: null, agentSec: null };
  }
}

export default async function TestimonialsPage() {
  const { settings, studentSec, agentSec } = await getPageData();
  const logoUrl = settings?.logoUrl || "/uploads/invoices/1795515166071-rare-logo.webp";
  const socialLinks = settings?.socialLinks || { whatsapp: "+917717782184" };
  const whatsappClean = socialLinks.whatsapp?.startsWith("http")
    ? socialLinks.whatsapp
    : `https://wa.me/${(socialLinks.whatsapp || "917717782184").replace(/[^0-9]/g, "")}`;

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 font-dm-sans">
      <SiteHeader logoUrl={logoUrl} />

      <nav aria-label="Breadcrumb" className="w-full bg-[#f8fafc] border-b border-slate-200 py-3">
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
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#ffdf00] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Real Student &amp; Partner Stories</span>
          </span>
          <h1 className="heading-tiempos-h2 font-tiempos">
            Verified Student &amp; Partner Testimonials
          </h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            Hear directly from Indian MBBS students studying in Uzbekistan, Mongolia &amp; the
            Philippines and our nationwide authorized admission partners.
          </p>
        </div>
      </section>

      <main className="flex-1">
        <StudentTestimonials
          title={studentSec?.sectionTitle}
          linkText={studentSec?.linkText}
          linkHref={studentSec?.linkHref}
          items={studentSec?.items}
        />
        <AgentTestimonials
          title={agentSec?.sectionTitle}
          items={agentSec?.items}
        />
      </main>

      <HomeFooter socialLinks={socialLinks} whatsappClean={whatsappClean} logoUrl={logoUrl} />
    </div>
  );
}
