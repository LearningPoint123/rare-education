import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import CountryDestination from "@/models/CountryDestination";
import University from "@/models/University";
import { cacheTag } from "next/cache";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import {
  ShieldCheck,
  Award,
  GraduationCap,
  Globe2,
  Users,
  Building2,
  BookOpen,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  HeartHandshake,
  Utensils,
  Stethoscope,
  Plane,
  Home,
  Clock,
  PhoneCall,
  Check,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About Rare Education | Leading Official Contractor for MBBS Abroad Admissions",
  description:
    "Learn about Rare Education, founded by Dr. Rekib Uddin. We are the official university contractor offering 100% direct admission in NMC & WHO recognized government medical universities abroad.",
  keywords: [
    "About Rare Education",
    "Dr. Rekib Uddin",
    "Rare Education Founder",
    "MBBS Abroad Contractor",
    "Medical admissions in Uzbekistan",
    "NMC compliant MBBS universities",
    "Study MBBS abroad",
  ],
};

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

async function getFooterData() {
  "use cache";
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

export default async function AboutPage() {
  const [settings, footerData] = await Promise.all([
    getSiteSettings(),
    getFooterData(),
  ]);

  const logoUrl = settings?.logoUrl || "/images/logo/main-logo.webp";
  const socialLinks = settings?.socialLinks || {
    whatsapp: "+919707525025",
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
    : "https://wa.me/919707525025";

  const KEY_METRICS = [
    { label: "Medical Aspirants Guided", value: "5,000+", detail: "Across India & Neighboring States" },
    { label: "Government Partner Universities", value: "15+", detail: "Direct State-Contracted Institutions" },
    { label: "Authorized B2B Channel Partners", value: "500+", detail: "Pan-India Education Consultants" },
    { label: "Embassy Visa Success Rate", value: "100%", detail: "Legally Verified Government Invitations" },
  ];

  const CORE_PILLARS = [
    {
      icon: ShieldCheck,
      color: "text-blue-600 bg-blue-50 border-blue-200",
      title: "Direct University Contractor Status",
      description:
        "Unlike sub-agents or middlemen, Rare Education holds official direct bilateral contracts with top foreign ministries and medical academy rectorates. Admissions are processed directly without third-party fees.",
    },
    {
      icon: Award,
      color: "text-emerald-600 bg-emerald-50 border-emerald-200",
      title: "100% NMC 2021 Gazette Compliance",
      description:
        "Every medical university in our catalog strictly complies with the National Medical Commission (NMC) 2021 gazette guidelines — 54+ months academic course, 12 months clinical internship, and English medium instruction.",
    },
    {
      icon: Utensils,
      color: "text-amber-600 bg-amber-50 border-amber-200",
      title: "On-Ground Indian Hostels & Mess",
      description:
        "We operate dedicated safe student hostels with biometric security, separate floors for female scholars, and hygienic in-house mess kitchens providing authentic North and South Indian home-cooked meals.",
    },
    {
      icon: Stethoscope,
      color: "text-rose-600 bg-rose-50 border-rose-200",
      title: "Integrated NExT / FMGE Clinical Coaching",
      description:
        "Students receive continuous clinical mentorship and integrated NExT licensing coaching from 1st year onwards, delivered by renowned Indian doctors and clinical faculty visiting campuses regularly.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-slate-800 font-dm-sans selection:bg-[#002147] selection:text-white">
      {/* 1. Header with Integrated Oxford Menus */}
      <SiteHeader logoUrl={logoUrl} />

      {/* 2. Page Hero Banner */}
      <section className="relative bg-[#00152e] text-white py-14 sm:py-20 overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-gradient-to-r from-[#00152e] via-[#002147]/90 to-[#00152e] opacity-95 pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-blue-600/10 blur-3xl pointer-events-none" />

        <div className="relative max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center space-x-2 text-xs text-cyan-300 font-semibold mb-4">
            <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <span className="text-white/40">/</span>
            <span className="text-white">About Us</span>
          </nav>

          <div className="max-w-3xl">
            <div className="flex items-center space-x-2 mb-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00c0f3] animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#00c0f3]">
                Empowering India&apos;s Future Medical Leaders
              </span>
            </div>
            <h1 className="heading-tiempos-h2 text-3xl sm:text-4xl lg:text-5xl font-tiempos leading-tight text-white mb-4">
              Building Ethical, Transparent Pathways to Global Medical Degrees
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-dm-sans">
              Rare Education is an official university admission contractor established to guide Indian medical aspirants toward genuine, government-recognized MBBS programs abroad with zero financial opacity and complete on-ground student welfare.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-6">
              <Link
                href="/contact"
                className="inline-flex items-center space-x-2 bg-[#00c0f3] hover:bg-[#00a8d6] text-[#002147] font-bold text-xs uppercase tracking-wider px-6 py-3.5 rounded-md transition-all shadow-lg active:scale-95"
              >
                <span>Contact Admissions Desk</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="#director"
                className="inline-flex items-center space-x-2 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs px-5 py-3.5 rounded-md transition-all border border-white/20"
              >
                <span>Founder&apos;s Message</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2b. About Rare Education Section (Right After Hero) */}
      <section id="about-rare" className="bg-white py-12 sm:py-16 border-b border-slate-200/80">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Image */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border border-slate-200/80 bg-slate-100 aspect-[4/3] sm:aspect-[16/11] lg:aspect-[4/3]">
                <Image
                  src="/images/about-rare-education.jpg"
                  alt="About Rare Education - Official MBBS Abroad Admissions"
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  priority
                />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#00152e]/80 via-[#00152e]/30 to-transparent" />
                <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-white">
                  <span className="text-xs font-bold tracking-wide uppercase text-[#ffdf00]">
                    Rare Education • Rare Global
                  </span>
                  <span className="text-[11px] font-semibold bg-white/15 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-white/20">
                    Official Partner Desk
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: About Rare Content */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-[#1e3e8a] text-[11px] font-bold uppercase tracking-wider">
                <span>About Rare Education</span>
              </div>

              <h2 className="heading-tiempos-h2-dark font-tiempos">
                Trusted Official Partner for MBBS Abroad
              </h2>

              <div className="space-y-3.5 text-sm sm:text-base text-slate-700 leading-relaxed font-dm-sans">
                <p>
                  <strong className="text-[#002147]">Rare Education</strong> is a dedicated international medical admission consultancy committed to guiding Indian NEET aspirants into NMC &amp; WHO recognized partner medical universities across <strong className="text-[#002147]">Uzbekistan, Mongolia, and the Philippines</strong>.
                </p>
                <p>
                  With direct institutional tie-ups across our <strong className="text-[#002147]">8 official partner universities</strong>, we ensure 100% transparent fee schedules, official admission invitation letters, MEA apostille &amp; visa assistance, dedicated Indian hostels &amp; homely mess facilities, and continuous on-ground student support from admission through graduation.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {[
                  "Direct Official University Admissions (Zero Sub-Agents)",
                  "100% English-Medium NMC Compliant MBBS Programs",
                  "Dedicated Indian Mess & Safe Separate Hostels",
                  "End-to-End Visa, Travel & On-Campus Student Care",
                ].map((point) => (
                  <div
                    key={point}
                    className="flex items-start gap-2.5 p-3 rounded-xl bg-[#f8fafc] border border-slate-200/80 text-xs sm:text-[13px] font-semibold text-slate-800"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Milestone Stats Bar */}
      <section id="contractor" className="bg-white border-b border-slate-200 py-8 sm:py-10 shadow-2xs">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {KEY_METRICS.map((metric, idx) => (
              <div key={idx} className="border-l-2 border-[#002147] pl-4 sm:pl-5">
                <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#002147] font-tiempos">
                  {metric.value}
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-900 mt-1">
                  {metric.label}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {metric.detail}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Leadership & Founder Spotlight */}
      <section id="director" className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-2xl shadow-xl border border-slate-200 bg-white">
          {/* Portrait Column */}
          <div className="lg:col-span-5 relative min-h-[360px] sm:min-h-[420px] lg:min-h-[500px] bg-slate-900">
            <Image
              src="/images/Rare-Education-Director.webp"
              alt="Dr. Rekib Uddin, Founder & CEO of Rare Education"
              fill
              className="object-cover object-top"
              sizes="(max-width: 1024px) 100vw, 40vw"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#00152e]/80 via-transparent to-transparent lg:hidden" />
            <div className="absolute bottom-4 left-4 right-4 text-white lg:hidden">
              <h3 className="text-lg font-bold">Dr. Rekib Uddin</h3>
              <p className="text-xs text-amber-300">Founder &amp; CEO, Rare Education</p>
            </div>
          </div>

          {/* Leadership Content Column */}
          <div className="lg:col-span-7 bg-[#002147] text-white p-6 sm:p-10 lg:p-12 flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <span className="w-2 h-2 rounded-full bg-[#ffdf00]" />
                <span className="text-amber-400 font-bold text-xs uppercase tracking-widest font-dm-sans">
                  LEADERSHIP &amp; FOUNDER SPOTLIGHT
                </span>
              </div>
              <h2 className="heading-tiempos-h2 text-2xl sm:text-3xl text-white font-tiempos mb-1">
                Dr. Rekib Uddin
              </h2>
              <p className="text-xs text-amber-300 font-semibold tracking-wide uppercase font-dm-sans">
                Founder &amp; CEO, Rare Education • MBBS Abroad Counselor
              </p>

              <div className="space-y-3.5 mt-5 text-slate-200 text-sm leading-relaxed">
                <p className="italic text-slate-100 font-medium">
                  &ldquo;Our vision is to ensure the best medical education for aspiring students, so they can become healthcare leaders nationally and internationally and serve society. My aim as a Doctor is to train and develop a bright, energetic next generation of physicians.&rdquo;
                </p>
                <p>
                  Having navigated the medical education landscape firsthand, I recognized the immense challenges Indian students face — from exploitative broker markups to deceptive claims about unrecognized universities. Rare Education was established with a singular mission: to eliminate the middlemen and provide 100% direct, government-sanctioned university admissions.
                </p>
                <p>
                  Today, we take personal pride in every scholar who flies with us. From verified campus invitation letters to dedicated North and South Indian dining halls and clinical rounds in 1000+ bed state hospitals, we stand with our students throughout their six years of medical study.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-slate-300">
                <span className="font-semibold text-white block">Dr. Rekib Uddin</span>
                <span>Medical Educator &amp; Overseas Admissions Director</span>
              </div>
              <Link
                href="/contact"
                className="inline-flex items-center space-x-2 bg-[#00c0f3] hover:bg-[#00a8d6] text-[#002147] font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-md transition-colors"
              >
                <span>Book 1-on-1 Consultation</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Core Values & Pillars */}
      <section id="values" className="bg-[#f8fafc] py-12 sm:py-16 border-y border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 block mb-1">
              THE RARE EDUCATION ADVANTAGE
            </span>
            <h2 className="heading-tiempos-h2-dark text-2xl sm:text-3xl text-slate-900 font-tiempos">
              Why Indian Families Trust Rare Education
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
              We stand apart through legally binding institutional relationships, full financial transparency, and comprehensive on-campus student care.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CORE_PILLARS.map((pillar, idx) => {
              const IconComp = pillar.icon;
              return (
                <div
                  key={idx}
                  className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center border mb-5 ${pillar.color}`}>
                      <IconComp className="w-6 h-6" />
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2 font-tiempos">
                      {pillar.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-dm-sans">
                      {pillar.description}
                    </p>
                  </div>
                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center text-xs font-bold text-blue-700">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                    <span>Guaranteed Rare Education Commitment</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Global Accreditations & Recognitions */}
      <section id="accreditations" className="py-12 sm:py-16 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 block mb-1">
              GLOBAL STANDARDS &amp; ACCREDITATIONS
            </span>
            <h2 className="heading-tiempos-h2-dark text-2xl sm:text-3xl text-slate-900 font-tiempos">
              Internationally Recognized Medical Degrees
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              All partner universities affiliated with Rare Education are recognized across India, USA, UK, Europe, and the Commonwealth.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { title: "NMC (India)", desc: "Compliant with NMC 2021 Gazette Regulations" },
              { title: "WHO", desc: "Listed in World Health Organization Directory" },
              { title: "FAIMER", desc: "Foundation for Advancement of Int. Med. Education" },
              { title: "ECFMG (USA)", desc: "Eligible for USMLE Steps & American Residency" },
              { title: "WFME", desc: "World Federation for Medical Education" },
              { title: "GMC (UK)", desc: "Qualifies for PLAB & UK Clinical Practice" },
            ].map((acc, idx) => (
              <div
                key={idx}
                className="bg-[#f8fafc] border border-slate-200 p-4 rounded-xl text-center flex flex-col justify-center items-center hover:border-blue-500/50 hover:bg-white transition-all shadow-2xs"
              >
                <div className="w-10 h-10 rounded-full bg-blue-100 text-[#002147] flex items-center justify-center font-bold text-sm mb-2.5">
                  ✓
                </div>
                <h4 className="text-xs font-bold text-slate-900 mb-1">{acc.title}</h4>
                <p className="text-[10px] text-slate-500 leading-tight">{acc.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Comprehensive 6-Year Student Lifecycle Support */}
      <section className="bg-[#00152e] text-white py-12 sm:py-16 border-y border-white/10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-[#00c0f3] block mb-1">
              THE 6-YEAR STUDENT LIFECYCLE
            </span>
            <h2 className="heading-tiempos-h2 text-2xl sm:text-3xl text-white font-tiempos">
              End-to-End Assistance from First Counseling to Graduation
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-2">
              We never abandon a student after enrollment. Our on-ground teams in Tashkent, Samarkand, and Bukhara assist throughout the degree.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            {[
              {
                step: "01",
                title: "University Admission & Verification",
                desc: "Direct verification of NEET & 12th marks, issuance of official university invitation, and transparent fee breakdown.",
              },
              {
                step: "02",
                title: "MEA Apostille & Embassy Visa",
                desc: "Complete document legalization, Ministry of External Affairs apostille, and 100% student study visa stamping.",
              },
              {
                step: "03",
                title: "Airport Escort & Hostel Check-in",
                desc: "Group air travel with Rare Education coordinators, airport reception in Tashkent, and room allotment in Indian hostels.",
              },
              {
                step: "04",
                title: "Bedside Clinical & Licensing Rounds",
                desc: "Clinical hospital rotations in 1000+ bed state hospitals, continuous academic mentoring, and integrated NExT prep.",
              },
            ].map((step, idx) => (
              <div
                key={idx}
                className="bg-white/5 border border-white/10 p-5 rounded-2xl flex flex-col justify-between hover:bg-white/10 transition-colors"
              >
                <div>
                  <span className="text-2xl font-black text-[#00c0f3] font-tiempos block mb-2">
                    {step.step}
                  </span>
                  <h4 className="text-sm font-bold text-white mb-2">{step.title}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed font-dm-sans">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Call to Action Banner */}
      <section className="bg-white py-12 sm:py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="bg-gradient-to-r from-[#002147] via-[#003366] to-[#001733] text-white p-8 sm:p-12 rounded-3xl shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="max-w-2xl text-center lg:text-left">
              <span className="text-xs font-bold uppercase tracking-wider text-[#ffdf00] block mb-2">
                ADMISSION DESK 2026-27 OPEN
              </span>
              <h2 className="heading-tiempos-h2 text-2xl sm:text-3xl text-white font-tiempos">
                Ready to Begin Your International Medical Journey?
              </h2>
              <p className="text-xs sm:text-sm text-slate-200 mt-2 font-dm-sans leading-relaxed">
                Speak directly with an authorized Rare Education senior admissions counselor. Get transparent fee quotes, university comparisons, and hostel booking assistance today.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
              <Link
                href="/contact"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#00c0f3] hover:bg-[#00a8d6] text-[#002147] text-xs font-bold uppercase tracking-wider transition-all shadow-md active:scale-95 text-center"
              >
                Book Free Counseling
              </Link>
              <a
                href={whatsappClean}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#1ebd5a] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md active:scale-95 flex items-center justify-center space-x-1.5"
              >
                <WhatsAppIcon className="w-4 h-4 text-white" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Institutional Mega Footer */}
      <HomeFooter
        socialLinks={socialLinks}
        whatsappClean={whatsappClean}
        logoUrl={logoUrl}
        destinations={footerData?.destinations}
        universities={footerData?.universities}
      />

      {/* 10. Floating WhatsApp Help Desk */}
      <div className="fixed bottom-6 left-6 z-50 flex items-center justify-center group">
        <span className="absolute -inset-1.5 rounded-full bg-[#25D366] opacity-60 animate-ping pointer-events-none" />
        <span className="absolute -inset-2.5 rounded-full bg-[#25D366]/30 blur-xs animate-pulse pointer-events-none" />
        <a
          href={whatsappClean}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Direct WhatsApp Admission Help"
          className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#25D366] hover:bg-[#1ebd5a] text-white flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 border-2 border-white cursor-pointer"
        >
          <WhatsAppIcon className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
          <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-emerald-300 border-2 border-white rounded-full shadow-xs" />
        </a>
      </div>
    </div>
  );
}
