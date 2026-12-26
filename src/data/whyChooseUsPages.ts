export interface WhyChooseStat {
  value: string;
  label: string;
}

export interface WhyChooseDetail {
  slug: string;
  tag: string;
  title: string;
  shortSummary: string;
  coverImage: string;
  seoTitle: string;
  seoDescription: string;
  stats: WhyChooseStat[];
  overview: string[];
  assurancesTitle: string;
  assurances: string[];
  highlights: { title: string; desc: string }[];
}

export interface HomeSectionPromiseInput {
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
  detailStats?: WhyChooseStat[];
  isActive?: boolean;
}

export const DEFAULT_WHY_CHOOSE_PAGES: WhyChooseDetail[] = [
  {
    slug: "official-contractor-uzbek-universities",
    tag: "GOVT CONTRACTOR",
    title: "Official Authorized Contractor for Top 4 Uzbek Universities",
    shortSummary:
      "Guaranteed authentic university invitation letters, direct government rectorate agreements, and 100% transparent direct university fee deposits.",
    coverImage:
      "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "Official Authorized Contractor for Top 4 Uzbek Universities",
    seoDescription:
      "Study MBBS abroad with Rare Education — official authorized contractor for leading government medical universities in Uzbekistan with direct fee deposits.",
    stats: [
      { value: "Top 4+", label: "Govt Uzbek Universities" },
      { value: "100%", label: "Direct Fee Deposit" },
      { value: "Official", label: "Rectorate Letters" },
      { value: "Zero", label: "Sub-Agent Markups" },
    ],
    overview: [
      "As an official authorized government contractor, Rare Education works directly with university rectorates and international admission offices — never through unverified third-party sub-agents. Every student receives genuine ministry-verified invitation and admission letters directly from the university.",
      "Parents deposit tuition fees transparently as per official university fee schedules, receiving verified receipts and complete clarity on hostel, mess, visa, and clinical training expenses prior to departure.",
    ],
    assurancesTitle: "Official Contractor Guarantees",
    assurances: [
      "Direct signed contracts with Samarkand, Tashkent, Andijan & Bukhara medical universities",
      "Authentic Ministry of Higher Education & university invitation telex codes",
      "Zero hidden charges — official fee structure shared upfront in writing",
      "Direct university bank transfer receipts & official admission confirmation",
      "Full compliance with NMC FMGL 2021 rules and WDOMS listing",
      "Priority seat confirmation within 48 to 72 hours of eligibility verification",
    ],
    highlights: [
      {
        title: "Direct Rectorate Authorization",
        desc: "No middlemen or unauthorized brokers between your family and the medical university.",
      },
      {
        title: "Verified Invitation Letters",
        desc: "Official government-issued admission letters valid for embassy student visa stamping.",
      },
      {
        title: "Transparent Fee Documentation",
        desc: "Year-wise tuition, hostel, and mess fees disclosed clearly before seat booking.",
      },
      {
        title: "Guaranteed Seat Allocation",
        desc: "Reserved English-medium seats for eligible NEET-qualified Indian medical aspirants.",
      },
    ],
  },
  {
    slug: "indian-managed-separate-hostels",
    tag: "STUDENT WELFARE",
    title: "100% Indian Managed Hostels with Separate Wings",
    shortSummary:
      "Dedicated boys and girls accommodations with 24/7 CCTV surveillance, biometric gate entry, climate-controlled rooms, and resident Indian wardens.",
    coverImage:
      "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "100% Indian Managed Hostels with Separate Wings",
    seoDescription:
      "Explore safe, separate boys and girls Indian-managed MBBS hostels abroad with biometric entry, 24/7 CCTV, central heating, and resident wardens.",
    stats: [
      { value: "Separate", label: "Boys & Girls Wings" },
      { value: "24/7", label: "CCTV & Biometric Entry" },
      { value: "Heated / AC", label: "Climate-Controlled Rooms" },
      { value: "Indian", label: "Resident Wardens" },
    ],
    overview: [
      "Student safety and residential comfort are our highest priorities for Indian families sending their children abroad for six years. Rare Education manages separate hostel wings exclusively for Indian boys and girls right near university academic blocks.",
      "Every residential floor features biometric gate access, 24/7 CCTV coverage, central winter heating or air conditioning, high-speed study Wi-Fi, laundry rooms, and disciplined entry logs supervised by resident wardens.",
    ],
    assurancesTitle: "Hostel Safety & Comfort Standards",
    assurances: [
      "Strictly separate hostels/wings for female and male MBBS students",
      "Dedicated female wardens stationed full-time in girls' hostel blocks",
      "Biometric security gates and round-the-clock security guards",
      "2-seater & 3-seater furnished rooms with attached/floor baths & study desks",
      "24/7 centralized winter heating, hot water geysers & high-speed Wi-Fi",
      "Dedicated quiet study halls for semester and FMGE/NExT exam preparation",
    ],
    highlights: [
      {
        title: "Separate Girls & Boys Security",
        desc: "Controlled access wings ensuring privacy, discipline, and parent confidence.",
      },
      {
        title: "Biometric & CCTV Monitoring",
        desc: "Round-the-clock digital access tracking and corridor surveillance.",
      },
      {
        title: "All-Weather Heating & Hot Water",
        desc: "Warm, insulated rooms throughout Central Asian winters and AC rooms in tropical campuses.",
      },
      {
        title: "Campus Proximity",
        desc: "Located within walking distance or dedicated shuttle reach of teaching hospitals.",
      },
    ],
  },
  {
    slug: "authentic-indian-daily-meals",
    tag: "HOMELY MESS",
    title: "Authentic North & South Indian Daily Meals",
    shortSummary:
      "Three fresh, hygienic Indian meals daily prepared by experienced Indian chefs — offering North & South Indian menus so students never miss home flavours.",
    coverImage:
      "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "Authentic North & South Indian Daily Meals Abroad",
    seoDescription:
      "Nutritious North & South Indian hostel mess meals cooked fresh by native Indian chefs for MBBS students in Uzbekistan, Mongolia & Philippines.",
    stats: [
      { value: "3 Meals", label: "Breakfast, Lunch, Dinner" },
      { value: "Indian Chefs", label: "Hygienic Kitchen Team" },
      { value: "North & South", label: "Rotating Weekly Menu" },
      { value: "Separate", label: "Veg & Non-Veg Counters" },
    ],
    overview: [
      "Healthy food directly determines a student's energy and focus during rigorous MBBS studies. Rather than leaving students to cook after long hospital shifts, Rare Education operates dedicated Indian mess kitchens inside student hostels.",
      "Experienced cooks from India prepare warm roti, dal, seasonal sabzi, rice, paneer, idli, dosa, poha, and weekend non-veg or festive specials with strict hygiene and RO purified water.",
    ],
    assurancesTitle: "Mess Hygiene & Menu Highlights",
    assurances: [
      "Freshly cooked breakfast, lunch, evening snacks/tea, and dinner every day",
      "Both North Indian (roti, paratha, dal, rajma) & South Indian (idli, dosa, sambar) items",
      "Separate utensils and serving zones for vegetarian and non-vegetarian students",
      "Regular kitchen inspections conducted by hostel coordinators and student committees",
      "RO purified water plants connected for cooking and drinking",
      "Special festival sweets and fasting meals during Navratri, Diwali, Eid & Holi",
    ],
    highlights: [
      {
        title: "Native Indian Culinary Staff",
        desc: "Cooks trained in authentic home-style Indian flavours, spices, and hygiene.",
      },
      {
        title: "Strict Veg & Non-Veg Separation",
        desc: "Dedicated preparation utensils and dining counters for pure vegetarian comfort.",
      },
      {
        title: "Balanced Student Nutrition",
        desc: "Protein-rich lentils, fresh vegetables, curd, salads, and warm rotis daily.",
      },
      {
        title: "Zero Cooking Burden",
        desc: "Students save 2–3 hours daily to focus on anatomy, wards, and NExT preparation.",
      },
    ],
  },
  {
    slug: "on-ground-local-coordinators",
    tag: "24/7 SUPPORT",
    title: "On-Ground Local Coordinators & Emergency Assistance",
    shortSummary:
      "Round-the-clock Indian staff stationed in Tashkent, Samarkand, Bukhara, Karshi, Ulaanbaatar, and Manila for immediate student care and parent updates.",
    coverImage:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "24/7 On-Ground Local Coordinators & Emergency Assistance",
    seoDescription:
      "24/7 Indian local coordinators stationed abroad for hostel care, medical emergency hospital accompaniment, police registration & direct parent support.",
    stats: [
      { value: "24/7", label: "On-Campus Support" },
      { value: "6+ Cities", label: "Stationed Indian Staff" },
      { value: "< 15 Min", label: "Emergency Response" },
      { value: "Direct", label: "Parent Helpdesk" },
    ],
    overview: [
      "Our responsibility begins the moment your child lands abroad. Rare Education maintains permanent Indian local coordinators in Tashkent, Samarkand, Bukhara, Andijan, Karshi, Ulaanbaatar, and Manila who speak both English and local languages fluently.",
      "From SIM cards, bank accounts, and police registration in Week 1 to midnight medical clinic accompaniment and parent video calls, our coordinators act as local guardians for every student.",
    ],
    assurancesTitle: "What Local Coordinators Handle",
    assurances: [
      "Airport reception and guided hostel room allocation on Day 1",
      "Foreign police registration, visa extension & university ID card issuance",
      "24/7 medical clinic escort & specialist hospital coordination if unwell",
      "Online Student Complaint & Resolution Desk monitored by head office",
      "Direct WhatsApp & phone bridge between students, university & Indian parents",
      "Monthly hostel inspections covering food quality, heating & cleanliness",
    ],
    highlights: [
      {
        title: "Always Present On Campus",
        desc: "Permanent Indian staff living alongside student communities — never outsourced call centers.",
      },
      {
        title: "Bilingual Hospital Support",
        desc: "Immediate translation and doctor coordination during any health checkup or emergency.",
      },
      {
        title: "Transparent Grievance Portal",
        desc: "Every student issue is tracked with email alerts and SLA resolution in our ERP.",
      },
      {
        title: "Family Peace of Mind",
        desc: "Parents receive proactive check-ins and can reach city coordinators anytime.",
      },
    ],
  },
  {
    slug: "direct-admission-zero-sub-agents",
    tag: "DIRECT ADMISSIONS",
    title: "Direct Admission Desk with Zero Sub-Agents",
    shortSummary:
      "Direct university fee transfers with official payment receipts and zero middlemen markups or misleading assurances.",
    coverImage:
      "https://images.unsplash.com/photo-1450133064473-71024230f91b?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "Direct Admission Desk with Zero Sub-Agents | Rare Education",
    seoDescription:
      "100% transparent MBBS abroad admissions with direct university bank fee payments, official receipts, and zero sub-agent commissions.",
    stats: [
      { value: "0%", label: "Sub-Agent Markup" },
      { value: "Direct", label: "University Bank Transfer" },
      { value: "100%", label: "Written Fee Clarity" },
      { value: "Official", label: "Digital Receipts" },
    ],
    overview: [
      "Sub-agent chains inflate MBBS costs and cause confusion with conflicting fee promises. Rare Education operates a direct admission desk where every financial and academic document flows transparently between the family and the university.",
      "Students receive verified digital fee ledgers and official portal receipts for every payment made toward university tuition, hostel, or documentation.",
    ],
    assurancesTitle: "Financial & Admission Transparency",
    assurances: [
      "Written 6-year cost breakdown provided before application submission",
      "Direct tuition fee remittance options to official university accounts",
      "Zero hidden processing or unexpected foreign surcharges after arrival",
      "Live Student Portal access to track admission letters, payments & receipts",
      "Genuine eligibility screening against NEET & NMC PCB percentage rules",
      "Refundable/clear seat policy explained prior to booking",
    ],
    highlights: [
      {
        title: "No Middleman Commission",
        desc: "Deal directly with the authorized university contractor team in India.",
      },
      {
        title: "Live Portal Fee Tracking",
        desc: "Students and parents can download official receipts anytime from the portal.",
      },
      {
        title: "Honest Eligibility Guidance",
        desc: "We match your NEET score and budget with genuinely suitable NMC-approved universities.",
      },
      {
        title: "Complete Paper Trail",
        desc: "Every fee receipt, admission letter, and contract is documented cleanly.",
      },
    ],
  },
  {
    slug: "integrated-fmge-next-classes",
    tag: "NExT COACHING",
    title: "Integrated FMGE & NExT Classes from 1st Year",
    shortSummary:
      "Experienced Indian medical faculties conduct structured subject classes, clinical MCQs, and mock exams alongside university hospital rotations.",
    coverImage:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "Integrated FMGE & NExT Coaching from 1st Year Abroad",
    seoDescription:
      "Prepare for India's NExT & FMGE licensing exam from Year 1 alongside your MBBS degree with Indian faculty sessions & clinical mock tests.",
    stats: [
      { value: "Year 1", label: "Early NExT Start" },
      { value: "19 Subjects", label: "NMC Pattern Covered" },
      { value: "Indian", label: "MD/MS Mentors" },
      { value: "Mock Tests", label: "Clinical MCQ Drills" },
    ],
    overview: [
      "Passing the Indian medical licensing exam (FMGE / NExT) requires consistent preparation aligned with Indian clinical case patterns from the very first semester. Waiting until graduation leaves students overwhelmed.",
      "Rare Education integrates structured Indian faculty coaching, question-bank drills, and clinical reasoning workshops directly into students' weekly schedule across all partner universities.",
    ],
    assurancesTitle: "Licensing Exam Preparation Pillars",
    assurances: [
      "Year-wise integration covering Anatomy, Physiology, Biochemistry to Medicine & Surgery",
      "Clinical vignette MCQ training aligned with NMC NExT Step 1 & Step 2 blueprints",
      "Regular subject-wise cumulative mock assessments & rank analytics",
      "Dedicated quiet study halls inside Indian student hostels",
      "Guidance for USMLE & PLAB pathways for interested international aspirants",
      "Mentorship from Indian doctors who successfully cleared FMGE/NExT",
    ],
    highlights: [
      {
        title: "Foundation From Semester 1",
        desc: "Build conceptual mastery in pre-clinical subjects while studying them in college.",
      },
      {
        title: "Clinical Case Focus",
        desc: "Connect hospital bedside postings directly with NExT problem-solving questions.",
      },
      {
        title: "Indian Faculty Workshops",
        desc: "Focused revision marathons ahead of university and licensing milestones.",
      },
      {
        title: "Zero Extra Coaching Hunt",
        desc: "Structured study resources arranged right at campus without chaotic self-study.",
      },
    ],
  },
  {
    slug: "mea-apostille-visa-clearance",
    tag: "EMBASSY DESK",
    title: "Complete MEA Apostille & Visa Clearance",
    shortSummary:
      "Full document legalization, HRD attestation, medical fitness clearance, and embassy student visa filing handled directly by our legal & documentation desk.",
    coverImage:
      "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "Complete MEA Apostille, Translation & Student Visa Clearance",
    seoDescription:
      "Hassle-free MBBS abroad documentation: Ministry of External Affairs apostille, state HRD verification, translation & 100% compliant student visa stamping.",
    stats: [
      { value: "100%", label: "Visa Approval Focus" },
      { value: "MEA", label: "Legalization Desk" },
      { value: "Zero", label: "Agent Queue Hassles" },
      { value: "End-to-End", label: "Document Tracking" },
    ],
    overview: [
      "A single missing stamp or translation error can delay university registration or visa stamping by months. Rare Education's dedicated Embassy & Documentation Desk verifies every passport, marksheet, NEET scorecard, and medical certificate before filing.",
      "We manage Ministry of External Affairs (MEA) apostille, notarized translations, ministry telex approvals, and embassy visa submissions under strict timelines.",
    ],
    assurancesTitle: "Documentation Checklist Handled For You",
    assurances: [
      "Verification of 10th/12th PCB marksheets, NEET scorecard & passport validity",
      "State HRD & Ministry of External Affairs (MEA) apostille stamping",
      "Certified Russian/Uzbek/Mongolian document translations where required",
      "Ministry invitation telex follow-up directly with partner university offices",
      "6-test serology & medical fitness clearance guidance prior to departure",
      "Embassy student visa submission & stamped passport delivery tracking",
    ],
    highlights: [
      {
        title: "Dedicated Legal Specialists",
        desc: "Experienced visa coordinators handle embassy checklists accurately every intake.",
      },
      {
        title: "Fast Document Turnaround",
        desc: "Streamlined MEA apostille & translation timelines so students join classes on time.",
      },
      {
        title: "Pre-Departure Medical Guidance",
        desc: "Complete coordination for mandatory medical fitness & immunization paperwork.",
      },
      {
        title: "Parent Status Updates",
        desc: "Transparent updates at every stage from invitation issue to stamped passport.",
      },
    ],
  },
  {
    slug: "airport-welcome-guided-settling",
    tag: "ESCORTED TRAVEL",
    title: "Airport Welcome & Guided Campus Settling",
    shortSummary:
      "Indian team escorts student batches from Delhi/Kolkata directly to university hostels with instant SIM card, currency exchange & campus orientation setup.",
    coverImage:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "Airport Welcome & Guided Campus Settling Abroad",
    seoDescription:
      "Stress-free first week abroad: escorted flights from India, guaranteed airport pickup, SIM cards, forex help, hostel check-in & hospital orientation.",
    stats: [
      { value: "Escorted", label: "Group Flights" },
      { value: "Day 1", label: "SIM & Forex Setup" },
      { value: "Direct", label: "Hostel Drop-off" },
      { value: "100%", label: "Parent Arrival Alert" },
    ],
    overview: [
      "The first international journey is an emotional milestone for both students and parents. Rare Education schedules escorted student group flights each intake so students travel alongside batchmates and senior team coordinators from India.",
      "On landing, our local team welcomes students right at the airport, transfers them safely to their pre-assigned hostel rooms, helps activate local SIM cards so they can video-call parents immediately, and completes university orientation.",
    ],
    assurancesTitle: "Week-1 Guided Settling Checklist",
    assurances: [
      "Pre-departure orientation seminar covering luggage, winter clothing & forex tips",
      "Escorted check-in and group travel from New Delhi/major departure hubs",
      "Dedicated airport pickup buses directly to university hostels",
      "Immediate local 4G SIM activation & parent confirmation video call",
      "Bank account opening, forex exchange & university ID registration",
      "Guided campus, library, hospital & mess walk-through during Week 1",
    ],
    highlights: [
      {
        title: "Supervised Group Flights",
        desc: "Students never travel alone on their first journey abroad.",
      },
      {
        title: "Instant Parent Reassurance",
        desc: "Local SIMs activated right after arrival so students talk to home immediately.",
      },
      {
        title: "Zero Settling Confusion",
        desc: "Pre-allocated hostel beds and Indian meals ready from the very first evening.",
      },
      {
        title: "Academic Onboarding",
        desc: "Smooth transition into university schedules, lab coats, and classroom batches.",
      },
    ],
  },
];

const SLUG_KEYWORDS: { slug: string; keywords: string[] }[] = [
  { slug: "official-contractor-uzbek-universities", keywords: ["contractor", "uzbek universities", "govt contractor"] },
  { slug: "indian-managed-separate-hostels", keywords: ["separate wings", "indian managed hostels", "student welfare"] },
  { slug: "authentic-indian-daily-meals", keywords: ["daily meals", "homely mess", "north & south indian"] },
  { slug: "on-ground-local-coordinators", keywords: ["local coordinators", "emergency assistance", "24/7 support"] },
  { slug: "direct-admission-zero-sub-agents", keywords: ["zero sub-agents", "direct admission"] },
  { slug: "integrated-fmge-next-classes", keywords: ["fmge", "next classes", "next coaching"] },
  { slug: "mea-apostille-visa-clearance", keywords: ["apostille", "visa clearance", "embassy desk"] },
  { slug: "airport-welcome-guided-settling", keywords: ["airport welcome", "campus settling", "escorted travel"] },
];

export function slugifyPromiseText(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 72) || "student-promise"
  );
}

export function resolveWhyChooseSlug(item: HomeSectionPromiseInput): string {
  const customSlug = (item.slug || "").trim().toLowerCase();
  if (customSlug) return slugifyPromiseText(customSlug);

  const linkStr = (item.link || "").trim();
  if (linkStr.startsWith("/why-rare-education/")) {
    const tail = linkStr.replace("/why-rare-education/", "").split(/[?#]/)[0].trim();
    if (tail) return slugifyPromiseText(tail);
  }

  const haystack = `${item.title || ""} ${item.tag || ""} ${item.badge || ""}`.toLowerCase();
  for (const m of SLUG_KEYWORDS) {
    if (m.keywords.some((kw) => haystack.includes(kw))) {
      return m.slug;
    }
  }

  return slugifyPromiseText(item.title || item.tag || "student-promise");
}

export function resolveWhyChooseHref(item: HomeSectionPromiseInput): string {
  const linkStr = (item.link || "").trim();
  if (
    linkStr &&
    linkStr !== "#" &&
    !linkStr.startsWith("#")
  ) {
    return linkStr;
  }
  return `/why-rare-education/${resolveWhyChooseSlug(item)}`;
}

export function buildWhyChooseDetailFromItem(
  item: HomeSectionPromiseInput
): WhyChooseDetail {
  const slug = resolveWhyChooseSlug(item);
  const matchedDefault = DEFAULT_WHY_CHOOSE_PAGES.find((d) => d.slug === slug);

  const title = (item.title || item.name || matchedDefault?.title || "Student Promise").trim();
  const tag = (item.tag || item.badge || matchedDefault?.tag || "RARE PROMISE").trim();
  const shortSummary = (
    item.detailSummary ||
    item.description ||
    matchedDefault?.shortSummary ||
    ""
  ).trim();
  const coverImage =
    item.image ||
    matchedDefault?.coverImage ||
    "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1200&auto=format&fit=crop";

  const customParagraphs = (item.detailBody || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const overview =
    customParagraphs.length > 0
      ? customParagraphs
      : matchedDefault?.overview || [
          shortSummary,
          "Rare Education delivers verified, student-first international MBBS guidance with direct university contracts, transparent documentation, separate Indian hostels, and permanent local support teams.",
        ];

  const customHighlights = Array.isArray(item.detailHighlights)
    ? item.detailHighlights.map((h) => h.trim()).filter(Boolean)
    : [];

  const assurances =
    customHighlights.length > 0
      ? customHighlights
      : matchedDefault?.assurances || [
          shortSummary,
          "Direct official university documentation with zero middlemen",
          "Dedicated Indian support team available before and after arrival",
          "Strict adherence to NMC FMGL 2021 guidelines",
        ];

  const stats =
    Array.isArray(item.detailStats) && item.detailStats.length > 0
      ? item.detailStats.filter((s) => s.value && s.label)
      : matchedDefault?.stats || [
          { value: "100%", label: "Transparent Process" },
          { value: "NMC 2021", label: "Compliant Partner" },
          { value: "24/7", label: "Student Support" },
          { value: "Official", label: "Direct Authorization" },
        ];

  const highlights =
    matchedDefault?.highlights ||
    assurances.slice(0, 4).map((point, idx) => ({
      title: `Key Benefit 0${idx + 1}`,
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
    assurancesTitle: matchedDefault?.assurancesTitle || "Key Student & Parent Assurances",
    assurances,
    highlights,
  };
}
