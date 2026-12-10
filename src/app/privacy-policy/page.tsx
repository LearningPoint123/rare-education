import type { Metadata } from "next";
import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import { ShieldCheck, Home, ChevronRight, Mail, Phone, MapPin } from "lucide-react";
import {
  DEFAULT_SITE_NAME,
  DEFAULT_OFFICE_ADDRESS,
  DEFAULT_CONTACT_PHONE,
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_SOCIAL_LINKS,
  formatWhatsAppUrl,
} from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Read the official Privacy Policy of Rare Education Consultancy Pvt Ltd regarding student admission enquiries, document protection, cookies, and personal data usage.",
  alternates: { canonical: "/privacy-policy" },
  openGraph: {
    title: "Privacy Policy | Rare Education",
    description: "How Rare Education protects student enquiry data and admission records.",
    url: "/privacy-policy",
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

export default async function PrivacyPolicyPage() {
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
          <span className="font-semibold text-[#002147]">Privacy Policy</span>
        </div>
      </nav>

      <section className="bg-gradient-to-br from-[#002147] via-[#072a57] to-[#00152e] text-white py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-10 space-y-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-[#ffdf00]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Data Protection &amp; Student Privacy</span>
          </span>
          <h1 className="heading-tiempos-h2 font-tiempos">Privacy Policy</h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            Rare Education Consultancy Pvt Ltd is committed to protecting the privacy and personal
            information of medical aspirants, parents, and partner institutions visiting{" "}
            <strong className="text-white">rareeducation.in</strong>.
          </p>
          <p className="text-xs text-slate-300">Last Updated: November 2026</p>
        </div>
      </section>

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 md:px-10 py-10 sm:py-14 space-y-8 text-sm sm:text-[15.5px] leading-[1.8] text-slate-700">
        <section className="space-y-3">
          <h2 className="font-tiempos font-light text-2xl sm:text-[28px] text-[#1e3e8a] pb-2 border-b border-slate-200">
            1. Information We Collect
          </h2>
          <p>
            When you submit an admission enquiry, request counselling, or register for MBBS abroad
            admissions in Uzbekistan, Mongolia, or the Philippines, we may collect:
          </p>
          <ul className="list-disc pl-6 space-y-1.5">
            <li>Student and parent full name, phone number, WhatsApp number, email address, and city/state.</li>
            <li>Academic records (Class 10 &amp; 12 marksheets, PCB percentage, NEET-UG scorecard).</li>
            <li>Passport details, photographs, and visa/apostille documentation submitted for university admission processing.</li>
            <li>Technical usage data such as browser type, device type, IP address, and pages visited.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-tiempos font-light text-2xl sm:text-[28px] text-[#1e3e8a] pb-2 border-b border-slate-200">
            2. How We Use Your Information
          </h2>
          <ul className="list-disc pl-6 space-y-1.5">
            <li>To provide 1-on-1 MBBS abroad counselling, eligibility checks, and official university fee structures.</li>
            <li>To submit verified student applications directly to our partner medical universities in Uzbekistan, Mongolia, and the Philippines.</li>
            <li>To coordinate Ministry invitation letters, MEA apostille, embassy student visa filings, travel, and hostel allotments.</li>
            <li>To share important admission deadlines, NMC guideline updates, and Student Portal notifications.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-tiempos font-light text-2xl sm:text-[28px] text-[#1e3e8a] pb-2 border-b border-slate-200">
            3. Sharing &amp; Confidentiality of Student Documents
          </h2>
          <p>
            Rare Education <strong>never sells, rents, or trades</strong> student contact numbers or
            academic documents to third-party marketers. Documents are shared strictly with the
            selected partner university rectorate, relevant Ministry/Embassy authorities, and
            authorized apostille/travel partners solely to complete your official admission and visa
            process.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-tiempos font-light text-2xl sm:text-[28px] text-[#1e3e8a] pb-2 border-b border-slate-200">
            4. Data Security &amp; Retention
          </h2>
          <p>
            We implement encrypted HTTPS connections, role-based access controls, and secure cloud
            storage to safeguard all student enquiries, fee receipts, and admission letters. Records
            are retained only as long as required for active academic support and statutory
            compliance.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-tiempos font-light text-2xl sm:text-[28px] text-[#1e3e8a] pb-2 border-b border-slate-200">
            5. Your Rights &amp; Contact Information
          </h2>
          <p>
            You may request access to, correction of, or deletion of your personal enquiry records
            at any time by contacting our Grievance &amp; Admissions Desk:
          </p>
          <div className="p-5 rounded-2xl bg-[#f8fafc] border border-slate-200 space-y-2 text-xs sm:text-sm">
            <p className="font-bold text-[#002147]">{siteName}</p>
            <p className="flex items-start gap-2 text-slate-600">
              <MapPin className="w-4 h-4 text-[#1e3e8a] shrink-0 mt-0.5" />
              <span>{officeAddress}</span>
            </p>
            <p className="flex items-center gap-2 text-slate-600">
              <Mail className="w-4 h-4 text-[#1e3e8a] shrink-0" />
              <span>{contactEmail}</span>
            </p>
            <p className="flex items-center gap-2 text-slate-600">
              <Phone className="w-4 h-4 text-[#1e3e8a] shrink-0" />
              <span>{contactPhone}</span>
            </p>
          </div>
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
