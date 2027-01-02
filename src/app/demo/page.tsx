import type { Metadata } from "next";
import "./demo-apple.css";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import HomeSection from "@/models/HomeSection";
import { DEFAULT_HOME_SECTIONS } from "@/app/api/home-sections/route";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";

import { cacheLife, cacheTag } from "next/cache";

import HomeHero from "@/components/home/HomeHero";
import CourseSearch from "@/components/home/CourseSearch";
import LatestNews from "@/components/home/LatestNews";
import TopUniversities from "@/components/home/TopUniversities";
import StudentLife from "@/components/home/StudentLife";
import SplitBanner from "@/components/home/SplitBanner";
import DirectorMessage from "@/components/home/DirectorMessage";
import ClinicalTraining from "@/components/home/ClinicalTraining";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import StudentTestimonials from "@/components/home/StudentTestimonials";
import AgentTestimonials from "@/components/home/AgentTestimonials";
import AdmissionProcess from "@/components/home/AdmissionProcess";
import AdmissionStepsStrip from "@/components/home/AdmissionStepsStrip";
import AdmissionInquirySection from "@/components/home/AdmissionInquirySection";
import PartnerUniversityLogosSlider from "@/components/home/PartnerUniversityLogosSlider";
import ImpactStatsStrip from "@/components/home/ImpactStatsStrip";
import HomeFaqSection from "@/components/home/HomeFaqSection";
import HomePopupModal from "@/components/home/HomePopupModal";
import HomeFooter from "@/components/home/HomeFooter";
import CountryDestination from "@/models/CountryDestination";
import University from "@/models/University";
import Faq from "@/models/Faq";
import { DEFAULT_FAQS } from "@/app/api/faqs/route";

export const metadata: Metadata = {
  title: "Demo Homepage Preview | Rare Education",
  robots: {
    index: false,
    follow: false,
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

async function getHomeSections() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("home-sections");
  try {
    await dbConnect();
    const sections = await HomeSection.find({ isActive: true }).lean();
    if (!sections || sections.length === 0) {
      return DEFAULT_HOME_SECTIONS;
    }
    return JSON.parse(JSON.stringify(sections));
  } catch {
    return DEFAULT_HOME_SECTIONS;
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

async function getFaqs() {
  "use cache";
  cacheTag("faqs");
  try {
    await dbConnect();
    const faqs = await Faq.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean();
    if (!faqs || faqs.length === 0) {
      return DEFAULT_FAQS;
    }
    return JSON.parse(JSON.stringify(faqs));
  } catch {
    return DEFAULT_FAQS;
  }
}

export default async function DemoHomePage() {
  const [settings, sections, footerData, faqs] = await Promise.all([
    getSiteSettings(),
    getHomeSections(),
    getFooterData(),
    getFaqs(),
  ]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sectionMap: Record<string, any> = {};
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (sections || []).forEach((s: any) => {
    sectionMap[s.sectionKey] = s;
  });

  const newsSec = sectionMap["latest_news"];
  const universitiesSec = sectionMap["top_universities"];
  const studentLifeSec = sectionMap["student_life"];
  const clinicalSec = sectionMap["clinical_training"];
  const whyChooseSec = sectionMap["why_choose_us"];
  const testimonialsSec = sectionMap["student_testimonials"];
  const agentSec = sectionMap["agent_testimonials"];
  const admissionSec = sectionMap["admission_process"];

  const logoUrl = settings?.logoUrl || "/images/logo/main-logo.webp";
  const socialLinks = settings?.socialLinks || {
    whatsapp: "+919667644116",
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
    : "https://wa.me/919667644116";

  const heroSlides =
    settings?.heroSlides && settings.heroSlides.length > 0 ? settings.heroSlides : undefined;
  const bannerHeight = settings?.heroBannerHeight || "720px";

  // Active destination countries & live partner universities from Admin DB
  const activeCountrySet = new Set(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (footerData?.destinations || []).map((d: any) => (d.country || "").toLowerCase().trim())
  );
  const liveAbroadUniversities = (footerData?.universities || [])
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .filter((u: any) =>
      activeCountrySet.size === 0
        ? true
        : activeCountrySet.has((u.country || "").toLowerCase().trim())
    )
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .map((u: any) => {
      const slug =
        u.slug ||
        u.name
          .toLowerCase()
          .replace(/\(.*?\)/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "");
      return {
        name: u.name,
        description: u.description || `${u.city}, ${u.country} • ${u.tuitionFeePerYear}`,
        image: u.imageUrl || "/images/campus.webp",
        logoUrl: u.logoUrl || "",
        country: u.country || "",
        city: u.city || "",
        slug,
        link: `/university/${slug}`,
      };
    });

  const rawUniSectionTitle = universitiesSec?.sectionTitle;
  const topUniversitiesTitle =
    !rawUniSectionTitle || /Top Government Medical Universities in Uzbekistan/i.test(rawUniSectionTitle)
      ? "Our Top Medical Universities for Studying Abroad"
      : rawUniSectionTitle;

  const rawStudentLifeTitle = studentLifeSec?.sectionTitle;
  const studentLifeTitle =
    !rawStudentLifeTitle || /Life in Uzbekistan/i.test(rawStudentLifeTitle)
      ? "Student Life Across Our Partner Countries"
      : rawStudentLifeTitle;

  return (
    <div className="demo-apple-theme min-h-screen flex flex-col bg-[#FAF9F6] text-black font-dm-sans selection:bg-[#0071E3] selection:text-white">
      {/* 1. Dynamic Hero Slider with Integrated Header */}
      <HomeHero logoUrl={logoUrl} slides={heroSlides} bannerHeight={bannerHeight} />

      {/* 2. Course Search Finder & 3 Pathway Cards */}
      <CourseSearch />

      {/* 3. Latest News & Updates (Dynamic Slider) */}
      <LatestNews
        title={newsSec?.sectionTitle}
        linkText={newsSec?.linkText}
        linkHref={newsSec?.linkHref}
        items={newsSec?.items}
      />

      {/* 4. Our Top Medical Universities for Studying Abroad (Live from Admin DB) */}
      {universitiesSec?.isActive !== false && (
        <TopUniversities
          title={topUniversitiesTitle}
          linkText={universitiesSec?.linkText || "Explore all universities"}
          linkHref={universitiesSec?.linkHref || "/universities"}
          items={liveAbroadUniversities.length > 0 ? liveAbroadUniversities : undefined}
        />
      )}

      {/* 5. Student Life Across Our Partner Countries (Dynamic Slider) */}
      <StudentLife
        title={studentLifeTitle}
        linkText={studentLifeSec?.linkText || "Student experience & culture"}
        linkHref="/student-life"
        items={studentLifeSec?.items}
      />

      {/* 6. Split Feature Banner (Direct Admission with Contractor) */}
      <SplitBanner />

      {/* 7. Why Aspiring Doctors Choose Rare Education */}
      <WhyChooseUs
        title={whyChooseSec?.sectionTitle}
        linkText={whyChooseSec?.linkText || "Our student promises"}
        linkHref="/why-rare-education"
        items={whyChooseSec?.items}
      />

      {/* 8. Director Leadership Spotlight */}
      <DirectorMessage />

      {/* 9. Clinical Training & Licensing Excellence (Dynamic Slider) */}
      <ClinicalTraining
        title={clinicalSec?.sectionTitle}
        linkText={clinicalSec?.linkText || "Licensing & FMGE overview"}
        linkHref="/clinical-training"
        items={clinicalSec?.items}
      />

      {/* 10. Student Stories & Doctor Video Testimonials */}
      <StudentTestimonials
        title={testimonialsSec?.sectionTitle}
        linkText={testimonialsSec?.linkText}
        linkHref={testimonialsSec?.linkHref}
        items={testimonialsSec?.items}
      />

      {/* 12b. Authorized Agents & Education Partners Testimonials */}
      <AgentTestimonials
        title={agentSec?.sectionTitle}
        items={agentSec?.items}
      />

      {/* 13. Admission Process & Steps (Dynamic Slider) */}
      <AdmissionProcess
        title={admissionSec?.sectionTitle}
        linkText={admissionSec?.linkText || "Complete admission checklist"}
        linkHref="/admission-process"
        items={admissionSec?.items}
      />

      {/* 13a. 4-Step MBBS Abroad Roadmap (Single-Row Cards) */}
      <AdmissionStepsStrip />

      {/* 13b. Official Partner University Logos Slider (Managed via Admin Universities) */}
      <PartnerUniversityLogosSlider
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        universities={liveAbroadUniversities.map((u: any) => ({
          name: u.name,
          country: u.country,
          city: u.city,
          logoUrl: u.logoUrl,
          imageUrl: u.image,
          slug: u.slug,
        }))}
      />

      {/* 13c. Compact Global Impact Stats Counter (Above FAQ) */}
      <ImpactStatsStrip />

      {/* 14. Frequently Asked Questions (Managed via Admin Panel) */}
      <HomeFaqSection
        faqs={faqs}
        whatsappClean={whatsappClean}
        contactPhone={settings?.contactPhone}
      />

      {/* 15. Direct Online Admission & Lead Capture Form */}
      <AdmissionInquirySection />

      {/* 16. Institutional Mega Footer & Social Media Channels */}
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

      {/* 17. High-Converting Admission & B2B Lead Capture Popup Modal (Configurable via Admin) */}
      <HomePopupModal />

      {/* 14. Floating Circular Animated WhatsApp Admission Desk (Left Side) */}
      <div className="fixed bottom-6 left-6 z-50 flex items-center justify-center group">
        {/* Continuous Radar Pulse & Ping Waves */}
        <span className="absolute -inset-1.5 rounded-full bg-[#25D366] opacity-60 animate-ping pointer-events-none" />
        <span className="absolute -inset-2.5 rounded-full bg-[#25D366]/30 blur-xs animate-pulse pointer-events-none" />

        {/* Circular Main WhatsApp Button */}
        <a
          href={whatsappClean}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Direct WhatsApp Admission Help"
          className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#25D366] hover:bg-[#1ebd5a] text-white flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 border-2 border-white cursor-pointer whatsapp-glow-pulse"
        >
          <WhatsAppIcon className="w-7 h-7 sm:w-8 sm:h-8 text-white" />

          {/* Active Online Notification Dot */}
          <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-emerald-300 border-2 border-white rounded-full shadow-xs" />
        </a>

        {/* Hover Tooltip (Left Side to Right Display) */}
        <div className="absolute left-full ml-3 px-3 py-1.5 bg-[#002147] text-white text-xs font-semibold rounded-md shadow-xl border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap hidden sm:block">
          Chat on WhatsApp
        </div>
      </div>
    </div>
  );
}
