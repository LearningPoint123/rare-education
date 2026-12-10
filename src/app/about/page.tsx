import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import CountryDestination from "@/models/CountryDestination";
import University from "@/models/University";
import { cacheLife, cacheTag } from "next/cache";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import {
  Award,
  ShieldCheck,
  Globe,
  Building2,
  Users,
  CheckCircle2,
  ArrowRight,
  HeartHandshake,
  Home,
  GraduationCap,
  Plane,
  BookOpen,
  Sparkles,
  Compass,
  Stethoscope,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About Us | Official MBBS Abroad Partner",
  description:
    "Learn about Rare Education Consultancy Pvt Ltd — our journey, mission, medical admission counsellors, and direct partnerships across Uzbekistan, Mongolia & Philippines.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Rare Education | Official MBBS Abroad Partner",
    description:
      "Our journey, leadership team, and direct university partnerships across Uzbekistan, Mongolia, and the Philippines.",
    url: "/about",
    type: "website",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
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

async function getFooterData() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("footer-data");
  try {
    await dbConnect();
    const [destinations, universities] = await Promise.all([
      CountryDestination.find({ isActive: true }).sort({ displayOrder: 1, country: 1 }).lean(),
      University.find({ isActive: { $ne: false } }).sort({ displayOrder: 1, name: 1 }).lean(),
    ]);
    return {
      destinations: JSON.parse(JSON.stringify(destinations)),
      universities: JSON.parse(JSON.stringify(universities)),
    };
  } catch {
    return { destinations: [], universities: [] };
  }
}

const JOURNEY_CHAPTERS = [
  {
    chapter: "Chapter 1",
    index: "1 of 4",
    period: "Foundation & Vision",
    title: "The Journey Begins",
    description:
      "Rare Education was founded with a clear mission: to make ethical, transparent, and affordable global medical education accessible to Indian NEET aspirants. Starting with personalized student mentorship, we focused on eliminating hidden broker commissions and guiding families with verified facts.",
  },
  {
    chapter: "Chapter 2",
    index: "2 of 4",
    period: "Direct University Ties",
    title: "Building Official Rectorate Partnerships",
    description:
      "We established direct official partnerships with premier government medical universities in Uzbekistan — including Samarkand, Tashkent, Bukhara, Andijan, and Karshi State University — streamlining direct admission letters, visa invitations, and transparent tuition schedules.",
  },
  {
    chapter: "Chapter 3",
    index: "3 of 4",
    period: "Expanding Horizons",
    title: "Multi-Country Presence & Student Welfare",
    description:
      "Expanding beyond Central Asia, Rare Education partnered with top medical institutions in Mongolia (Mongolian National University & Ikh Zasag International University) and the Philippines (AMA School of Medicine), while launching dedicated Indian messes, separate hostels, and on-ground wardens.",
  },
  {
    chapter: "Chapter 4",
    index: "4 of 4",
    period: "2024 – 2026 & Beyond",
    title: "Digital Admissions & Complete Care",
    description:
      "Today, Rare Education operates with a dedicated Student Portal, transparent fee tracking, NMC FMGL compliance guidance, and structured NExT/FMGE foundation support — standing beside every student from first counselling session to graduation.",
  },
];

const DOOR_PILLARS = [
  {
    title: "Professional Guidance",
    desc: "Our experienced medical education counsellors evaluate your NEET score, budget, and career goals to recommend the most suitable university among our 8 official partners.",
    icon: Compass,
  },
  {
    title: "Transparent Process",
    desc: "We deliver clear, written fee breakdowns with direct university fee payments — ensuring zero hidden charges and complete peace of mind for parents.",
    icon: ShieldCheck,
  },
  {
    title: "Excellent Services",
    desc: "From initial eligibility checks and official invitation letters to MEA apostille, embassy visa stamping, flights, and airport pickup — every step is handled smoothly.",
    icon: Award,
  },
  {
    title: "Bridging the Gap",
    desc: "We bridge the gap between ambitious Indian medical aspirants and globally recognized MBBS/MD programs in Uzbekistan, Mongolia, and the Philippines.",
    icon: Globe,
  },
];

const PLEDGE_ITEMS = [
  {
    title: "Successful Admissions",
    desc: "Hundreds of Indian medical aspirants guided smoothly into NMC & WHO recognized MBBS/MD programs with official university admission letters and high visa success.",
    icon: GraduationCap,
  },
  {
    title: "8 Official Partner Universities",
    desc: "Direct institutional collaborations across Uzbekistan (5 universities), Mongolia (2 universities), and the Philippines (AMA School of Medicine).",
    icon: Building2,
  },
  {
    title: "Expert Team",
    desc: "A dedicated team of doctors, senior admission advisors, visa specialists, and on-campus coordinators guiding students and parents step by step.",
    icon: Users,
  },
  {
    title: "Comprehensive Support",
    desc: "Rare Education acts as a trusted guardian throughout the 5.5–6 year medical course — supporting hostel living, Indian mess facilities, and clinical milestones.",
    icon: HeartHandshake,
  },
];

const CORE_SERVICES = [
  {
    title: "MBBS Abroad Admissions",
    badge: "3 Countries • 8 Universities",
    desc: "Complete counselling, eligibility verification, direct university application, and seat confirmation across Uzbekistan, Mongolia, and the Philippines.",
    href: "/universities",
    cta: "Explore Partner Universities",
    icon: Stethoscope,
  },
  {
    title: "Documentation, Apostille & Visa",
    badge: "End-to-End Formalities",
    desc: "Ministry invitation letters, MEA apostille legalization, embassy student visa filing, travel insurance, group flights, and airport reception.",
    href: "/admission-process",
    cta: "View Admission Process",
    icon: Plane,
  },
  {
    title: "Hostels, Indian Mess & NExT Support",
    badge: "6-Year Student Welfare",
    desc: "Safe separate boys & girls hostels, homely North & South Indian food, local Indian coordinators, and structured FMGE / NExT preparation support.",
    href: "/services",
    cta: "Explore All Services",
    icon: BookOpen,
  },
];

export default async function AboutPage() {
  const [settings, footerData] = await Promise.all([
    getSiteSettings(),
    getFooterData(),
  ]);

  const logoUrl = settings?.logoUrl || "/uploads/invoices/1795515166071-rare-logo.webp";
  const socialLinks = settings?.socialLinks || {
    whatsapp: "+917717782184",
    facebook: "https://facebook.com/rareeducation",
    instagram: "https://instagram.com/rareeducation",
    youtube: "https://youtube.com/@rareeducation",
    linkedin: "https://linkedin.com/company/rareeducation",
    twitter: "https://x.com/rareeducation",
  };
  const whatsappClean = socialLinks.whatsapp
    ? socialLinks.whatsapp.startsWith("http")
      ? socialLinks.whatsapp
      : "https://wa.me/" + socialLinks.whatsapp.replace(/[^0-9]/g, "")
    : "https://wa.me/917717782184";

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 font-dm-sans selection:bg-[#002147] selection:text-white">
      {/* 1. Site Header */}
      <SiteHeader logoUrl={logoUrl} />

      {/* 2. Page Hero Banner */}
      <section className="relative bg-[#00152e] text-white pt-12 sm:pt-16 pb-10 lg:pb-0 overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-gradient-to-r from-[#00152e] via-[#002147]/90 to-[#00152e] opacity-95 pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-blue-600/15 blur-3xl pointer-events-none" />

        <div className="relative max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Half: Breadcrumb + Hero Content */}
            <div className="lg:col-span-7 lg:pb-16">
              <nav className="flex items-center space-x-2 text-xs text-cyan-300 font-semibold mb-4">
                <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
                  <Home className="w-3.5 h-3.5" />
                  <span>Home</span>
                </Link>
                <span className="text-white/40">/</span>
                <span className="text-white">About Us</span>
              </nav>

              <div className="max-w-2xl">
                <div className="flex items-center space-x-2 mb-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#00c0f3] animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider text-[#00c0f3]">
                    About Rare Education
                  </span>
                </div>
                <h1 className="heading-tiempos-h2 font-tiempos mb-4">
                  Building Ethical, Transparent Pathways to Global Medical Degrees
                </h1>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-dm-sans">
                  Rare Education is an official university admission partner guiding Indian NEET
                  aspirants into NMC &amp; WHO recognized MBBS programs across Uzbekistan, Mongolia, and
                  the Philippines with complete transparency and on-ground student care.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-6">
                  <Link
                    href="/contact"
                    className="inline-flex items-center space-x-2 bg-[#00c0f3] hover:bg-[#00a8d6] text-[#002147] font-bold text-xs uppercase tracking-wider px-6 py-3.5 rounded-md transition-all shadow-lg active:scale-95"
                  >
                    <span>Apply Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="#our-journey"
                    className="inline-flex items-center space-x-2 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs px-5 py-3.5 rounded-md transition-all border border-white/20"
                  >
                    <span>Explore Our Journey</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Half: Cutout Visual */}
            <div className="lg:col-span-5 flex items-end justify-center lg:justify-end self-end">
              <div className="relative w-full max-w-[420px] sm:max-w-[460px] lg:max-w-[500px] flex items-end justify-center">
                <div className="absolute bottom-6 inset-x-10 h-44 bg-[#00c0f3]/15 rounded-full blur-3xl pointer-events-none" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/about-hero-visual.webp"
                  alt="Rare Education Global Medical Admissions"
                  decoding="async"
                  fetchPriority="high"
                  className="relative z-10 w-full h-auto max-h-[360px] sm:max-h-[420px] object-contain object-bottom drop-shadow-[0_14px_32px_rgba(0,0,0,0.45)]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. About Rare Education (Right After Hero with Uploaded Image) */}
      <section id="about-rare" className="bg-white py-14 sm:py-20 border-b border-slate-200/80">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-8 sm:space-y-10">
          {/* Top Section Heading: About Us */}
          <div className="text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-[#1e3e8a] text-[11px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Who We Are</span>
            </span>
            <h2 className="heading-tiempos-h2-dark font-tiempos">About Us</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Image Column */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border border-slate-200/80 bg-slate-100 aspect-[4/3]">
                <Image
                  src="/images/about-rare-education.webp"
                  alt="About Rare Education - Official MBBS Abroad Admissions"
                  fill
                  loading="lazy"
                  decoding="async"
                  className="object-cover object-center"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#00152e]/85 via-[#00152e]/30 to-transparent" />
                <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-white">
                  <span className="text-xs font-bold tracking-wide uppercase text-[#ffdf00]">
                    Rare Education
                  </span>
                  <span className="text-[11px] font-semibold bg-white/15 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-white/20">
                    Official Admission Partner
                  </span>
                </div>
              </div>
            </div>

            {/* Content Column */}
            <div className="lg:col-span-7 space-y-5">
              <h3 className="font-tiempos font-light text-2xl sm:text-3xl text-[#1e3e8a] leading-snug">
                Rare Education — Premier MBBS Abroad Consultancy
              </h3>

              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                <strong className="text-[#002147]">Rare Education</strong> is a trusted study abroad
                consultancy committed to delivering personalized guidance for Indian students
                pursuing MBBS/MD programs internationally. Led by medical professionals and
                experienced educational counsellors, we provide comprehensive end-to-end support —
                from university selection and official application processing to visa assistance,
                pre-departure orientation, and post-arrival campus care.
              </p>

              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                With direct partnerships across our{" "}
                <strong className="text-[#002147]">8 official partner universities</strong> in{" "}
                <strong className="text-[#002147]">Uzbekistan, Mongolia, and the Philippines</strong>,
                Rare Education has empowered aspiring doctors to secure transparent, NMC &amp; WHO
                recognized medical admissions without middlemen.
              </p>

              <div className="pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95"
                >
                  <span>Apply Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Our Journey (4 Chapters) */}
      <section id="our-journey" className="bg-[#f8fafc] py-14 sm:py-20 border-b border-slate-200/80">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-10">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-700">
              Our Journey
            </span>
            <h2 className="heading-tiempos-h2-dark font-tiempos">
              Our Journey of Guiding Future Doctors
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Founded with a clear vision to make world-class medical education accessible and
              transparent, Rare Education has grown chapter by chapter into a trusted direct
              admission partner across Uzbekistan, Mongolia, and the Philippines.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {JOURNEY_CHAPTERS.map((item) => (
              <div
                key={item.chapter}
                className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs hover:shadow-md hover:border-blue-200 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#002147] text-white text-[11px] font-bold uppercase tracking-wider">
                      {item.chapter}
                    </span>
                    <span className="text-xs font-bold text-slate-400">{item.index}</span>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                      {item.period}
                    </p>
                    <h3 className="font-tiempos text-xl sm:text-2xl text-[#002147] mt-1">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Rare Education, Door to Global Education (4 Pillars) */}
      <section className="bg-white py-14 sm:py-20 border-b border-slate-200/80">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-10">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-700">
              Why Families Trust Us
            </span>
            <h2 className="heading-tiempos-h2-dark font-tiempos">
              Rare Education, Door to Global Medical Education
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Here at Rare Education, we deliver strategic medical education counselling to help
              students gain entry into globally accredited government &amp; partner universities.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {DOOR_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="bg-[#f8fafc] rounded-2xl border border-slate-200 p-6 hover:bg-white hover:shadow-md hover:border-blue-200 transition-all space-y-3.5"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#002147] text-[#ffdf00] flex items-center justify-center shadow-xs">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#002147]">{pillar.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{pillar.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Pledge To Guide Future Of Global Medical Education */}
      <section className="bg-gradient-to-br from-[#00152e] via-[#002147] to-[#072a57] text-white py-14 sm:py-20">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-10">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#00c0f3]">
              Our Commitment
            </span>
            <h2 className="heading-tiempos-h2 font-tiempos">
              Pledge To Guide Future Of Global Medical Education
            </h2>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Here at Rare Education, we pledge to guide ambitious medical students with honesty,
              verified credentials, and lifelong mentorship across our partner universities.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PLEDGE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white/5 backdrop-blur-xs rounded-2xl border border-white/15 p-6 hover:bg-white/10 transition-all space-y-3.5"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#00c0f3]/15 border border-[#00c0f3]/30 text-[#00c0f3] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Expert Professionals & Founder Spotlight */}
      <section id="director" className="bg-white py-14 sm:py-20 border-b border-slate-200/80">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-2xl shadow-xl border border-slate-200 bg-white">
            {/* Founder Portrait */}
            <div className="lg:col-span-5 relative min-h-[340px] sm:min-h-[420px] lg:min-h-[480px] bg-slate-900">
              <Image
                src="/images/Rare-Education-Director.webp"
                alt="Dr. Rekib Uddin, Founder & CEO of Rare Education"
                fill
                loading="lazy"
                decoding="async"
                className="object-cover object-top"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#00152e]/85 via-transparent to-transparent lg:hidden" />
              <div className="absolute bottom-4 left-4 right-4 text-white lg:hidden">
                <h3 className="text-lg font-bold">Dr. Rekib Uddin</h3>
                <p className="text-xs text-amber-300">Founder &amp; CEO, Rare Education</p>
              </div>
            </div>

            {/* Expert Professionals Content */}
            <div className="lg:col-span-7 bg-[#f8fafc] p-6 sm:p-10 lg:p-12 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1e3e8a] text-[11px] font-bold uppercase tracking-wider">
                  <span>Expert Professionals</span>
                </span>
                <h2 className="heading-tiempos-h2-dark font-tiempos">
                  Experts At Rare Education
                </h2>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                  Led by Dr. Rekib Uddin • Founder &amp; CEO, Rare Education
                </p>

                <div className="space-y-3.5 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                  <p>
                    Rare Education is led by experienced doctors, senior academic counsellors, and
                    international visa specialists who understand every aspect of pre-admission and
                    post-arrival student life.
                  </p>
                  <p>
                    Once we understand a student&apos;s academic profile, NEET score, and family
                    budget, our team systematically guides them through shortlisting from our{" "}
                    <strong className="text-[#002147]">8 official partner universities</strong>,
                    official admission letters, MEA apostille, student visa approvals, hostel
                    allotments, and clinical hospital readiness.
                  </p>
                </div>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  {[
                    "Doctor-Led Ethical Medical Counselling",
                    "100% Direct University Admission Letters",
                    "Dedicated Visa & MEA Apostille Desk",
                    "On-Campus Indian Coordinators Abroad",
                  ].map((pt) => (
                    <li key={pt} className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white font-bold text-xs sm:text-sm shadow-md transition-all"
                >
                  <span>Get Free Counselling Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={whatsappClean}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs sm:text-sm shadow-md transition-all"
                >
                  <WhatsAppIcon className="w-4 h-4 text-white" />
                  <span>WhatsApp Desk</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Explore Our Services */}
      <section className="bg-[#f8fafc] py-14 sm:py-20">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-10">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-700">
              End-to-End Support
            </span>
            <h2 className="heading-tiempos-h2-dark font-tiempos">
              Explore Our Services
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              We offer a clear strategic roadmap and complete assistance for Indian students
              pursuing MBBS Abroad across Uzbekistan, Mongolia, and the Philippines.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CORE_SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <div
                  key={service.title}
                  className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs hover:shadow-lg hover:border-blue-200 transition-all flex flex-col justify-between space-y-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200/80 text-[#1e3e8a] flex items-center justify-center">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                        {service.badge}
                      </span>
                    </div>
                    <h3 className="font-tiempos text-xl sm:text-2xl text-[#002147]">
                      {service.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {service.desc}
                    </p>
                  </div>

                  <Link
                    href={service.href}
                    className="inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1e3e8a] font-bold text-xs transition-colors"
                  >
                    <span>{service.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. Institutional Mega Footer */}
      <HomeFooter
        socialLinks={socialLinks}
        whatsappClean={whatsappClean}
        logoUrl={logoUrl}
        companyTitle={settings?.siteName}
        officeAddress={settings?.address}
        contactPhone={settings?.contactPhone}
        contactEmail={settings?.contactEmail}
        destinations={footerData?.destinations}
        universities={footerData?.universities}
      />
    </div>
  );
}
