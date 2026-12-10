import type { Metadata } from "next";
import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import { Cookie, Home, ChevronRight } from "lucide-react";
import {
  DEFAULT_SITE_NAME,
  DEFAULT_OFFICE_ADDRESS,
  DEFAULT_CONTACT_PHONE,
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_SOCIAL_LINKS,
  formatWhatsAppUrl,
} from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Cookie Statement",
  description:
    "Learn how Rare Education uses essential, authentication, and preference cookies to deliver a secure and smooth browsing experience.",
  alternates: { canonical: "/cookie-statement" },
  openGraph: {
    title: "Cookie Statement | Rare Education",
    description: "Cookie usage details across Rare Education portals and website.",
    url: "/cookie-statement",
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

export default async function CookieStatementPage() {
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
          <span className="font-semibold text-[#002147]">Cookie Statement</span>
        </div>
      </nav>

      <section className="bg-gradient-to-br from-[#002147] via-[#072a57] to-[#00152e] text-white py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-10 space-y-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-[#ffdf00]">
            <Cookie className="w-3.5 h-3.5" />
            <span>Transparency &amp; Browser Preferences</span>
          </span>
          <h1 className="heading-tiempos-h2 font-tiempos">Cookie Statement</h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            This statement explains how Rare Education uses cookies and local browser storage on{" "}
            <strong className="text-white">rareeducation.in</strong>.
          </p>
          <p className="text-xs text-slate-300">Last Updated: November 2026</p>
        </div>
      </section>

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 md:px-10 py-10 sm:py-14 space-y-8 text-sm sm:text-[15.5px] leading-[1.8] text-slate-700">
        <section className="space-y-3">
          <h2 className="font-tiempos font-light text-2xl sm:text-[28px] text-[#1e3e8a] pb-2 border-b border-slate-200">
            1. What Are Cookies?
          </h2>
          <p>
            Cookies are small text files stored on your browser when you visit a website. They help
            keep your session secure, remember your preferences, and ensure pages load smoothly.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-tiempos font-light text-2xl sm:text-[28px] text-[#1e3e8a] pb-2 border-b border-slate-200">
            2. Types of Cookies We Use
          </h2>
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#002147] text-white">
                <tr>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="px-4 py-3 font-semibold text-slate-900">Essential &amp; Security Cookies</td>
                  <td className="px-4 py-3">Required for secure Student Portal login, Admin Portal authentication, and form submission protection.</td>
                </tr>
                <tr className="bg-slate-50/70">
                  <td className="px-4 py-3 font-semibold text-slate-900">Preference Storage</td>
                  <td className="px-4 py-3">Remembers if you have already closed or submitted the admission enquiry popup so it does not interrupt your browsing repeatedly.</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-slate-900">Performance &amp; Navigation</td>
                  <td className="px-4 py-3">Helps deliver fast page loading across Uzbekistan, Mongolia, and Philippines university pages.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-tiempos font-light text-2xl sm:text-[28px] text-[#1e3e8a] pb-2 border-b border-slate-200">
            3. Managing Your Cookie Settings
          </h2>
          <p>
            You can clear or disable cookies anytime through your browser settings (Chrome, Safari,
            Firefox, Edge). Note that disabling essential cookies may prevent login access to the
            Student Portal. For questions, contact{" "}
            <a href={`mailto:${contactEmail}`} className="text-[#1e3e8a] font-semibold hover:underline">
              {contactEmail}
            </a>{" "}
            or visit our{" "}
            <Link href="/privacy-policy" className="text-[#1e3e8a] font-semibold hover:underline">
              Privacy Policy
            </Link>
            .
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
