export interface StudentLifeDetail {
  slug: string;
  title: string;
  shortLabel: string;
  badge: string;
  heroSummary: string;
  coverImage: string;
  seoTitle: string;
  seoDescription: string;
  stats: { value: string; label: string }[];
  overview: string[];
  highlights: { title: string; desc: string }[];
  assurancesTitle: string;
  assurances: string[];
  countryDetails: { country: string; flag: string; detail: string }[];
}

export const STUDENT_LIFE_PAGES: StudentLifeDetail[] = [
  {
    slug: "indian-hostels-homely-mess",
    title: "Indian Hostels & Homely Mess",
    shortLabel: "Indian Hostels & Mess",
    badge: "Home Away From Home",
    heroSummary:
      "Safe, Indian-managed hostels with North & South Indian meals prepared by native Indian chefs — feel completely at home while studying MBBS abroad.",
    coverImage:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "Indian Hostels & Homely Mess for MBBS Abroad Students",
    seoDescription:
      "Explore safe, separate Indian-managed hostels with 24/7 heating, Wi-Fi, and fresh North & South Indian mess meals prepared by Indian chefs across Uzbekistan, Mongolia & Philippines.",
    stats: [
      { value: "Separate", label: "Boys & Girls Hostels" },
      { value: "3 Meals", label: "Fresh Indian Mess Daily" },
      { value: "24/7", label: "Heating, AC & Hot Water" },
      { value: "Veg & Non-Veg", label: "Dedicated Kitchen Zones" },
    ],
    overview: [
      "Adjusting to a new country begins with comfortable accommodation and familiar, nutritious home-style food. Rare Education directly supervises Indian student hostel blocks across our partner medical universities so students never struggle with cooking chores or unfamiliar diets.",
      "Native Indian chefs prepare fresh breakfast, lunch, evening tea, and dinner daily following hygienic kitchen standards — offering both North Indian and South Indian menus along with special fasting and festival meals.",
    ],
    highlights: [
      {
        title: "Separate Boys & Girls Wings",
        desc: "Dedicated, gated residential blocks with biometric access, visitor logs, and full-time female wardens in girls' hostels.",
      },
      {
        title: "North & South Indian Chefs",
        desc: "Roti, dal, rice, paneer, idli, dosa, poha, and weekend specials prepared using authentic Indian spices and clean RO water.",
      },
      {
        title: "All-Season Climate Comfort",
        desc: "24/7 centralized winter heating in Uzbekistan and Mongolia, plus air-conditioned rooms in the Philippines.",
      },
      {
        title: "Study-Ready Furnished Rooms",
        desc: "2-seater and 3-seater rooms equipped with beds, study desks, wardrobes, laundry rooms, and high-speed campus Wi-Fi.",
      },
    ],
    assurancesTitle: "What Every Student Hostel Includes",
    assurances: [
      "Separate hygienic vegetarian and non-vegetarian serving counters",
      "RO purified drinking water dispensers on every hostel floor",
      "High-speed Wi-Fi and quiet study/reading halls for FMGE/NExT prep",
      "CCTV surveillance across entry gates, corridors, and mess halls",
      "Walking distance or dedicated shuttle to lecture halls & hospitals",
      "Zero compulsion to cook — full academic focus from Day 1",
    ],
    countryDetails: [
      {
        country: "Uzbekistan",
        flag: "🇺🇿",
        detail:
          "Indian-managed hostels across Samarkand, Tashkent, Andijan, Bukhara & Karshi with central heating and full Indian mess.",
      },
      {
        country: "Mongolia",
        flag: "🇲🇳",
        detail:
          "Insulated, centrally heated student residences in Ulaanbaatar with warm Indian meals served through peak winter.",
      },
      {
        country: "Philippines",
        flag: "🇵🇭",
        detail:
          "Air-conditioned residential dormitories near Makati, Manila with Indian tiffin and mess dining plans.",
      },
    ],
  },
  {
    slug: "separate-classes-for-indians",
    title: "Separate Classes for Indians",
    shortLabel: "Separate Indian Classes",
    badge: "100% English Medium",
    heroSummary:
      "Comfortable small batch sizes of 12–15 students conducted in 100% English medium with bilingual resident teaching assistants and NMC-aligned pedagogy.",
    coverImage:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "Separate English-Medium Classes for Indian MBBS Students",
    seoDescription:
      "Study in dedicated 12–15 student English-medium MBBS batches with Indian academic mentors, NExT/FMGE coaching integration, and personalized faculty support.",
    stats: [
      { value: "12–15", label: "Students Per Batch" },
      { value: "100%", label: "English Medium" },
      { value: "NMC 2021", label: "Compliant Curriculum" },
      { value: "1st Year", label: "FMGE / NExT Integration" },
    ],
    overview: [
      "Language barriers and overcrowded classrooms are the biggest academic hurdles abroad. At our partner medical universities, Indian cohorts are placed in dedicated English-medium academic groups of 12 to 15 students for anatomy, physiology, biochemistry, and clinical rotations.",
      "Every batch is supported by English-proficient professors and bilingual resident teaching assistants, alongside integrated Indian medical faculty coaching aligned with NMC FMGL 2021 and NExT licensing competencies.",
    ],
    highlights: [
      {
        title: "Small 12–15 Student Batches",
        desc: "Every student receives direct faculty attention during dissections, microscopy labs, and viva examinations.",
      },
      {
        title: "100% English Instruction",
        desc: "All lectures, textbooks, practicals, and semester assessments are conducted strictly in English without translation delays.",
      },
      {
        title: "Bilingual Clinical Assistants",
        desc: "During hospital ward postings, resident assistants help translate patient interactions smoothly while clinical teaching remains in English.",
      },
      {
        title: "Integrated NExT & USMLE Coaching",
        desc: "Mock MCQs, clinical case discussions, and Indian-pattern test series begin right from the pre-clinical years.",
      },
    ],
    assurancesTitle: "Academic & Classroom Advantages",
    assurances: [
      "Strict compliance with NMC 54-month course + 12-month internship rule",
      "Modern 3D Anatomage tables, cadaver labs, and simulation mannequins",
      "Weekly doubt-clearing sessions led by senior Indian MBBS mentors",
      "Regular attendance and semester grade reports shared with parents",
      "Dedicated digital library access to standard Indian & international textbooks",
      "Structured clinical bedside rotations in government teaching hospitals",
    ],
    countryDetails: [
      {
        country: "Uzbekistan",
        flag: "🇺🇿",
        detail:
          "Dedicated English-medium Indian divisions at Samarkand, Tashkent, Andijan, Bukhara & Karshi with 12–15 student lab groups.",
      },
      {
        country: "Mongolia",
        flag: "🇲🇳",
        detail:
          "English-track international MBBS batches in Ulaanbaatar supported by hospital simulation centers.",
      },
      {
        country: "Philippines",
        flag: "🇵🇭",
        detail:
          "100% English-speaking classrooms and US-patterned MD clerkships where English is the primary medical language.",
      },
    ],
  },
  {
    slug: "direct-flights-travel",
    title: "Direct Flights & 2.5 Hr Travel",
    shortLabel: "Direct Flights & Travel",
    badge: "Fast Connectivity from India",
    heroSummary:
      "Direct regular flights from New Delhi to Tashkent taking under 3 hours — making admissions travel, vacations, and parent visits quick and affordable.",
    coverImage:
      "https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "Direct Flights & 2.5 Hour Travel for MBBS Abroad",
    seoDescription:
      "Enjoy 2.5 to 3-hour direct flights from Delhi to Uzbekistan plus escorted group departures, airport pickup, and visa-to-boarding travel coordination.",
    stats: [
      { value: "~2.5–3 Hr", label: "Delhi–Tashkent Flight" },
      { value: "Escorted", label: "Group Departures" },
      { value: "100%", label: "Airport Pickup & Drop" },
      { value: "Same Day", label: "Reach Campus Comfortably" },
    ],
    overview: [
      "Parents feel far more confident when their child is just a short flight away from India. Uzbekistan is closer to New Delhi by air than many Indian metro routes — direct flights reach Tashkent in roughly 2.5 to 3 hours without exhausting layovers.",
      "Rare Education organizes supervised student departure batches every intake with senior coordinators flying alongside students, followed by pre-arranged airport transfers directly to university hostels.",
    ],
    highlights: [
      {
        title: "Non-Stop Flights From Delhi",
        desc: "Frequent direct air connectivity between New Delhi and Tashkent/Samarkand keeps travel fatigue near zero and fares budget-friendly.",
      },
      {
        title: "Escorted Student Group Batches",
        desc: "First-time flyers travel in supervised batches accompanied by Rare Education counselors from Indian departure terminals.",
      },
      {
        title: "Guaranteed Airport Reception",
        desc: "Local university coordinators welcome students outside arrival immigration with dedicated buses straight to their hostel.",
      },
      {
        title: "Easy Vacation & Parent Visits",
        desc: "Short flight durations and fast e-visa processing make semester breaks and family campus visits effortless.",
      },
    ],
    assurancesTitle: "End-to-End Travel & Arrival Support",
    assurances: [
      "Complete visa stamping, MEA apostille, and emigration clearance handling",
      "Pre-departure briefing for students and parents in India",
      "Local SIM card, forex guidance, and hostel check-in on arrival day",
      "Live WhatsApp arrival confirmation sent to parents immediately after landing",
      "Assistance booking discounted student return tickets during holidays",
      "Police registration and residence permit renewal managed by campus desk",
    ],
    countryDetails: [
      {
        country: "Uzbekistan",
        flag: "🇺🇿",
        detail:
          "Direct ~2.5 to 3 hr flights from New Delhi to Tashkent with domestic high-speed Afrosiyob rail links to Samarkand & Bukhara.",
      },
      {
        country: "Mongolia",
        flag: "🇲🇳",
        detail:
          "Convenient 1-stop connections into Chinggis Khaan International Airport, Ulaanbaatar with full group pickup.",
      },
      {
        country: "Philippines",
        flag: "🇵🇭",
        detail:
          "Frequent flights into Ninoy Aquino International Airport (Manila), just 20–30 minutes from Makati campus housing.",
      },
    ],
  },
  {
    slug: "safe-silk-road-culture",
    title: "Safe European Silk Road Culture",
    shortLabel: "Safe Culture & Heritage",
    badge: "Peaceful & Student-Friendly",
    heroSummary:
      "Zero crime tolerance, peaceful welcoming local populations, rich Silk Road heritage, and comfortable four-season living for Indian medical students.",
    coverImage:
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "Safe Campus Environment & Silk Road Culture Abroad",
    seoDescription:
      "Discover why Indian parents trust the safe, low-crime, welcoming culture and European-style clean cities of Uzbekistan, Mongolia & the Philippines for MBBS.",
    stats: [
      { value: "Top Ranked", label: "Student City Safety" },
      { value: "Zero", label: "Ragging Tolerance" },
      { value: "4 Seasons", label: "Pleasant Climate" },
      { value: "Warm", label: "India–Host Bond" },
    ],
    overview: [
      "Safety outside campus matters just as much as security inside hostel gates. Cities like Samarkand, Tashkent, Bukhara, Andijan, Ulaanbaatar, and Makati enjoy strict civic policing, clean public transport, and genuine warmth toward Indian students.",
      "Uzbekistan's historic Silk Road architecture blends European-style boulevards, safe evening parks, affordable metros, and shared cultural ties with India — creating a calm atmosphere ideal for six years of medical study.",
    ],
    highlights: [
      {
        title: "Low-Crime Civic Environment",
        desc: "Strict local laws, well-lit university districts, and respectful local communities ensure peaceful day and evening commutes.",
      },
      {
        title: "Cultural Respect for Indians",
        desc: "Indian cinema, music, cuisine, and medical students enjoy immense goodwill across Uzbekistan, Mongolia, and the Philippines.",
      },
      {
        title: "Affordable Cost of Living",
        desc: "Public metros, city buses, local markets, and daily essentials remain economical compared to Western destinations.",
      },
      {
        title: "Zero Ragging & Clean Campuses",
        desc: "Strict university disciplinary codes maintain respectful senior-junior mentorship across every academic cohort.",
      },
    ],
    assurancesTitle: "Civic & Campus Safety Highlights",
    assurances: [
      "Safe public metro and university transport passes for clinical rotations",
      "Strict anti-ragging policy enforced by university administration",
      "Respectful neighborhood environment suitable for female medical students",
      "Indian grocery stores, pharmacies, and money exchange near campus",
      "Easy local orientation workshops during the first two weeks of arrival",
      "Strong diplomatic support through Indian Embassies in host capitals",
    ],
    countryDetails: [
      {
        country: "Uzbekistan",
        flag: "🇺🇿",
        detail:
          "One of Central Asia's safest nations — famous for Samarkand's Registan, Tashkent's green avenues, and deep cultural friendship with India.",
      },
      {
        country: "Mongolia",
        flag: "🇲🇳",
        detail:
          "Peaceful hospitality in Ulaanbaatar with modern urban cafés, safe university zones, and crisp Himalayan-like mountain air.",
      },
      {
        country: "Philippines",
        flag: "🇵🇭",
        detail:
          "English-speaking cosmopolitan Makati business district with friendly locals and familiar tropical weather.",
      },
    ],
  },
  {
    slug: "recreation-sports-grounds",
    title: "Recreation & Modern Sports Grounds",
    shortLabel: "Sports & Festivals",
    badge: "Vibrant Campus Life",
    heroSummary:
      "Dedicated university football pitches, indoor badminton courts, gymnasiums, and joyful Indian festival celebrations including Diwali, Holi & Republic Day.",
    coverImage:
      "/uploads/homepage_student_life/1796036628618-images.webp",
    seoTitle: "Recreation, Sports Grounds & Indian Festivals Abroad",
    seoDescription:
      "Life beyond medical textbooks: university football & cricket tournaments, indoor badminton courts, gyms, and grand Diwali & Holi celebrations abroad.",
    stats: [
      { value: "Multi-Sport", label: "Campus Complexes" },
      { value: "Diwali & Holi", label: "Grand Celebrations" },
      { value: "Fitness", label: "Modern Hostel Gyms" },
      { value: "Clubs", label: "Cultural & Quiz Societies" },
    ],
    overview: [
      "Medical school is demanding, and balanced recreation keeps students mentally energized and resilient. Our partner campuses feature spacious football fields, cricket pitches, indoor basketball and badminton courts, and well-equipped student gyms.",
      "Rare Education's Indian Student Associations host vibrant cultural evenings throughout the year — from Diwali, Holi, Navratri, Eid, and Onam to fresher welcome nights and inter-university sports leagues.",
    ],
    highlights: [
      {
        title: "Outdoor & Indoor Sports",
        desc: "Access to football turfs, cricket grounds, volleyball courts, table tennis halls, and indoor winter badminton arenas.",
      },
      {
        title: "Campus Gymnasiums",
        desc: "Modern cardio and strength-training fitness zones inside or adjacent to student hostels for daily wellness.",
      },
      {
        title: "Indian Cultural Festivals",
        desc: "Grand community celebrations for Diwali, Holi, Independence Day, Republic Day, Eid, and annual cultural fests.",
      },
      {
        title: "Student Leadership & Medical Clubs",
        desc: "Active student councils organizing medical quiz bowls, anatomy exhibitions, blood donation drives, and talent showcases.",
      },
    ],
    assurancesTitle: "Student Community & Wellness Activities",
    assurances: [
      "Annual inter-batch cricket and football tournaments organized on campus",
      "Indoor recreation lounges with carrom, chess, and table tennis",
      "Organized weekend city excursions and heritage tours for freshers",
      "Festival special feast menus served across Indian hostel messes",
      "Peer mental wellness circles and senior-junior buddy mentorship",
      "Supportive Indian student community across every semester batch",
    ],
    countryDetails: [
      {
        country: "Uzbekistan",
        flag: "🇺🇿",
        detail:
          "Huge university stadiums in Samarkand & Tashkent hosting annual Indian Independence Day parades, cricket leagues & Diwali galas.",
      },
      {
        country: "Mongolia",
        flag: "🇲🇳",
        detail:
          "Heated indoor sports complexes, basketball arenas, and active Indian student cultural nights in Ulaanbaatar.",
      },
      {
        country: "Philippines",
        flag: "🇵🇭",
        detail:
          "Modern urban fitness centers, swimming & sports facilities, and thriving South Asian student cultural associations in Manila.",
      },
    ],
  },
  {
    slug: "round-the-clock-indian-wardens",
    title: "Round-the-clock Indian Wardens",
    shortLabel: "24/7 Indian Wardens",
    badge: "24/7 Care & Parent Desk",
    heroSummary:
      "Biometric hostel security, on-premises Indian caretakers, 24/7 medical room emergency response, and direct WhatsApp updates for parents back in India.",
    coverImage:
      "https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?q=80&w=1200&auto=format&fit=crop",
    seoTitle: "24/7 Indian Wardens, Biometric Security & Parent Support",
    seoDescription:
      "Learn how Rare Education protects MBBS students abroad with 24/7 resident Indian wardens, biometric hostel gates, medical emergency support & direct parent WhatsApp updates.",
    stats: [
      { value: "24/7", label: "Resident Indian Wardens" },
      { value: "Biometric", label: "Hostel Access Control" },
      { value: "On-Call", label: "Medical Emergency Desk" },
      { value: "Direct", label: "Parent WhatsApp Sync" },
    ],
    overview: [
      "Sending a child abroad for six years requires complete peace of mind for families. Unlike agencies that disappear after airport drop-off, Rare Education stations dedicated Indian wardens and local coordinators permanently inside partner hostels.",
      "Whether a student needs midnight clinic assistance, local banking help, lost card support, or parents want an instant update, our on-ground team resolves issues personally within minutes.",
    ],
    highlights: [
      {
        title: "24/7 Resident Caretakers",
        desc: "Indian wardens live on-premises in boys' and girls' hostels to supervise discipline, curfew safety, and student comfort.",
      },
      {
        title: "Biometric & CCTV Entry Control",
        desc: "Restricted electronic entry ensures only verified residents and authorized staff can enter hostel buildings.",
      },
      {
        title: "Instant Medical Assistance",
        desc: "Immediate on-campus first aid plus escorted priority access to university teaching hospitals if a student falls unwell.",
      },
      {
        title: "Dedicated Parent Escalation Desk",
        desc: "Direct complaint desk, attendance alerts, and instant WhatsApp/phone access to both Indian and overseas coordinators.",
      },
    ],
    assurancesTitle: "Parent Peace-of-Mind Protocols",
    assurances: [
      "Dedicated online Student Complaint & Welfare Portal monitored by Super Admin",
      "Evening roll-call and biometric hostel attendance logs",
      "Separate female wardens exclusively assigned to girls' hostel wings",
      "Zero-delay hospital accompaniment during any health emergency",
      "Semester exam progress and attendance summaries shared with families",
      "Direct 24/7 emergency helpline connected to overseas team leaders",
    ],
    countryDetails: [
      {
        country: "Uzbekistan",
        flag: "🇺🇿",
        detail:
          "Dedicated Indian coordinators stationed across all 5 partner universities with 24/7 warden desks inside hostels.",
      },
      {
        country: "Mongolia",
        flag: "🇲🇳",
        detail:
          "Bilingual on-ground coordinators in Ulaanbaatar assisting students with hostel care, hospital visits & winter readiness.",
      },
      {
        country: "Philippines",
        flag: "🇵🇭",
        detail:
          "On-site student welfare desk in Makati providing 24/7 accommodation security and academic follow-up.",
      },
    ],
  },
];

const SLUG_MATCHERS: { slug: string; keywords: string[] }[] = [
  {
    slug: "indian-hostels-homely-mess",
    keywords: ["hostel", "mess", "homely"],
  },
  {
    slug: "separate-classes-for-indians",
    keywords: ["separate class", "english-medium", "english medium", "classes for indians"],
  },
  {
    slug: "direct-flights-travel",
    keywords: ["flight", "travel", "2.5 hr", "direct flights"],
  },
  {
    slug: "safe-silk-road-culture",
    keywords: ["silk road", "culture", "safe european"],
  },
  {
    slug: "recreation-sports-grounds",
    keywords: ["recreation", "sports", "grounds", "diwali", "holi"],
  },
  {
    slug: "round-the-clock-indian-wardens",
    keywords: ["warden", "round-the-clock", "coordinators", "parent support"],
  },
];

export function getStudentLifePageBySlug(slug: string): StudentLifeDetail | undefined {
  return STUDENT_LIFE_PAGES.find((p) => p.slug === slug);
}

export function resolveStudentLifeHref(title?: string, existingLink?: string): string {
  const cleanLink = (existingLink || "").trim();
  if (
    cleanLink &&
    cleanLink !== "#" &&
    !cleanLink.startsWith("#") &&
    cleanLink !== "/universities"
  ) {
    return cleanLink;
  }
  const t = (title || "").toLowerCase();
  for (const m of SLUG_MATCHERS) {
    if (m.keywords.some((kw) => t.includes(kw))) {
      return `/student-life/${m.slug}`;
    }
  }
  return "/student-life";
}
