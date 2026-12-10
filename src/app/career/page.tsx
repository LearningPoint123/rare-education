import type { Metadata } from "next";
import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import CareerJob from "@/models/CareerJob";
import { DEFAULT_CAREER_JOBS } from "@/app/api/careers/route";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import { CareerClientView } from "@/components/resources/ResourceInteractiveViews";
import { Home, ChevronRight, Briefcase } from "lucide-react";

export const metadata: Metadata = {
  title: "Careers | Join Our MBBS Abroad Team",
  description:
    "Explore open roles at Rare Education Consultancy Pvt Ltd — Academic Counsellors, Visa & Apostille Executives, and International Student Coordinators.",
  alternates: { canonical: "/career" },
  openGraph: {
    title: "Careers at Rare Education | Join Our MBBS Abroad Team",
    description:
      "Join Rare Education as an Academic Counsellor, Visa Executive, or Student Coordinator.",
    url: "/career",
    type: "website",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Careers | Rare Education",
    description: "Explore career opportunities at Rare Education.",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
};

async function getPageData() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("career-page");
  try {
    await dbConnect();
    const [settings, jobs] = await Promise.all([
      SiteSetting.findOne().lean(),
      CareerJob.find({ isActive: { $ne: false } }).sort({ displayOrder: 1, createdAt: -1 }).lean(),
    ]);
    return {
      settings: settings ? JSON.parse(JSON.stringify(settings)) : null,
      jobs: jobs && jobs.length > 0 ? JSON.parse(JSON.stringify(jobs)) : DEFAULT_CAREER_JOBS,
    };
  } catch {
    return { settings: null, jobs: DEFAULT_CAREER_JOBS };
  }
}

export default async function CareerPage() {
  const { settings, jobs } = await getPageData();
  const logoUrl = settings?.logoUrl || "/uploads/invoices/1795515166071-rare-logo.webp";
  const socialLinks = settings?.socialLinks || { whatsapp: "+917717782184" };
  const whatsappClean = socialLinks.whatsapp?.startsWith("http")
    ? socialLinks.whatsapp
    : `https://wa.me/${(socialLinks.whatsapp || "917717782184").replace(/[^0-9]/g, "")}`;

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-800 font-dm-sans">
      <SiteHeader logoUrl={logoUrl} />

      <nav aria-label="Breadcrumb" className="w-full bg-white border-b border-slate-200 py-3">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex items-center gap-2 text-xs sm:text-sm text-slate-500">
          <Link href="/" className="inline-flex items-center hover:text-[#002147]">
            <Home className="w-3.5 h-3.5 mr-1" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
          <span className="font-semibold text-[#002147]">Career</span>
        </div>
      </nav>

      <section className="bg-gradient-to-br from-[#00152e] via-[#002147] to-[#072a57] text-white py-12 sm:py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#ffdf00] text-xs font-bold uppercase tracking-wider">
            <Briefcase className="w-3.5 h-3.5" />
            <span>Work With Purpose</span>
          </span>
          <h1 className="heading-tiempos-h2 font-tiempos">Careers at Rare Education</h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            Join a student-first team helping future Indian doctors achieve transparent, global
            medical education across Uzbekistan, Mongolia, and the Philippines.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-12 sm:py-16 w-full">
        <CareerClientView jobs={jobs} />
      </main>

      <HomeFooter socialLinks={socialLinks} whatsappClean={whatsappClean} logoUrl={logoUrl} />
    </div>
  );
}
