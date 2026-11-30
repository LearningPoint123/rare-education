import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import University from "@/models/University";
import CountryDestination from "@/models/CountryDestination";
import { cacheTag } from "next/cache";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import {
  ShieldCheck,
  Building2,
  Award,
  Globe2,
  CheckCircle2,
  ArrowRight,
  PhoneCall,
  Search,
  BookOpen,
  Stethoscope,
  Utensils,
  GraduationCap,
  Users,
  FileCheck2,
  ExternalLink,
  Sparkles,
  MapPin,
  Calendar,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Our Partner Medical Universities | Rare Education Official Contractor",
  description:
    "Explore top government medical universities partnered with Rare Education across Uzbekistan, Russia, Kazakhstan, Kyrgyzstan, Georgia, Philippines, Bangladesh & Mongolia. 100% NMC 2021 & WHO compliant.",
  keywords: [
    "MBBS abroad partner universities",
    "Rare Education official university contractor",
    "Government medical universities abroad",
    "NMC compliant medical colleges",
    "Samarkand State Medical University official contractor",
    "Study MBBS in Uzbekistan government college",
    "MBBS in Russia partner universities",
    "Kazakh National Medical University contractor",
  ],
  alternates: {
    canonical: "https://rareeducation.com/our-partners",
  },
  openGraph: {
    title: "Official Partner Medical Universities | Rare Education",
    description:
      "Direct admission desk & official university contractor for premier government medical universities in Uzbekistan, Russia, Kazakhstan, Kyrgyzstan, Philippines & more.",
    url: "https://rareeducation.com/our-partners",
    siteName: "Rare Education",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/images/og/partners-og.jpg",
        width: 1200,
        height: 630,
        alt: "Rare Education Official Partner Universities",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Official Partner Medical Universities | Rare Education",
    description:
      "Direct university contractor for top government medical colleges abroad. NMC 2021 compliant, English medium, Indian mess facilities.",
  },
};

interface PartnerUni {
  id: string;
  slug?: string;
  name: string;
  country: string;
  city: string;
  established: number;
  type: string;
  duration: string;
  tuitionFee: string;
  hostelFee: string;
  beds: string;
  image: string;
  countrySlug: string;
  accreditations: string[];
  features: string[];
}

const PARTNER_UNIVERSITIES: PartnerUni[] = [
  {
    id: "samarkand",
    slug: "samarkand-state-medical-university",
    name: "Samarkand State Medical University",
    country: "Uzbekistan",
    city: "Samarkand",
    established: 1930,
    type: "Top Government University",
    duration: "5.8 Years (NMC Compliant)",
    tuitionFee: "$3,400 / yr (~₹2.85 Lakhs)",
    hostelFee: "$600 / yr (~₹50,000)",
    beds: "3,000+ Hospital Beds",
    image: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop",
    countrySlug: "mbbs-in-uzbekistan",
    accreditations: ["WHO", "NMC", "FAIMER", "WFME", "Ministry of Health Uzbekistan"],
    features: [
      "Exclusive Rare Education Contractor Desk",
      "4 Separate Indian Student Hostels",
      "Authentic Indian Mess with Indian Chefs",
      "Integrated NExT / USMLE Coaching Classes",
    ],
  },
  {
    id: "tashkent-academy",
    slug: "tashkent-state-medical-university",
    name: "Tashkent Medical Academy",
    country: "Uzbekistan",
    city: "Tashkent",
    established: 1919,
    type: "Premier Capital State Academy",
    duration: "5.8 Years (NMC Compliant)",
    tuitionFee: "$3,800 / yr (~₹3.18 Lakhs)",
    hostelFee: "$700 / yr (~₹58,000)",
    beds: "3,500+ Hospital Beds",
    image: "https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?q=80&w=800&auto=format&fit=crop",
    countrySlug: "mbbs-in-uzbekistan",
    accreditations: ["WHO", "NMC", "FAIMER", "UNESCO"],
    features: [
      "Located in Capital City Tashkent",
      "Advanced Robotic & Simulation Centers",
      "Highest Indian Student Community in Uzbekistan",
      "Direct Metro Connectivity & Safe Hostels",
    ],
  },
  {
    id: "andijan",
    slug: "andijan-state-medical-institute",
    name: "Andijan State Medical Institute",
    country: "Uzbekistan",
    city: "Andijan",
    established: 1955,
    type: "Government Medical Institute",
    duration: "5.8 Years (NMC Compliant)",
    tuitionFee: "$3,200 / yr (~₹2.68 Lakhs)",
    hostelFee: "$500 / yr (~₹42,000)",
    beds: "2,200+ Hospital Beds",
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=800&auto=format&fit=crop",
    countrySlug: "mbbs-in-uzbekistan",
    accreditations: ["WHO", "NMC", "WFME"],
    features: [
      "Low Living Cost & Affordable Tuition",
      "High Cadaver & Practical Exposure",
      "Indian Food Mess Operating 365 Days",
      "24/7 Indian Coordinator on Campus",
    ],
  },
  {
    id: "bukhara",
    slug: "bukhara-state-university",
    name: "Bukhara State Medical Institute (Abu Ali Ibn Sino)",
    country: "Uzbekistan",
    city: "Bukhara",
    established: 1990,
    type: "Prestigious State Institute",
    duration: "5.8 Years (NMC Compliant)",
    tuitionFee: "$3,400 / yr (~₹2.85 Lakhs)",
    hostelFee: "$600 / yr (~₹50,000)",
    beds: "2,000+ Hospital Beds",
    image: "https://images.unsplash.com/photo-1527613426441-4da17471b66d?q=80&w=800&auto=format&fit=crop",
    countrySlug: "mbbs-in-uzbekistan",
    accreditations: ["WHO", "NMC", "FAIMER", "ECFMG"],
    features: [
      "Named after Father of Medicine Avicenna",
      "Brand New International Medical Campus",
      "Super-Fast Visa & Invitation Turnaround",
      "Indian Warden & Biometric Security",
    ],
  },
  {
    id: "bashkir",
    name: "Bashkir State Medical University",
    country: "Russia",
    city: "Ufa",
    established: 1932,
    type: "Top Federal Medical University",
    duration: "5.8 Years (NMC Compliant)",
    tuitionFee: "315,000 RUB / yr (~₹3.10 Lakhs)",
    hostelFee: "35,000 RUB / yr (~₹34,000)",
    beds: "6,000+ University Clinic Beds",
    image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=800&auto=format&fit=crop",
    countrySlug: "mbbs-in-russia",
    accreditations: ["WHO", "NMC", "Ministry of Education Russia", "WFME"],
    features: [
      "Over 1,200+ Indian Doctors Graduated",
      "Largest Robotic Surgery Center in Volga Region",
      "100% English Medium Faculty",
      "Extensive FMGE Pass Rate Legacy",
    ],
  },
  {
    id: "kazan-federal",
    name: "Kazan Federal University (Institute of Medicine)",
    country: "Russia",
    city: "Kazan",
    established: 1804,
    type: "National Research University",
    duration: "5.8 Years (NMC Compliant)",
    tuitionFee: "450,000 RUB / yr (~₹4.30 Lakhs)",
    hostelFee: "15,000 RUB / yr (~₹14,000)",
    beds: "2,800+ Hospital Beds",
    image: "https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=800&auto=format&fit=crop",
    countrySlug: "mbbs-in-russia",
    accreditations: ["WHO", "NMC", "FAIMER", "QS World Ranked #322"],
    features: [
      "QS World Top 350 Ranked University",
      "Universiade Village Olympic-Grade Hostel",
      "Bilingual Medical Research Libraries",
      "State-of-the-Art Genetic Labs",
    ],
  },
  {
    id: "kazakh-national",
    name: "Kazakh National Medical University (Asfendiyarov)",
    country: "Kazakhstan",
    city: "Almaty",
    established: 1930,
    type: "National Medical University",
    duration: "5.8 Years (NMC Compliant)",
    tuitionFee: "$4,500 / yr (~₹3.75 Lakhs)",
    hostelFee: "$700 / yr (~₹58,000)",
    beds: "4,000+ Clinical Hospital Beds",
    image: "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?q=80&w=800&auto=format&fit=crop",
    countrySlug: "mbbs-in-kazakhstan",
    accreditations: ["WHO", "NMC", "Ministry of Health Kazakhstan"],
    features: [
      "Ranked #1 Medical University in Central Asia",
      "Located in Modern Cosmopolitan Almaty",
      "Direct 3.5hr Flights from Delhi",
      "Over 15 Affiliated Specialty Clinics",
    ],
  },
  {
    id: "semey",
    name: "Semey State Medical University",
    country: "Kazakhstan",
    city: "Semey",
    established: 1953,
    type: "Government Medical University",
    duration: "5.8 Years (NMC Compliant)",
    tuitionFee: "$3,600 / yr (~₹3.0 Lakhs)",
    hostelFee: "$600 / yr (~₹50,000)",
    beds: "1,800+ Hospital Beds",
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=800&auto=format&fit=crop",
    countrySlug: "mbbs-in-kazakhstan",
    accreditations: ["WHO", "NMC", "ECFMG"],
    features: [
      "Renowned Oncology & Radiation Medicine Center",
      "Dedicated Indian Mess in International Hostel",
      "Affordable Complete Package Budget",
      "Active Indian Student Cultural Association",
    ],
  },
  {
    id: "osh-state",
    name: "Osh State University (Medical Faculty)",
    country: "Kyrgyzstan",
    city: "Osh",
    established: 1992,
    type: "Premier Government University",
    duration: "5.8 Years (NMC Compliant)",
    tuitionFee: "$3,200 / yr (~₹2.68 Lakhs)",
    hostelFee: "$500 / yr (~₹42,000)",
    beds: "2,500+ Hospital Beds",
    image: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?q=80&w=800&auto=format&fit=crop",
    countrySlug: "mbbs-in-kyrgyzstan",
    accreditations: ["WHO", "NMC", "FAIMER"],
    features: [
      "Largest Indian Student Presence in Kyrgyzstan",
      "Low Cost of Living (~$100/month)",
      "Govt Multi-Profile Clinical Hospital",
      "Indian Teachers for Clinical Science Subjects",
    ],
  },
  {
    id: "ihsm",
    name: "International Higher School of Medicine (IHSM)",
    country: "Kyrgyzstan",
    city: "Bishkek",
    established: 2003,
    type: "International Medical School",
    duration: "5.8 Years (NMC Compliant)",
    tuitionFee: "$4,200 / yr (~₹3.50 Lakhs)",
    hostelFee: "$700 / yr (~₹58,000)",
    beds: "1,500+ Hospital Beds",
    image: "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?q=80&w=800&auto=format&fit=crop",
    countrySlug: "mbbs-in-kyrgyzstan",
    accreditations: ["WHO", "NMC", "WFME"],
    features: [
      "Located in Capital City Bishkek",
      "USMLE & PLAB Dedicated Preparation Cell",
      "Simulated Hospital & Virtual Anatomy Dissection",
      "Modern International Campus",
    ],
  },
  {
    id: "batumi",
    name: "Batumi Shota Rustaveli State University",
    country: "Georgia",
    city: "Batumi",
    established: 1935,
    type: "Leading European State University",
    duration: "5.8 Years (NMC Compliant)",
    tuitionFee: "$5,000 / yr (~₹4.15 Lakhs)",
    hostelFee: "$1,200 / yr (~₹1.0 Lakh)",
    beds: "1,200+ Hospital Beds",
    image: "https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=800&auto=format&fit=crop",
    countrySlug: "mbbs-in-georgia",
    accreditations: ["WHO", "NMC", "WFME", "Bologna Process European Accredited"],
    features: [
      "European Credit Transfer System (ECTS)",
      "Beautiful Black Sea Coastal City",
      "Safe & Peaceful European Study Environment",
      "Direct Pathway to European Residency",
    ],
  },
  {
    id: "dmsf",
    name: "Davao Medical School Foundation (DMSF)",
    country: "Philippines",
    city: "Davao City",
    established: 1976,
    type: "Premier Medical Foundation",
    duration: "5.8 Years (BS-MD US Pattern)",
    tuitionFee: "$5,200 / yr (~₹4.35 Lakhs)",
    hostelFee: "$1,000 / yr (~₹83,000)",
    beds: "4,000+ Affiliated Bed Capacity",
    image: "https://images.unsplash.com/photo-1551076805-e1869033e561?q=80&w=800&auto=format&fit=crop",
    countrySlug: "mbbs-in-philippines",
    accreditations: ["WHO", "NMC", "PAASCU", "CHED Philippines"],
    features: [
      "Highest FMGE Passing Ratio in the Philippines",
      "100% American Patterned Medical Education",
      "English As Primary National Language",
      "Southern Philippines Medical Center Rotations",
    ],
  },
  {
    id: "dhaka-national",
    name: "Dhaka National Medical College",
    country: "Bangladesh",
    city: "Dhaka",
    established: 1994,
    type: "Top Government Affiliated College",
    duration: "5.0 Years + 1 Yr Internship",
    tuitionFee: "$9,000 / yr (~₹7.50 Lakhs Package)",
    hostelFee: "Included in Package",
    beds: "850+ In-House Hospital Beds",
    image: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?q=80&w=800&auto=format&fit=crop",
    countrySlug: "mbbs-in-bangladesh",
    accreditations: ["WHO", "NMC", "BMDC", "University of Dhaka"],
    features: [
      "Identical Syllabus & Disease Pattern to India",
      "99% Pass Rate in Indian Medical Licensing",
      "Authentic Bengali & Indian Food Everywhere",
      "No Language Barrier (Bangla & English)",
    ],
  },
  {
    id: "mongolian-national",
    slug: "mongolian-national-university",
    name: "Mongolian National University",
    country: "Mongolia",
    city: "Ulaanbaatar",
    established: 1942,
    type: "Apex National Medical University",
    duration: "5.8 Years (NMC Compliant)",
    tuitionFee: "$3,500 / yr (~₹2.95 Lakhs)",
    hostelFee: "$600 / yr (~₹50,000)",
    beds: "1,600+ Hospital Beds",
    image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=800&auto=format&fit=crop",
    countrySlug: "mbbs-in-mongolia",
    accreditations: ["WHO", "NMC", "Ministry of Education Mongolia"],
    features: [
      "Fast Emerging Safe Destination for Indian Students",
      "Zero Middlemen Contractor Admissions",
      "Modern Heated International Hostels",
      "English Medium MD Physician Degree",
    ],
  },
  {
    id: "ikh-zasag",
    slug: "ikh-zasag-international-university",
    name: "Ikh Zasag International University",
    country: "Mongolia",
    city: "Ulaanbaatar",
    established: 1994,
    type: "Renowned International University",
    duration: "5.8 Years (NMC Compliant)",
    tuitionFee: "$3,200 / yr (~₹2.65 Lakhs)",
    hostelFee: "$550 / yr (~₹45,000)",
    beds: "1,200+ Hospital Beds",
    image: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop",
    countrySlug: "mbbs-in-mongolia",
    accreditations: ["WHO", "NMC", "Ministry of Education Mongolia"],
    features: [
      "Modern Simulation Labs & Hospital Rotations",
      "English Medium Medical Degree",
      "Full On-Ground Student Care by Rare Education",
      "Low Living & Travel Costs",
    ],
  },
  {
    id: "ama-med",
    slug: "ama-school-of-medicine",
    name: "AMA School of Medicine",
    country: "Philippines",
    city: "Manila",
    established: 1980,
    type: "Prestigious Medical School",
    duration: "5.8 Years (BS-MD US Pattern)",
    tuitionFee: "$4,800 / yr (~₹4.00 Lakhs)",
    hostelFee: "$800 / yr (~₹66,000)",
    beds: "3,000+ Affiliated Bed Capacity",
    image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=800&auto=format&fit=crop",
    countrySlug: "mbbs-in-philippines",
    accreditations: ["WHO", "NMC", "CHED Philippines"],
    features: [
      "Located in Capital Metro Manila",
      "American Pattern USMLE Aligned Curriculum",
      "Top Hospital Clinical Clerkship",
      "High Success Rate in Medical Licensing Exams",
    ],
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

async function getPartnerCatalog() {
  "use cache";
  cacheTag("country-destinations");
  try {
    await dbConnect();
    const [destDocs, uniDocs] = await Promise.all([
      CountryDestination.find({ isActive: { $ne: false } }).sort({ displayOrder: 1 }).lean(),
      University.find({ isActive: { $ne: false } }).sort({ displayOrder: 1 }).lean(),
    ]);
    const activeCountries = destDocs.map((d: any) => d.country).filter(Boolean);
    const filteredUnis = activeCountries.length > 0
      ? uniDocs.filter((u: any) => activeCountries.includes(u.country))
      : uniDocs;

    return {
      activeCountries: activeCountries.length > 0 ? activeCountries : ["Uzbekistan", "Mongolia", "Philippines"],
      dbUniversities: JSON.parse(JSON.stringify(filteredUnis)),
    };
  } catch {
    return {
      activeCountries: ["Uzbekistan", "Mongolia", "Philippines"],
      dbUniversities: [],
    };
  }
}

export default async function OurPartnersPage() {
  const [settings, catalog] = await Promise.all([
    getSiteSettings(),
    getPartnerCatalog(),
  ]);

  const logoUrl = settings?.logoUrl || "/images/logo/main-logo.webp";
  const whatsappClean = settings?.whatsappNumber
    ? `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, "")}`
    : "https://wa.me/919707525025";
  const socialLinks = settings?.socialLinks || {
    whatsapp: "+919707525025",
    facebook: "https://facebook.com/rareeducation",
    instagram: "https://instagram.com/rareeducation",
    youtube: "https://youtube.com/@rareeducation",
    linkedin: "https://linkedin.com/company/rareeducation",
    twitter: "https://x.com/rareeducation",
  };

  const partnerCards =
    catalog.dbUniversities.length > 0
      ? catalog.dbUniversities.map((u: any) => {
          const preset = PARTNER_UNIVERSITIES.find(
            (p) => p.name.toLowerCase() === (u.name || "").toLowerCase()
          );
          const slug =
            preset?.slug ||
            (u.name || "")
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/(^-|-$)/g, "");
          return {
            id: String(u._id || slug),
            name: u.name,
            slug,
            city: u.city || preset?.city || "Main Campus",
            country: u.country,
            countrySlug: u.countrySlug || `mbbs-in-${(u.country || "").toLowerCase().replace(/\s+/g, "-")}`,
            established: String(u.establishedYear || preset?.established || "Govt."),
            type: preset?.type || u.ranking || "Government Medical University",
            accreditations: preset?.accreditations || [
              u.whoRecognized !== false ? "WHO Listed" : "State Approved",
              u.nmcApproved !== false ? "NMC 2021 Compliant" : "Ministry Approved",
              u.mediumOfInstruction || "100% English Medium",
            ],
            tuitionFee: u.tuitionFeePerYear || preset?.tuitionFee || "$3,400 / Year",
            duration: u.courseDuration || preset?.duration || "5+1 Years",
            beds: preset?.beds || "Clinical Teaching Hospital",
            image: u.imageUrl || preset?.image || "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1000&auto=format&fit=crop",
            features: preset?.features || [
              u.mediumOfInstruction || "100% English Medium Instruction",
              u.indianMessAvailable !== false ? "Dedicated Indian Hostel & Mess" : "Student Campus Hostels",
              "Verified Direct University Contractor Quota",
            ],
          };
        })
      : PARTNER_UNIVERSITIES.filter((p) => catalog.activeCountries.includes(p.country));

  // JSON-LD Schema for SEO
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
            "name": "Our Partner Universities",
            "item": "https://rareeducation.com/our-partners",
          },
        ],
      },
      {
        "@type": "EducationalOrganization",
        "name": "Rare Education",
        "url": "https://rareeducation.com",
        "logo": "https://rareeducation.com/images/logo/main-logo.webp",
        "description":
          "Official international admission contractor for top government medical universities across Central Asia, Russia, and Europe.",
        "telephone": "+919707525025",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "35, 2nd floor, Opp. Metropolitan Girls high school, Six Mile, Panjabari Road",
          "addressLocality": "Guwahati",
          "addressRegion": "Assam",
          "postalCode": "7810022",
          "addressCountry": "IN",
        },
      },
      {
        "@type": "ItemList",
        "name": "Partner Medical Universities Abroad",
        "description": "List of NMC & WHO recognized government medical universities partnered with Rare Education.",
        "numberOfItems": PARTNER_UNIVERSITIES.length,
        "itemListElement": PARTNER_UNIVERSITIES.map((uni, idx) => ({
          "@type": "ListItem",
          "position": idx + 1,
          "name": uni.name,
          "description": `${uni.type} in ${uni.city}, ${uni.country}. ${uni.duration}. Tuition fee: ${uni.tuitionFee}.`,
        })),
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
        <div className="bg-[#00152e] border-b border-white/10 py-3">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex items-center space-x-2 text-xs text-white/70">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#ffdf00] font-semibold">Our Partner Universities</span>
          </div>
        </div>

        {/* Hero Section */}
        <section className="bg-[#00152e] text-white py-14 sm:py-20 relative overflow-hidden">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#ffdf00]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 relative z-10">
            <div className="max-w-3xl space-y-4">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#ffdf00]/15 border border-[#ffdf00]/30 text-[#ffdf00] text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>OFFICIAL AUTHORIZED ADMISSION CONTRACTOR</span>
              </div>

              <h1
                className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-white leading-tight font-tiempos"
                style={{ fontFamily: '"Newsreader", serif' }}
              >
                Official Partner Medical Universities &amp; Global Colleges
              </h1>

              <p className="text-white/80 text-sm sm:text-base leading-relaxed">
                Rare Education holds direct bilateral agreements and exclusive admission mandates with premier government medical universities across {catalog.activeCountries.join(", ")}. Zero middlemen markup, direct university fee deposits, and 100% NMC 2021 Gazette compliance.
              </p>

              {/* Fast Trust Metric Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-[#ffdf00]">{partnerCards.length}+</div>
                  <div className="text-[11px] text-white/70 mt-0.5">Partner Universities</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-emerald-400">100%</div>
                  <div className="text-[11px] text-white/70 mt-0.5">NMC &amp; WHO Recognized</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-cyan-300">5,000+</div>
                  <div className="text-[11px] text-white/70 mt-0.5">Doctors Placed</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-[#ffdf00]">₹0</div>
                  <div className="text-[11px] text-white/70 mt-0.5">Hidden Middlemen Fees</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contractor Guarantee Banner */}
        <section className="bg-[#002147] text-white py-6 border-b border-white/10">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-3 text-center md:text-left">
                <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 shrink-0">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
                    Official University Authorization Stamped Letters
                  </h4>
                  <p className="text-xs text-white/75 mt-0.5">
                    Admission letters and Ministry Telex invitations are issued directly by university rectorates with no third-party sub-agents.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <Link
                  href="/#admissions"
                  className="px-4 py-2 bg-[#ffdf00] hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95"
                >
                  Apply For Quota Seat
                </Link>
                <a
                  href={whatsappClean}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5 text-white" />
                  <span>Verify Authorization</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Partner Universities Catalog Grid */}
        <section className="py-12 sm:py-16">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
            {/* Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-4 border-b border-slate-200">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                  ACCREDITED GLOBAL DIRECTORY
                </span>
                <h2 className="heading-tiempos-h2 text-2xl sm:text-3xl text-[#0d2139] mt-2 font-tiempos">
                  Explore Partner Government Medical Colleges
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Click on any university to view comprehensive fee structures, hostel videos, and eligibility criteria.
                </p>
              </div>

              <div className="text-xs text-slate-500 font-semibold bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-2xs shrink-0">
                Showing {partnerCards.length} Premier Medical Institutions ({catalog.activeCountries.length} Countries)
              </div>
            </div>

            {/* University Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              {partnerCards.map((uni: any) => (
                <div
                  key={uni.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group hover:border-[#002147]/40"
                >
                  {/* University Thumbnail Header */}
                  <div>
                    <div className="relative w-full h-48 bg-slate-900 overflow-hidden">
                      <Image
                        src={uni.image}
                        alt={uni.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                        unoptimized
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30" />

                      {/* Top Badges */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#002147]/90 text-white border border-white/20 backdrop-blur-xs flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#ffdf00]" />
                          <span>{uni.city}, {uni.country}</span>
                        </span>

                        <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-600/90 text-white border border-emerald-400/30 backdrop-blur-xs">
                          Est. {uni.established}
                        </span>
                      </div>

                      {/* Bottom Title on Image */}
                      <div className="absolute bottom-3 left-3 right-3">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#ffdf00] drop-shadow-xs">
                          {uni.type}
                        </span>
                        <h3 className="text-base sm:text-lg font-bold text-white leading-snug drop-shadow-sm font-tiempos">
                          {uni.name}
                        </h3>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-5 space-y-4">
                      {/* Fees & Duration Bar */}
                      <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <div>
                          <div className="text-[10px] text-slate-400 font-semibold uppercase">Tuition Fee</div>
                          <div className="text-xs sm:text-sm font-bold text-[#002147] mt-0.5">{uni.tuitionFee}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400 font-semibold uppercase">Hospital Bed Capacity</div>
                          <div className="text-xs sm:text-sm font-bold text-emerald-700 mt-0.5">{uni.beds}</div>
                        </div>
                      </div>

                      {/* Key Features Bullet List */}
                      <div className="space-y-1.5">
                        {uni.features.map((feat: string, i: number) => (
                          <div key={i} className="flex items-start space-x-2 text-xs text-slate-600 font-dm-sans">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>

                      {/* Accreditation Badges */}
                      <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-1.5">
                        {uni.accreditations.map((acc: string, i: number) => (
                          <span
                            key={i}
                            className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200"
                          >
                            {acc}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="p-5 pt-0">
                    <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100">
                      <Link
                        href={uni.slug ? `/university/${uni.slug}` : `/${uni.countrySlug}#universities`}
                        className="w-full py-2.5 px-3 text-center bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors inline-flex items-center justify-center gap-1"
                      >
                        <span>Full Details</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>

                      <Link
                        href="/#admissions"
                        className="w-full py-2.5 px-3 text-center bg-[#002147] hover:bg-[#0c396d] text-white font-bold text-xs rounded-xl transition-colors shadow-xs"
                      >
                        Apply Online
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Rare Education Partner Universities Section */}
        <section className="py-16 bg-white border-y border-slate-200">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                100% REGULATORY ASSURANCE
              </span>
              <h2 className="heading-tiempos-h2 text-2xl sm:text-3xl text-[#0d2139] mt-3 font-tiempos">
                How We Select Our Partner Medical Universities
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2 font-dm-sans">
                Every partner university on Rare Education&apos;s roster undergoes stringent verification according to National Medical Commission (NMC) Gazette 2021 norms.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shadow-xs">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 font-tiempos">
                  Full NMC 2021 Gazette Compliance
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-dm-sans">
                  All institutions strictly follow the 54-month academic course duration plus 12-month clinical internship in the same teaching hospital, conducted 100% in the English medium.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-xs">
                  <Utensils className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 font-tiempos">
                  Dedicated In-House Indian Mess &amp; Hostels
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-dm-sans">
                  Rare Education manages separate boys and girls hostels on campus with 24x7 security, Indian wardens, and authentic North &amp; South Indian meal plans prepared by native Indian chefs.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shadow-xs">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 font-tiempos">
                  Integrated NExT / FMGE / USMLE Coaching
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-dm-sans">
                  Students receive integrated medical licensing exam prep starting from the 1st year with leading Indian clinical faculty and specialized mock test series.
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
                  DIRECT RECTORATE ALLOTMENT
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold text-white font-tiempos">
                  Want Direct Admission in a Government Medical Seat?
                </h3>
                <p className="text-xs sm:text-sm text-white/75 max-w-xl font-dm-sans">
                  Official university admission letters issued within 48 to 72 hours. Talk directly to our Senior Abroad Admissions Counselor.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
                <a
                  href="tel:+919707525025"
                  className="inline-flex items-center space-x-2 bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-xl transition-all shadow-md active:scale-95"
                >
                  <PhoneCall className="w-4 h-4 text-blue-600" />
                  <span>Call +91 97075 25025</span>
                </a>

                <a
                  href={whatsappClean}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-xl transition-all shadow-md active:scale-95"
                >
                  <WhatsAppIcon className="w-4 h-4 text-white" />
                  <span>Chat on WhatsApp</span>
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
      />
    </div>
  );
}
