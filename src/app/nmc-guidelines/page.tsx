import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import { cacheTag } from "next/cache";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import {
  DEFAULT_SITE_NAME,
  DEFAULT_OFFICE_ADDRESS,
  DEFAULT_CONTACT_PHONE,
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_SOCIAL_LINKS,
  formatTelHref,
  formatWhatsAppUrl,
} from "@/lib/siteConfig";
import {
  ShieldCheck,
  Award,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Clock,
  Sparkles,
  PhoneCall,
  ArrowRight,
  Stethoscope,
  Globe2,
  Building2,
  Check,
} from "lucide-react";

export const metadata: Metadata = {
  title: "NMC 2021 Gazette Guidelines for MBBS Abroad",
  description:
    "Complete breakdown of NMC FMGL Regulations 2021 for Indian students studying MBBS abroad: 54-month course, 12-month internship, English medium & NExT rules.",
  keywords: [
    "NMC gazette 2021 MBBS abroad",
    "NMC guidelines for foreign medical graduates",
    "FMGL regulations 2021 NMC",
    "Is MBBS in Uzbekistan valid in India",
    "NEET score validity for MBBS abroad",
    "NExT exam for foreign medical graduates",
    "54 months MBBS course duration NMC",
    "English medium MBBS abroad NMC approved",
  ],
  alternates: {
    canonical: "https://rareeducation.com/nmc-guidelines",
  },
  openGraph: {
    title: "NMC 2021 Gazette Guidelines for MBBS Abroad | Rare Education",
    description:
      "Essential guide to National Medical Commission (NMC) regulations: 54-month academic course, 12-month clinical internship, English medium mandate & NExT compliance.",
    url: "https://rareeducation.com/nmc-guidelines",
    siteName: "Rare Education",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NMC 2021 Gazette Guidelines for MBBS Abroad | Rare Education",
    description:
      "Everything you need to know about NMC Foreign Medical Graduate Licentiate (FMGL) Gazette 2021 rules.",
  },
};

const NMC_CLAUSES = [
  {
    clause: "Regulation 4(a)(i)",
    title: "54 Months (4.5 Years) Minimum Course Duration",
    status: "MANDATORY",
    description:
      "The primary medical course must have a minimum duration of 54 months of academic theoretical and pre-clinical instruction, equivalent to 4.5 years. Fast-track degrees spanning fewer months are strictly invalid for practicing in India.",
    howWeComply: "All Rare Education partner universities in Uzbekistan, Russia, Kazakhstan, etc. follow a 5.8-year (54 months + 12 months internship) curriculum.",
  },
  {
    clause: "Regulation 4(a)(ii)",
    title: "12 Months (1 Year) Clinical Internship in Same Institution",
    status: "MANDATORY",
    description:
      "A compulsory rotating medical internship of at least 12 months must be completed in the same foreign medical university and its affiliated teaching hospitals. Splitting or transferring internship to another hospital or country is not permitted.",
    howWeComply: "All partner universities provide a structured 12-month clinical internship in university-owned super-specialty teaching hospitals with patient bedside rotations.",
  },
  {
    clause: "Regulation 4(a)(iii)",
    title: "100% English Medium of Instruction",
    status: "MANDATORY",
    description:
      "The entire medium of classroom teaching, textbook curriculum, clinical viva, and semester examinations must be exclusively in the English language. Bilingual degrees where initial years are English and clinical years are local language are strictly prohibited.",
    howWeComply: "We only partner with universities that provide official rectorate English Medium Certificates guaranteeing 100% English lectures across all 6 years.",
  },
  {
    clause: "Regulation 4(b)",
    title: "Right & License to Practice in Host Country",
    status: "MANDATORY",
    description:
      "The student must be registered with the respective professional regulatory body and legally entitled to practice medicine in the country awarding the primary medical degree on par with its local citizens.",
    howWeComply: "Our partner countries (Uzbekistan, Mongolia, and the Philippines) provide recognized medical degree pathways aligned with applicable NMC rules.",
  },
  {
    clause: "Regulation 4(c)",
    title: "NEET-UG Qualification (Valid for 3 Years)",
    status: "MANDATORY",
    description:
      "The student must have qualified the National Eligibility cum Entrance Test (NEET-UG) conducted by NTA in India. As per NMC notification, a NEET qualification score remains valid for 3 years from the date of result declaration for overseas MBBS studies.",
    howWeComply: "Rare Education only admits students who hold a valid NEET qualification certificate to ensure 100% legal eligibility for Indian practice.",
  },
  {
    clause: "Regulation 5",
    title: "National Exit Test (NExT) in India",
    status: "MANDATORY",
    description:
      "Upon completion of the foreign medical degree, graduates must clear the National Exit Test (NExT Step 1 and Step 2) in India to obtain a license to practice and register with State Medical Councils.",
    howWeComply: "We offer integrated NExT foundation coaching from Year 1 with leading Indian faculty, mock questions, and clinical scenario simulations.",
  },
];

const COUNTRY_COMPLIANCE = [
  {
    country: "Uzbekistan",
    courseDuration: "5.8 Years (54 mo + 12 mo)",
    medium: "100% English",
    licenseToPractice: "Yes (State Medical Commission)",
    status: "100% Fully Compliant",
    badgeColor: "emerald",
  },
  {
    country: "Mongolia",
    courseDuration: "5+1 Years (NMC Compliant)",
    medium: "100% English",
    licenseToPractice: "Yes (Ministry of Health Mongolia)",
    status: "100% Fully Compliant",
    badgeColor: "emerald",
  },
  {
    country: "Philippines",
    courseDuration: "5.5 Years (BS + MD NMC Compliant)",
    medium: "100% English",
    licenseToPractice: "Yes (CHED Recognized Pathway)",
    status: "100% Fully Compliant",
    badgeColor: "emerald",
  },
];

async function getSiteSettings() {
  "use cache";
  cacheTag("site-settings");
  try {
    await dbConnect();
    const settings = await SiteSetting.findOne().lean();
    return settings ? JSON.parse(JSON.stringify(settings)) : null;
  } catch {
    return null;
  }
}

export default async function NmcGuidelinesPage() {
  const settings = await getSiteSettings();

  const logoUrl = settings?.logoUrl || "/images/logo/main-logo.webp";
  const siteName = settings?.siteName || DEFAULT_SITE_NAME;
  const officeAddress = settings?.address || DEFAULT_OFFICE_ADDRESS;
  const contactPhone = settings?.contactPhone || DEFAULT_CONTACT_PHONE;
  const contactPhoneHref = formatTelHref(contactPhone);
  const contactEmail = settings?.contactEmail || DEFAULT_CONTACT_EMAIL;
  const socialLinks = settings?.socialLinks || DEFAULT_SOCIAL_LINKS;
  const whatsappClean = formatWhatsAppUrl(socialLinks.whatsapp || contactPhone);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": "https://rareeducation.com",
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "NMC 2021 Guidelines",
            "item": "https://rareeducation.com/nmc-guidelines",
          },
        ],
      },
      {
        "@type": "Article",
        "headline": "NMC 2021 Gazette Regulations for Indian Students Studying MBBS Abroad",
        "description":
          "Detailed explanation of National Medical Commission (NMC) FMGL Gazette 2021: 54-month course, 12-month clinical internship, English medium, and NExT exam rules.",
        "author": {
          "@type": "Organization",
          "name": "Rare Education",
        },
        "publisher": {
          "@type": "Organization",
          "name": "Rare Education",
          "logo": {
            "@type": "ImageObject",
            "url": "https://rareeducation.com/images/logo/main-logo.webp",
          },
        },
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col font-dm-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader logoUrl={logoUrl} />

      <main className="flex-1">
        {/* Breadcrumb Navigation Bar */}
        <nav aria-label="Breadcrumb" className="w-full bg-white border-b border-slate-200 py-2">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex items-center space-x-2 text-xs sm:text-sm text-slate-500">
            <Link href="/" className="hover:text-[#002147] transition-colors">
              Home
            </Link>
            <span className="text-slate-300">/</span>
            <span className="text-[#002147] font-semibold">NMC 2021 Guidelines</span>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="bg-[#00152e] text-white py-14 sm:py-20 relative overflow-hidden">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#ffdf00]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 relative z-10 space-y-6">
            <div className="max-w-3xl space-y-4">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#ffdf00]/15 border border-[#ffdf00]/30 text-[#ffdf00] text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>OFFICIAL REGULATORY COMPLIANCE GUIDE</span>
              </div>

              <h1
                className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-white leading-tight font-tiempos"
                style={{ fontFamily: '"Newsreader", serif' }}
              >
                NMC 2021 Gazette Guidelines for MBBS Abroad
              </h1>

              <p className="text-white/80 text-sm sm:text-base leading-relaxed">
                The National Medical Commission (Foreign Medical Graduate Licentiate - FMGL) Regulations 2021 established strict benchmarks for Indian citizens studying medicine overseas. Every partner university affiliated with Rare Education is 100% compliant with these regulations.
              </p>
            </div>

            {/* Fast Regulatory Checklist */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-[#ffdf00]">54 Mo</div>
                  <div className="text-[11px] text-white/70 mt-0.5">Min Course Duration</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-emerald-400">12 Mo</div>
                  <div className="text-[11px] text-white/70 mt-0.5">Clinical Internship</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-cyan-300">100%</div>
                  <div className="text-[11px] text-white/70 mt-0.5">English Medium</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-[#ffdf00]">3 Yrs</div>
                  <div className="text-[11px] text-white/70 mt-0.5">NEET Validity</div>
                </div>
            </div>
          </div>
        </section>

        {/* The 6 Mandatory Clauses */}
        <section className="py-14 sm:py-20 bg-white">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                OFFICIAL GAZETTE NOTIFICATION
              </span>
              <h2 className="font-tiempos font-medium text-2xl sm:text-3xl md:text-4xl text-[#002147] mt-3 leading-tight">
                The 6 Mandatory Pillars of NMC FMGL 2021
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2 font-dm-sans">
                Non-compliance with even a single clause can disqualify a student from appearing for the NExT exam in India. Here is how each rule applies:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {NMC_CLAUSES.map((clause, i) => (
                <div
                  key={i}
                  className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col justify-between space-y-4 hover:border-[#002147]/40 transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200 font-mono">
                        {clause.clause}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                        {clause.status}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-bold text-slate-900 font-tiempos">
                      {clause.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-dm-sans">
                      {clause.description}
                    </p>
                  </div>

                  <div className="pt-2 text-xs font-semibold text-emerald-900 bg-emerald-50/80 p-3 rounded-xl border border-emerald-200 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Rare Education Assurance: </span>
                      <span>{clause.howWeComply}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Country-by-Country Compliance Matrix */}
        <section className="py-14 sm:py-20 bg-[#F8FAFC] border-y border-slate-200">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                AUDIT MATRIX
              </span>
              <h2 className="font-tiempos font-medium text-2xl sm:text-3xl text-[#002147] mt-3 leading-tight">
                Country-by-Country NMC Compliance Status
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2 font-dm-sans">
                Official compliance audit of destinations represented by Rare Education.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden w-full">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#002147] text-white text-xs uppercase tracking-wider">
                      <th className="p-4 sm:p-5 font-bold">Country</th>
                      <th className="p-4 sm:p-5 font-bold">Course Duration</th>
                      <th className="p-4 sm:p-5 font-bold">Medium of Instruction</th>
                      <th className="p-4 sm:p-5 font-bold">Host Country License</th>
                      <th className="p-4 sm:p-5 font-bold text-center">NMC Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                    {COUNTRY_COMPLIANCE.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition-colors">
                        <td className="p-4 sm:p-5 font-bold text-slate-900 bg-slate-50/50">
                          {row.country}
                        </td>
                        <td className="p-4 sm:p-5 text-slate-700">{row.courseDuration}</td>
                        <td className="p-4 sm:p-5 text-slate-700">{row.medium}</td>
                        <td className="p-4 sm:p-5 text-slate-700">{row.licenseToPractice}</td>
                        <td className="p-4 sm:p-5 text-center">
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{row.status}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Fast Action Banner */}
        <section className="py-14 bg-[#00152e] text-white">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
            <div className="p-8 sm:p-10 rounded-2xl bg-[#002147] border border-white/10 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 text-center md:text-left">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#ffdf00] bg-[#ffdf00]/10 px-3 py-1 rounded-full border border-[#ffdf00]/20 inline-block">
                  COMPLIANCE VERIFICATION
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold text-white font-tiempos">
                  Have Questions About a Specific University&apos;s NMC Status?
                </h3>
                <p className="text-xs sm:text-sm text-white/75 max-w-xl font-dm-sans">
                  Send us your preferred university name. Our legal &amp; academic cell will provide you with official NMC &amp; WDOMS verification proof before you commit.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
                <a
                  href={contactPhoneHref}
                  className="inline-flex items-center space-x-2 bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-xl transition-all shadow-md active:scale-95"
                >
                  <PhoneCall className="w-4 h-4 text-blue-600" />
                  <span>Call {contactPhone}</span>
                </a>

                <a
                  href={whatsappClean}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-xl transition-all shadow-md active:scale-95"
                >
                  <WhatsAppIcon className="w-4 h-4 text-white" />
                  <span>Verify on WhatsApp</span>
                </a>
              </div>
            </div>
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
