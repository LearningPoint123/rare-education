export interface ClinicalStat {
  value: string;
  label: string;
}

export interface ClinicalDetail {
  slug: string;
  tag: string;
  title: string;
  shortSummary: string;
  coverImage: string;
  seoTitle: string;
  seoDescription: string;
  stats: ClinicalStat[];
  overview: string[];
  assurancesTitle: string;
  assurances: string[];
  highlights: { title: string; desc: string }[];
}

export interface HomeSectionClinicalInput {
  _id?: string;
  tag?: string;
  badge?: string;
  title?: string;
  name?: string;
  description?: string;
  image?: string;
  link?: string;
  slug?: string;
  detailSummary?: string;
  detailBody?: string;
  detailHighlights?: string[];
  detailStats?: ClinicalStat[];
  isActive?: boolean;
}

export const DEFAULT_CLINICAL_PAGES: ClinicalDetail[] = [
  {
    slug: "from-admission-to-licensure",
    tag: "FMGE & NEXT SUPPORT",
    title: "From Admission to Licensure",
    shortSummary:
      "End-to-end academic roadmap from first-semester anatomy foundations to structured Indian FMGE/NExT screening coaching and post-MBBS registration.",
    coverImage:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "From Admission to Licensure | FMGE & NExT Support Abroad",
    seoDescription:
      "End-to-end MBBS abroad mentorship: first-year Indian faculty coaching, FMGE & NExT mock tests, hospital bedside preparation & licensing guidance.",
    stats: [
      { value: "Year 1", label: "Early Exam Prep" },
      { value: "19 Subjects", label: "NExT Pattern Mapped" },
      { value: "Indian", label: "MD/MS Mentors" },
      { value: "Complete", label: "Licensure Roadmap" },
    ],
    overview: [
      "Earning an MBBS seat abroad is only Step 1 — passing India's medical licensing examination (FMGE / NExT) on the very first attempt is the true milestone. Rare Education aligns students' university schedules with Indian licensing requirements from their very first semester.",
      "Experienced Indian subject faculty conduct integrated theory classes, clinical vignette discussions, and subject-wise mock exams alongside standard university coursework so students graduate clinically confident and exam-ready.",
    ],
    assurancesTitle: "Admission-to-Licensure Roadmap",
    assurances: [
      "Pre-clinical mastery workshops in Anatomy, Physiology & Biochemistry from Year 1",
      "Para-clinical and clinical subject synchronization aligned with NExT Step 1",
      "Regular MCQ test series with clinical case-study explanations",
      "Mentorship from Indian doctors who successfully qualified FMGE/NExT",
      "Complete guidance for NMC eligibility & state medical council registration",
      "Supportive pathways for USMLE Step 1/2 and UK PLAB aspirants",
    ],
    highlights: [
      {
        title: "Semester-Wise Study Plan",
        desc: "Structured integration avoids last-minute panic after final university exams.",
      },
      {
        title: "Clinical Vignette Drills",
        desc: "Case-based questions bridge textbook knowledge with real hospital ward cases.",
      },
      {
        title: "Indian Faculty Seminars",
        desc: "Focused revision camps and live doubt-resolution led by Indian specialists.",
      },
      {
        title: "Post-Degree Registration Help",
        desc: "Guidance through internship certification and Indian screening documentation.",
      },
    ],
  },
  {
    slug: "affiliated-clinical-hospitals",
    tag: "CLINICAL ROTATIONS",
    title: "19+ Affiliated Clinical Hospitals",
    shortSummary:
      "Direct clinical hospital rotations across multi-specialty teaching clinics, live outpatient departments (OPDs), and supervised surgical theater observations.",
    coverImage:
      "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "19+ Affiliated Clinical Hospitals & Medical Rotations",
    seoDescription:
      "Gain practical clinical skills across 19+ university teaching hospitals with bedside case studies, ICU rotations, and supervised surgical observations.",
    stats: [
      { value: "19+", label: "Teaching Hospitals" },
      { value: "3rd Year", label: "Clinical Ward Entry" },
      { value: "Multi-Bed", label: "Government Clinics" },
      { value: "Supervised", label: "OT & ICU Exposure" },
    ],
    overview: [
      "True medical confidence comes from examining real patients under experienced clinicians. Our partner universities attach students to large government and multi-specialty teaching hospitals covering General Medicine, Surgery, Pediatrics, Obstetrics & Gynecology, Orthopedics, Cardiology, and Emergency Trauma.",
      "Starting from the clinical years, small student groups rotate systematically through wards, diagnostic imaging suites, pathology labs, and surgical theaters with bilingual clinical tutors.",
    ],
    assurancesTitle: "Clinical Rotation & Ward Standards",
    assurances: [
      "Direct clinical postings inside 19+ university-affiliated government hospitals",
      "Hands-on vitals checking, history taking, and patient case presentations",
      "Supervised operating theater (OT) observation across major surgical specialties",
      "Rotations in Maternity, Pediatrics, Emergency Medicine, ENT & Ophthalmology",
      "Bilingual teaching assistants translating patient dialogues smoothly into English",
      "Official hospital logbooks verifying clinical procedures and hours",
    ],
    highlights: [
      {
        title: "Real Bedside Case Studies",
        desc: "Students learn patient diagnosis directly in high-volume outpatient wards.",
      },
      {
        title: "Multi-Specialty Coverage",
        desc: "Dedicated clinics for Surgery, Internal Medicine, Pediatrics & Gynecology.",
      },
      {
        title: "Small Rotation Groups",
        desc: "Compact clinical batches ensure every student examines cases directly.",
      },
      {
        title: "Diagnostic Exposure",
        desc: "Live experience interpreting ECGs, CT/MRI scans, X-rays & lab panels.",
      },
    ],
  },
  {
    slug: "nmc-who-aligned-6-year-program",
    tag: "NMC COMPLIANT",
    title: "NMC & WHO Aligned 6-Year Program",
    shortSummary:
      "Complete 54+ months academic curriculum plus 12 months compulsory clinical internship in the same institution — 100% compliant with NMC FMGL Gazette 2021.",
    coverImage:
      "https://images.unsplash.com/photo-1579154204601-01588f351e67?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "NMC & WHO Aligned 6-Year MBBS Program Abroad",
    seoDescription:
      "Verify full NMC FMGL 2021 compliance: 54-month MBBS course, 12-month same-university clinical internship, 100% English medium & WDOMS listing.",
    stats: [
      { value: "54+ Mo", label: "Academic Coursework" },
      { value: "12 Mo", label: "Clinical Internship" },
      { value: "100%", label: "English Medium" },
      { value: "NMC 2021", label: "Gazette Verified" },
    ],
    overview: [
      "Under the National Medical Commission (NMC) Foreign Medical Graduate Licentiate (FMGL) Regulations 2021, Indian students studying MBBS abroad must satisfy strict duration, English-medium, internship, and licensing rules to practice in India.",
      "Every partner university represented by Rare Education satisfies 100% of NMC 2021 criteria — providing uninterrupted 5.5–6 year English-medium education including the mandatory 12-month clinical internship at the parent teaching hospitals.",
    ],
    assurancesTitle: "NMC FMGL 2021 Compliance Checklist",
    assurances: [
      "Minimum 54 months continuous medical coursework in a single foreign university",
      "Mandatory 12-month clinical internship completed at the same teaching institution",
      "Entire degree taught and examined 100% in English medium",
      "Subjects strictly cover all 19 pre-clinical, para-clinical & clinical disciplines",
      "Valid degree registration enabling practice eligibility in the host country",
      "University listed on World Directory of Medical Schools (WDOMS)",
    ],
    highlights: [
      {
        title: "Zero Gazette Ambiguity",
        desc: "Partner institutions audited carefully against all NMC India legal clauses.",
      },
      {
        title: "Single-Campus Continuity",
        desc: "Full academic study and clinical internship completed within one accredited campus.",
      },
      {
        title: "All Core Medical Subjects",
        desc: "Includes Community Medicine, Psychiatry, Dermatology, Anesthesia & Forensics.",
      },
      {
        title: "Verified Eligibility Check",
        desc: "Every applicant screened for NEET qualification and 12th PCB criteria upfront.",
      },
    ],
  },
  {
    slug: "global-medical-recognition-wdoms",
    tag: "GLOBAL ACCREDITATION",
    title: "Global Medical Recognition (WDOMS)",
    shortSummary:
      "Recognized medical degrees listed in WDOMS, eligible for NMC India (NExT), ECFMG / USMLE (USA), GMC / PLAB (UK), AMC (Australia), and Gulf licensure.",
    coverImage:
      "https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "Global Medical Recognition (WDOMS, ECFMG, GMC & NMC)",
    seoDescription:
      "Graduate with a globally recognized MBBS/MD degree listed in WDOMS and eligible for NMC India, USMLE (USA), PLAB (UK), AMC & GCC pathways.",
    stats: [
      { value: "WDOMS", label: "World Directory Listed" },
      { value: "USMLE", label: "ECFMG Eligible" },
      { value: "PLAB / UKMLA", label: "UK GMC Pathway" },
      { value: "Global", label: "PG & Licensure Ready" },
    ],
    overview: [
      "Modern Indian doctors aspire to global clinical standards — whether returning to practice in India or pursuing postgraduate residency in the United States, United Kingdom, Australia, or the Middle East.",
      "Our partner government and international medical universities hold official recognition in the World Directory of Medical Schools (WDOMS), enabling graduates to sit for international licensing steps alongside India's NExT exam.",
    ],
    assurancesTitle: "International Recognition & Career Pathways",
    assurances: [
      "Verified institutional listing in World Directory of Medical Schools (WDOMS)",
      "Eligible for India's NMC NExT / FMGE licensing & PG NEET pathways",
      "ECFMG eligibility framework supporting USMLE Step 1 & Step 2 CK",
      "Recognized international degree transcript format for UK GMC / PLAB / UKMLA",
      "Valid medical degree foundation for DHA, HAAD & MOH licensing in UAE/Gulf",
      "Official apostilled degree & academic transcripts issued upon graduation",
    ],
    highlights: [
      {
        title: "India & Global Mobility",
        desc: "Keep both Indian medical practice and international residency doors open.",
      },
      {
        title: "Verified University Credentials",
        desc: "Recognized Ministry of Health & Higher Education chartered institutions.",
      },
      {
        title: "Standardized Credits",
        desc: "International credit hours and clinical rotation documentation accepted globally.",
      },
      {
        title: "PG Residency Mentorship",
        desc: "Guidance on clinical electives, research publications, and exam timelines.",
      },
    ],
  },
  {
    slug: "3d-digital-anatomy-surgical-robotics",
    tag: "SIMULATION LABS",
    title: "3D Digital Anatomy & Surgical Robotics",
    shortSummary:
      "Interactive 3D virtual dissection tables, high-fidelity emergency medical mannequins, OSCE skill stations, and modern diagnostic laboratories.",
    coverImage:
      "https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "3D Digital Anatomy & Simulation Medical Labs Abroad",
    seoDescription:
      "Experience 3D Anatomage virtual dissection tables, CPR & trauma simulation mannequins, laparoscopic trainers & digital pathology labs abroad.",
    stats: [
      { value: "3D Tables", label: "Virtual Dissection" },
      { value: "High-Fidelity", label: "Patient Simulators" },
      { value: "OSCE", label: "Clinical Skill Stations" },
      { value: "Modern", label: "Diagnostic Tech Labs" },
    ],
    overview: [
      "Before stepping into real hospital wards, modern medical students sharpen precision inside advanced simulation centers. Our partner universities invest heavily in 3D virtual anatomy tables, digital histology microscopes, and lifelike emergency mannequins.",
      "Students repeatedly practice CPR, intubation, IV cannulation, suturing, obstetrics delivery simulation, and laparoscopic hand-eye coordination in risk-free guided labs.",
    ],
    assurancesTitle: "Simulation & Lab Infrastructure",
    assurances: [
      "Interactive 3D digital anatomy & cross-sectional CT/MRI dissection tables",
      "Real cadaver dissection halls paired with modern preservation standards",
      "High-fidelity cardiac arrest, trauma, and obstetric emergency mannequins",
      "OSCE clinical examination rooms for practical viva & bedside communication",
      "Basic laparoscopic & surgical suturing skill trainers",
      "Fully equipped biochemistry, microbiology, pathology & histology labs",
    ],
    highlights: [
      {
        title: "3D Layered Anatomy",
        desc: "Inspect nerves, vessels, and organ systems in full life-size 3D clarity.",
      },
      {
        title: "Emergency Drill Practice",
        desc: "Hands-on trauma & resuscitation training before hospital emergencies.",
      },
      {
        title: "Digital Microscopy",
        desc: "HD connected screens allow real-time pathology slide discussions.",
      },
      {
        title: "OSCE Exam Readiness",
        desc: "Structured clinical skill evaluation matching NExT Step 2 practicals.",
      },
    ],
  },
  {
    slug: "high-patient-inflow-clinical-rotations",
    tag: "EXPOSURE",
    title: "High Patient Inflow & Clinical Rotations",
    shortSummary:
      "Practical bedside patient case studies starting from Year 3 across busy government tertiary healthcare hospitals with diverse clinical caseloads.",
    coverImage:
      "https://images.unsplash.com/photo-1527613426441-4da17471b66d?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "High Patient Inflow & Practical Clinical Rotations",
    seoDescription:
      "Build confident clinical judgment through high patient inflow, bedside case evaluations, outpatient postings & rural/urban health rotations.",
    stats: [
      { value: "High Inflow", label: "Govt Tertiary Hospitals" },
      { value: "Year 3–6", label: "Continuous Ward Duty" },
      { value: "Hands-On", label: "Case History & Exams" },
      { value: "Diverse", label: "Disease Spectrum" },
    ],
    overview: [
      "Hospital patient flow is the single biggest differentiator between average and outstanding medical graduates. Partner universities affiliated with major state and regional referral hospitals expose students to thousands of outpatients and inpatients every week.",
      "Rather than passive observation from the back of crowded rooms, students actively take patient histories, check vitals, assist in dressing & minor procedures, and discuss differential diagnoses directly with attending physicians.",
    ],
    assurancesTitle: "Clinical Patient Exposure Advantages",
    assurances: [
      "High daily outpatient & inpatient flow at regional government referral centers",
      "Exposure to tropical, infectious, cardiovascular, surgical & maternity cases",
      "Small 8–12 student clinical groups during ward rounds for clear visibility",
      "Compulsory final-year rotating internship across Medicine, Surgery, OBG & Pediatrics",
      "Daily case presentation training sharpening clinical reasoning for NExT",
      "Supervised emergency ward night-duty observation in senior semesters",
    ],
    highlights: [
      {
        title: "Dense Clinical Caseload",
        desc: "Real-world exposure across acute and chronic hospital departments.",
      },
      {
        title: "Active Student Participation",
        desc: "Conduct supervised physical exams instead of only reading textbook slides.",
      },
      {
        title: "Bilingual Ward Mentors",
        desc: "Smooth communication between doctors, local patients, and Indian students.",
      },
      {
        title: "Internship Confidence",
        desc: "Graduates step into Indian or international clinics ready to serve.",
      },
    ],
  },
];

const CLINICAL_SLUG_KEYWORDS: { slug: string; keywords: string[] }[] = [
  { slug: "from-admission-to-licensure", keywords: ["admission to licensure", "fmge & next support"] },
  { slug: "affiliated-clinical-hospitals", keywords: ["19+", "affiliated clinical hospitals", "clinical rotations"] },
  { slug: "nmc-who-aligned-6-year-program", keywords: ["nmc & who", "6-year program", "nmc compliant"] },
  { slug: "global-medical-recognition-wdoms", keywords: ["wdoms", "global medical recognition", "accreditation"] },
  { slug: "3d-digital-anatomy-surgical-robotics", keywords: ["3d digital", "surgical robotics", "simulation labs"] },
  { slug: "high-patient-inflow-clinical-rotations", keywords: ["high patient inflow", "exposure"] },
];

export function slugifyClinicalText(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 72) || "clinical-program"
  );
}

export function resolveClinicalSlug(item: HomeSectionClinicalInput): string {
  const customSlug = (item.slug || "").trim().toLowerCase();
  if (customSlug) return slugifyClinicalText(customSlug);

  const linkStr = (item.link || "").trim();
  if (linkStr.startsWith("/clinical-training/")) {
    const tail = linkStr.replace("/clinical-training/", "").split(/[?#]/)[0].trim();
    if (tail) return slugifyClinicalText(tail);
  }

  const haystack = `${item.title || ""} ${item.tag || ""} ${item.badge || ""}`.toLowerCase();
  for (const m of CLINICAL_SLUG_KEYWORDS) {
    if (m.keywords.some((kw) => haystack.includes(kw))) {
      return m.slug;
    }
  }

  return slugifyClinicalText(item.title || item.tag || "clinical-program");
}

export function resolveClinicalHref(item: HomeSectionClinicalInput): string {
  const linkStr = (item.link || "").trim();
  if (linkStr && linkStr !== "#" && !linkStr.startsWith("#")) {
    return linkStr;
  }
  return `/clinical-training/${resolveClinicalSlug(item)}`;
}

export function buildClinicalDetailFromItem(
  item: HomeSectionClinicalInput
): ClinicalDetail {
  const slug = resolveClinicalSlug(item);
  const matchedDefault = DEFAULT_CLINICAL_PAGES.find((d) => d.slug === slug);

  const title = (item.title || item.name || matchedDefault?.title || "Clinical Training").trim();
  const tag = (item.tag || item.badge || matchedDefault?.tag || "CLINICAL EXCELLENCE").trim();
  const shortSummary = (
    item.detailSummary ||
    item.description ||
    matchedDefault?.shortSummary ||
    ""
  ).trim();
  const coverImage =
    item.image ||
    matchedDefault?.coverImage ||
    "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1200&auto=format&fit=crop";

  const customParagraphs = (item.detailBody || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const overview =
    customParagraphs.length > 0
      ? customParagraphs
      : matchedDefault?.overview || [
          shortSummary,
          "Rare Education partners exclusively with government and recognized medical universities offering structured clinical training, hospital bedside exposure, and full NMC/WDOMS alignment.",
        ];

  const customHighlights = Array.isArray(item.detailHighlights)
    ? item.detailHighlights.map((h) => h.trim()).filter(Boolean)
    : [];

  const assurances =
    customHighlights.length > 0
      ? customHighlights
      : matchedDefault?.assurances || [
          shortSummary,
          "Aligned with NMC FMGL 2021 guidelines & WDOMS recognition",
          "Structured clinical hospital postings with Indian mentor guidance",
          "Integrated NExT & FMGE exam preparation from Year 1",
        ];

  const stats =
    Array.isArray(item.detailStats) && item.detailStats.length > 0
      ? item.detailStats.filter((s) => s.value && s.label)
      : matchedDefault?.stats || [
          { value: "19+", label: "Clinical Hospitals" },
          { value: "NMC 2021", label: "Compliant Program" },
          { value: "100%", label: "English Medium" },
          { value: "WDOMS", label: "Global Recognition" },
        ];

  const highlights =
    matchedDefault?.highlights ||
    assurances.slice(0, 4).map((point, idx) => ({
      title: `Clinical Standard 0${idx + 1}`,
      desc: point,
    }));

  return {
    slug,
    tag,
    title,
    shortSummary,
    coverImage,
    seoTitle: `${title} | Rare Education`,
    seoDescription: shortSummary.slice(0, 160),
    stats,
    overview,
    assurancesTitle: matchedDefault?.assurancesTitle || "Key Clinical & Licensing Standards",
    assurances,
    highlights,
  };
}
