import type { Metadata } from "next";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import University from "@/models/University";
import CountryDestination from "@/models/CountryDestination";
import { cacheLife, cacheTag } from "next/cache";
import MasterCountryLandingPage, {
  type MasterCountryConfig,
} from "@/components/destinations/MasterCountryLandingPage";

export const metadata: Metadata = {
  title: "MBBS in Uzbekistan 2026–27 | Fees & Top Universities",
  description:
    "Study MBBS in Uzbekistan for Indian students. Compare government medical colleges (Samarkand, Tashkent, Bukhara, Karshi), fees, eligibility & NMC rules.",
  alternates: {
    canonical: "/mbbs-in-uzbekistan",
  },
  openGraph: {
    title: "MBBS in Uzbekistan 2026–27 | Fees & Universities | Rare Education",
    description:
      "Compare NMC & WDOMS listed Uzbekistan medical universities, tuition fees, English-medium curriculum, eligibility, and Indian hostel options.",
    url: "/mbbs-in-uzbekistan",
    type: "website",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "MBBS in Uzbekistan 2026–27 | Rare Education",
    description:
      "Compare Uzbekistan government medical universities, fees, eligibility & NMC guidelines.",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
  keywords: [
    "MBBS in Uzbekistan",
    "Study MBBS in Uzbekistan",
    "MBBS in Uzbekistan for Indian Students",
    "Uzbekistan Medical Universities",
    "Samarkand State Medical University",
    "Tashkent State Medical University",
    "Bukhara State University",
    "Andijan State Medical Institute",
    "MBBS Fees in Uzbekistan",
    "MBBS Admission in Uzbekistan",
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

async function getUzbekistanUniversities() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("uzbekistan-universities");
  try {
    await dbConnect();
    const unis = await University.find({
      country: { $regex: /uzbekistan/i },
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

const UZBEKISTAN_CONFIG: MasterCountryConfig = {
  country: "Uzbekistan",
  slug: "mbbs-in-uzbekistan",
  heroBadge: "RARE EDUCATION – RARE GLOBAL • Uzbekistan 2026–27 Guide",
  heroHeading: "Study MBBS in Uzbekistan",
  heroSubheading:
    "Pursue Medical Education in Central Asia's Historic Government Medical Universities",
  heroParagraphs: [
    "Uzbekistan is one of Central Asia's major destinations explored by Indian students seeking structured, government-university medical programmes with short 2.5 to 3 hour flight connectivity from New Delhi.",
    "At RARE GLOBAL, we help students and parents verify official university credentials, review complete 5.8 / 6-year fee structures, verify English-medium track details, and navigate admissions for Samarkand, Tashkent, Bukhara, and Andijan institutions.",
  ],
  heroBgImage: "/images/campus.webp",
  heroFootnote:
    "Admission availability, curriculum structure, tuition schedules and Indian mess arrangements must be verified against official university documents.",
  quickFacts: [
    { particular: "Country", details: "Uzbekistan" },
    { particular: "Capital", details: "Tashkent (Major Hubs: Samarkand, Bukhara, Andijan)" },
    { particular: "Course", details: "MD Physician / General Medicine (MBBS Equivalent)" },
    {
      particular: "Programme Duration",
      details: "5.8 to 6 Years (Including clinical internship — verify exact structure per university)",
    },
    {
      particular: "Medium of Instruction",
      details: "English-medium tracks offered (verify academic & clinical language for each university)",
    },
    { particular: "Academic Session", details: "September – October (Major Intake)" },
    {
      particular: "Eligibility",
      details: "Class 12 PCB (50% General / 40% Reserved) + university criteria",
    },
    {
      particular: "NEET",
      details: "Required for Indian students seeking medical registration and practice in India",
    },
    { particular: "Currency", details: "Uzbekistani Som (UZS)" },
    { particular: "Indicative Annual Tuition", details: "$3,200 – $3,800 / year (~₹2.65 – ₹3.1 Lakhs)" },
    { particular: "Flight Travel Time", details: "Approx. 2.5 to 3 hours direct from New Delhi to Tashkent" },
    { particular: "Accommodation & Food", details: "University hostels & Indian mess options (verify campus-wise)" },
  ],
  introTitle: "Why Consider Uzbekistan for MBBS?",
  introParagraphs: [
    "Selecting an international medical destination requires evaluating academic heritage, hospital bed capacity, medium of instruction, living costs, proximity to India, and regulatory alignment with India's National Medical Commission (NMC).",
    "Uzbekistan hosts century-old state medical institutions in Samarkand, Tashkent, Bukhara, and Andijan. Many Indian families explore Uzbekistan for its manageable travel distance, structured campus environments, and comparatively economical tuition fees.",
    "At RARE GLOBAL, we focus on verified facts rather than promotional shortcuts—helping families inspect official fee schedules, clinical hospital networks, and FMGL compliance before taking admission.",
  ],
  introHighlights: [
    "Evaluate historic state universities (Est. 1919–1955) in Tashkent, Samarkand, Bukhara & Andijan",
    "Verify NMC FMGL compliance (54+ months course + 12-month internship at the same university)",
    "Confirm English-medium instruction and local Uzbek/Russian clinical language classes",
    "Review complete multi-year tuition, hostel, visa renewal and Indian mess costs in writing",
  ],
  whyStudyPillars: [
    {
      code: "5.1",
      title: "Historic State Medical Campuses",
      desc: "Several Uzbek medical universities have 70–100+ years of medical teaching history with dedicated simulation labs and multi-specialty hospital networks.",
      icon: "Building2",
    },
    {
      code: "5.2",
      title: "Proximity to India",
      desc: "Direct flights between New Delhi and Tashkent take roughly 2.5 to 3 hours, making family travel and seasonal visits relatively convenient.",
      icon: "Globe",
    },
    {
      code: "5.3",
      title: "Structured English-Medium Tracks",
      desc: "Major state medical universities maintain international faculties teaching general medicine tracks in English for foreign cohorts.",
      icon: "GraduationCap",
    },
    {
      code: "5.4",
      title: "Multi-Hospital Clinical Training",
      desc: "Attached teaching hospitals in Tashkent, Samarkand, Bukhara and Andijan offer diverse inpatient and outpatient clinical exposure.",
      icon: "Stethoscope",
    },
    {
      code: "5.5",
      title: "Predictable Tuition & Living Range",
      desc: "Tuition ranges around $3,200–$3,800/year across major partner institutions, offering cost transparency when paired with a full 6-year schedule.",
      icon: "Award",
    },
    {
      code: "5.6",
      title: "On-Ground Guidance via RARE GLOBAL",
      desc: "From initial document apostille and admission letters to pre-departure orientation and university reporting, RARE GLOBAL guides each step clearly.",
      icon: "HeartHandshake",
    },
  ],
  advantages: [
    "Short 2.5–3 hour direct flight connectivity from New Delhi to Tashkent.",
    "Established public/state medical universities with extensive clinical hospital bases.",
    "English-medium MBBS/MD tracks available for international students.",
    "Growing Indian student communities in Samarkand, Tashkent, Bukhara, and Andijan.",
    "Comparative affordability compared to private medical institutions in India.",
    "Safe campus zones with organized hostel and dining facilities in major university cities.",
  ],
  considerations: [
    "Confirm exact FMGL (2021) compliance: 54-month duration + 12-month internship at the same institution.",
    "Verify whether the entire curriculum, exams and clinical postings are conducted in English.",
    "Students need basic Uzbek and/or Russian skills to communicate effectively with hospital patients.",
    "Verify university vs contractor hostel facilities, heating and mess quality directly.",
    "Check annual visa extension charges, medical insurance and currency conversion differences.",
    "Licensure in India requires passing NExT / FMGE and completing NMC internship norms.",
  ],
  flagshipSection: {
    badge: "State University Due Diligence",
    title: "Samarkand State Medical University & Tashkent Medical Hub",
    summary:
      "Samarkand State Medical University (Est. 1930) and Tashkent State Medical University (Est. 1919) are among the primary public medical institutions families research in Uzbekistan alongside Bukhara State University and Andijan State Medical Institute.",
    verifyPoints: [
      "Official NMC / WDOMS recognition listing and batch validity",
      "Written tuition fee schedule across all 5.8 / 6 years",
      "Mandatory 12-month internship arrangement within university hospitals",
      "Medium-of-instruction confirmation across pre-clinical & clinical years",
      "Hostel rules, central heating, and verified Indian mess options",
      "Official university invitation letter & Ministry clearance timelines",
    ],
    officialUrl: "https://www.sammu.uz/en",
    officialLabel: "Visit Samarkand State Medical University",
    checklistTitle: "Uzbekistan Document Verification Checklist",
    checklistIntro:
      "Before finalizing any university in Uzbekistan, RARE GLOBAL recommends verifying:",
    checklistItems: [
      "Official admission invitation letter & registration contract",
      "Itemised 6-year tuition + hostel fee breakdown",
      "Affiliated teaching hospital list & clinical rotation policy",
      "Student visa & residence registration policy",
      "NMC FMGL (2021) compliance confirmation",
    ],
    cautionNote:
      "Always inspect official written fee schedules and university contracts rather than relying solely on verbal estimates.",
  },
  comparisonFactors: [
    { factor: "University governance", verify: "Public/state medical university vs private institute" },
    { factor: "Total duration", verify: "Full 54+ months academic + 12 months internship structure" },
    { factor: "Teaching language", verify: "English-medium confirmation + local language support" },
    { factor: "Hospital network", verify: "Patient load & multi-specialty clinical attachments" },
    { factor: "Annual tuition & currency", verify: "USD vs UZS fixed schedule and renewal charges" },
    { factor: "Hostel & Indian mess", verify: "On-campus vs contractor hostel distance and food hygiene" },
    { factor: "Licensing eligibility", verify: "WDOMS listing & local medical council registration" },
  ],
  feeComponents: [
    { component: "Tuition fee (Annual)", details: "$3,200 – $3,800/year depending on university" },
    { component: "Hostel & accommodation", details: "$600 – $1,400/year depending on city & room type" },
    { component: "One-time registration & visa", details: "$1,100 – $1,300 (First-year admin, apostille & processing)" },
    { component: "Food / Indian mess", details: "Varies by mess plan or self-cooking (~$1,100–$1,300/yr)" },
    { component: "Health insurance & visa renewal", details: "Annual statutory charges (~$250–$350/yr)" },
    { component: "Flight travel (DEL ↔ TAS)", details: "Approx. ₹25,000 – ₹45,000 depending on season" },
  ],
  budgetPresets: [
    { name: "Samarkand State Medical University", tuitionPerYearUSD: 3400, hostelPerYearUSD: 600, oneTimeUSD: 1200, years: 6 },
    { name: "Tashkent State Medical University", tuitionPerYearUSD: 3800, hostelPerYearUSD: 1400, oneTimeUSD: 1300, years: 6 },
    { name: "Bukhara State University (BSU)", tuitionPerYearUSD: 3200, hostelPerYearUSD: 900, oneTimeUSD: 1100, years: 6 },
    { name: "Andijan State Medical Institute", tuitionPerYearUSD: 3300, hostelPerYearUSD: 1100, oneTimeUSD: 1200, years: 6 },
    { name: "Karshi State University (Karshi)", tuitionPerYearUSD: 3600, hostelPerYearUSD: 1250, oneTimeUSD: 1200, years: 6 },
  ],
  budgetDurationLabel: "6 Years (5.8 / 5+1)",
  eligibilityItems: [
    {
      num: "01",
      title: "Class 12 Academic Subjects",
      desc: "Completed 10+2 or equivalent with Physics, Chemistry, Biology and English.",
    },
    {
      num: "02",
      title: "Minimum Aggregate Percentage",
      desc: "Minimum 50% in PCB for General category and 40% for reserved categories (SC/ST/OBC) as per applicable rules.",
    },
    {
      num: "03",
      title: "NEET Qualification",
      desc: "Mandatory for Indian students intending to take NExT / FMGE and practise in India.",
    },
    {
      num: "04",
      title: "Age Requirement",
      desc: "Minimum 17 years completed on or before 31 December of the admission year.",
    },
    {
      num: "05",
      title: "Valid Passport",
      desc: "Valid Indian passport with sufficient validity for student visa stamping.",
    },
    {
      num: "06",
      title: "No IELTS / TOEFL Required",
      desc: "Universities conduct document verification / interviews directly without IELTS.",
    },
  ],
  documentsRequired: [
    "Valid Passport (minimum 18+ months validity)",
    "Class 10 Marksheet & Passing Certificate",
    "Class 12 Marksheet & Passing Certificate (PCB)",
    "NEET-UG Scorecard",
    "Passport-size photographs (white background)",
    "Medical fitness certificate (HIV & general health check)",
    "Application form & academic transcripts",
    "MEA Apostille / Translation (guided during visa process)",
  ],
  admissionStages: [
    { step: "Step 1", title: "Counselling & Eligibility", desc: "Review NEET score, PCB marks & city preference with RARE GLOBAL." },
    { step: "Step 2", title: "University Selection", desc: "Compare Samarkand, Tashkent, Bukhara and Andijan options." },
    { step: "Step 3", title: "Application & Offer", desc: "Submit documents to receive the university Admission Letter." },
    { step: "Step 4", title: "Ministry Invitation", desc: "University processes official TELEX / Visa Invitation Letter." },
    { step: "Step 5", title: "Embassy Student Visa", desc: "Complete Uzbekistan Embassy visa formalities in New Delhi." },
    { step: "Step 6", title: "Travel & Arrival", desc: "Direct flight to Tashkent with airport pickup coordination." },
    { step: "Step 7", title: "Enrolment & Hostel", desc: "Complete university fee registration and hostel allotment." },
  ],
  courseStructure: {
    intro:
      "Uzbekistan medical programmes award an MD Physician qualification structured across pre-clinical sciences, clinical departments and supervised hospital internship.",
    stages: [
      "Year 1–2: Anatomy, Histology, Physiology, Biochemistry",
      "Year 3: Pathology, Pharmacology, Microbiology, Pathophysiology",
      "Year 4–5: Medicine, Surgery, Paediatrics, OBG, ENT, Ophthalmology",
      "Final Year: Supervised Clinical Rotations & Internship",
    ],
    closing: "Verify the exact 54+12 month credit schedule with your chosen university before enrolment.",
  },
  mediumDetails: {
    intro:
      "Leading international faculties in Uzbekistan teach classes and assessments in English while preparing students for real hospital interaction.",
    checks: [
      "Confirm 100% English-medium lectures and examinations in writing",
      "Confirm availability of English textbooks & digital medical library access",
      "Check structured Uzbek/Russian language classes included for hospital rotations",
      "Verify clinical case presentation language with teaching faculty",
    ],
    caution:
      "While academic instruction is in English, basic local Uzbek/Russian phrases significantly improve patient communication in clinical wards.",
  },
  fmglCountryNote:
    "Uzbekistan programmes must strictly complete both 54 months academic study and the 12-month internship at the same foreign medical institution.",
  scholarships: [
    "Merit recognition or university tuition waivers (subject to institutional rules)",
    "Indian nationalized & private bank education loans",
    "Official university fee letters for bank loan sanctioning",
    "Direct semester / annual instalment schedule verification",
  ],
  hostelPoints: [
    "Separate boys and girls hostel accommodation",
    "Central winter heating across dormitories",
    "CCTV & biometric access security",
    "Wi-Fi study rooms and reading halls",
    "Laundry and kitchen access (campus-dependent)",
    "Proximity to academic blocks and clinics",
  ],
  foodPoints: [
    "North & South Indian mess facilities near major campuses",
    "Vegetarian and non-vegetarian meal options",
    "Self-cooking hostel kitchen facilities (subject to hostel rules)",
    "Local Indian spice and grocery availability in Samarkand & Tashkent",
  ],
  foodClosing:
    "Verify current mess contractor menu, meal timings and annual charges before departure.",
  studentLifePoints: [
    {
      title: "Historic Silk Road Cities",
      desc: "Live in cultural centres like Samarkand, Bukhara and modern Tashkent.",
    },
    {
      title: "Large Indian Cohort",
      desc: "Established Indian student associations celebrate Diwali, Holi and national days.",
    },
    {
      title: "Sports & Campus Clubs",
      desc: "Access university sports halls, academic conferences and FMGE peer study groups.",
    },
  ],
  climateInfo: {
    summary:
      "Uzbekistan has a sunny continental climate with four distinct seasons: mild springs and autumns, warm dry summers, and cold winters (November–February).",
    chips: ["4 Distinct Seasons", "Central Heated Hostels", "Winter Jacket Required", "Low Humidity"],
  },
  languageInfo:
    "Uzbek and Russian are widely spoken locally. English-medium MBBS students receive foundational local language training during early semesters so they can smoothly interact with patients during clinical hospital postings.",
  safetyInfo:
    "Before departure, students receive university international dean contacts, local coordinator support details, active health insurance documentation and hostel emergency guidelines.",
  careerPathways: [
    { title: "Medical Practice in India", desc: "Appear for NExT/FMGE and complete mandatory NMC internship." },
    { title: "Postgraduate MD/MS", desc: "Pursue PG specialization in India or internationally upon licensing." },
    { title: "USMLE / PLAB / AMC", desc: "Prepare for global licensing pathways where WDOMS listing applies." },
    { title: "Local Clinical Residency", desc: "Explore 3-year clinical residency pathways in Uzbekistan subject to rules." },
    { title: "Research & Public Health", desc: "Build academic careers in medical research or global health." },
  ],
  vsIndiaRows: [
    { factor: "Admission route", countryVal: "Direct university admission + NEET", indiaVal: "NEET + Central/State Counselling" },
    { factor: "Total estimated cost", countryVal: "Economical tuition vs private Indian colleges", indiaVal: "High tuition in private/deemed colleges" },
    { factor: "Capitation / Donation", countryVal: "No capitation fee in direct admissions", indiaVal: "Merit/management fee structures vary" },
    { factor: "Duration", countryVal: "5.8 / 6 Years including internship", indiaVal: "5.5 Years (4.5 + 1 Year Internship)" },
    { factor: "India Registration", countryVal: "Must clear NExT/FMGE + India internship", indiaVal: "NExT licensing as per NMC rules" },
  ],
  countryComparisons: [
    { country: "Uzbekistan", focus: "Historic state universities, 2.5–3 hr Delhi flight & established Indian cohorts" },
    { country: "Mongolia", focus: "Ulaanbaatar medical hubs, MNUMS/MNU options & northern climate" },
    { country: "Philippines", focus: "English-speaking environment, BS-MD US curriculum & tropical epidemiology" },
  ],
  timelineHighlight: "Main Intake: September – October 2026",
  timelineNote:
    "Applications open between April and August for the September/October academic intake. Apply early to complete MEA documentation and Uzbekistan Embassy visa stamping smoothly.",
  testimonialQuote:
    "RARE GLOBAL provided a clear breakdown of Samarkand vs Tashkent fees, apostille timelines and hostel details before we confirmed admission.",
  faqs: [
    { q: "Q1. Is MBBS in Uzbekistan valid in India?", a: "Graduates from WDOMS-listed Uzbekistan medical universities who strictly satisfy NMC FMGL Regulations 2021 (54+ months course, 12-month internship at the same university, English medium, valid NEET) are eligible to appear for India's licensing exam (NExT/FMGE)." },
    { q: "Q2. Which top universities can students consider in Uzbekistan?", a: "Major institutions include Samarkand State Medical University, Tashkent State Medical University, Bukhara State University, Andijan State Medical Institute and Karshi State University." },
    { q: "Q3. What is the average tuition fee for MBBS in Uzbekistan?", a: "Tuition generally ranges between $3,200 and $3,800 per year depending on the selected state university. Always obtain a complete written fee sheet." },
    { q: "Q4. Is NEET mandatory for MBBS in Uzbekistan?", a: "Yes, Indian students planning to return and practise medicine in India must satisfy valid NEET-UG qualification rules." },
    { q: "Q5. What is the medium of instruction?", a: "International MBBS/MD cohorts are taught in English; basic Uzbek/Russian is taught alongside to assist during clinical hospital rotations." },
    { q: "Q6. Is Indian food available in Uzbekistan?", a: "Yes, Indian messes and vegetarian food arrangements operate near major campuses; confirm exact mess availability and menu for your chosen hostel." },
    { q: "Q7. How long is the flight from India to Uzbekistan?", a: "Direct flights from New Delhi to Tashkent take approximately 2.5 to 3 hours." },
    { q: "Q8. What is the climate like in Uzbekistan?", a: "Uzbekistan has four seasons: warm summers, pleasant springs/autumns, and cold winters with centrally heated university buildings and hostels." },
    { q: "Q9. Is IELTS or TOEFL required?", a: "No, IELTS or TOEFL is generally not required for MBBS admission in Uzbekistan." },
    { q: "Q10. When does the 2026–27 intake start?", a: "The primary academic intake commences around September – October each year." },
  ],
  officialReferences: [
    { label: "Samarkand State Medical University", href: "https://www.sammu.uz/en" },
    { label: "Tashkent State Medical University", href: "https://www.tsmu.co.in/" },
    { label: "Andijan State Medical Institute", href: "https://adti.uz/en/" },
    { label: "NMC – FMGL Regulations (2021) PDF", href: "https://www.nmc.org.in/ActivitiWebClient/open/getDocument?path=%2FDocuments%2FPublic%2FPortal%2FNmcGazette%2F231275.pdf" },
    { label: "NMC – Official Rules & Regulations", href: "https://nmc.org.in/page/rules-regulations-rules-regulations-nmc" },
  ],
};

export default async function MbbsInUzbekistanPage() {
  const [settings, dynamicUniversities, activeDestinations] = await Promise.all([
    getSiteSettings(),
    getUzbekistanUniversities(),
    getActiveDestinations(),
  ]);

  const logoUrl = settings?.logoUrl || "/images/logo/main-logo.webp";
  const whatsappClean = (settings?.socialLinks?.whatsapp || settings?.contactPhone || "917717782184").replace(/[^0-9]/g, "");
  const uzDest = activeDestinations.find(
    (d: any) => (d.country || "").toLowerCase() === "uzbekistan"
  );
  const otherActiveDestinations = activeDestinations.filter(
    (d: any) => (d.country || "").toLowerCase() !== "uzbekistan"
  );

  return (
    <MasterCountryLandingPage
      config={UZBEKISTAN_CONFIG}
      dynamicUniversities={dynamicUniversities}
      otherActiveDestinations={otherActiveDestinations}
      logoUrl={logoUrl}
      whatsappClean={whatsappClean}
      adminHeroBgImage={uzDest?.heroBgImage}
    />
  );
}
