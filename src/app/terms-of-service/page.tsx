import type { Metadata } from "next";
import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import { FileText, Home, ChevronRight } from "lucide-react";
import {
  DEFAULT_SITE_NAME,
  DEFAULT_OFFICE_ADDRESS,
  DEFAULT_CONTACT_PHONE,
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_SOCIAL_LINKS,
  formatWhatsAppUrl,
} from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Official Terms of Service for Rare Education Consultancy Pvt Ltd covering MBBS abroad counselling, university admission facilitation, fees, and website usage.",
  alternates: { canonical: "/terms-of-service" },
  openGraph: {
    title: "Terms of Service | Rare Education",
    description: "Official Terms of Service for Rare Education admission services and portal.",
    url: "/terms-of-service",
    type: "website",
  },
};

async function getSiteSettings() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("site-settings");
  try {
    await dbConnect();
    const settings = await SiteSetting.findOne().lean();
    return settings ? JSON.parse(JSON.stringify(settings)) : null;
  } catch {
    return null;
  }
}

export default async function TermsOfServicePage() {
  const settings = await getSiteSettings();
  const logoUrl = settings?.logoUrl || "/uploads/invoices/1795515166071-rare-logo.webp";
  const siteName = settings?.siteName || DEFAULT_SITE_NAME;
  const officeAddress = settings?.address || DEFAULT_OFFICE_ADDRESS;
  const contactPhone = settings?.contactPhone || DEFAULT_CONTACT_PHONE;
  const contactEmail = settings?.contactEmail || DEFAULT_CONTACT_EMAIL;
  const socialLinks = settings?.socialLinks || DEFAULT_SOCIAL_LINKS;
  const whatsappClean = formatWhatsAppUrl(socialLinks.whatsapp || contactPhone);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 font-dm-sans">
      <SiteHeader logoUrl={logoUrl} />

      <nav aria-label="Breadcrumb" className="w-full bg-[#f8fafc] border-b border-slate-200 py-3">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex items-center gap-2 text-xs sm:text-sm text-slate-500">
          <Link href="/" className="inline-flex items-center hover:text-[#002147] transition-colors">
            <Home className="w-3.5 h-3.5 mr-1" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
          <span className="font-semibold text-[#002147]">Terms of Service</span>
        </div>
      </nav>

      <section className="bg-gradient-to-br from-[#002147] via-[#072a57] to-[#00152e] text-white py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-10 space-y-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-[#ffdf00]">
            <FileText className="w-3.5 h-3.5" />
            <span>Legal Terms &amp; Student Agreements</span>
          </span>
          <h1 className="heading-tiempos-h2 font-tiempos">Terms of Service</h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            Please read these Terms of Service carefully before using the Rare Education website or
            enrolling in our overseas medical admission services.
          </p>
          <p className="text-xs text-slate-300">Last Updated: November 2026</p>
        </div>
      </section>

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 md:px-10 py-10 sm:py-14 space-y-8 text-sm sm:text-[15.5px] leading-[1.8] text-slate-700">
        <section className="space-y-3">
          <h2 className="font-tiempos font-light text-2xl sm:text-[28px] text-[#1e3e8a] pb-2 border-b border-slate-200">
            1. Scope of Services
          </h2>
          <p>
            Rare Education Consultancy Pvt Ltd provides overseas medical education counselling,
            application facilitation, document apostille guidance, student visa support, and
            pre-departure orientation for our partner universities in <strong>Uzbekistan</strong>,{" "}
            <strong>Mongolia</strong>, and the <strong>Philippines</strong>. Final admission
            decisions, curriculum structure, and degree awards remain solely under the authority of
            the respective university and national education ministries.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-tiempos font-light text-2xl sm:text-[28px] text-[#1e3e8a] pb-2 border-b border-slate-200">
            2. Eligibility &amp; Accurate Documentation
          </h2>
          <ul className="list-disc pl-6 space-y-1.5">
            <li>Students must submit genuine academic transcripts, valid passports, and authentic NEET-UG scorecards.</li>
            <li>Indian students intending to practice in India must independently satisfy prevailing National Medical Commission (NMC) FMGL Regulations and licensing examinations (NExT / FMGE).</li>
            <li>Any falsified or incomplete documentation may result in cancellation of admission or visa refusal by foreign authorities.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-tiempos font-light text-2xl sm:text-[28px] text-[#1e3e8a] pb-2 border-b border-slate-200">
            3. Tuition Fees, Exchange Rates &amp; Refunds
          </h2>
          <p>
            Indicative tuition and hostel fees shown on this website are based on current university
            fee schedules and prevailing USD/INR exchange rates. Official university tuition fees
            are payable directly as per the university&apos;s written invoice/admission contract.
            Consultancy service charges, apostille fees, and visa processing fees are governed by
            the written student agreement signed at the time of registration.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-tiempos font-light text-2xl sm:text-[28px] text-[#1e3e8a] pb-2 border-b border-slate-200">
            4. Intellectual Property
          </h2>
          <p>
            All original text, guides, brand assets, layouts, and graphics published on{" "}
            <strong>rareeducation.in</strong> are the property of Rare Education Consultancy Pvt Ltd
            and may not be copied or redistributed for commercial use without prior written consent.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-tiempos font-light text-2xl sm:text-[28px] text-[#1e3e8a] pb-2 border-b border-slate-200">
            5. Governing Law &amp; Jurisdiction
          </h2>
          <p>
            These Terms of Service shall be governed by and construed in accordance with the laws of
            India. Any disputes arising from these terms or our services shall be subject to the
            exclusive jurisdiction of the competent courts in Noida, Uttar Pradesh.
          </p>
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
