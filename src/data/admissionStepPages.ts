export interface AdmissionStepStat {
  value: string;
  label: string;
}

export interface AdmissionStepDetail {
  slug: string;
  step: string;
  title: string;
  shortSummary: string;
  coverImage: string;
  seoTitle: string;
  seoDescription: string;
  stats: AdmissionStepStat[];
  overview: string[];
  checklistTitle: string;
  checklist: string[];
  highlights: { title: string; desc: string }[];
}

export interface HomeSectionAdmissionInput {
  _id?: string;
  step?: string;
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
  detailStats?: AdmissionStepStat[];
  isActive?: boolean;
}

export const DEFAULT_ADMISSION_STEP_PAGES: AdmissionStepDetail[] = [
  {
    slug: "step-1-apply-online",
    step: "STEP 01",
    title: "Step 1: Apply Online with Official Contractor",
    shortSummary:
      "Submit your 10th/12th PCB marksheets, NEET scorecard, and passport scan directly with our authorized contractor desk for instant eligibility verification.",
    coverImage:
      "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "Step 1: Apply Online for MBBS Abroad | Rare Education",
    seoDescription:
      "Start your MBBS abroad admission: verify NEET qualification & 12th PCB eligibility, select your NMC-approved university, and apply directly.",
    stats: [
      { value: "15 Min", label: "Online Screening" },
      { value: "NEET", label: "Eligibility Verified" },
      { value: "Direct", label: "Contractor Desk" },
      { value: "Zero", label: "Sub-Agent Fees" },
    ],
    overview: [
      "Every medical admission begins with an accurate, honest eligibility review against National Medical Commission (NMC) rules and university seat quotas. Instead of visiting unverified middlemen, students apply directly through Rare Education's official contractor portal.",
      "Within minutes of reviewing your 12th PCB percentage, NEET scorecard, and passport validity, our senior academic counselor recommends the best government medical universities matching your career goals and family budget.",
    ],
    checklistTitle: "Documents Needed for Step 1 Application",
    checklist: [
      "10th & 12th Class Marksheets (minimum 50% PCB for General / 40% Reserved)",
      "Valid NEET-UG Qualified Scorecard (valid for 3 years for MBBS abroad)",
      "Scanned copy of Passport front & back pages (or receipt if applied)",
      "Passport-size color photographs with white background",
      "Student & Parent active mobile number and email address",
      "Signed application & transparent 6-year fee acknowledgement form",
    ],
    highlights: [
      {
        title: "Instant NMC Eligibility Audit",
        desc: "Confirm PCB & NEET compliance before paying any seat registration amount.",
      },
      {
        title: "Written Fee Structure",
        desc: "Receive exact year-by-year tuition, hostel, and Indian mess schedules upfront.",
      },
      {
        title: "University Shortlisting",
        desc: "Compare Uzbekistan, Mongolia & Philippines campuses side-by-side.",
      },
      {
        title: "Portal Application ID",
        desc: "Get instant student reference tracking for every upcoming stage.",
      },
    ],
  },
  {
    slug: "step-2-official-admission-letter",
    step: "STEP 02",
    title: "Step 2: Receive Official Admission Letter",
    shortSummary:
      "Our direct university desk forwards your verified file to the rectorate office, issuing your official university admission & ministry invitation letter.",
    coverImage:
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "Step 2: Receive Official University Admission Letter",
    seoDescription:
      "Get verified university admission letters and Ministry of Higher Education invitation telex approvals within days through Rare Education.",
    stats: [
      { value: "48–72 Hrs", label: "Offer Letter Review" },
      { value: "Official", label: "Rectorate Seal" },
      { value: "Ministry", label: "Telex Clearance" },
      { value: "Verified", label: "Portal Download" },
    ],
    overview: [
      "Because Rare Education holds direct contracts with university rectorates, student applications skip middle-agent queues and go straight to international admissions committees.",
      "Once accepted, the government medical university issues an official Admission Confirmation Letter followed by the Ministry-approved Invitation Telex required for student visa issuance.",
    ],
    checklistTitle: "What Happens During Step 2",
    checklist: [
      "Application dossier translated and verified by the university international dean",
      "Official Admission Confirmation Letter issued bearing university stamp & ref code",
      "Seat confirmed in 100% English-medium MBBS/MD academic cohort",
      "Ministry of Foreign Affairs / Higher Education invitation telex processed",
      "Student Portal updated with downloadable admission letter PDF",
      "Direct university bank details shared for transparent tuition payment",
    ],
    highlights: [
      {
        title: "Direct Rectorate Processing",
        desc: "Verified by authorized international office teams without third-party delays.",
      },
      {
        title: "Guaranteed Authentic Seal",
        desc: "Every admission letter carries a verifiable university registration code.",
      },
      {
        title: "Ministry Invitation Tracking",
        desc: "Continuous follow-up with ministry telex departments until visa clearance.",
      },
      {
        title: "Student Portal Copy",
        desc: "Parents can inspect and download official letters anytime online.",
      },
    ],
  },
  {
    slug: "step-3-visa-approval-mea-apostille",
    step: "STEP 03",
    title: "Step 3: Visa Approval & MEA Apostille",
    shortSummary:
      "Complete legalization handling including state HRD verification, Ministry of External Affairs (MEA) apostille, certified translations & embassy visa stamping.",
    coverImage:
      "https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "Step 3: Embassy Student Visa Approval & MEA Apostille",
    seoDescription:
      "End-to-end MEA apostille stamping, HRD attestation, medical fitness clearance & embassy student visa approval handled by Rare Education.",
    stats: [
      { value: "MEA", label: "Apostille Stamped" },
      { value: "100%", label: "Embassy Compliant" },
      { value: "Certified", label: "Legal Translations" },
      { value: "Tracked", label: "Passport Delivery" },
    ],
    overview: [
      "International university enrollment and student visas require strict government legalization of your 10th/12th marksheets and medical records. Errors in attestation can delay onboarding by weeks.",
      "Our dedicated Documentation & Embassy Legal Team handles every stamp—from Notary and State HRD to MEA Apostille, HIV/serology medical fitness clearance, and Embassy visa filing.",
    ],
    checklistTitle: "Documentation & Visa Clearance Checklist",
    checklist: [
      "Ministry of External Affairs (MEA) Apostille on original 10th & 12th certificates",
      "Certified translations into Uzbek, Russian, or Mongolian as required by university",
      "Mandatory 6-test serology screening (HIV, Hep B, Hep C, Syphilis, TB & Fitness)",
      "Embassy student visa application filing or official e-visa issuance",
      "One-way/round-trip group air ticket coordination & travel insurance",
      "Pre-departure orientation kit and forex guidance for parents",
    ],
    highlights: [
      {
        title: "Zero Queue Stress",
        desc: "Students avoid multiple embassy/apostille office trips across New Delhi.",
      },
      {
        title: "Medical Clearance Support",
        desc: "Complete guidance on required lab serology tests and fitness paperwork.",
      },
      {
        title: "Accurate Legal Translation",
        desc: "Verified academic translations matching university registration formats.",
      },
      {
        title: "Stamped Visa Verification",
        desc: "Double-checked passport validity and visa dates before flight booking.",
      },
    ],
  },
  {
    slug: "step-4-airport-reception-hostel-settling",
    step: "STEP 04",
    title: "Step 4: Airport Reception & Hostel Settling",
    shortSummary:
      "Supervised group flights from India, guaranteed airport welcome by our overseas team, direct bus transfer to hostels, local SIM activation & city briefing.",
    coverImage:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "Step 4: Airport Reception & Indian Hostel Settling Abroad",
    seoDescription:
      "Travel safely in escorted student groups with guaranteed airport pickup, direct hostel check-in, local SIM cards & warm Indian meals from Day 1.",
    stats: [
      { value: "Escorted", label: "Group Departures" },
      { value: "100%", label: "Airport Reception" },
      { value: "Day 1", label: "SIM & Room Ready" },
      { value: "Hot Meals", label: "Indian Mess Ready" },
    ],
    overview: [
      "Sending your child on their first international flight is a major family milestone. Rare Education schedules escorted student group flights each intake so freshers travel alongside senior Indian coordinators and fellow MBBS batchmates.",
      "Immediately upon landing, our local coordinators greet students at the airport, transfer them safely to pre-allocated separate boys' and girls' hostels, activate local SIM cards so they video-call parents, and serve fresh hot Indian food.",
    ],
    checklistTitle: "Arrival Day & Hostel Settling Support",
    checklist: [
      "Escorted check-in assistance at Indian international departure terminals",
      "Private shuttle buses waiting directly outside arrival immigration",
      "Immediate room key handover in clean, heated/air-conditioned hostel blocks",
      "Local high-speed 4G SIM activation for instant WhatsApp call to parents",
      "Hot welcome North/South Indian dinner prepared by hostel mess chefs",
      "Guided tour of nearby markets, pharmacy, ATMs & campus routes",
    ],
    highlights: [
      {
        title: "Supervised Travel Batches",
        desc: "No fresher travels alone on their first overseas trip.",
      },
      {
        title: "Direct Campus Drop-Off",
        desc: "Zero taxi bargaining or local language confusion at the airport.",
      },
      {
        title: "Instant Parent Video Call",
        desc: "Parents get live confirmation as soon as students check into rooms.",
      },
      {
        title: "Separate Safe Wings",
        desc: "Boys' & girls' accommodations monitored by wardens & CCTV from Night 1.",
      },
    ],
  },
  {
    slug: "step-5-campus-registration-medical-checkup",
    step: "STEP 05",
    title: "Step 5: Campus Registration & Medical Checkup",
    shortSummary:
      "Completion of official university enrollment registers, biometric hostel pass issuance, foreign police registration & routine campus preventive medical checkup.",
    coverImage:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "Step 5: Campus Registration, Police Registration & Medical Checkup",
    seoDescription:
      "Complete your university enrollment, student ID card, migration police registration & campus preventive medical clearance smoothly with local Indian staff.",
    stats: [
      { value: "Week 1", label: "Full Onboarding" },
      { value: "Official", label: "University Student ID" },
      { value: "Biometric", label: "Hostel & Library Pass" },
      { value: "100%", label: "Legal Registration" },
    ],
    overview: [
      "During the first week on campus, international students must complete official university enrollment contracts, migration police registration, library card issuance, and mandatory campus health screening.",
      "Rare Education's bilingual city coordinators accompany student batches step-by-step to the dean's office, international registration desk, and university clinic so every formality finishes cleanly without queue stress.",
    ],
    checklistTitle: "Week-1 Campus & Legal Formalities",
    checklist: [
      "Submission of original apostilled marksheets & translated admission dossier",
      "Official university enrollment order signing & student file registration",
      "Foreign national migration/police address registration & visa extension setup",
      "University Student ID Card, library access card & hostel biometric pass",
      "Routine preventive health & chest X-ray medical clearance at campus clinic",
      "Local student bank account opening guidance for safe personal expenses",
    ],
    highlights: [
      {
        title: "Bilingual Staff Escort",
        desc: "Local coordinators translate all dean-office forms cleanly.",
      },
      {
        title: "Timely Legal Compliance",
        desc: "Migration police registration completed strictly within mandatory arrival days.",
      },
      {
        title: "Campus Clinic Clearance",
        desc: "Smooth preventive health checkups inside the university polyclinic.",
      },
      {
        title: "Full Portal Access",
        desc: "Students receive timetable, academic group numbers & library credentials.",
      },
    ],
  },
  {
    slug: "step-6-class-induction-mess-allocation",
    step: "STEP 06",
    title: "Step 6: Class Induction & Mess Allocation",
    shortSummary:
      "White Coat & induction orientation of 3D anatomy labs, small 12–15 student English-medium batch assignment & full daily registration with Indian mess chefs.",
    coverImage:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "Step 6: Class Induction, White Coat Ceremony & Indian Mess",
    seoDescription:
      "Begin MBBS lectures in small 12–15 student English-medium batches with White Coat orientation, lab tours & daily Indian mess dining.",
    stats: [
      { value: "12–15", label: "Batch Class Size" },
      { value: "100%", label: "English Medium" },
      { value: "3 Meals", label: "Indian Mess Active" },
      { value: "Year 1", label: "NExT Support Starts" },
    ],
    overview: [
      "Once enrollment and hostel settling finish, students step into their first MBBS semester with a formal academic orientation, White Coat induction, and guided walkthrough of anatomy museums, simulation labs, and teaching hospital campuses.",
      "Students begin classes in focused 12–15 student English-medium cohorts while enjoying three daily North & South Indian meals prepared fresh by campus mess chefs.",
    ],
    checklistTitle: "Academic & Mess Induction Highlights",
    checklist: [
      "Placement into small 12–15 student English-medium MBBS lecture & lab groups",
      "White Coat induction & orientation to 3D digital anatomy & dissection labs",
      "Full textbook, digital library, and syllabus timetable distribution",
      "Preference registration for Vegetarian / Non-Veg North & South Indian mess menu",
      "Introduction to Year-1 FMGE/NExT mentor faculty and senior student buddies",
      "Ongoing 24/7 parent update channel and student welfare portal activation",
    ],
    highlights: [
      {
        title: "Focused Batch Sizes",
        desc: "Personal faculty attention during anatomy labs and early clinical skills.",
      },
      {
        title: "Homely Indian Dining",
        desc: "Consistent nutritious meals keep students healthy through semester schedules.",
      },
      {
        title: "Immediate NExT Guidance",
        desc: "Build conceptual medical foundations from Semester 1.",
      },
      {
        title: "Continuous Parent Sync",
        desc: "Stay connected with academic progress and campus well-being year-round.",
      },
    ],
  },
];

const ADMISSION_STEP_KEYWORDS: { slug: string; keywords: string[] }[] = [
  { slug: "step-1-apply-online", keywords: ["step 1", "apply online", "step 01"] },
  { slug: "step-2-official-admission-letter", keywords: ["step 2", "admission letter", "step 02"] },
  { slug: "step-3-visa-approval-mea-apostille", keywords: ["step 3", "visa approval", "apostille", "step 03"] },
  { slug: "step-4-airport-reception-hostel-settling", keywords: ["step 4", "airport reception", "hostel settling", "step 04"] },
  { slug: "step-5-campus-registration-medical-checkup", keywords: ["step 5", "campus registration", "medical checkup", "step 05"] },
  { slug: "step-6-class-induction-mess-allocation", keywords: ["step 6", "class induction", "mess allocation", "step 06"] },
];

export function slugifyAdmissionText(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 72) || "admission-step"
  );
}

export function resolveAdmissionStepSlug(item: HomeSectionAdmissionInput): string {
  const customSlug = (item.slug || "").trim().toLowerCase();
  if (customSlug) return slugifyAdmissionText(customSlug);

  const linkStr = (item.link || "").trim();
  if (linkStr.startsWith("/admission-process/")) {
    const tail = linkStr.replace("/admission-process/", "").split(/[?#]/)[0].trim();
    if (tail) return slugifyAdmissionText(tail);
  }

  const haystack = `${item.step || ""} ${item.title || ""} ${item.tag || ""}`.toLowerCase();
  for (const m of ADMISSION_STEP_KEYWORDS) {
    if (m.keywords.some((kw) => haystack.includes(kw))) {
      return m.slug;
    }
  }

  return slugifyAdmissionText(item.title || item.step || "admission-step");
}

export function resolveAdmissionStepHref(item: HomeSectionAdmissionInput): string {
  const linkStr = (item.link || "").trim();
  if (linkStr && linkStr !== "#" && !linkStr.startsWith("#")) {
    return linkStr;
  }
  return `/admission-process/${resolveAdmissionStepSlug(item)}`;
}

export function buildAdmissionStepDetailFromItem(
  item: HomeSectionAdmissionInput
): AdmissionStepDetail {
  const slug = resolveAdmissionStepSlug(item);
  const matchedDefault = DEFAULT_ADMISSION_STEP_PAGES.find((d) => d.slug === slug);

  const title = (item.title || item.name || matchedDefault?.title || "Admission Step").trim();
  const step = (item.step || item.tag || item.badge || matchedDefault?.step || "STEP").trim();
  const shortSummary = (
    item.detailSummary ||
    item.description ||
    matchedDefault?.shortSummary ||
    ""
  ).trim();
  const coverImage =
    item.image ||
    matchedDefault?.coverImage ||
    "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=1200&auto=format&fit=crop";

  const customParagraphs = (item.detailBody || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const overview =
    customParagraphs.length > 0
      ? customParagraphs
      : matchedDefault?.overview || [
          shortSummary,
          "Rare Education handles every admission milestone transparently with direct university contractor processing, official fee clarity, and on-ground Indian support.",
        ];

  const customHighlights = Array.isArray(item.detailHighlights)
    ? item.detailHighlights.map((h) => h.trim()).filter(Boolean)
    : [];

  const checklist =
    customHighlights.length > 0
      ? customHighlights
      : matchedDefault?.checklist || [
          shortSummary,
          "Verified document screening & direct university submission",
          "Dedicated counselor updates shared with students and parents",
        ];

  const stats =
    Array.isArray(item.detailStats) && item.detailStats.length > 0
      ? item.detailStats.filter((s) => s.value && s.label)
      : matchedDefault?.stats || [
          { value: step, label: "Admission Stage" },
          { value: "100%", label: "Official Process" },
          { value: "Direct", label: "Contractor Desk" },
          { value: "24/7", label: "Student Support" },
        ];

  const highlights =
    matchedDefault?.highlights ||
    checklist.slice(0, 4).map((point, idx) => ({
      title: `Key Action 0${idx + 1}`,
      desc: point,
    }));

  return {
    slug,
    step,
    title,
    shortSummary,
    coverImage,
    seoTitle: `${title} | Rare Education`,
    seoDescription: shortSummary.slice(0, 160),
    stats,
    overview,
    checklistTitle: matchedDefault?.checklistTitle || "Documents & Step Checklist",
    checklist,
    highlights,
  };
}
