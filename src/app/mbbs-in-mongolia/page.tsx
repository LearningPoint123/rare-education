import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import University from "@/models/University";
import CountryDestination from "@/models/CountryDestination";
import { cacheLife, cacheTag } from "next/cache";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import {
  MongoliaEnquiryForm,
  MongoliaSyllabusAccordion,
  MongoliaRegulatoryAccordion,
  MongoliaFaqAccordion,
  MongoliaBudgetCalculator,
  MongoliaEligibilityChecker,
  type FaqEntry,
} from "@/components/destinations/MongoliaInteractiveSections";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  CreditCard,
  ExternalLink,
  FileCheck2,
  FileText,
  Globe,
  GraduationCap,
  HeartHandshake,
  Home,
  Languages,
  MapPin,
  MessageSquareQuote,
  PhoneCall,
  Plane,
  ShieldAlert,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Stethoscope,
  Users,
  Utensils,
} from "lucide-react";

export const metadata: Metadata = {
  title: "MBBS in Mongolia 2026–27 | Fees & Universities",
  description:
    "Study MBBS in Mongolia for Indian students. Explore top medical universities in Ulaanbaatar, tuition fees, eligibility, Indian hostels & NMC guidelines.",
  alternates: {
    canonical: "/mbbs-in-mongolia",
  },
  openGraph: {
    title: "MBBS in Mongolia 2026–27 | Fees & Universities | Rare Education",
    description:
      "Compare Mongolia medical universities, 6-year tuition fees, NMC rules, and student hostel facilities for Indian aspirants.",
    url: "/mbbs-in-mongolia",
    type: "website",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "MBBS in Mongolia 2026–27 | Rare Education",
    description:
      "Explore MBBS in Mongolia universities, fees, eligibility & Indian hostel options.",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
  keywords: [
    "MBBS in Mongolia",
    "Study MBBS in Mongolia",
    "MBBS in Mongolia for Indian Students",
    "Mongolia Medical Universities",
    "MBBS Admission in Mongolia",
    "MBBS Fees in Mongolia",
    "Medical Colleges in Mongolia",
    "MBBS Abroad for Indian Students",
    "Mongolia MBBS Eligibility",
    "Mongolia MBBS Admission Process",
    "Medical Education in Mongolia",
    "MBBS in Mongolia Fees for Indian Students",
    "MNUMS Mongolia",
    "RARE GLOBAL",
  ],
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

async function getMongoliaUniversities() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("mongolia-universities");
  try {
    await dbConnect();
    const unis = await University.find({
      country: { $regex: /mongolia/i },
      isActive: { $ne: false },
    })
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();
    return unis ? JSON.parse(JSON.stringify(unis)) : [];
  } catch {
    return [];
  }
}

async function getActiveDestinations() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("country-destinations");
  try {
    await dbConnect();
    const dests = await CountryDestination.find({ isActive: { $ne: false } })
      .sort({ displayOrder: 1, country: 1 })
      .lean();
    return dests ? JSON.parse(JSON.stringify(dests)) : [];
  } catch {
    return [];
  }
}

const QUICK_FACTS = [
  { particular: "Country", details: "Mongolia" },
  { particular: "Capital", details: "Ulaanbaatar" },
  { particular: "Course", details: "General Medicine / Medical Degree" },
  { particular: "Programme Duration", details: "As specified by the university" },
  { particular: "Medium of Instruction", details: "Verify for each programme" },
  { particular: "Academic Session", details: "As announced by the university" },
  {
    particular: "Eligibility",
    details: "Based on university and Indian regulatory requirements",
  },
  {
    particular: "NEET",
    details:
      "Required for Indian students seeking eligibility to practise in India, subject to applicable rules",
  },
  { particular: "Currency", details: "Mongolian Tögrög (MNT)" },
  { particular: "Accommodation", details: "University-dependent" },
  { particular: "Indian Food", details: "Availability varies by university and accommodation" },
  {
    particular: "Admission Process",
    details: "Application, document review and university admission",
  },
  { particular: "Intake", details: "Confirm with the selected university" },
];

const WHY_STUDY_MONGOLIA = [
  {
    code: "5.1",
    title: "International Learning Environment",
    desc: "Studying in another country provides students with an opportunity to experience a new academic and cultural environment. Students can interact with peers from different backgrounds and develop a broader understanding of international healthcare education.",
    icon: "Globe",
  },
  {
    code: "5.2",
    title: "Medical Education Opportunities",
    desc: "Students can explore medical programmes offered by universities in Mongolia. Before selecting a programme, it is essential to review the curriculum, teaching facilities, clinical training arrangements and university credentials.",
    icon: "GraduationCap",
  },
  {
    code: "5.3",
    title: "Exposure to Different Healthcare Systems",
    desc: "International medical education can help students understand how healthcare services operate in different countries. This exposure may support their academic and professional development.",
    icon: "Stethoscope",
  },
  {
    code: "5.4",
    title: "Personal and Professional Development",
    desc: "Living and studying abroad can encourage independence, communication skills, adaptability and cultural awareness.",
    icon: "Award",
  },
  {
    code: "5.5",
    title: "University-Based Admission Options",
    desc: "Students may explore available medical programmes and admission requirements directly through the selected university, subject to its current admission policy.",
    icon: "Building2",
  },
  {
    code: "5.6",
    title: "Guidance Throughout the Admission Journey",
    desc: "With RARE GLOBAL, students can receive guidance on university comparisons, application documentation, admission procedures and pre-departure preparation.",
    icon: "HeartHandshake",
  },
];

const ADVANTAGES_LIST = [
  "Opportunity to explore international medical education.",
  "Experience of a different academic and cultural environment.",
  "Interaction with students from different countries.",
  "Opportunity to compare multiple medical university options.",
  "Development of independence and cross-cultural communication.",
  "Access to university-specific academic and student support facilities, where available.",
];

const CONSIDERATIONS_LIST = [
  "Whether the selected course meets applicable Indian regulatory requirements.",
  "Whether the complete programme is taught in English.",
  "The language required for patient interaction during clinical training.",
  "Availability and quality of affiliated teaching hospitals.",
  "Total tuition and living expenses throughout the course.",
  "Hostel facilities, food arrangements and student support.",
  "Current university recognition and accreditation status.",
  "Licensing examination requirements in the country where they intend to practise.",
];

const COMPARISON_FACTORS = [
  { factor: "University status", verify: "Official institutional recognition" },
  { factor: "Medical programme", verify: "Exact degree awarded" },
  { factor: "Course duration", verify: "Total academic duration" },
  { factor: "Internship", verify: "Duration, location and supervision" },
  { factor: "Teaching language", verify: "Language throughout the programme" },
  { factor: "Clinical training", verify: "Hospitals and patient exposure" },
  { factor: "Tuition fees", verify: "Annual and complete programme cost" },
  { factor: "Accommodation", verify: "Hostel availability and charges" },
  { factor: "Student support", verify: "International student services" },
  { factor: "Licensing", verify: "Eligibility to practise in the country of graduation" },
];

const FEE_COMPONENTS = [
  { component: "Application fee", details: "As charged by the university" },
  { component: "Registration fee", details: "University-specific" },
  { component: "Tuition fee", details: "Depends on programme and academic year" },
  { component: "Hostel fee", details: "Depends on accommodation" },
  { component: "Food expenses", details: "Based on personal arrangements" },
  { component: "Health insurance", details: "As required" },
  { component: "Visa and documentation", details: "Depends on applicable requirements" },
  { component: "Travel expenses", details: "Flight and local transportation" },
  { component: "Personal expenses", details: "Based on lifestyle" },
];

const ELIGIBILITY_ITEMS = [
  {
    num: "01",
    title: "Academic Qualification",
    desc: "Students should have completed Class 12 or an equivalent qualification with Physics, Chemistry and Biology, along with English, in accordance with the applicable requirements.",
  },
  {
    num: "02",
    title: "Minimum Marks",
    desc: "The required percentage or equivalent marks must be checked against the applicable NMC rules and the selected university's admission criteria.",
  },
  {
    num: "03",
    title: "NEET Qualification",
    desc: "Indian students intending to pursue undergraduate medical education abroad and subsequently seek medical registration in India must satisfy the applicable NEET requirements.",
  },
  {
    num: "04",
    title: "Age Requirement",
    desc: "Students must satisfy the applicable minimum age criteria for admission to undergraduate medical education.",
  },
  {
    num: "05",
    title: "Valid Passport",
    desc: "A valid passport is required for international admission and travel.",
  },
  {
    num: "06",
    title: "University-Specific Requirements",
    desc: "Some universities may require English-language proficiency evidence, entrance examinations or additional documents.",
  },
];

const REQUIRED_DOCUMENTS = [
  "Valid passport",
  "Class 10 marksheet and certificate",
  "Class 12 marksheet and certificate",
  "NEET scorecard, where applicable",
  "Recent passport-size photographs",
  "Birth certificate, if requested",
  "Medical fitness certificate",
  "English-language proficiency certificate, if required",
  "University application form",
  "Other documents requested by the university or immigration authorities",
];

const ADMISSION_STAGES = [
  {
    step: "Step 1",
    title: "Initial Counselling",
    desc: "Discuss your academic background, NEET status, budget and preferred medical programme with the RARE GLOBAL counselling team.",
  },
  {
    step: "Step 2",
    title: "University Selection",
    desc: "Compare available medical programmes, institutional credentials, course structure, fees and clinical training.",
  },
  {
    step: "Step 3",
    title: "Document Collection",
    desc: "Prepare academic certificates, passport, photographs and other required documents.",
  },
  {
    step: "Step 4",
    title: "Application Submission",
    desc: "Submit the application through the official university admission process.",
  },
  {
    step: "Step 5",
    title: "Admission Decision",
    desc: "Receive and review the university's official admission decision and fee details.",
  },
  {
    step: "Step 6",
    title: "Visa and Travel Preparation",
    desc: "Complete the applicable visa, insurance, travel and pre-departure formalities.",
  },
  {
    step: "Step 7",
    title: "Arrival and University Registration",
    desc: "Complete the university's enrolment process and begin the academic programme.",
  },
];

const MONGOLIA_VS_INDIA = [
  {
    factor: "Admission system",
    mongolia: "University-specific international admission",
    india: "National and state admission processes",
  },
  {
    factor: "Entrance requirements",
    mongolia: "University criteria and applicable Indian requirements",
    india: "NEET and counselling requirements",
  },
  {
    factor: "Course structure",
    mongolia: "Depends on selected university",
    india: "Governed by Indian medical education regulations",
  },
  {
    factor: "Language",
    mongolia: "Depends on programme",
    india: "Primarily English, with local-language clinical interaction",
  },
  {
    factor: "Clinical training",
    mongolia: "Depends on university and affiliated hospitals",
    india: "Depends on medical college and attached hospitals",
  },
  {
    factor: "Living arrangements",
    mongolia: "May require international accommodation",
    india: "Depends on college and student location",
  },
  {
    factor: "Licensing",
    mongolia: "Must satisfy applicable Indian and foreign regulations",
    india: "Indian regulatory pathway",
  },
  {
    factor: "Overall cost",
    mongolia: "Depends on tuition, travel and living expenses",
    india: "Depends on government/private college and other expenses",
  },
];

const COUNTRY_COMPARISONS = [
  {
    country: "Mongolia",
    focus: "Programme details, clinical exposure, language, climate and overall cost",
  },
  {
    country: "Uzbekistan",
    focus: "University credentials, English-medium teaching, 2.5–3 hr Delhi flights and fees",
  },
  {
    country: "Philippines",
    focus: "100% English-speaking environment, US-patterned MD curriculum and tropical climate",
  },
];

const MONGOLIA_FAQS: FaqEntry[] = [
  {
    q: "Q1. Is Mongolia a suitable destination for Indian students who want to study MBBS abroad?",
    a: "Mongolia may be considered by Indian students exploring international medical education. Students should evaluate the specific university, course, teaching language, clinical training, total cost and future licensing requirements before applying.",
  },
  {
    q: "Q2. Which medical university can Indian students consider in Mongolia?",
    a: "The Mongolian National University of Medical Sciences (MNUMS) is an institution students can research. Its official website provides information about its School of Medicine and Medical Doctor programme. Students must independently verify the precise programme and its suitability for their intended career pathway.",
  },
  {
    q: "Q3. Is the MBBS programme in Mongolia taught in English?",
    a: "MNUMS lists a Medical Doctor programme taught in English. Students should confirm the complete programme structure, clinical training language and patient communication requirements directly with the university.",
  },
  {
    q: "Q4. What is the duration of MBBS in Mongolia?",
    a: "Programme duration depends on the university and qualification. Indian students should confirm that their chosen programme satisfies the applicable NMC foreign medical graduate requirements, including the required course duration and internship.",
  },
  {
    q: "Q5. Is NEET required for Indian students?",
    a: "Indian students intending to pursue medical education abroad and seek registration to practise in India must comply with the applicable NEET and NMC eligibility requirements.",
  },
  {
    q: "Q6. What are the eligibility criteria for MBBS in Mongolia?",
    a: "Eligibility depends on the selected university and applicable Indian regulations. Students generally need a qualifying Class 12 education with the required subjects and must satisfy the relevant age, NEET and other admission requirements.",
  },
  {
    q: "Q7. What is the fee structure for MBBS in Mongolia?",
    a: "Tuition and other expenses vary by university and programme. Students should request a written fee schedule that includes tuition, accommodation, registration, insurance and other charges.",
  },
  {
    q: "Q8. Are hostel facilities available for Indian students?",
    a: "Accommodation arrangements depend on the university. Students should confirm room availability, facilities, charges and security arrangements before travelling.",
  },
  {
    q: "Q9. Is Indian food available in Mongolia?",
    a: "Food arrangements vary by location and accommodation. Students should confirm whether Indian meals, vegetarian food or cooking facilities are available.",
  },
  {
    q: "Q10. Can students practise in India after completing MBBS in Mongolia?",
    a: "Graduates must meet the applicable NMC requirements, including course and internship conditions, registration requirements and the required licensing examination or examinations. A foreign degree alone does not automatically permit medical practice in India.",
  },
  {
    q: "Q11. Can students pursue postgraduate studies after graduating?",
    a: "Eligible graduates may explore postgraduate medical education in different countries, subject to the relevant licensing, admission and examination requirements.",
  },
  {
    q: "Q12. Does RARE GLOBAL help with the admission process?",
    a: "RARE GLOBAL provides counselling and guidance on university selection, documentation, applications and pre-departure preparation. The exact services depend on the selected university and the student's admission requirements.",
  },
  {
    q: "Q13. When should students apply for the 2026–27 intake?",
    a: "Students should check the current admission calendar of their chosen university. Application dates, document deadlines and available seats may differ by programme.",
  },
  {
    q: "Q14. Is it necessary to learn Mongolian?",
    a: "Basic Mongolian can be useful for everyday life. It may also be important for patient communication during clinical training, even where academic teaching is provided in English.",
  },
  {
    q: "Q15. How can I get counselling for MBBS in Mongolia?",
    a: "You can contact RARE GLOBAL to discuss your academic qualifications, NEET status, budget and university preferences. Our counselling team can help you understand the next steps.",
  },
];

const QUICK_NAV = [
  { href: "#quick-facts", label: "Quick Facts" },
  { href: "#why-mongolia", label: "Why Mongolia" },
  { href: "#universities", label: "Universities" },
  { href: "#fees", label: "Fees & Cost" },
  { href: "#eligibility", label: "Eligibility & Docs" },
  { href: "#admission-process", label: "Admission" },
  { href: "#nmc-fmgl", label: "NMC / FMGL" },
  { href: "#hostel-life", label: "Hostel & Life" },
  { href: "#comparisons", label: "Comparisons" },
  { href: "#faqs", label: "FAQs" },
  { href: "#enquire-now", label: "Enquire Now" },
];

export default async function MbbsInMongoliaPage() {
  const [settings, dynamicUniversities, activeDestinations] = await Promise.all([
    getSiteSettings(),
    getMongoliaUniversities(),
    getActiveDestinations(),
  ]);

  const logoUrl = settings?.logoUrl || "/images/logo/main-logo.webp";
  const whatsappClean = (settings?.socialLinks?.whatsapp || settings?.contactPhone || "917717782184").replace(/[^0-9]/g, "");

  const mongoliaDest = activeDestinations.find(
    (d: any) => (d.country || "").toLowerCase() === "mongolia"
  );
  const heroBgImage = mongoliaDest?.heroBgImage || "/images/campus.webp";

  const otherActiveDestinations = activeDestinations.filter(
    (d: any) => (d.country || "").toLowerCase() !== "mongolia"
  );

  return (
    <div className="min-h-screen bg-white text-slate-900 font-dm-sans selection:bg-[#00c0f3] selection:text-[#002147]">
      {/* Structured Data JSON-LD: BreadcrumbList + FAQPage */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://rareeducation.com" },
              {
                "@type": "ListItem",
                position: 2,
                name: "MBBS in Mongolia",
                item: "https://rareeducation.com/mbbs-in-mongolia",
              },
            ],
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: MONGOLIA_FAQS.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }),
        }}
      />

      <SiteHeader logoUrl={logoUrl} />

      {/* Breadcrumb Strip */}
      <nav aria-label="Breadcrumb" className="bg-[#f8fafc] border-b border-slate-200 py-3">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex items-center text-xs sm:text-sm text-slate-600">
          <Link href="/" className="hover:text-[#002147] flex items-center gap-1 transition-colors">
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 mx-2 text-slate-400" />
          <Link href="/#destinations" className="hover:text-[#002147] transition-colors">
            MBBS Abroad
          </Link>
          <ChevronRight className="w-3.5 h-3.5 mx-2 text-slate-400" />
          <span className="font-semibold text-[#002147]">MBBS in Mongolia</span>
        </div>
      </nav>

      {/* ===================================================================== */}
      {/* SECTION 1: HERO BANNER + HERO COUNSELLING FORM                        */}
      {/* ===================================================================== */}
      <section className="relative bg-[#061833] text-white overflow-hidden">
        <Image
          src={heroBgImage}
          alt="Study MBBS in Mongolia - International Medical Education"
          fill
          priority
          unoptimized={Boolean(heroBgImage.startsWith("http") || heroBgImage.startsWith("/uploads"))}
          className="object-cover object-center opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#041226]/95 via-[#092145]/90 to-[#0d2d5e]/80" />
        <div className="absolute -top-28 -right-28 w-96 h-96 bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-amber-300 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" />
              <span>RARE EDUCATION – RARE GLOBAL • Mongolia 2026–27 Guide</span>
            </div>

            <h1 className="font-tiempos text-3xl sm:text-5xl font-medium tracking-tight leading-tight text-white">
              Study MBBS in Mongolia
            </h1>
            <p className="text-lg sm:text-2xl font-medium text-[#e0edf9] leading-snug">
              Build Your Future in Medicine with International Medical Education Opportunities
            </p>

            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Mongolia offers an international study environment for students interested in pursuing
              medical education abroad. With a growing higher education sector, opportunities to
              experience a different culture and access to medical learning environments, Mongolia can
              be considered by Indian students exploring international medical education.
            </p>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              At <strong className="text-white">RARE GLOBAL</strong>, we help aspiring medical students
              and their families understand the admission process, compare available universities,
              review eligibility requirements and make informed decisions about studying MBBS in
              Mongolia. Whether you are beginning your medical education journey or exploring
              alternatives to studying medicine in India, our counselling team can guide you through
              the important steps.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#universities"
                className="px-5 py-3 rounded-full bg-white hover:bg-slate-100 text-[#002147] text-xs sm:text-sm font-bold shadow-lg transition-all inline-flex items-center gap-2"
              >
                <span>Explore Medical Universities</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#enquire-now"
                className="px-5 py-3 rounded-full bg-[#ffdf00] hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-bold shadow-lg transition-all"
              >
                Get Free MBBS Counselling
              </a>
              <a
                href="#mid-enquiry"
                className="px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs sm:text-sm font-semibold backdrop-blur-md transition-all"
              >
                Enquire About Admission 2026–27
              </a>
            </div>

            <p className="text-xs text-slate-300 italic pt-1">
              Admission availability, programme structure and eligibility depend on the selected
              university and applicable regulations.
            </p>
          </div>

          <div className="lg:col-span-5">
            <MongoliaEnquiryForm
              id="hero-enquiry"
              compact
              whatsappClean={whatsappClean}
              heading="Get MBBS in Mongolia Counselling"
              subheading="Verified guidance on university credentials, FMGL compliance, fees and 2026–27 intake."
            />
          </div>
        </div>
      </section>

      {/* Sticky Section Quick-Jump Navigation */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {QUICK_NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-[#002147] hover:text-white text-slate-700 text-xs font-semibold whitespace-nowrap transition-colors"
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* SECTION 2: MONGOLIA MBBS – QUICK FACTS                                */}
      {/* ===================================================================== */}
      <section id="quick-facts" className="py-12 sm:py-16 bg-[#f8fafc] border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-6">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
              Overview at a Glance
            </span>
            <h2 className="heading-tiempos-h2-dark mt-1">Mongolia MBBS – Quick Facts</h2>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#002147] text-white">
                <tr>
                  <th className="px-5 py-3.5 font-semibold w-1/3">Particular</th>
                  <th className="px-5 py-3.5 font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {QUICK_FACTS.map((row, idx) => (
                  <tr key={row.particular} className={idx % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                    <td className="px-5 py-3.5 font-bold text-[#0d2139]">{row.particular}</td>
                    <td className="px-5 py-3.5 text-slate-700">{row.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 3: INTRODUCTION – WHY CONSIDER MONGOLIA FOR MBBS?             */}
      {/* ===================================================================== */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
              Student-First Perspective
            </span>
            <h2 className="heading-tiempos-h2-dark">Why Consider Mongolia for MBBS?</h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              Choosing the right destination for medical education is an important decision for
              students and their families. Students need to consider several factors, including
              university quality, course structure, affordability, language of instruction, clinical
              exposure, student support and future licensing requirements.
            </p>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              Mongolia is one of the international destinations that students may explore while
              comparing medical education opportunities abroad. Its universities offer different
              academic programmes and learning environments, and prospective students should evaluate
              each institution individually before applying.
            </p>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              For Indian students, the most important consideration is not simply the country in
              which they study. It is whether the selected medical programme meets the applicable
              regulatory requirements for their future career plans.{" "}
              <strong className="text-[#0d2139]">RARE GLOBAL</strong> helps students understand these
              considerations and compare university options before making an admission decision.
            </p>
          </div>

          <div className="lg:col-span-5 bg-[#f4f8ff] border border-blue-200 rounded-2xl p-6 sm:p-7 space-y-4">
            <h3 className="text-lg font-bold text-[#0d2139] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#0284c7]" />
              <span>What Matters Most Before Applying</span>
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
              {[
                "Verify full-course official recognition and accreditation",
                "Confirm NMC FMGL (54 months + 12-month internship) alignment",
                "Validate English medium across pre-clinical & clinical years",
                "Check affiliated hospital exposure and written total fee schedule",
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 4: WHY STUDY MBBS IN MONGOLIA? (6 PILLARS)                    */}
      {/* ===================================================================== */}
      <section id="why-mongolia" className="py-12 sm:py-16 bg-[#f8fafc] border-y border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-8">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
              Key Benefits &amp; Scope
            </span>
            <h2 className="heading-tiempos-h2-dark mt-1">Why Study MBBS in Mongolia?</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {WHY_STUDY_MONGOLIA.map((item) => (
              <div
                key={item.code}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-all space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-[#0284c7]">
                    {item.icon === "Globe" && <Globe className="w-5 h-5" />}
                    {item.icon === "GraduationCap" && <GraduationCap className="w-5 h-5" />}
                    {item.icon === "Stethoscope" && <Stethoscope className="w-5 h-5" />}
                    {item.icon === "Award" && <Award className="w-5 h-5" />}
                    {item.icon === "Building2" && <Building2 className="w-5 h-5" />}
                    {item.icon === "HeartHandshake" && <HeartHandshake className="w-5 h-5" />}
                  </span>
                  <span className="text-xs font-bold text-slate-400">{item.code}</span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#0d2139]">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 5: ADVANTAGES AND IMPORTANT CONSIDERATIONS                    */}
      {/* ===================================================================== */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-6">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
              Balanced Assessment
            </span>
            <h2 className="heading-tiempos-h2-dark mt-1">
              Advantages and Considerations of Studying MBBS in Mongolia
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-6 space-y-4">
              <h3 className="text-lg font-bold text-[#0d2139] flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Key Advantages</span>
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-800">
                {ADVANTAGES_LIST.map((adv) => (
                  <li key={adv} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{adv}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-6 space-y-4">
              <h3 className="text-lg font-bold text-[#0d2139] flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <span>Important Considerations to Evaluate</span>
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-800">
                {CONSIDERATIONS_LIST.map((con) => (
                  <li key={con} className="flex items-start gap-2.5">
                    <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#002147] text-white text-xs sm:text-sm font-medium text-center">
            A good admission decision requires checking both the advantages and the practical
            challenges before paying any university fees.
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 6 & 7: TOP MEDICAL UNIVERSITIES & UNIVERSITY COMPARISON       */}
      {/* ===================================================================== */}
      <section id="universities" className="py-12 sm:py-16 bg-[#f8fafc] border-y border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-10">
          <div className="space-y-2 max-w-4xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
              Institutional Due Diligence
            </span>
            <h2 className="heading-tiempos-h2-dark">Top Medical Universities in Mongolia</h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              Mongolia has higher education institutions offering medical and health-related
              programmes. Students should assess each university based on its official programme
              details, institutional status, clinical training arrangements and international student
              admission policy.
            </p>
          </div>

          {/* Dynamic Active Partner Universities in Mongolia (Featured Top Showcase) */}
          {dynamicUniversities.length > 0 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="heading-tiempos-card text-xl sm:text-2xl text-[#0d2139]">
                    Featured Medical Universities in Mongolia ({dynamicUniversities.length})
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                    Live universities configured for Mongolia in Rare Education directory — click any
                    university to view full profile, courses and seat details.
                  </p>
                </div>
                <Link
                  href="/universities"
                  className="text-xs font-bold text-[#002147] hover:underline inline-flex items-center gap-1"
                >
                  <span>Browse All Partner Universities</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {dynamicUniversities.map((u: any) => {
                  const uniSlug =
                    u.slug ||
                    u.name
                      .toLowerCase()
                      .replace(/\(.*?\)/g, "")
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/^-+|-+$/g, "");
                  const openSeats =
                    typeof u.totalQuotaSeats === "number" && typeof u.filledSeats === "number"
                      ? Math.max(0, u.totalQuotaSeats - u.filledSeats)
                      : null;

                  return (
                    <div
                      key={u._id}
                      className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col"
                    >
                      {/* Campus Photo Header (from Admin Panel) */}
                      <div className="relative h-48 sm:h-52 w-full bg-[#0d2139]">
                        {(() => {
                          const uniImg = u.imageUrl || heroBgImage || "/images/campus.webp";
                          return (
                            <Image
                              src={uniImg}
                              alt={u.name}
                              fill
                              loading="lazy"
                              decoding="async"
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                              className="object-cover"
                              unoptimized={Boolean(uniImg.startsWith("http") || uniImg.startsWith("/uploads"))}
                            />
                          );
                        })()}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#041226]/90 via-[#041226]/35 to-transparent" />
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                          <span className="px-2.5 py-1 rounded-full bg-white/95 text-[#0d2139] text-[11px] font-bold flex items-center gap-1 shadow-xs">
                            <MapPin className="w-3 h-3 text-[#0284c7]" />
                            <span>{u.city || "Ulaanbaatar"}, Mongolia</span>
                          </span>
                          {u.establishedYear && (
                            <span className="px-2.5 py-1 rounded-full bg-[#002147]/90 text-amber-300 border border-white/20 text-[11px] font-bold">
                              Est. {u.establishedYear}
                            </span>
                          )}
                        </div>
                        <div className="absolute bottom-3 left-4 right-4 text-white">
                          <p className="text-[11px] font-semibold text-amber-300">
                            {u.ranking || "Accredited Medical University in Mongolia"}
                          </p>
                          <h4 className="font-tiempos text-xl sm:text-2xl font-medium text-white leading-snug">
                            {u.name}
                          </h4>
                        </div>
                      </div>

                      {/* University Body */}
                      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-4">
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            {u.description}
                          </p>

                          {/* Recognition & Student Facility Badges */}
                          <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                            {u.nmcApproved && (
                              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                NMC Criteria Aligned
                              </span>
                            )}
                            {u.whoRecognized && (
                              <span className="px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                                WHO / WDOMS Listed
                              </span>
                            )}
                            {u.mediumOfInstruction && (
                              <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                                {u.mediumOfInstruction}
                              </span>
                            )}
                            {u.indianMessAvailable && (
                              <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                                Indian Mess Info Available
                              </span>
                            )}
                          </div>

                          {/* 4-Column Quick Snapshot */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                              <span className="block text-[10px] text-slate-500 font-medium">
                                Tuition / Year
                              </span>
                              <span className="text-xs font-bold text-[#0d2139]">
                                {u.tuitionFeePerYear || "Verify Fee"}
                              </span>
                            </div>
                            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                              <span className="block text-[10px] text-slate-500 font-medium">
                                Hostel / Year
                              </span>
                              <span className="text-xs font-bold text-[#0d2139]">
                                {u.hostelFeePerYear || "Verify Hostel"}
                              </span>
                            </div>
                            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                              <span className="block text-[10px] text-slate-500 font-medium">
                                Duration
                              </span>
                              <span className="text-xs font-bold text-[#0d2139]">
                                {u.courseDuration || "5+1 Years"}
                              </span>
                            </div>
                            <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-200">
                              <span className="block text-[10px] text-blue-700 font-medium">
                                Open Seats
                              </span>
                              <span className="text-xs font-bold text-[#002147]">
                                {openSeats !== null
                                  ? `${openSeats} of ${u.totalQuotaSeats}`
                                  : "2026–27 Open"}
                              </span>
                            </div>
                          </div>

                          {/* Active MBBS Programme Only */}
                          {(() => {
                            const mbbsCourses = Array.isArray(u.courses)
                              ? u.courses.filter(
                                  (c: any) =>
                                    (c.code === "MBBS" ||
                                      /mbbs|general medicine/i.test(c.name || "")) &&
                                    !/bds|dentistry|residency|postgraduate/i.test(
                                      `${c.name || ""} ${c.code || ""} ${c.level || ""}`
                                    )
                                )
                              : [];
                            return (
                              <div className="space-y-1.5">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                  MBBS Admission Programme (Undergraduate Only)
                                </p>
                                <div className="flex flex-wrap gap-2">
                                  {mbbsCourses.length > 0 ? (
                                    mbbsCourses.map((c: any) => (
                                      <span
                                        key={c._id || c.name}
                                        className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-[#0d2139] text-[11px] font-semibold"
                                      >
                                        {c.name} • {c.duration}
                                      </span>
                                    ))
                                  ) : (
                                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-[#0d2139] text-[11px] font-semibold">
                                      General Medicine (MBBS / MD) • {u.courseDuration || "5+1 Years"}
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })()}
                        </div>

                        {/* Card Actions */}
                        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                          <Link
                            href={`/university/${uniSlug}`}
                            className="px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#0d2d58] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <span>View Full University Profile</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                          <div className="flex items-center gap-2">
                            <a
                              href="#mid-enquiry"
                              className="px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#002147] border border-sky-200 text-xs font-semibold transition-colors"
                            >
                              Enquire Seats
                            </a>
                            {u.websiteUrl && (
                              <a
                                href={u.websiteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Official University Website"
                                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-[#002147] hover:bg-slate-50 transition-colors"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Highlighted Flagship Card: MNUMS Due Diligence */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#002147] border border-blue-200 text-xs font-semibold">
                <Building2 className="w-3.5 h-3.5" />
                <span>Primary Institution for Research</span>
              </div>
              <h3 className="heading-tiempos-card text-2xl text-[#0d2139]">
                Mongolian National University of Medical Sciences (MNUMS)
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                The Mongolian National University of Medical Sciences is an important institution to
                investigate when researching medical education in Mongolia.
              </p>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  What students should review before applying:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    "Official university status and accreditation",
                    "Availability of the relevant medical degree for international students",
                    "Current curriculum and programme duration",
                    "Language of instruction across all academic years",
                    "Clinical training and hospital affiliations",
                    "Tuition fees and other university charges",
                    "Hostel and international student support",
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href="https://mnums.edu.mn/en/schools/med"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#0d2d58] text-white text-xs font-semibold transition-colors"
                >
                  <span>Visit MNUMS School of Medicine</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href="#mid-enquiry"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#002147] border border-sky-200 text-xs font-semibold transition-colors"
                >
                  <span>Verify MNUMS Fee &amp; Seat Availability</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
              <h4 className="text-sm font-bold text-[#0d2139]">
                Other Medical Education Institutions &amp; Document Checklist
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Other institutions should be considered only after confirming that they offer the
                specific medical qualification required by the student. Before publishing or relying on
                a university profile, RARE GLOBAL recommends obtaining:
              </p>
              <ul className="space-y-2 text-xs text-slate-700">
                {[
                  "Official university programme brochure",
                  "Current international admission guidelines",
                  "Full written fee schedule",
                  "Official medium-of-instruction confirmation",
                  "Clinical rotation and hospital training details",
                  "Relevant accreditation and recognition documentation",
                ].map((doc) => (
                  <li key={doc} className="flex items-center gap-2">
                    <FileCheck2 className="w-3.5 h-3.5 text-[#0284c7] shrink-0" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 font-medium">
                Do not add a university to your shortlist solely because it appears in an online
                directory or promotional material.
              </div>
            </div>
          </div>

          {/* Section 7: University Comparison Table */}
          <div className="space-y-4">
            <div>
              <h3 className="heading-tiempos-card text-xl sm:text-2xl text-[#0d2139]">
                University Comparison – What Should Students Check?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Rather than choosing a university only on the basis of advertisements, compare these 10
                critical factors:
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#0d2139] text-white">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold w-1/3">Comparison Factor</th>
                    <th className="px-5 py-3.5 font-semibold">What to Verify</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {COMPARISON_FACTORS.map((row, idx) => (
                    <tr key={row.factor} className={idx % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                      <td className="px-5 py-3 font-bold text-[#0d2139]">{row.factor}</td>
                      <td className="px-5 py-3 text-slate-700">{row.verify}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs sm:text-sm text-[#002147] font-medium">
              <strong>RARE GLOBAL recommendation:</strong> A university should be recommended only
              after its documents and programme details have been reviewed.
            </div>
          </div>

          {/* Section 34 Mid-Page Enquiry Form Placement */}
          <div id="mid-enquiry" className="pt-2">
            <MongoliaEnquiryForm
              whatsappClean={whatsappClean}
              heading="Request Verified University Comparison & Fee Sheet"
              subheading="Connect with our counsellors for official brochures, accreditation confirmation and 2026–27 admission dates."
            />
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 8 & 9: MBBS FEES STRUCTURE & TOTAL COST BREAKDOWN             */}
      {/* ===================================================================== */}
      <section id="fees" className="py-12 sm:py-16 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-8">
          <div className="max-w-3xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
              Financial Planning
            </span>
            <h2 className="heading-tiempos-h2-dark">MBBS Fees in Mongolia &amp; Total Cost Breakdown</h2>
            <p className="text-sm text-slate-700">
              The total cost of medical education depends on the selected university, programme,
              accommodation, lifestyle and exchange rate. Request a complete written fee schedule
              before making a financial commitment.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#002147] text-white">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Expense Component</th>
                    <th className="px-5 py-3.5 font-semibold">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {FEE_COMPONENTS.map((f, idx) => (
                    <tr key={f.component} className={idx % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                      <td className="px-5 py-3 font-bold text-[#0d2139]">{f.component}</td>
                      <td className="px-5 py-3 text-slate-700">{f.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:col-span-5 bg-[#f8fafc] border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <h3 className="text-lg font-bold text-[#0d2139]">Understanding the Total Cost</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Students should calculate the total estimated cost for the entire programme rather
                  than comparing only the first-year tuition fee:
                </p>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                  {[
                    "Tuition fees for all academic years",
                    "Registration and examination charges",
                    "Hostel and accommodation expenses",
                    "Food and daily living expenses",
                    "Health insurance",
                    "Visa and travel expenses",
                    "Additional academic or administrative charges",
                  ].map((pt) => (
                    <li key={pt} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href="#enquire-now"
                className="w-full py-3 px-4 rounded-xl bg-[#002147] hover:bg-[#0d2d58] text-white text-xs sm:text-sm font-bold text-center transition-colors"
              >
                Request the Latest Mongolia MBBS Fee Structure
              </a>
            </div>
          </div>

          <MongoliaBudgetCalculator />
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 10 & 11: ELIGIBILITY CRITERIA & DOCUMENTS REQUIRED            */}
      {/* ===================================================================== */}
      <section id="eligibility" className="py-12 sm:py-16 bg-[#f8fafc] border-y border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-12">
          {/* Eligibility */}
          <div className="space-y-6">
            <div className="max-w-3xl">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
                Admission Requirements
              </span>
              <h2 className="heading-tiempos-h2-dark mt-1">Eligibility for MBBS in Mongolia</h2>
              <p className="text-sm text-slate-700 mt-1">
                General eligibility considerations for Indian students based on university policies
                and applicable Indian rules:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {ELIGIBILITY_ITEMS.map((el) => (
                <div
                  key={el.num}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2"
                >
                  <span className="text-xs font-bold text-[#0284c7]">{el.num}</span>
                  <h3 className="text-base font-bold text-[#0d2139]">{el.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{el.desc}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-600 italic">
              Eligibility requirements can change. Always verify the latest NMC rules and the selected
              university&apos;s official admission policy before applying.
            </p>

            <MongoliaEligibilityChecker />
          </div>

          {/* Documents Required */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-4">
              <h3 className="heading-tiempos-card text-2xl text-[#0d2139]">
                Documents Required for MBBS Admission in Mongolia
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {REQUIRED_DOCUMENTS.map((doc) => (
                  <div
                    key={doc}
                    className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 bg-slate-50 px-3 py-2.5 rounded-xl border border-slate-200"
                  >
                    <FileText className="w-4 h-4 text-[#002147] shrink-0 mt-0.5" />
                    <span>{doc}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#002147] text-white rounded-2xl p-6 space-y-3">
              <h4 className="text-lg font-bold text-white">Document Preparation Support</h4>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                RARE GLOBAL can guide students in preparing, reviewing and organising their admission
                documents according to the selected university&apos;s requirements before application
                submission.
              </p>
              <a
                href="#enquire-now"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ffdf00] hover:underline"
              >
                <span>Get Free Document Checklist Review</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 12, 13, 14, 15: ADMISSION PROCESS, DURATION, SYLLABUS, MEDIUM */}
      {/* ===================================================================== */}
      <section id="admission-process" className="py-12 sm:py-16 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-14">
          {/* 12. Admission Process */}
          <div className="space-y-6">
            <div className="max-w-3xl">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
                Step-by-Step Roadmap
              </span>
              <h2 className="heading-tiempos-h2-dark mt-1">MBBS Admission Process in Mongolia</h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                The admission journey generally involves the following 7 stages (exact sequence may
                vary by university):
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {ADMISSION_STAGES.map((st) => (
                <div
                  key={st.step}
                  className="bg-[#f8fafc] rounded-2xl border border-slate-200 p-5 space-y-2"
                >
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#002147] text-white text-[11px] font-bold">
                    {st.step}
                  </span>
                  <h3 className="text-base font-bold text-[#0d2139]">{st.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{st.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 13 & 15. Course Duration + Medium of Instruction */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#f8fafc] rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="heading-tiempos-card text-xl text-[#0d2139] flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#0284c7]" />
                <span>Course Duration &amp; Academic Structure</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Duration and structure depend on the university and qualification. Indian students
                must confirm that the programme satisfies applicable foreign medical graduate
                requirements. Typical academic structure includes:
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                {[
                  "Pre-medical / foundational education (if applicable)",
                  "Basic medical sciences",
                  "Pre-clinical learning",
                  "Clinical subjects",
                  "Practical and laboratory training",
                  "Hospital-based clinical exposure",
                  "Supervised internship / clinical practice",
                ].map((s) => (
                  <li key={s} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs font-semibold text-[#0d2139]">
                Always obtain the official year-wise curriculum before admission.
              </p>
            </div>

            <div className="bg-[#f8fafc] rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="heading-tiempos-card text-xl text-[#0d2139] flex items-center gap-2">
                <Languages className="w-5 h-5 text-[#0284c7]" />
                <span>Medium of Instruction</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Language of instruction is one of the most decisive factors for Indian students.
                Before enrolling, confirm:
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                {[
                  "Whether all academic subjects are taught in English",
                  "Whether lectures, examinations and learning materials are in English",
                  "Whether clinical training is conducted in English",
                  "Whether local-language learning is required for patient communication",
                  "Whether the university provides formal language support",
                ].map((m) => (
                  <li key={m} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#0284c7] shrink-0 mt-0.5" />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
                Do not assume a programme is fully English-medium solely because promotional flyers
                mention an English track.
              </div>
            </div>
          </div>

          {/* 14. MBBS Syllabus Accordion */}
          <div className="space-y-4">
            <div>
              <h3 className="heading-tiempos-card text-xl sm:text-2xl text-[#0d2139]">
                MBBS Syllabus – Major Subjects
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Expand each phase below to view core foundational, para-clinical and clinical medical
                subjects:
              </p>
            </div>
            <MongoliaSyllabusAccordion />
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 16, 17, 18: NMC / FMGL GUIDELINES, FMGE / NExT, SCHOLARSHIPS  */}
      {/* ===================================================================== */}
      <section id="nmc-fmgl" className="py-12 sm:py-16 bg-[#f8fafc] border-y border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-10">
          <div className="space-y-4">
            <div className="max-w-3xl">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-600">
                Regulatory Compliance (India)
              </span>
              <h2 className="heading-tiempos-h2-dark mt-1">
                NMC Guidelines, FMGL Regulations (2021) &amp; FMGE / NExT
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 mt-1">
                Indian students planning to study medicine abroad and return to India for practice must
                verify full compliance with National Medical Commission (NMC) regulations before paying
                any fees.
              </p>
            </div>
            <MongoliaRegulatoryAccordion />
          </div>

          {/* 18. Scholarships & Financial Assistance */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
            <h3 className="heading-tiempos-card text-xl text-[#0d2139] flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#0284c7]" />
              <span>Scholarships &amp; Financial Assistance</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-700">
              Availability depends on the university, programme, eligibility and financial institution
              policies. Students can enquire with RARE GLOBAL about:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                "University scholarships",
                "Merit-based financial support",
                "International student scholarships",
                "Education loans from eligible financial institutions",
                "Bank documentation requirements",
                "Family financial planning",
              ].map((sc) => (
                <div
                  key={sc}
                  className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-medium text-slate-800 flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{sc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 19, 20, 21, 22, 23, 24: HOSTEL, FOOD, LIFE, CLIMATE, SAFETY   */}
      {/* ===================================================================== */}
      <section id="hostel-life" className="py-12 sm:py-16 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-10">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
              Campus &amp; Living Guide
            </span>
            <h2 className="heading-tiempos-h2-dark mt-1">
              Hostel, Indian Food, Climate, Language &amp; Student Support
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 19. Hostel & Accommodation */}
            <div className="bg-[#f8fafc] rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="text-lg font-bold text-[#0d2139] flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#0284c7]" />
                <span>Hostel &amp; Accommodation Facilities</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Verify these arrangements directly with the university or accommodation provider before
                departure:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                {[
                  "On-campus vs off-campus options",
                  "Room-sharing arrangements",
                  "Heating facilities (crucial in winter)",
                  "Bathroom and kitchen facilities",
                  "Internet connectivity",
                  "Laundry facilities",
                  "Security and access arrangements",
                  "Distance from buildings & hospitals",
                  "Annual charges and deposit rules",
                ].map((h) => (
                  <div key={h} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 20. Indian Food & Student Facilities */}
            <div className="bg-[#f8fafc] rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="text-lg font-bold text-[#0d2139] flex items-center gap-2">
                <Utensils className="w-5 h-5 text-[#0284c7]" />
                <span>Indian Food &amp; Dietary Arrangements</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Before travelling, Indian students should confirm meal options:
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                {[
                  "Availability of Indian or vegetarian food",
                  "University cafeteria facilities",
                  "Nearby grocery stores and Indian ingredients",
                  "Self-cooking facilities in hostel kitchens (if permitted)",
                  "Dietary arrangements for specific preferences",
                ].map((fd) => (
                  <li key={fd} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{fd}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-slate-500">
                Where Indian mess services are not officially provided, plan alternative cooking/meal
                arrangements in advance.
              </p>
            </div>
          </div>

          {/* 21, 22, 23, 24 Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 21. Student Life */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
              <h3 className="text-base sm:text-lg font-bold text-[#0d2139] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#0284c7]" />
                <span>Student Life in Mongolia</span>
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                <li>
                  <strong>Cultural Exposure:</strong> Distinctive Mongolian heritage and traditions
                  help develop global awareness.
                </li>
                <li>
                  <strong>International Student Community:</strong> Ask your university about student
                  societies, campus events and peer networks.
                </li>
                <li>
                  <strong>Independent Living:</strong> Build life skills in budgeting, daily routines
                  and academic discipline.
                </li>
                <li>
                  <strong>Exploring Mongolia:</strong> Scenic landscapes and heritage destinations
                  during permitted university breaks.
                </li>
              </ul>
            </div>

            {/* 22. Climate & Living Conditions */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
              <h3 className="text-base sm:text-lg font-bold text-[#0d2139] flex items-center gap-2">
                <Snowflake className="w-5 h-5 text-[#0284c7]" />
                <span>Climate &amp; Living Conditions</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Mongolia has a continental climate with long, cold winters and short, warm summers.
                Ulaanbaatar experiences severe winter conditions. Prepare in advance with:
              </p>
              <div className="flex flex-wrap gap-2 text-xs">
                {[
                  "Thermal & heavy winter clothing",
                  "Insulated footwear",
                  "Confirmed hostel heating",
                  "Winter commute planning",
                ].map((c) => (
                  <span
                    key={c}
                    className="px-3 py-1 rounded-full bg-sky-50 text-sky-800 border border-sky-200 font-medium"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            {/* 23. Language & Communication */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
              <h3 className="text-base sm:text-lg font-bold text-[#0d2139] flex items-center gap-2">
                <Languages className="w-5 h-5 text-[#0284c7]" />
                <span>Language &amp; Clinical Communication</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Mongolian is used in everyday life. Even when medical academics are taught in English,
                learning basic Mongolian phrases is valuable for shopping, local transport and
                communicating with patients during hospital clinical training.
              </p>
            </div>

            {/* 24. Safety & Student Support */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
              <h3 className="text-base sm:text-lg font-bold text-[#0d2139] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <span>Safety &amp; Student Support</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Before travelling, obtain official university emergency contacts, local police/medical
                numbers, active health insurance documentation, hostel security rules and immigration
                compliance guidelines.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 25, 26, 27: CAREER PATHWAYS & COMPARISONS                     */}
      {/* ===================================================================== */}
      <section id="comparisons" className="py-12 sm:py-16 bg-[#f8fafc] border-y border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-12">
          {/* 25. Career Opportunities */}
          <div className="space-y-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
                Post-Graduation Scope
              </span>
              <h2 className="heading-tiempos-h2-dark mt-1">
                Career Opportunities After MBBS in Mongolia
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                {
                  title: "Medical Practice in India",
                  desc: "Complete applicable NMC requirements, licensing exams (NExT/FMGE) and mandatory internship.",
                },
                {
                  title: "Postgraduate Specialisation",
                  desc: "Explore MD/MS or PG pathways subject to the target country's admission & licensing rules.",
                },
                {
                  title: "Medical Practice in Mongolia",
                  desc: "Subject to local Mongolian medical licensing, language & registration criteria.",
                },
                {
                  title: "International Pathways",
                  desc: "Explore global licensing exams (such as USMLE / PLAB) and immigration requirements.",
                },
                {
                  title: "Research & Healthcare",
                  desc: "Pursue medical research, public health or healthcare administration roles.",
                },
              ].map((cp) => (
                <div
                  key={cp.title}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2"
                >
                  <Briefcase className="w-5 h-5 text-[#0284c7]" />
                  <h3 className="text-sm font-bold text-[#0d2139]">{cp.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{cp.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 26. Mongolia vs India */}
          <div className="space-y-4">
            <h3 className="heading-tiempos-card text-xl sm:text-2xl text-[#0d2139]">
              MBBS in Mongolia vs MBBS in India
            </h3>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm min-w-[640px]">
                <thead className="bg-[#002147] text-white">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Comparison Factor</th>
                    <th className="px-5 py-3.5 font-semibold">Mongolia</th>
                    <th className="px-5 py-3.5 font-semibold">India</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {MONGOLIA_VS_INDIA.map((row, idx) => (
                    <tr key={row.factor} className={idx % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                      <td className="px-5 py-3 font-bold text-[#0d2139]">{row.factor}</td>
                      <td className="px-5 py-3 text-slate-700">{row.mongolia}</td>
                      <td className="px-5 py-3 text-slate-700">{row.india}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 27. Mongolia vs Other MBBS Abroad Destinations */}
          <div className="space-y-4">
            <h3 className="heading-tiempos-card text-xl sm:text-2xl text-[#0d2139]">
              Mongolia vs Other MBBS Abroad Destinations
            </h3>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#0d2139] text-white">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold w-1/4">Country</th>
                    <th className="px-5 py-3.5 font-semibold">What Students Should Evaluate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {COUNTRY_COMPARISONS.map((c, idx) => (
                    <tr key={c.country} className={idx % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                      <td className="px-5 py-3 font-bold text-[#0d2139]">{c.country}</td>
                      <td className="px-5 py-3 text-slate-700">{c.focus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-600">
              There is no universally best country for every student. The right choice depends on
              academic background, budget, career goals and programme eligibility.
            </p>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 28, 29, 30: ADMISSION TIMELINE, TESTIMONIALS, WHY RARE GLOBAL */}
      {/* ===================================================================== */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-12">
          {/* 28. Admission Timeline 2026-27 */}
          <div className="bg-[#0d2139] text-white rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Intake Planning
                </span>
                <h2 className="font-tiempos text-2xl sm:text-3xl font-medium text-white mt-1">
                  Admission Timeline for 2026–27
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-medium text-slate-200 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-300" />
                <span>MNUMS Example Window: 1 April – 15 June</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
              {ADMISSION_STAGES.map((st) => (
                <div key={st.step} className="bg-white/10 border border-white/15 rounded-xl p-3.5">
                  <span className="text-[11px] font-bold text-amber-300 block">{st.step}</span>
                  <p className="text-xs font-semibold text-white mt-1">{st.title}</p>
                </div>
              ))}
            </div>

            <p className="text-xs text-slate-200 leading-relaxed">
              <strong>Current University Calendar Example:</strong> MNUMS publishes a separate
              admission calendar for international applicants (its calendar lists international
              bachelor&apos;s registration from 1 April to 15 June). Students must verify the exact
              programme notice before applying.
            </p>
          </div>

          {/* 29 & 30. Why Choose RARE GLOBAL + Testimonials Guidance */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-[#f8fafc] border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
                  Transparent Advisory
                </span>
                <h2 className="heading-tiempos-h2-dark mt-1">
                  Why Choose RARE GLOBAL for MBBS Abroad Counselling?
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    t: "Personalised Counselling",
                    d: "Understand academic profile, goals and budget before shortlisting options.",
                  },
                  {
                    t: "University Comparison",
                    d: "Review universities based on programme details, credentials and admission criteria.",
                  },
                  {
                    t: "Transparent Fee Guidance",
                    d: "Clarity on tuition, accommodation, living expenses and extra charges before committing.",
                  },
                  {
                    t: "Admission Documentation",
                    d: "Guided support on application forms, certificates and university checklists.",
                  },
                  {
                    t: "Visa & Pre-Departure Guidance",
                    d: "Structured briefing on visa documentation, insurance and travel readiness.",
                  },
                  {
                    t: "Parent Communication & Support",
                    d: "Parents receive full transparency on commitments, timelines and student transition.",
                  },
                ].map((item) => (
                  <div key={item.t} className="bg-white rounded-xl border border-slate-200 p-4 space-y-1">
                    <h3 className="text-sm font-bold text-[#0d2139]">{item.t}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.d}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-600 italic">
                Our Commitment: We focus on informed decisions, clear communication and responsible
                counselling. Admission, visa approval, licensing and career outcomes are subject to the
                relevant university and government authorities.
              </p>
            </div>

            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                  <MessageSquareQuote className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#0d2139]">
                  Student Testimonials &amp; Stories
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Real Experiences. Informed Decisions. Stronger Futures. Student stories focus on
                  university selection, documentation support, pre-departure readiness and campus life.
                </p>
                <blockquote className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 italic leading-relaxed">
                  &ldquo;RARE GLOBAL guided us through the university selection and admission process.
                  The counselling team helped us understand the documentation and important steps
                  before starting our journey.&rdquo;
                </blockquote>
              </div>
              <p className="text-[11px] text-slate-500">
                RARE GLOBAL publishes only verified student experiences with student consent.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 31: FREQUENTLY ASKED QUESTIONS (15 Q&As)                      */}
      {/* ===================================================================== */}
      <section id="faqs" className="py-12 sm:py-16 bg-[#f8fafc] border-y border-slate-200">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
              Clarifications
            </span>
            <h2 className="heading-tiempos-h2-dark">Frequently Asked Questions – MBBS in Mongolia</h2>
          </div>

          <MongoliaFaqAccordion faqs={MONGOLIA_FAQS} />
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 32: EXPLORE OTHER MBBS ABROAD DESTINATIONS                    */}
      {/* ===================================================================== */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0284c7]">
                Compare Countries
              </span>
              <h2 className="heading-tiempos-h2-dark mt-1">
                Explore Other MBBS Abroad Destinations
              </h2>
            </div>
            <span className="text-xs text-slate-500">
              Showing active partner destinations configured in Rare Education Admin
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {otherActiveDestinations.length > 0 ? (
              otherActiveDestinations.map((dest: any) => (
                <Link
                  key={dest._id || dest.country}
                  href={`/${dest.slug || `mbbs-in-${dest.country.toLowerCase()}`}`}
                  className="group bg-[#f8fafc] hover:bg-white rounded-2xl border border-slate-200 hover:border-[#002147] p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{dest.flag || "🌐"}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-[#0284c7] border border-sky-200 text-[11px] font-semibold">
                        {dest.startingFee || "Compare Programme"}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#0d2139] group-hover:text-[#002147]">
                      MBBS in {dest.country}
                    </h3>
                    <p className="text-xs text-slate-600">
                      {dest.tag || "Compare medical university programmes, fees and eligibility."}
                    </p>
                  </div>
                  <div className="text-xs font-bold text-[#002147] flex items-center gap-1.5">
                    <span>Explore destination</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              ))
            ) : (
              [
                {
                  country: "Uzbekistan",
                  href: "/mbbs-in-uzbekistan",
                  desc: "Learn about admission requirements, universities and student life.",
                },
                {
                  country: "Philippines",
                  href: "/mbbs-in-philippines",
                  desc: "Explore English-medium MD medical pathways and clinical programmes.",
                },
              ].map((d) => (
                <Link
                  key={d.country}
                  href={d.href}
                  className="group bg-[#f8fafc] hover:bg-white rounded-2xl border border-slate-200 hover:border-[#002147] p-6 shadow-xs transition-all space-y-3"
                >
                  <h3 className="text-lg font-bold text-[#0d2139]">MBBS in {d.country}</h3>
                  <p className="text-xs text-slate-600">{d.desc}</p>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#002147]">
                    <span>Explore destination</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 33 & 34: FINAL CALL TO ACTION + LIVE ENQUIRY FORM             */}
      {/* ===================================================================== */}
      <section
        id="enquire-now"
        className="relative overflow-hidden py-16 sm:py-20 bg-gradient-to-br from-[#041226] via-[#002147] to-[#0f3575] text-white"
      >
        <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-sky-400/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-amber-300">
              Start Your Medical Education Journey
            </span>
            <h2 className="font-tiempos text-3xl sm:text-4xl lg:text-[42px] font-medium text-white leading-tight">
              Your Medical Career Begins with the Right Decision
            </h2>
            <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed max-w-xl">
              Let RARE GLOBAL help you explore your options and plan your next steps with clarity
              and confidence:
            </p>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-100">
              {[
                "Get professional guidance for MBBS in Mongolia",
                "Discuss your academic & NEET eligibility",
                "Explore available university options & official credentials",
                "Understand the complete written fee structure",
                "Review admission, visa & pre-departure requirements",
              ].map((pt) => (
                <li
                  key={pt}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/10"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#ffdf00] shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(
                  "Hello RARE GLOBAL, I want free counselling for MBBS in Mongolia 2026-27."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-bold shadow-lg shadow-emerald-950/30 inline-flex items-center gap-2 transition-all"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Speak on WhatsApp</span>
              </a>
              <Link
                href="/contact"
                className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Contact Admission Desk</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <MongoliaEnquiryForm
              whatsappClean={whatsappClean}
              heading="Get MBBS in Mongolia Counselling"
              subheading="Submit your details to connect directly with RARE GLOBAL's academic advisory team."
            />
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 35: IMPORTANT DISCLAIMER & OFFICIAL REFERENCES                */}
      {/* ===================================================================== */}
      <section className="py-10 bg-slate-100 border-t border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3">
            <h3 className="text-sm font-bold text-[#0d2139] uppercase tracking-wider">
              Important Disclaimer
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              The information provided on this page is intended for general educational guidance.
              University programmes, tuition fees, admission dates, eligibility requirements,
              accommodation facilities and other details may change. Students should independently
              verify all university information and applicable regulatory requirements before making an
              admission or payment decision. RARE GLOBAL does not guarantee admission, visa approval,
              licensing examination results or employment outcomes.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Official References for Mongolia Page
            </h4>
            <div className="flex flex-wrap gap-3 text-xs">
              {[
                {
                  label: "MNUMS – School of Medicine & MD Programmes",
                  href: "https://mnums.edu.mn/en/schools/med",
                },
                {
                  label: "MNUMS – International Admission Information",
                  href: "https://mnums.edu.mn/en/admission",
                },
                {
                  label: "MNUMS – Admission Requirements",
                  href: "https://mnums.edu.mn/en/admission/requirements",
                },
                {
                  label: "NMC – Foreign Medical Graduate Licentiate Regulations (2021)",
                  href: "https://www.nmc.org.in/ActivitiWebClient/open/getDocument?path=%2FDocuments%2FPublic%2FPortal%2FNmcGazette%2F231275.pdf",
                },
                {
                  label: "NMC – Rules and Regulations",
                  href: "https://nmc.org.in/page/rules-regulations-rules-regulations-nmc",
                },
              ].map((ref) => (
                <a
                  key={ref.label}
                  href={ref.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#002147] text-[#002147] font-medium transition-colors"
                >
                  <span>{ref.label}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <HomeFooter logoUrl={logoUrl} />
    </div>
  );
}
