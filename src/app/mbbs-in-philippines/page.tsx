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
  title: "MBBS in Philippines 2026–27 | MD Fees & NMC Rules",
  description:
    "Study MBBS (BS-MD) in the Philippines for Indian students. Review AMA School of Medicine fees, NMAT, clinical training & NMC FMGL 2021 guidelines.",
  alternates: {
    canonical: "/mbbs-in-philippines",
  },
  openGraph: {
    title: "MBBS in Philippines 2026–27 | MD Fees & NMC Rules | Rare Education",
    description:
      "Explore AMA School of Medicine, English-medium clinical curriculum, NMAT criteria, and NMC FMGL compliance for Indian students.",
    url: "/mbbs-in-philippines",
    type: "website",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "MBBS in Philippines 2026–27 | Rare Education",
    description:
      "Explore MBBS (BS-MD) in Philippines fees, NMAT eligibility & NMC rules.",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
  keywords: [
    "MBBS in Philippines",
    "Study MBBS in Philippines",
    "MBBS in Philippines for Indian Students",
    "AMA School of Medicine",
    "Philippines Medical Colleges",
    "MD in Philippines NMC Guidelines",
    "MBBS Fees in Philippines",
    "NMAT Philippines",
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

async function getPhilippinesUniversities() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("philippines-universities");
  try {
    await dbConnect();
    const unis = await University.find({
      country: { $regex: /philippines/i },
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

const PHILIPPINES_CONFIG: MasterCountryConfig = {
  country: "Philippines",
  slug: "mbbs-in-philippines",
  heroBadge: "RARE EDUCATION – RARE GLOBAL • Philippines 2026–27 Guide",
  heroHeading: "Study MBBS in Philippines",
  heroSubheading:
    "US-Patterned Medical Education (MD) in an English-Speaking Tropical Environment",
  heroParagraphs: [
    "The Philippines follows an American-patterned medical education framework (Doctor of Medicine / MD) conducted in English, with tropical disease exposure very similar to clinical practice in India.",
    "At RARE GLOBAL, we place critical emphasis on helping Indian students understand the CHED-recognized institution credentials, NMAT admission pathway, and strictly verify NMC FMGL Regulations (2021) compliance—especially regarding MD course duration and internship—before applying.",
  ],
  heroBgImage: "/images/destinations/philippines-bg.webp",
  heroFootnote:
    "IMPORTANT: Indian students must carefully verify how any BS + MD / 5.5-year programme aligns with NMC FMGL Regulations 2021 (minimum 54-month MD medical course + 12-month internship at the same institution) before paying tuition.",
  quickFacts: [
    { particular: "Country", details: "Republic of the Philippines" },
    { particular: "Capital", details: "Manila (Metro Manila / Makati medical hubs)" },
    { particular: "Medical Degree", details: "Doctor of Medicine (MD — Equivalent to MBBS in India subject to NMC compliance)" },
    { particular: "Education System", details: "American-style Pre-Med + 4-Year MD / Integrated Pathway (verify FMGL compliance carefully)" },
    { particular: "Medium of Instruction", details: "100% English (Official national & hospital communication language)" },
    { particular: "NMAT Requirement", details: "National Medical Admission Test required prior to entering the MD phase" },
    { particular: "NEET", details: "Mandatory for Indian students seeking medical registration and practice in India" },
    { particular: "Currency", details: "Philippine Peso (PHP)" },
    { particular: "Indicative Tuition", details: "~$3,400 / year (~₹2.8 Lakhs/year — verify official written fee sheet)" },
    { particular: "Climate & Epidemiology", details: "Warm tropical climate with disease profiles comparable to India" },
    { particular: "Accommodation & Food", details: "Hostel / student residences & Indian mess facilities near campuses" },
  ],
  introTitle: "Why Consider the Philippines for MBBS?",
  introParagraphs: [
    "For Indian medical aspirants comparing destinations worldwide, the Philippines stands out primarily because English is the official language across universities, clinical clerkships, textbooks, and patient communication.",
    "Because the Philippines shares a tropical climate similar to India, medical students gain hands-on familiarity with infectious diseases such as Dengue, Tuberculosis, Typhoid, and Malaria during tertiary hospital rotations.",
    "However, following the NMC Foreign Medical Graduate Licentiate (FMGL) Regulations 2021, choosing a Philippine college requires careful regulatory due diligence—particularly confirming the length of the MD degree phase, CHED recognition, and mandatory 12-month internship completion at the same institution. RARE GLOBAL guides families through every compliance check transparently.",
  ],
  introHighlights: [
    "100% English-speaking society and hospital clerkships from day one",
    "US-modeled curriculum (beneficial for students considering USMLE alongside NExT)",
    "Identical tropical disease patterns seen across Indian clinical hospitals",
    "Strict verification of NMC FMGL 54-month course & same-institution internship rules",
  ],
  whyStudyPillars: [
    {
      code: "5.1",
      title: "100% English-Speaking Country",
      desc: "English is used officially across instruction, hospital case sheets, examinations and daily patient interaction—eliminating foreign clinical language barriers.",
      icon: "Globe",
    },
    {
      code: "5.2",
      title: "US-Patterned MD Curriculum",
      desc: "Medical colleges follow problem-based learning and American syllabus frameworks suited for NExT, FMGE and USMLE conceptual preparation.",
      icon: "GraduationCap",
    },
    {
      code: "5.3",
      title: "Tropical Clinical Exposure",
      desc: "Students observe and train on tropical medical conditions closely matching patient epidemiology in Indian hospitals.",
      icon: "Stethoscope",
    },
    {
      code: "5.4",
      title: "Strong Historical Screening Outcomes",
      desc: "Philippine MD graduates have historically demonstrated competitive familiarity with English-based medical licensing assessments.",
      icon: "Award",
    },
    {
      code: "5.5",
      title: "CHED-Monitored Institutions",
      desc: "Leading medical schools in Metro Manila operate under the Philippines Commission on Higher Education (CHED) and affiliated tertiary hospitals.",
      icon: "Building2",
    },
    {
      code: "5.6",
      title: "Compliance-First Guidance",
      desc: "RARE GLOBAL helps families check NMAT rules, written 5.5–6 year fee sheets and latest NMC FMGL updates before committing.",
      icon: "HeartHandshake",
    },
  ],
  advantages: [
    "English is an official national language—zero communication gap with patients or professors.",
    "Familiar tropical climate and clinical disease spectrum matching India.",
    "US-based syllabus helpful for holistic medical concepts and international exams.",
    "Well-established Indian student communities and Indian food facilities in Metro Manila.",
    "Transparent semester/annual fee schedules at major Metro Manila colleges.",
  ],
  considerations: [
    "CRITICAL FMGL CHECK: Verify whether the pre-med BS component counts toward NMC's 54-month medical course rule or how the 54+12 month requirement is fulfilled.",
    "Qualifying the NMAT (National Medical Admission Test) is required in the Philippines before entering the proper MD programme.",
    "Confirm 12-month post-graduation clinical internship availability in the Philippines before returning to India.",
    "Verify CHED accreditation and WDOMS listing directly on official portals.",
    "Account for Manila living expenses, student visa conversion (9f) fees and NMAT prep costs.",
  ],
  flagshipSection: {
    badge: "Metro Manila Medical Hub",
    title: "AMA School of Medicine & CHED-Recognized MD Colleges",
    summary:
      "Located in Makati, Metro Manila, AMA School of Medicine is one of the prominent Philippine medical institutions researched by Indian students for English-medium MD training and urban tertiary hospital affiliations.",
    verifyPoints: [
      "Official CHED permit & WDOMS listing verification",
      "Written breakdown of Pre-Med (if applicable), MD years & internship duration",
      "NMC FMGL (2021) compliance clarification in writing",
      "Affiliated teaching hospitals for 4th-year clinical clerkship",
      "Complete annual tuition, NMAT exam, lab & 9(f) visa conversion costs",
      "Separate student hostel options & Indian mess availability in Makati/Manila",
    ],
    officialUrl: "https://amaschoolofmedicine.amaes.edu.ph/",
    officialLabel: "Visit AMA School of Medicine",
    checklistTitle: "Philippines Compliance & Admission Checklist",
    checklistIntro:
      "Before paying admission fees to any college in the Philippines, RARE GLOBAL advises verifying:",
    checklistItems: [
      "CHED & WDOMS recognition documentation",
      "NMC FMGL (2021) duration & internship structure proof",
      "Written tuition + miscellaneous fee structure",
      "NMAT schedule, eligibility & passing criteria",
      "Student Visa (9f) conversion & ACR I-Card fees",
    ],
    cautionNote:
      "Important: Never rely on verbal assurances regarding FMGL exemption—verify latest NMC public notices applicable to your exact intake.",
  },
  comparisonFactors: [
    { factor: "Accreditation", verify: "CHED recognition & active WDOMS / ECFMG sponsor note" },
    { factor: "Programme duration", verify: "Exact duration excluding non-medical pre-med (check FMGL)" },
    { factor: "NMAT & progression", verify: "Passing percentile rules for MD admission" },
    { factor: "Hospital clerkships", verify: "Affiliated tertiary hospitals & patient rotation hours" },
    { factor: "Tuition & 9(f) visa", verify: "Complete cost including lab, clerkship & immigration fees" },
    { factor: "Hostel & Indian mess", verify: "Makati / Manila residential safety, AC rooms & Indian meals" },
  ],
  feeComponents: [
    { component: "Annual tuition fee", details: "~$3,400/year (~₹2.8 Lakhs/yr depending on phase & college)" },
    { component: "Hostel / residence", details: "$650 – $1,200/year depending on room sharing in Manila" },
    { component: "Registration & processing", details: "~$1,100 one-time documentation & admission processing" },
    { component: "9(f) Student Visa & ACR Card", details: "Philippine Bureau of Immigration conversion & renewal fees" },
    { component: "Indian food / mess", details: "~$1,000 – $1,300/year depending on meal plan" },
    { component: "Travel & personal expenses", details: "Flights to Manila (MNL) + personal living budget" },
  ],
  budgetPresets: [
    { name: "AMA School of Medicine (Makati, Manila)", tuitionPerYearUSD: 3400, hostelPerYearUSD: 650, oneTimeUSD: 1100, years: 6 },
  ],
  budgetDurationLabel: "5.5 – 6 Years (Verify Structure)",
  eligibilityItems: [
    { num: "01", title: "Class 12 Qualification", desc: "10+2 passed with Physics, Chemistry, Biology and English." },
    { num: "02", title: "Minimum PCB Marks", desc: "Minimum 50% PCB for General (40% for reserved categories as per NMC)." },
    { num: "03", title: "NEET-UG Requirement", desc: "Mandatory valid NEET score to be eligible for Indian medical registration." },
    { num: "04", title: "NMAT Test (Philippines)", desc: "Required prior to entry into the 4-year Doctor of Medicine (MD) degree phase." },
    { num: "05", title: "Age Criteria", desc: "Minimum 17 years completed on or before 31 December of admission year." },
    { num: "06", title: "PCC & Medical Fitness", desc: "Police Clearance Certificate (PCC) & health clearance required for Philippine student visa." },
  ],
  eligibilityExtraNote:
    "Note: Confirm latest NMC FMGL (2021) compliance rules regarding Pre-Med BS vs MD duration before confirming admission.",
  documentsRequired: [
    "Valid Passport (18+ months validity)",
    "Class 10 & Class 12 Marksheets & Certificates",
    "NEET-UG Scorecard",
    "Police Clearance Certificate (PCC) from Passport Seva",
    "Birth Certificate & Apostilled Documents",
    "Financial Support / Bank Affidavit",
    "Medical Fitness Certificate",
    "Passport-size photographs",
  ],
  admissionStages: [
    { step: "Step 1", title: "Compliance & Counselling", desc: "Review PCB, NEET & latest NMC FMGL guidelines with RARE GLOBAL." },
    { step: "Step 2", title: "College Selection", desc: "Evaluate Metro Manila CHED-recognized institutions & written fee sheets." },
    { step: "Step 3", title: "Offer & Apostille", desc: "Receive Notice of Acceptance & apostille academic/PCC documents." },
    { step: "Step 4", title: "Student Visa / Travel", desc: "Complete embassy endorsement (9a -> 9f conversion upon arrival)." },
    { step: "Step 5", title: "BS / Pre-Med & NMAT", desc: "Complete pre-medical coursework (where applicable) & qualify NMAT." },
    { step: "Step 6", title: "4-Year MD & Clerkship", desc: "Progress through basic sciences, clinical rotations & tertiary hospitals." },
    { step: "Step 7", title: "Internship & Licensing", desc: "Complete internship & prepare for NExT / USMLE licensing." },
  ],
  courseStructure: {
    intro:
      "The Philippines follows a US-inspired Doctor of Medicine (MD) system consisting of foundational pre-medical preparation followed by core medical sciences and 4th-year hospital clerkships.",
    stages: [
      "Pre-Medical Phase (BS Biology / Health Sciences where applicable)",
      "Year 1 MD: Gross Anatomy, Physiology, Biochemistry, Histology",
      "Year 2 MD: Pathology, Microbiology, Pharmacology, Parasitology",
      "Year 3–4 MD: Internal Medicine, Surgery, OBG, Paediatrics & Hospital Clerkship",
    ],
    closing:
      "Verify that total medical instruction + internship strictly complies with prevailing NMC FMGL duration norms.",
  },
  mediumDetails: {
    intro:
      "Unlike non-English speaking countries, the Philippines uses English nationwide across education, commerce, government, and hospitals.",
    checks: [
      "All lectures, clinical case discussions and board exams conducted in English",
      "Standard US medical textbooks (Robbins, Guyton, Harrison, Sabiston)",
      "Patients in Metro Manila commonly communicate in English or Tagalog/Filipino",
      "Direct communication with attending physicians during clinical clerkships",
    ],
    caution:
      "Always verify clinical hospital rotation hours and confirm in writing whether internship is included at the same institution.",
  },
  fmglCountryNote:
    "For the Philippines specifically: Confirm how NMC FMGL Regulations 2021 treat any pre-medical BS years versus the 54-month core medical curriculum and same-institution 12-month internship.",
  scholarships: [
    "Indian education loan guidance for overseas medical programmes",
    "Semester-wise fee payment flexibility at select institutions",
    "Official fee schedule letters for banking & forex documentation",
  ],
  hostelPoints: [
    "Dedicated student hostels / condominiums near Makati campuses",
    "Air-conditioned rooms suited for tropical weather",
    "24/7 building security & biometric access",
    "Study rooms and high-speed Wi-Fi connectivity",
    "Walking or short commute access to affiliated teaching hospitals",
  ],
  foodPoints: [
    "Indian canteens serving fresh vegetarian & non-vegetarian meals",
    "Familiar tropical fruits, rice, pulses & South/North Indian menus",
    "Indian grocery stores and restaurants in Manila",
    "Verified hostel meal plans or self-cooking kitchen rules",
  ],
  foodClosing:
    "Verify meal timings and mess inclusions directly before confirming hostel booking.",
  studentLifePoints: [
    { title: "Cosmopolitan Metro Manila", desc: "Modern transport, shopping, banking and student conveniences in Makati." },
    { title: "Indian Student Associations", desc: "Active peer communities celebrating Indian festivals and exam study groups." },
    { title: "English Fluency", desc: "Easy social integration with faculty, nurses and peers without language stress." },
  ],
  climateInfo: {
    isTropical: true,
    summary:
      "The Philippines has a warm tropical climate year-round (24°C to 34°C), very similar to coastal and central India—requiring no heavy winter adaptation.",
    chips: ["Warm Tropical Climate", "No Extreme Winter", "Cotton Clothing", "AC Hostels"],
  },
  languageInfo:
    "English is an official national language throughout the Philippines. Hospital staff and urban patients understand English fluently, while picking up basic conversational Tagalog/Filipino words helps build even stronger bedside rapport.",
  safetyInfo:
    "Students receive orientation on local Philippine immigration compliance (9f visa / ACR card), campus security numbers, health insurance coverage and safe urban commuting in Metro Manila.",
  careerPathways: [
    { title: "Practice in India", desc: "Fulfill NMC FMGL conditions, clear NExT/FMGE & complete Indian internship." },
    { title: "USMLE (USA)", desc: "US-patterned MD curriculum directly complements USMLE Step 1 & Step 2 prep." },
    { title: "PLAB / UKMLA (UK)", desc: "Explore UK postgraduate clinical pathways subject to GMC rules." },
    { title: "Postgraduate MD/MS", desc: "Apply for medical residency programmes globally after required licensing." },
    { title: "Clinical Research", desc: "Pursue hospital leadership, public health or global medical research." },
  ],
  vsIndiaRows: [
    { factor: "Curriculum pattern", countryVal: "US-style MD medical education", indiaVal: "NMC CBME MBBS curriculum" },
    { factor: "Hospital language", countryVal: "English nationwide", indiaVal: "English + regional patient language" },
    { factor: "Disease profile", countryVal: "Tropical diseases similar to India", indiaVal: "Tropical & general epidemiology" },
    { factor: "Admission & cost", countryVal: "No donation; ~$3,400/yr indicative tuition", indiaVal: "NEET merit or high private fees" },
    { factor: "India Eligibility", countryVal: "Must verify NMC FMGL 2021 rules strictly", indiaVal: "Direct NExT pathway" },
  ],
  countryComparisons: [
    { country: "Philippines", focus: "English-speaking environment, tropical diseases, NMAT & FMGL duration check" },
    { country: "Uzbekistan", focus: "Historic state universities, 2.5–3 hr Delhi flights & 5.8/6-yr MBBS" },
    { country: "Mongolia", focus: "Ulaanbaatar medical hubs, northern winters & institutional verification" },
  ],
  timelineHighlight: "Intakes: June & October / November (College-Specific)",
  timelineNote:
    "Philippine colleges accept intakes across mid-year and autumn cycles. Confirm NMAT windows, PCC processing and Philippine Embassy timelines in advance.",
  testimonialQuote:
    "RARE GLOBAL explained both the strengths of the English-speaking Philippines system and every NMC FMGL rule we needed to check before making our decision.",
  faqs: [
    { q: "Q1. What degree is awarded for MBBS in Philippines?", a: "Medical colleges in the Philippines award the Doctor of Medicine (MD) degree, structured along the American medical education model." },
    { q: "Q2. Must Indian students check NMC FMGL Regulations 2021 for the Philippines?", a: "Yes—this is essential. Students intending to practise in India must verify how any pre-medical BS phase and the 4-year MD phase + internship comply with NMC's 54-month course and same-institution 12-month internship requirements." },
    { q: "Q3. Is the course taught completely in English?", a: "Yes, English is an official national language in the Philippines and is used across university lectures, exams, textbooks and hospital communication." },
    { q: "Q4. Is NMAT mandatory for studying MD in the Philippines?", a: "Yes, passing the National Medical Admission Test (NMAT) is a mandatory requirement before entering the proper MD programme." },
    { q: "Q5. Is NEET required for Indian students?", a: "Yes, NEET-UG qualification is mandatory for Indian students wishing to become eligible for medical registration in India." },
    { q: "Q6. Which top college is listed for the Philippines in Rare Education?", a: "AMA School of Medicine in Makati, Metro Manila is featured with detailed fee, course and hospital information." },
    { q: "Q7. What are the typical annual tuition fees?", a: "Indicative tuition at featured institutions starts around $3,400/year (~₹2.8 Lakhs/yr). Confirm the full written fee schedule including 9(f) visa and internship charges." },
    { q: "Q8. Is Indian food available in Manila?", a: "Yes, dedicated Indian canteens and South/North Indian meal services operate around Metro Manila medical campuses." },
    { q: "Q9. How does the climate compare to India?", a: "The Philippines has a warm tropical climate with virtually identical tropical infectious disease cases—ideal for Indian clinical preparation." },
    { q: "Q10. How can RARE GLOBAL help with Philippines admissions?", a: "RARE GLOBAL guides students on compliance checks, written fee schedules, PCC & apostille paperwork, NMAT guidance and pre-departure briefing." },
  ],
  officialReferences: [
    { label: "AMA School of Medicine (Makati, Manila)", href: "https://amaschoolofmedicine.amaes.edu.ph/" },
    { label: "Commission on Higher Education (CHED Philippines)", href: "https://ched.gov.ph/" },
    { label: "NMC – FMGL Regulations (2021) PDF", href: "https://www.nmc.org.in/ActivitiWebClient/open/getDocument?path=%2FDocuments%2FPublic%2FPortal%2FNmcGazette%2F231275.pdf" },
    { label: "NMC – Rules & Regulations", href: "https://nmc.org.in/page/rules-regulations-rules-regulations-nmc" },
  ],
};

export default async function MbbsInPhilippinesPage() {
  const [settings, dynamicUniversities, activeDestinations] = await Promise.all([
    getSiteSettings(),
    getPhilippinesUniversities(),
    getActiveDestinations(),
  ]);

  const logoUrl = settings?.logoUrl || "/images/logo/main-logo.webp";
  const whatsappClean = (settings?.socialLinks?.whatsapp || settings?.contactPhone || "917717782184").replace(/[^0-9]/g, "");
  const phDest = activeDestinations.find(
    (d: any) => (d.country || "").toLowerCase() === "philippines"
  );
  const otherActiveDestinations = activeDestinations.filter(
    (d: any) => (d.country || "").toLowerCase() !== "philippines"
  );

  return (
    <MasterCountryLandingPage
      config={PHILIPPINES_CONFIG}
      dynamicUniversities={dynamicUniversities}
      otherActiveDestinations={otherActiveDestinations}
      logoUrl={logoUrl}
      whatsappClean={whatsappClean}
      adminHeroBgImage={phDest?.heroBgImage}
    />
  );
}
