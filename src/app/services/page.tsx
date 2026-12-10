import type { Metadata } from "next";
import Link from "next/link";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import { cacheLife, cacheTag } from "next/cache";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  Compass,
  CreditCard,
  FileCheck2,
  GraduationCap,
  HeartHandshake,
  Home,
  PhoneCall,
  Plane,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Utensils,
} from "lucide-react";

export const metadata: Metadata = {
  title: "MBBS Abroad Student Services | Counselling & Visa",
  description:
    "End-to-end MBBS abroad student services: counselling, university admission letters, MEA apostille, visa filing, flight escort, hostels & campus support.",
  alternates: { canonical: "/services" },
  openGraph: {
    title: "MBBS Abroad Student Services | Rare Education",
    description:
      "University counselling, admission letters, MEA apostille, visa processing & on-campus student care.",
    url: "/services",
    type: "website",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "MBBS Abroad Student Services | Rare Education",
    description: "Complete student support from NEET counselling to campus graduation.",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
};

async function getSiteSettings() {
  "use cache";
  cacheLife({ revalidate: 30, expire: 300 });
  cacheTag("site-settings");
  try {
    await dbConnect();
    const settings = await SiteSetting.findOne().lean();
    return settings ? JSON.parse(JSON.stringify(settings)) : null;
  } catch {
    return null;
  }
}

const CORE_SERVICES = [
  {
    icon: "Compass",
    badge: "Stage 01",
    title: "Personalised Career & University Counselling",
    desc: "One-on-one evaluation of Class 12 PCB marks, NEET status, family budget, and long-term licensing goals across Uzbekistan, Mongolia, and the Philippines.",
    points: [
      "Transparent university comparison with official brochures",
      "NMC FMGL (2021) compliance review before paying any fees",
      "Written 5–6 year total budget & fee schedule guidance",
    ],
  },
  {
    icon: "FileCheck2",
    badge: "Stage 02",
    title: "Admission Letter, Translation & MEA Apostille",
    desc: "Structured verification and submission of academic certificates, passport copies, medical fitness forms and official university admission applications.",
    points: [
      "Direct university offer & invitation letter tracking",
      "MEA Apostille & Embassy attestation guidance",
      "Zero hidden paperwork surprises for parents",
    ],
  },
  {
    icon: "Plane",
    badge: "Stage 03",
    title: "Embassy Student Visa, Forex & Flight Escort",
    desc: "Complete student visa filing assistance, health insurance preparation, education loan documentation support, and coordinated group flight departures.",
    points: [
      "Embassy visa filing & interview preparation",
      "Forex card & official university fee remittance guidance",
      "Coordinated airport reception in destination cities",
    ],
  },
  {
    icon: "Building2",
    badge: "Stage 04",
    title: "Hostel Allotment & Indian Food Guidance",
    desc: "Smooth campus onboarding including university enrolment, local residence registration, hostel room allotment, SIM card setup, and Indian mess orientation.",
    points: [
      "Separate boys & girls hostel orientation",
      "North & South Indian food / self-cooking guidance",
      "Biometric safety & emergency contact onboarding",
    ],
  },
  {
    icon: "HeartHandshake",
    badge: "Stage 05",
    title: "On-Ground Local Coordinator & Parent Updates",
    desc: "Dedicated support throughout the academic journey across our 3 partner countries and 8 partner universities—keeping parents informed every semester.",
    points: [
      "Local coordinators for administrative & visa renewals",
      "Medical insurance & emergency support guidance",
      "Regular academic & student welfare communication",
    ],
  },
  {
    icon: "Stethoscope",
    badge: "Stage 06",
    title: "Clinical Rotations & NExT / FMGE Roadmap",
    desc: "Guidance on maximizing hospital clinical exposure, local patient-communication basics, and structured preparation timelines for NExT, FMGE, or USMLE.",
    points: [
      "Early licensing exam preparation orientation",
      "Internship & graduation document apostille support",
      "Post-graduation pathway counselling",
    ],
  },
];

export default async function ServicesPage() {
  const settings = await getSiteSettings();
  const logoUrl = settings?.logoUrl || "/images/logo/main-logo.webp";
  const whatsappClean = (settings?.socialLinks?.whatsapp || settings?.contactPhone || "917717782184").replace(/[^0-9]/g, "");

  return (
    <div className="min-h-screen bg-white text-slate-900 font-dm-sans">
      <SiteHeader logoUrl={logoUrl} />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="bg-[#f8fafc] border-b border-slate-200 py-3">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex items-center text-xs sm:text-sm text-slate-600">
          <Link href="/" className="hover:text-[#002147] flex items-center gap-1">
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 mx-2 text-slate-400" />
          <span className="font-semibold text-[#002147]">Student Services</span>
        </div>
      </nav>

      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-[#041226] via-[#002147] to-[#13469c] text-white py-14 sm:py-20">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-5">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-amber-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>End-to-End Student Care • RARE GLOBAL</span>
          </span>
          <h1 className="font-tiempos text-3xl sm:text-5xl font-medium text-white max-w-3xl leading-tight">
            Comprehensive MBBS Abroad Services from Counselling to Convocation
          </h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            Whether you are exploring Uzbekistan, Mongolia, or the Philippines, our team supports
            students and parents with transparent documentation, visa processing, hostel onboarding,
            and ongoing academic care.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/contact"
              className="px-6 py-3 rounded-full bg-[#ffdf00] hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-bold shadow-lg inline-flex items-center gap-2 transition-colors"
            >
              <span>Book Free Counselling</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/admission-process"
              className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              View Admission Process
            </Link>
          </div>
        </div>
      </section>

      {/* 6 Core Services Grid */}
      <section className="py-14 sm:py-20 bg-[#f8fafc]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-10">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
              What We Deliver
            </span>
            <h2 className="heading-tiempos-h2-dark mt-1">
              6-Stage Student Support Lifecycle
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Every service is structured for clarity, parent peace of mind, and full regulatory
              transparency.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CORE_SERVICES.map((srv) => (
              <div
                key={srv.title}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-11 h-11 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-[#002147]">
                      {srv.icon === "Compass" && <Compass className="w-5 h-5" />}
                      {srv.icon === "FileCheck2" && <FileCheck2 className="w-5 h-5" />}
                      {srv.icon === "Plane" && <Plane className="w-5 h-5" />}
                      {srv.icon === "Building2" && <Building2 className="w-5 h-5" />}
                      {srv.icon === "HeartHandshake" && <HeartHandshake className="w-5 h-5" />}
                      {srv.icon === "Stethoscope" && <Stethoscope className="w-5 h-5" />}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold">
                      {srv.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#0d2139]">{srv.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{srv.desc}</p>
                </div>

                <ul className="space-y-2 pt-3 border-t border-slate-100 text-xs text-slate-700">
                  {srv.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-14 bg-white border-t border-slate-200">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6">
          <div className="bg-[#002147] text-white rounded-3xl p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-xl">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-tiempos text-2xl sm:text-3xl font-medium text-white">
                Need Personalized Guidance for 2026–27 Admissions?
              </h2>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                Speak directly with our counselling team for university fee sheets, eligibility
                verification, and document checklists.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(
                  "Hello RARE GLOBAL, I want details about your MBBS abroad student services."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>WhatsApp Advisor</span>
              </a>
              <Link
                href="/contact"
                className="px-5 py-3 rounded-full bg-white hover:bg-slate-100 text-[#002147] text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Contact Us</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <HomeFooter logoUrl={logoUrl} />
    </div>
  );
}
