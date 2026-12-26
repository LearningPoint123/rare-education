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
  GraduationCap,
  Users,
  Utensils,
  CheckCircle2,
  XCircle,
  FileCheck2,
  PhoneCall,
  Clock,
  Sparkles,
  ArrowRight,
  HeartHandshake,
  Check,
  Building2,
  Globe2,
  Stethoscope,
  Plane,
  Home,
  AlertTriangle,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Why Choose Us | Official MBBS Contractor",
  description:
    "Discover why 5,000+ Indian students choose Rare Education for MBBS abroad: NMC 2021 compliant colleges, transparent fees, Indian mess & 24/7 campus support.",
  keywords: [
    "Why choose Rare Education",
    "Rare Education reviews",
    "Best MBBS abroad consultant",
    "Official university contractor MBBS",
    "NMC compliant MBBS universities",
    "Indian mess MBBS abroad",
    "Direct admission in Uzbekistan medical colleges",
    "Zero hidden fees MBBS abroad",
  ],
  alternates: {
    canonical: "https://rareeducation.com/why-choose-us",
  },
  openGraph: {
    title: "Why Choose Rare Education | Official MBBS Contractor",
    description:
      "Official university contractor status, 100% NMC 2021 compliance, on-campus Indian coordinators, authentic Indian mess, and zero hidden agent markups.",
    url: "https://rareeducation.com/why-choose-us",
    siteName: "Rare Education",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/images/about-rare-education.webp",
        width: 1200,
        height: 630,
        alt: "Why Choose Rare Education for MBBS Abroad",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Why Choose Rare Education | Official MBBS Contractor",
    description:
      "Official university contractor for Indian medical aspirants. NMC compliant universities, Indian mess & 24/7 on-campus coordinators.",
    images: ["/images/about-rare-education.webp"],
  },
};

const PILLARS = [
  {
    icon: ShieldCheck,
    tag: "ZERO MIDDLEMEN",
    title: "Official Authorized University Contractor",
    description:
      "Unlike local admission agents who operate as sub-agents with hefty hidden markups, Rare Education holds direct bilateral contractor agreements with university rectorates. Tuition fees are deposited directly to official university bank accounts with government receipts.",
    color: "blue",
  },
  {
    icon: Award,
    tag: "NMC 2021 COMPLIANT",
    title: "100% NMC Gazette & FMGL Regulatory Guarantee",
    description:
      "Every single partner university curriculum is vetted to strictly satisfy the National Medical Commission (NMC) 2021 guidelines: 54 months minimum academic course + 12 months clinical internship in the same teaching hospital, conducted 100% in English medium.",
    color: "emerald",
  },
  {
    icon: Users,
    tag: "24x7 CAMPUS SUPPORT",
    title: "Full-Time On-Campus Indian Coordinators",
    description:
      "We maintain permanent offices with full-time Indian coordinators and hostel wardens in Tashkent, Samarkand, Bukhara, Almaty, and Osh. From SIM card activation and forex assistance to medical emergencies, our team is physically present on campus 24 hours a day.",
    color: "amber",
  },
  {
    icon: Utensils,
    tag: "HOMELY MESS",
    title: "Authentic Indian Food Mess with Native Indian Chefs",
    description:
      "We operate dedicated in-house Indian dining facilities serving fresh, hygienic North & South Indian meals daily. Separate cooking areas for pure vegetarian and non-vegetarian food ensure students get the nutrition and taste of home throughout their 6 years.",
    color: "rose",
  },
  {
    icon: Stethoscope,
    tag: "LICENSING SUCCESS",
    title: "Integrated NExT / FMGE & USMLE Coaching from Year 1",
    description:
      "Academic success is our top priority. We provide integrated clinical lecture modules, question banks, and mock test series prepared by premier Indian medical coaching faculties, ensuring students clear the Indian licensing exam on their very first attempt.",
    color: "indigo",
  },
  {
    icon: FileCheck2,
    tag: "VISA ASSISTANCE",
    title: "Streamlined Ministry Telex Invitation & Visa Stamping",
    description:
      "Through our direct contractor channel, admission letters and Ministry of Foreign Affairs (MFA) Telex invitations are processed promptly with complete embassy document verification and visa filing support.",
    color: "teal",
  },
  {
    icon: Home,
    tag: "SAFE ACCOMMODATION",
    title: "Separate Heated Hostels for Boys & Girls",
    description:
      "Safety is non-negotiable. Our hostels feature central heating for cold winter months, high-speed Wi-Fi, biometric turnstiles, 24/7 CCTV surveillance, and dedicated female wardens for the girls' wings.",
    color: "cyan",
  },
  {
    icon: Plane,
    tag: "END-TO-END ESCORT",
    title: "Complete Pre-Departure Briefing & Group Flights",
    description:
      "We arrange group flights from Delhi, Mumbai, and Kolkata with an experienced Rare Education team escort travelling on the same flight. Students are welcomed at the destination airport with private AC coaches directly to the campus hostel.",
    color: "purple",
  },
  {
    icon: HeartHandshake,
    tag: "PARENT PEACE OF MIND",
    title: "Direct Parent Portal & Academic Tracking",
    description:
      "We bridge the distance between parents and their children. Parents receive periodic reports on classroom attendance, semester exam scores, and direct WhatsApp connectivity with campus coordinators.",
    color: "blue",
  },
  {
    icon: GraduationCap,
    tag: "5000+ ALUMNI",
    title: "Proven Legacy of 5,000+ Practicing Indian Doctors",
    description:
      "Founded by Dr. Rekib Uddin, Rare Education has guided over 5,000 Indian students who are now successful doctors, surgeons, and healthcare leaders working in top hospitals across India and worldwide.",
    color: "emerald",
  },
];

const COMPARISON_ROWS = [
  {
    feature: "Contractor Status",
    rare: "Direct Official Contractor Agreement signed with University Rector",
    others: "Third-party or sub-agent with no official standing",
  },
  {
    feature: "Tuition Fee Payment",
    rare: "Direct deposit to official university bank account with official receipt",
    others: "Cash collected in private bank accounts with hidden markups",
  },
  {
    feature: "NMC 2021 Gazette Verification",
    rare: "100% Legally verified (54 mo course + 12 mo internship in same hospital)",
    others: "Vague assurances, risky bilingual courses, or incomplete internships",
  },
  {
    feature: "On-Ground Campus Presence",
    rare: "Permanent Indian offices & coordinators stationed on-site 365 days",
    others: "Agent disappears immediately after flight landing at foreign airport",
  },
  {
    feature: "Indian Food & Dining",
    rare: "In-house Indian mess with Indian chefs & separate veg/non-veg prep",
    others: "Students left to self-cook or eat cold local fast food",
  },
  {
    feature: "Hostel Security & Management",
    rare: "Dedicated Indian managed hostels, biometric entry, CCTV, separate wings",
    others: "Unregulated private rental flats with no security or heating assurance",
  },
  {
    feature: "Medical Licensing (NExT / FMGE)",
    rare: "Integrated online & offline clinical coaching from 1st year",
    others: "Zero academic assistance after admission",
  },
  {
    feature: "Emergency Medical & Family Support",
    rare: "24/7 dedicated local emergency response & Indian coordinator escort",
    others: "No local assistance available in medical or passport emergencies",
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

export default async function WhyChooseUsPage() {
  const settings = await getSiteSettings();

  const logoUrl = settings?.logoUrl || "/images/logo/main-logo.webp";
  const siteName = settings?.siteName || DEFAULT_SITE_NAME;
  const officeAddress = settings?.address || DEFAULT_OFFICE_ADDRESS;
  const contactPhone = settings?.contactPhone || DEFAULT_CONTACT_PHONE;
  const contactPhoneHref = formatTelHref(contactPhone);
  const contactEmail = settings?.contactEmail || DEFAULT_CONTACT_EMAIL;
  const socialLinks = settings?.socialLinks || DEFAULT_SOCIAL_LINKS;
  const whatsappClean = formatWhatsAppUrl(socialLinks.whatsapp || contactPhone);

  // JSON-LD Schema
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
            "name": "Why Choose Us",
            "item": "https://rareeducation.com/why-choose-us",
          },
        ],
      },
      {
        "@type": "WebPage",
        "name": "Why Choose Rare Education for MBBS Abroad",
        "description":
          "10 pillars of trust that make Rare Education the authorized choice for Indian students pursuing government medical seats abroad.",
        "url": "https://rareeducation.com/why-choose-us",
      },
      {
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "What does an Official University Contractor mean?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text":
                "An Official University Contractor holds direct bilateral authorization from the university rector to admit international students. There are zero middlemen markups, and all tuition fees are deposited directly to official university bank accounts.",
            },
          },
          {
            "@type": "Question",
            "name": "Are Rare Education partner universities NMC 2021 Gazette compliant?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text":
                "Yes. Every university strictly follows the 54-month academic course + 12-month clinical internship in the same teaching hospital, conducted 100% in English medium as mandated by the National Medical Commission (NMC).",
            },
          },
          {
            "@type": "Question",
            "name": "Is Indian food available in hostels abroad?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text":
                "Yes, Rare Education operates dedicated in-house Indian messes with native Indian cooks, preparing authentic North & South Indian meals with separate vegetarian and non-vegetarian facilities.",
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
        <nav aria-label="Breadcrumb" className="w-full bg-white border-b border-slate-200 py-2">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex items-center space-x-2 text-xs sm:text-sm text-slate-500">
            <Link href="/" className="hover:text-[#002147] transition-colors">
              Home
            </Link>
            <span className="text-slate-300">/</span>
            <span className="text-[#002147] font-semibold">Why Choose Us</span>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="bg-[#00152e] text-white py-14 sm:py-20 relative overflow-hidden">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#ffdf00]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 relative z-10">
            <div className="max-w-3xl space-y-4">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#ffdf00]/15 border border-[#ffdf00]/30 text-[#ffdf00] text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                <span>100% TRANSPARENCY &amp; ZERO HIDDEN CHARGES</span>
              </div>

              <h1
                className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-white leading-tight font-tiempos"
                style={{ fontFamily: '"Newsreader", serif' }}
              >
                Why Rare Education is the #1 Choice for MBBS Abroad
              </h1>

              <p className="text-white/80 text-sm sm:text-base leading-relaxed">
                Choosing to study medicine abroad is a 6-year commitment. For Indian parents and students, trust is everything. Discover the 10 solid pillars that make Rare Education the most dependable, official admission partner for international medical seats.
              </p>

              {/* Fast Trust Metric Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-[#ffdf00]">15+ Yrs</div>
                  <div className="text-[11px] text-white/70 mt-0.5">Industry Experience</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-emerald-400">5,000+</div>
                  <div className="text-[11px] text-white/70 mt-0.5">Graduated Doctors</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-cyan-300">100%</div>
                  <div className="text-[11px] text-white/70 mt-0.5">Visa Approval Rate</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-[#ffdf00]">24x7</div>
                  <div className="text-[11px] text-white/70 mt-0.5">On-Campus Indian Team</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 10 Core Pillars of Trust Grid */}
        <section className="py-14 sm:py-20 bg-white">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                OUR UNCOMPROMISING STANDARDS
              </span>
              <h2 className="heading-tiempos-h2-dark mt-3 font-tiempos">
                The 10 Pillars of Rare Education Excellence
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2 font-dm-sans">
                Every policy, service, and facility at Rare Education is designed with one single goal: your child&apos;s safety, comfort, and academic success.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {PILLARS.map((p, i) => {
                const IconComponent = p.icon;
                return (
                  <div
                    key={i}
                    className="p-6 sm:p-7 rounded-2xl bg-[#F8FAFC] border border-slate-200 hover:border-[#002147]/40 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-xl bg-[#002147] text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                          <IconComponent className="w-6 h-6 text-[#ffdf00]" />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                          {p.tag}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-slate-900 leading-snug font-tiempos">
                        {p.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-dm-sans">
                        {p.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-200/80 flex items-center text-xs font-bold text-[#002147] group-hover:text-blue-600 transition-colors">
                      <Check className="w-4 h-4 text-emerald-600 mr-1.5" />
                      <span>Guaranteed in writing</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Contractor vs Typical Agent Comparison Table */}
        <section className="py-14 sm:py-20 bg-[#F8FAFC] border-y border-slate-200">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                TRANSPARENCY AUDIT
              </span>
              <h2 className="heading-tiempos-h2-dark mt-3 font-tiempos">
                Rare Education (Official Contractor) VS Typical Agents
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2 font-dm-sans">
                Know the crucial differences before entrusting your medical career to an unverified local mediator.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#002147] text-white text-xs sm:text-sm uppercase tracking-wider">
                      <th className="p-4 sm:p-5 font-bold w-1/4">Key Consideration</th>
                      <th className="p-4 sm:p-5 font-bold w-3/8 bg-blue-900/60 border-x border-white/10 text-[#ffdf00]">
                        Rare Education (Official Contractor)
                      </th>
                      <th className="p-4 sm:p-5 font-bold w-3/8 text-white/80">
                        Typical Local Commission Agents
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                    {COMPARISON_ROWS.map((row, index) => (
                      <tr key={index} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-4 sm:p-5 font-bold text-slate-900 bg-slate-50/50">
                          {row.feature}
                        </td>
                        <td className="p-4 sm:p-5 bg-blue-50/30 border-x border-slate-200 text-slate-900">
                          <div className="flex items-start space-x-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span className="font-semibold text-emerald-950">{row.rare}</span>
                          </div>
                        </td>
                        <td className="p-4 sm:p-5 text-slate-600">
                          <div className="flex items-start space-x-2">
                            <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                            <span>{row.others}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* 6-Year Student Journey Roadmap */}
        <section className="py-14 sm:py-20 bg-white">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                COMPLETE 6-YEAR HANDHOLDING
              </span>
              <h2 className="heading-tiempos-h2-dark mt-3 font-tiempos">
                Our Relationship Doesn&apos;t End at the Airport
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2 font-dm-sans">
                Most consultancies abandon students once they land abroad. Rare Education stays with you from Day 1 to Convocation Day.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-bold text-sm flex items-center justify-center">
                  1
                </div>
                <h4 className="text-base font-bold text-slate-900 font-tiempos">Pre-Departure &amp; Arrival</h4>
                <p className="text-xs text-slate-600 leading-relaxed font-dm-sans">
                  NEET counseling, MEA apostille, visa stamping, flight escort, airport reception, sim card setup, and hostel room allotment.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white font-bold text-sm flex items-center justify-center">
                  2
                </div>
                <h4 className="text-base font-bold text-slate-900 font-tiempos">Years 1 &amp; 2 (Pre-Clinical)</h4>
                <p className="text-xs text-slate-600 leading-relaxed font-dm-sans">
                  Indian mess dining, anatomy dissection lab adaptation, basic medical sciences, and foundation NExT / USMLE coaching.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-amber-600 text-white font-bold text-sm flex items-center justify-center">
                  3
                </div>
                <h4 className="text-base font-bold text-slate-900 font-tiempos">Years 3 to 5 (Clinical)</h4>
                <p className="text-xs text-slate-600 leading-relaxed font-dm-sans">
                  Hospital bedside patient exposure in cardiology, surgery, pediatrics, and intensive licensing mock test series.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-purple-600 text-white font-bold text-sm flex items-center justify-center">
                  4
                </div>
                <h4 className="text-base font-bold text-slate-900 font-tiempos">Year 6 &amp; Convocation</h4>
                <p className="text-xs text-slate-600 leading-relaxed font-dm-sans">
                  Full 12-month clinical internship, degree apostille, graduation ceremony, and Indian medical council registration guidance.
                </p>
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
                  START YOUR ADMISSION TODAY
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold text-white font-tiempos">
                  Book a Free 1-on-1 Counseling Session
                </h3>
                <p className="text-xs sm:text-sm text-white/75 max-w-xl font-dm-sans">
                  Speak directly with an authorized counselor. Get exact university fee quotes, hostel video tours, and eligibility analysis.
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
                  <span>WhatsApp Admission Desk</span>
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
