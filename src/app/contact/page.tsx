import type { Metadata } from "next";
import Link from "next/link";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import CountryDestination from "@/models/CountryDestination";
import University from "@/models/University";
import { cacheTag } from "next/cache";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import ContactForm from "@/components/contact/ContactForm";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  Building2,
  Globe2,
  Calendar,
  MessageSquare,
  HelpCircle,
  Home,
  CheckCircle2,
  ArrowRight,
  Headphones,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Admissions Desk | Guwahati & Overseas",
  description:
    "Connect with Rare Education admissions desk at our Guwahati Corporate Head Office or overseas student center. Call +91 96690 19969 for 1-on-1 counselling.",
  keywords: [
    "Contact Rare Education",
    "Rare Education Guwahati Office",
    "MBBS Abroad Admission Helpline",
    "Dr Rekib Uddin Contact",
    "Rare Education Phone Number",
    "Medical College Admission Office Assam",
    "Uzbekistan MBBS Contractor Contact",
  ],
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact Rare Education | Official MBBS Abroad Admissions Desk",
    description:
      "Speak directly with Rare Education counsellors in Guwahati, Assam or our overseas student desk for NMC-compliant MBBS admissions in Uzbekistan, Mongolia & Philippines.",
    url: "/contact",
    type: "website",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Rare Education | MBBS Abroad Admissions Desk",
    description:
      "Direct 1-on-1 MBBS abroad counselling for Uzbekistan, Mongolia & the Philippines.",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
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

const FAQS = [
  {
    q: "How does applying through Rare Education differ from other agencies?",
    a: "Rare Education is an Official University Contractor directly authorized by foreign government medical universities. You get direct admission without intermediaries, zero hidden commissions, and direct tuition fee deposits into the university's official bank account.",
  },
  {
    q: "Can parents visit the university campus before final admission?",
    a: "Yes! We facilitate parent orientation tours to our contracted campuses in Uzbekistan and Mongolia. Parents can inspect the hostels, lecture halls, affiliated clinical hospitals, and the Indian mess before or during enrollment.",
  },
  {
    q: "What documents are required for preliminary seat booking?",
    a: "To reserve your MBBS seat, you need scanned copies of your 10th & 12th marksheets, NEET qualification scorecard, valid passport (or passport application receipt), and 4 passport-size photographs.",
  },
  {
    q: "How quickly will an admission counselor reach out after I submit the form?",
    a: "Our senior academic advisors review submitted inquiries within 15–30 minutes during standard office hours (9:30 AM – 7:00 PM IST) and connect via WhatsApp or phone call.",
  },
];

export default async function ContactPage() {
  const [settings, footerData] = await Promise.all([
    getSiteSettings(),
    getFooterData(),
  ]);

  const logoUrl = settings?.logoUrl || "/images/logo/main-logo.webp";
  const officeAddress =
    settings?.address ||
    "Vatika Business Centre, 1st Floor, Suite No - S 11, Tower-A, Bhutani Cyber Park, C Block, Phase 2, Industrial Area, Sector 62, Noida, Uttar Pradesh 201309";
  const contactPhone = settings?.contactPhone || "+91 77177 82184";
  const contactPhoneHref = `tel:${contactPhone.replace(/[^0-9+]/g, "")}`;
  const contactEmail = settings?.contactEmail || "hello@rareeducation.in";
  const socialLinks = settings?.socialLinks || {
    whatsapp: "+919669019969",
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
    : "https://wa.me/919669019969";

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-slate-800 font-dm-sans selection:bg-[#002147] selection:text-white">
      {/* 1. Header with Oxford Menus */}
      <SiteHeader logoUrl={logoUrl} />

      {/* 2. Hero Banner */}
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
            <span className="text-white">Contact Us</span>
          </nav>

          <div className="max-w-3xl">
            <div className="flex items-center space-x-2 mb-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00c0f3] animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#00c0f3]">
                Official University Admission Desk &bull; 2026-2027 Admissions Open
              </span>
            </div>
            <h1 className="heading-tiempos-h2 text-3xl sm:text-4xl lg:text-5xl font-tiempos leading-tight text-white mb-4">
              Get in Touch with Our Medical Admissions Team
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-dm-sans">
              Connect directly with authorized university coordinators for authentic eligibility assessment, transparent fee structures, hostel verification, and personalized 1-on-1 counseling.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Fast Contact Bar / Key Communication Channels */}
      <section className="bg-slate-50 border-b border-slate-200 py-6 sm:py-8">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {/* Phone */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex items-start space-x-4">
              <div className="w-11 h-11 rounded-lg bg-blue-50 text-[#002147] flex items-center justify-center shrink-0 border border-blue-100">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase text-slate-400 block tracking-wider">
                  Admissions Helpline
                </span>
                <a
                  href={contactPhoneHref}
                  className="text-sm sm:text-base font-bold text-slate-900 hover:text-[#002147] transition-colors block mt-0.5"
                >
                  {contactPhone}
                </a>
                <span className="text-xs text-slate-500 block">Official Admissions Helpline</span>
              </div>
            </div>

            {/* WhatsApp */}
            <div className="bg-white p-5 rounded-xl border border-emerald-200 shadow-2xs flex items-start space-x-4">
              <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
                <WhatsAppIcon className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase text-emerald-600 block tracking-wider">
                  Instant WhatsApp Desk
                </span>
                <a
                  href={whatsappClean}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm sm:text-base font-bold text-slate-900 hover:text-emerald-600 transition-colors block mt-0.5"
                >
                  Chat with Counselor
                </a>
                <span className="text-xs text-slate-500 block">Avg. response: &lt; 5 mins</span>
              </div>
            </div>

            {/* Email */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex items-start space-x-4">
              <div className="w-11 h-11 rounded-lg bg-cyan-50 text-cyan-700 flex items-center justify-center shrink-0 border border-cyan-100">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase text-slate-400 block tracking-wider">
                  Official Email
                </span>
                <a
                  href={`mailto:${contactEmail}`}
                  className="text-sm font-bold text-slate-900 hover:text-[#002147] transition-colors block mt-0.5 truncate max-w-[180px]"
                >
                  {contactEmail}
                </a>
                <span className="text-xs text-slate-500 block">info@rareeducation.in</span>
              </div>
            </div>

            {/* Working Hours */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex items-start space-x-4">
              <div className="w-11 h-11 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center shrink-0 border border-purple-100">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase text-slate-400 block tracking-wider">
                  Office Timings
                </span>
                <div className="text-xs font-bold text-slate-900 mt-0.5">
                  Mon – Sat: 9:30 AM – 7:00 PM
                </div>
                <span className="text-[11px] text-emerald-600 font-semibold block">
                  Student Emergency: 24/7 Active
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Main 2-Column: Left Contact Form & Right Office Details */}
      <section className="py-12 sm:py-16 bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            {/* Left Column (7 Cols): The Contact Form */}
            <div className="lg:col-span-7">
              <div className="mb-6">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="w-2 h-2 rounded-full bg-[#002147]" />
                  <span className="text-xs font-bold uppercase tracking-wider text-[#002147]">
                    Free 1-on-1 Academic Counseling
                  </span>
                </div>
                <h2 className="heading-tiempos-h2-dark text-2xl sm:text-3xl text-slate-900">
                  Book Your Seat or Request University Prospectus
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 font-dm-sans">
                  Submit your details below. Our official admissions director will review your NEET score and suggest the best NMC-approved government university tailored to your budget.
                </p>
              </div>

              {/* Interactive Client Form */}
              <ContactForm />
            </div>

            {/* Right Column (5 Cols): Office Locations & Support Hubs */}
            <div id="offices" className="lg:col-span-5 space-y-6">
              {/* Corporate Head Office Card */}
              <div className="bg-[#F8FAFC] p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-bl-full pointer-events-none" />
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-[#002147] text-white flex items-center justify-center shadow-xs">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      INDIA HEADQUARTERS
                    </span>
                    <h3 className="heading-tiempos-card text-lg sm:text-xl text-slate-900 mt-0.5">
                      Rare Education Corporate Office
                    </h3>
                  </div>
                </div>

                <div className="space-y-3 text-xs sm:text-sm text-slate-600 font-dm-sans">
                  <div className="flex items-start space-x-3">
                    <MapPin className="w-4 h-4 text-[#002147] shrink-0 mt-0.5" />
                    <span className="whitespace-pre-line">{officeAddress}</span>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Phone className="w-4 h-4 text-[#002147] shrink-0" />
                    <span>{contactPhone}</span>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Mail className="w-4 h-4 text-[#002147] shrink-0" />
                    <span>{contactEmail}</span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-200/80 flex items-center justify-between">
                  <span className="text-xs text-slate-500">Walk-ins welcome (Mon-Sat)</span>
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(officeAddress)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-[#002147] hover:underline flex items-center gap-1"
                  >
                    <span>Get Directions</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* International Student Support Desk (Uzbekistan) */}
              <div className="bg-[#F8FAFC] p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-emerald-700 text-white flex items-center justify-center shadow-xs">
                    <Globe2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      INTERNATIONAL STUDENT HUB
                    </span>
                    <h3 className="heading-tiempos-card text-lg sm:text-xl text-slate-900 mt-0.5">
                      On-Ground Support Office (Uzbekistan)
                    </h3>
                  </div>
                </div>

                <div className="space-y-3 text-xs sm:text-sm text-slate-600 font-dm-sans">
                  <div className="flex items-start space-x-3">
                    <MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>
                      Navoi Avenue & Student Welfare Center, Tashkent & Samarkand, Uzbekistan
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Headphones className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>Dedicated Indian Wardens & Local Liaison Officers</span>
                  </div>
                </div>

                <p className="text-xs text-slate-500 mt-3 pt-3 border-t border-slate-200/80">
                  Full-time Indian coordinators stationed at Samarkand, Tashkent & Andijan to assist students with hostel check-in, Indian meals, SIM cards & police registration.
                </p>
              </div>

              {/* Official Contractor Trust Guarantee */}
              <div className="bg-[#002147] text-white p-6 rounded-2xl shadow-md space-y-3">
                <div className="flex items-center space-x-2 text-amber-400">
                  <ShieldCheck className="w-5 h-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Official Contractor Guarantee
                  </span>
                </div>
                <h4 className="text-base font-bold font-tiempos">
                  Zero Middlemen &bull; 100% Direct University Admissions
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed font-dm-sans">
                  All university tuition fees are directly remitted to the official foreign university bank account. Rare Education does not accept cash tuition deposits on behalf of partner universities.
                </p>
                <div className="pt-2 flex items-center gap-2 text-xs text-cyan-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Authorized by Ministry of Health & University Rectorates</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Interactive Google Map Location */}
      <section className="bg-slate-100 py-12 sm:py-16 border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              VISIT OUR HEADQUARTERS
            </span>
            <h2 className="heading-tiempos-h2-dark text-2xl sm:text-3xl text-slate-900 mt-2">
              Locate Rare Education on the Map
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 font-dm-sans">
              Opposite Metropolitan Girls High School, Panjabari Road, Six Mile, Guwahati, Assam
            </p>
          </div>

          <div className="w-full h-[380px] sm:h-[450px] rounded-2xl overflow-hidden border border-slate-300 shadow-lg relative bg-slate-200">
            <iframe
              title="Rare Education Guwahati Head Office Location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3581.6573981086274!2d91.8028!3d26.1368!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x375a5913f0445d37%3A0x673dbb893cb62114!2sSix%20Mile%2C%20Guwahati%2C%20Assam!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full grayscale-[15%] contrast-[105%]"
            />
          </div>
        </div>
      </section>

      {/* 6. FAQ Section */}
      <section className="py-12 sm:py-16 bg-white border-b border-slate-200">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="text-center mb-10">
            <div className="inline-flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-[#002147] bg-slate-100 px-3 py-1 rounded-full border border-slate-200 mb-2">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>FREQUENTLY ASKED QUESTIONS</span>
            </div>
            <h2 className="heading-tiempos-h2-dark text-2xl sm:text-3xl text-slate-900">
              Got Questions? We Have Honest Answers.
            </h2>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, index) => (
              <div
                key={index}
                className="p-5 sm:p-6 rounded-xl border border-slate-200 bg-[#F8FAFC] shadow-2xs space-y-2 hover:border-slate-300 transition-all"
              >
                <h3 className="text-base sm:text-lg font-bold text-slate-900 font-tiempos flex items-start gap-2.5">
                  <span className="text-[#002147] shrink-0 font-dm-sans text-sm font-extrabold bg-white px-2 py-0.5 rounded border border-slate-200">
                    Q{index + 1}
                  </span>
                  <span>{faq.q}</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-dm-sans pl-8">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Bottom Direct Consultation Callout */}
      <section className="bg-[#002147] text-white py-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block mb-1">
              Need Instant Answers?
            </span>
            <h3 className="heading-tiempos-h2 text-xl sm:text-2xl text-white">
              Speak directly with Dr. Rekib Uddin &amp; Senior Counselors
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 font-dm-sans">
              We are available 6 days a week to clarify your university doubts, eligibility, and visa processing.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={contactPhoneHref}
              className="inline-flex items-center space-x-2 bg-white text-[#002147] font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-md hover:bg-slate-100 transition-colors shadow-sm"
            >
              <Phone className="w-4 h-4" />
              <span>Call Helpline</span>
            </a>
            <a
              href={whatsappClean}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-md transition-colors shadow-sm"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>WhatsApp Now</span>
            </a>
          </div>
        </div>
      </section>

      {/* 8. Global Dynamic Footer */}
      <HomeFooter
        logoUrl={logoUrl}
        companyTitle={settings?.siteName}
        officeAddress={officeAddress}
        contactPhone={contactPhone}
        contactEmail={contactEmail}
        socialLinks={socialLinks}
        whatsappClean={whatsappClean}
        destinations={footerData.destinations}
        universities={footerData.universities}
      />

      {/* Floating WhatsApp Action Button */}
      <a
        href={whatsappClean}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Direct WhatsApp Admission Support"
        className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-14 h-14 rounded-full bg-emerald-500 text-white shadow-2xl hover:bg-emerald-600 hover:scale-105 active:scale-95 transition-all"
      >
        <WhatsAppIcon className="w-7 h-7" />
        <span className="sr-only">Chat on WhatsApp</span>
      </a>
    </div>
  );
}
