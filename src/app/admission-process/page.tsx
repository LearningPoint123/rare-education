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
  FileText,
  CheckCircle2,
  PhoneCall,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Plane,
  Building2,
  FileCheck2,
  HelpCircle,
  AlertCircle,
  Calendar,
  Download,
  CreditCard,
  UserCheck,
  Check,
} from "lucide-react";

export const metadata: Metadata = {
  title: "MBBS Abroad Admission Process 2026–27",
  description:
    "Step-by-step admission roadmap for MBBS abroad in Uzbekistan, Mongolia, and the Philippines. Provisional letters, documents required, and embassy visa timelines.",
  keywords: [
    "MBBS abroad admission process 2026",
    "Step by step MBBS admission process",
    "Documents required for MBBS abroad",
    "Uzbekistan medical college admission process",
    "NEET score required for MBBS abroad",
    "MBBS abroad student visa process",
    "Ministry invitation letter MBBS",
  ],
  alternates: {
    canonical: "https://rareeducation.com/admission-process",
  },
  openGraph: {
    title: "MBBS Abroad Admission Process 2026-27 | Step-by-Step Guide",
    description:
      "Detailed step-by-step roadmap from counseling to campus hostel arrival. Direct university contractor letters in 48-72 hours. Zero middlemen fees.",
    url: "https://rareeducation.com/admission-process",
    siteName: "Rare Education",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "MBBS Abroad Admission Process 2026-27 | Rare Education",
    description:
      "Official 7-step guide to applying for a government medical seat abroad with Rare Education and end-to-end visa assistance.",
  },
};

const ADMISSION_STEPS = [
  {
    step: "01",
    title: "Free Counseling & University Selection",
    time: "Day 1",
    badge: "INITIAL COUNSELING",
    description:
      "Our Senior Abroad Medical Advisors assess your NEET qualifying percentile, 12th PCB marks, annual budget, and future career preferences to match you with the best government medical university.",
    deliverable: "Personalized University Eligibility & Transparent Fee Breakdown Sheet",
  },
  {
    step: "02",
    title: "Document Submission & Eligibility Verification",
    time: "Day 1 - 2",
    badge: "DOCUMENT AUDIT",
    description:
      "Submit scanned copies of your 10th and 12th marksheets (minimum 50% in PCB), NEET scorecard, and passport. Our compliance team verifies documents as per National Medical Commission (NMC) 2021 criteria.",
    deliverable: "NMC Eligibility Clearance & Verified Admission Dossier",
  },
  {
    step: "03",
    title: "Official Provisional Admission Letter",
    time: "Day 3 - 4 (Within 48-72 Hrs)",
    badge: "DIRECT CONTRACTOR LETTER",
    description:
      "Because Rare Education is the official university contractor, the university rectorate issues your official Provisional Admission Letter in your name confirming your reserved government medical seat.",
    deliverable: "Official University Rectorate Stamped Admission Letter",
  },
  {
    step: "04",
    title: "Ministry Telex Invitation Letter",
    time: "Day 7 - 15",
    badge: "GOVERNMENT APPROVAL",
    description:
      "The university registers your dossier with the host country's Ministry of Higher Education and Ministry of Foreign Affairs (MFA) to generate your official electronic Student Telex Invitation Code.",
    deliverable: "Official MFA Telex Invitation Code for Visa Stamping",
  },
  {
    step: "05",
    title: "MEA Apostille & Notarized Translation",
    time: "Day 15 - 20",
    badge: "LEGALIZATION",
    description:
      "We handle document apostille verification from the Ministry of External Affairs (MEA), Government of India, along with authorized Russian/Uzbek translations and standard medical fitness checkups.",
    deliverable: "MEA Apostilled Marksheets, Medical Reports & Translated Dossier",
  },
  {
    step: "06",
    title: "Embassy Student Visa Stamping",
    time: "Day 20 - 28",
    badge: "100% VISA SUCCESS",
    description:
      "Your documents and official Telex invitation are submitted to the Embassy in Delhi/Kolkata. Rare Education maintains a 100% student visa issuance record with zero embassy rejections.",
    deliverable: "Official Student Study Visa Stamped in Passport",
  },
  {
    step: "07",
    title: "Pre-Departure Briefing & Group Flight Escort",
    time: "Final Stage",
    badge: "CAMPUS WELCOME",
    description:
      "Students attend pre-departure orientation, receive international forex debit cards, and board group flights accompanied by a Rare Education manager. On arrival, private AC buses escort you to the campus hostel.",
    deliverable: "Hostel Room Allotment, Indian Mess Registration & SIM Card Activation",
  },
];

const REQUIRED_DOCUMENTS = [
  {
    title: "10th & 12th Marksheets",
    note: "Original + 5 notarized photocopies (minimum 50% in PCB for General, 40% for Reserved).",
  },
  {
    title: "NEET-UG Scorecard",
    note: "Qualified score required. As per NMC, NEET scores are valid for 3 years for studying MBBS abroad.",
  },
  {
    title: "Valid Indian Passport",
    note: "Must have at least 18 months validity remaining and at least 3-4 blank visa pages.",
  },
  {
    title: "10 Passport Size Photographs",
    note: "Matte finish with pure white background, 3.5cm x 4.5cm, 80% face visibility.",
  },
  {
    title: "Medical Fitness Certificate & HIV Report",
    note: "Certified by a registered MBBS practitioner, along with negative HIV and Hepatitis B/C test reports.",
  },
  {
    title: "Birth Certificate & Aadhar Card",
    note: "Government issued identity verification proof for MEA apostille and embassy submission.",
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

export default async function AdmissionProcessPage() {
  const settings = await getSiteSettings();

  const logoUrl = settings?.logoUrl || "/images/logo/main-logo.webp";
  const whatsappClean = settings?.socialLinks?.whatsapp
    ? `https://wa.me/${settings.socialLinks.whatsapp.replace(/[^0-9]/g, "")}`
    : "https://wa.me/919667644116";
  const socialLinks = settings?.socialLinks || {
    whatsapp: "+919667644116",
    facebook: "https://facebook.com/rareeducation",
    instagram: "https://instagram.com/rareeducation",
    youtube: "https://youtube.com/@rareeducation",
    linkedin: "https://linkedin.com/company/rareeducation",
    twitter: "https://x.com/rareeducation",
  };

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
            "name": "Admission Process",
            "item": "https://rareeducation.com/admission-process",
          },
        ],
      },
      {
        "@type": "HowTo",
        "name": "How to Apply for MBBS Abroad (Step-by-Step Admission Process)",
        "description":
          "A comprehensive 7-step guide to applying for MBBS abroad seats in government medical universities through Rare Education.",
        "step": ADMISSION_STEPS.map((s) => ({
          "@type": "HowToStep",
          "name": s.title,
          "text": s.description,
        })),
      },
      {
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "How long does it take to receive the official university admission letter?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text":
                "Through Rare Education's direct contractor desk, provisional admission letters are issued directly by the university rectorate within 48 to 72 hours of document submission.",
            },
          },
          {
            "@type": "Question",
            "name": "Is NEET compulsory for studying MBBS abroad?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text":
                "Yes. As per National Medical Commission (NMC) regulations, NEET qualification is mandatory for any Indian citizen planning to pursue MBBS abroad. The NEET score is valid for 3 years.",
            },
          },
          {
            "@type": "Question",
            "name": "Can MBBS tuition fees be paid in yearly installments?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text":
                "Yes, partner universities allow tuition fees to be deposited on a per-semester or yearly basis directly into the official university bank account.",
            },
          },
        ],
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
        <div className="bg-[#00152e] border-b border-white/10 py-2">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex items-center space-x-2 text-xs text-white/70">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#ffdf00] font-semibold">Admission Process</span>
          </div>
        </div>

        {/* Hero Section */}
        <section className="bg-[#00152e] text-white py-14 sm:py-20 relative overflow-hidden">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#ffdf00]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 relative z-10">
            <div className="max-w-3xl space-y-4">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#ffdf00]/15 border border-[#ffdf00]/30 text-[#ffdf00] text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                <span>FALL 2026-27 DIRECT ADMISSION ROADMAP</span>
              </div>

              <h1
                className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-white leading-tight font-tiempos"
                style={{ fontFamily: '"Newsreader", serif' }}
              >
                Step-by-Step MBBS Abroad Admission Process 2026-27
              </h1>

              <p className="text-white/80 text-sm sm:text-base leading-relaxed">
                Securing an official government medical seat abroad should be transparent, stress-free, and fast. With Rare Education&apos;s direct university contractor status, official provisional admission letters are issued within 48 to 72 hours.
              </p>

              {/* Fast Timeline Highlights */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-[#ffdf00]">48-72 Hrs</div>
                  <div className="text-[11px] text-white/70 mt-0.5">Admission Letter</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-emerald-400">100%</div>
                  <div className="text-[11px] text-white/70 mt-0.5">Visa Stamping Record</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-cyan-300">₹0</div>
                  <div className="text-[11px] text-white/70 mt-0.5">Sub-Agent Markup</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-[#ffdf00]">365 Days</div>
                  <div className="text-[11px] text-white/70 mt-0.5">Campus Coordinator</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7-Step Step-by-Step Detailed Roadmap */}
        <section className="py-14 sm:py-20 bg-white">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                OFFICIAL APPLICATION TIMELINE
              </span>
              <h2 className="font-tiempos font-medium text-2xl sm:text-3xl md:text-4xl text-[#002147] mt-3 leading-tight">
                Your 7-Step Journey to Medical College
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2 font-dm-sans">
                Every stage handled with military precision by our dedicated overseas documentation department.
              </p>
            </div>

            <div className="space-y-6 sm:space-y-8 max-w-4xl mx-auto">
              {ADMISSION_STEPS.map((s, index) => (
                <div
                  key={s.step}
                  className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 sm:p-7 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row items-start gap-5 relative overflow-hidden group hover:border-[#002147]/40"
                >
                  {/* Big Number Pill */}
                  <div className="w-14 h-14 rounded-2xl bg-[#002147] text-[#ffdf00] font-bold text-xl flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform">
                    {s.step}
                  </div>

                  {/* Content */}
                  <div className="flex-1 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                          {s.badge}
                        </span>
                        <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span>{s.time}</span>
                        </span>
                      </div>
                    </div>

                    <h3 className="text-lg sm:text-xl font-bold text-slate-900 font-tiempos leading-snug">
                      {s.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-dm-sans">
                      {s.description}
                    </p>

                    <div className="pt-2 text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Deliverable: {s.deliverable}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Required Documents Checklist */}
        <section className="py-14 sm:py-20 bg-[#F8FAFC] border-y border-slate-200">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                PREPARATION CHECKLIST
              </span>
              <h2 className="font-tiempos font-medium text-2xl sm:text-3xl text-[#002147] mt-3 leading-tight">
                Essential Documents Required for Admission
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2 font-dm-sans">
                Keep scanned PDF copies of these documents ready for prompt submission.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {REQUIRED_DOCUMENTS.map((doc, idx) => (
                <div
                  key={idx}
                  className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-2 hover:border-[#002147]/40 transition-all"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-sm">
                    {idx + 1}
                  </div>
                  <h4 className="text-base font-bold text-slate-900 font-tiempos">
                    {doc.title}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-dm-sans">
                    {doc.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Intake Schedule & Deadlines */}
        <section className="py-14 sm:py-18 bg-white">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
            <div className="p-8 sm:p-10 rounded-2xl bg-[#002147] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
              <div className="space-y-2 text-center md:text-left">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#ffdf00] bg-[#ffdf00]/10 px-3 py-1 rounded-full border border-[#ffdf00]/20 inline-block">
                  INTAKE SCHEDULE
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold text-white font-tiempos">
                  Fall 2026-27 Intake Admissions Closing Soon
                </h3>
                <p className="text-xs sm:text-sm text-white/75 max-w-xl font-dm-sans">
                  Government quota seats are allocated on a strictly first-come, first-served basis. Apply now to secure your confirmed hostel room and direct university tuition rate.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
                <Link
                  href="/contact"
                  className="px-5 py-3 bg-[#ffdf00] hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95"
                >
                  Apply Online Now
                </Link>
                <a
                  href={whatsappClean}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95"
                >
                  <WhatsAppIcon className="w-4 h-4 text-white" />
                  <span>Ask Admission Desk</span>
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
        companyTitle={settings?.siteName}
        officeAddress={settings?.address}
        contactPhone={settings?.contactPhone}
        contactEmail={settings?.contactEmail}
      />
    </div>
  );
}
