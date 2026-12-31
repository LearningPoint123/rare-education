export interface NewsUpdateStat {
  value: string;
  label: string;
}

export interface NewsUpdateCardItem {
  _id?: string;
  title?: string;
  name?: string;
  description: string;
  image: string;
  tag?: string;
  badge?: string;
  badgeBg?: string;
  date?: string;
  category?: string;
  categoryColor?: string;
  link?: string;
  slug?: string;
  detailSummary?: string;
  detailBody?: string;
  detailHighlights?: string[];
  detailStats?: NewsUpdateStat[];
  order?: number;
  isActive?: boolean;
}

export interface NewsUpdatesPageMeta {
  heroBadge?: string;
  heroSubtitle?: string;
  directoryBadge?: string;
  directoryTitle?: string;
  directorySubtitle?: string;
  ctaBadge?: string;
  ctaTitle?: string;
  ctaDescription?: string;
  highlightsHeading?: string;
  backLinkLabel?: string;
  relatedHeading?: string;
  sidebarBadge?: string;
  sidebarTitle?: string;
  sidebarDescription?: string;
  sidebarCtaLabel?: string;
  sidebarCtaHref?: string;
}

export interface NewsUpdateDetail {
  slug: string;
  badge: string;
  tag: string;
  category: string;
  date: string;
  title: string;
  description: string;
  coverImage: string;
  detailSummary: string;
  detailParagraphs: string[];
  detailHighlights: string[];
  detailStats: NewsUpdateStat[];
  seoTitle: string;
  seoDescription: string;
}

export const DEFAULT_NEWS_UPDATES_META: Required<NewsUpdatesPageMeta> = {
  heroBadge: "OFFICIAL ANNOUNCEMENTS & CIRCULARS",
  heroSubtitle:
    "Stay up to date with verified 2026–27 MBBS admission notices, NMC 2021 Gazette regulatory circulars, bilateral university MOUs, visa departure schedules, and hostel updates managed directly from Rare Education.",
  directoryBadge: "LIVE ADMIN-MANAGED UPDATES",
  directoryTitle: "Latest News, Notices & Admission Updates",
  directorySubtitle:
    "Explore complete details for every announcement, scholarship circular, university partnership, and batch mobilization update.",
  ctaBadge: "OFFICIAL ADMISSION DESK",
  ctaTitle: "Have Questions About Any Admission Notice or Deadline?",
  ctaDescription:
    "Connect with Rare Education’s authorized admission team for verified offer letters, university fee schedules, and MEA apostille timelines.",
  highlightsHeading: "Key Highlights & Official Takeaways",
  backLinkLabel: "Back to All News & Updates",
  relatedHeading: "More Recent Updates",
  sidebarBadge: "Direct Counseling Desk",
  sidebarTitle: "Verify This Update With Our Advisors",
  sidebarDescription:
    "Get verified seat availability, direct government university fee structures, and official admission letters for the 2026–27 MBBS intake.",
  sidebarCtaLabel: "Reserve 2026–27 Seat",
  sidebarCtaHref: "/admissions",
};

export const DEFAULT_NEWS_UPDATES_ITEMS: NewsUpdateCardItem[] = [
  {
    title: "2026–27 Direct Government MBBS Admissions & Official Seat Quotas Open",
    name: "2026–27 Direct Government MBBS Admissions & Official Seat Quotas Open",
    tag: "ADMISSIONS 2026–27",
    badge: "ADMISSIONS 2026–27",
    badgeBg: "bg-[#ffdf00] text-slate-950",
    category: "Admissions",
    date: "26 Dec 2026",
    image:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1200&auto=format&fit=crop",
    slug: "direct-government-mbbs-admissions-2026-27",
    link: "/news-updates/direct-government-mbbs-admissions-2026-27",
    description:
      "Applications are now open for direct contractor-verified English-medium MBBS seats across premier government medical universities in Uzbekistan and Mongolia with 48–72 hour invitation processing.",
    detailSummary:
      "Rare Education has officially opened the 2026–27 primary intake window for NEET-qualified Indian medical aspirants seeking direct admission letters without middlemen.",
    detailBody:
      "Indian students holding valid NEET-UG qualification (2024, 2025, or 2026) and minimum required PCB marks in Class 12 can now submit their dossiers for direct allocation across our partner government medical universities.\n\nEvery admission is processed exclusively through signed government contractor quotas. Tuition fees are remitted directly to official university bank accounts, with verified invitation letters issued within 48–72 working hours after document scrutiny.\n\nStudents admitted under this intake receive priority allocation in Indian-managed hostels with dedicated North and South Indian mess kitchens, airport group escorts from New Delhi, and integrated 1st-year FMGE/NExT mentorship.",
    detailHighlights: [
      "Official provisional admission letters issued within 48–72 hours",
      "100% NMC FMGL 2021 Gazette compliant 5.5 + 1 year English-medium curriculum",
      "Direct transparent bank fee transfer with zero hidden middlemen charges",
      "Priority Indian hostel and homely mess reservation included on seat confirmation",
    ],
    detailStats: [
      { value: "48–72 Hrs", label: "Offer Letter Turnaround" },
      { value: "100% NMC", label: "Gazette 2021 Compliant" },
      { value: "6 Years", label: "Total Program Duration" },
    ],
    order: 0,
    isActive: true,
  },
  {
    title: "NMC 2021 Gazette Verification Checklist for 2026 Batch Parents",
    name: "NMC 2021 Gazette Verification Checklist for 2026 Batch Parents",
    tag: "NMC COMPLIANCE",
    badge: "NMC COMPLIANCE",
    badgeBg: "bg-emerald-500 text-white",
    category: "NMC Guidelines",
    date: "22 Dec 2026",
    image:
      "https://images.unsplash.com/photo-1584982751601-97dcc096659c?q=80&w=1200&auto=format&fit=crop",
    slug: "nmc-2021-gazette-verification-checklist-2026",
    link: "/news-updates/nmc-2021-gazette-verification-checklist-2026",
    description:
      "Review the mandatory 54-month classroom study, 12-month single-campus internship, English medium instruction, and national licensure rules before finalizing any university.",
    detailSummary:
      "Before paying any seat booking amount abroad, parents and students must verify four statutory criteria mandated by the National Medical Commission (FMGL Regulations 2021).",
    detailBody:
      "Under the NMC Foreign Medical Graduate Licentiate (FMGL) Regulations 2021, any Indian student pursuing a primary medical qualification abroad must complete a minimum 54 months of academic instruction plus 12 months of compulsory clinical internship at the exact same university and teaching hospital.\n\nAdditionally, the entire course must be delivered in English medium, the university must be listed in WDOMS (World Directory of Medical Schools), and graduates must be eligible for medical registration/licensure in the host country on par with local citizens.\n\nRare Education provides parents with written bilingual verification documents from university rectors confirming full adherence to every NMC Gazette clause.",
    detailHighlights: [
      "Minimum 54 months academic + 12 months internship at the same institution",
      "100% English-medium lectures, practicals, and hospital ward rotations",
      "Verified WDOMS listing and host-country medical licensure parity",
      "Mandatory NEET-UG qualification prior to university enrollment",
    ],
    detailStats: [
      { value: "54 + 12 Mo", label: "Academic + Internship" },
      { value: "100%", label: "English Medium Track" },
      { value: "WDOMS", label: "Global Directory Listed" },
    ],
    order: 1,
    isActive: true,
  },
  {
    title: "Samarkand & Tashkent Indian Hostels Upgraded with Winter Heating & Mess Menu",
    name: "Samarkand & Tashkent Indian Hostels Upgraded with Winter Heating & Mess Menu",
    tag: "CAMPUS WELFARE",
    badge: "CAMPUS WELFARE",
    badgeBg: "bg-sky-500 text-white",
    category: "Campus Life",
    date: "18 Dec 2026",
    image:
      "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?q=80&w=1200&auto=format&fit=crop",
    slug: "uzbekistan-indian-hostels-winter-heating-mess-upgrade",
    link: "/news-updates/uzbekistan-indian-hostels-winter-heating-mess-upgrade",
    description:
      "All Rare Education managed hostels across Uzbekistan now feature upgraded central climate control, biometric gate logs, 24/7 resident wardens, and expanded Indian mess menus.",
    detailSummary:
      "Student comfort and safety remain our highest priority with freshly upgraded hostel wings and expanded North & South Indian kitchen teams.",
    detailBody:
      "Our campus operations team in Tashkent, Samarkand, Bukhara, and Karshi has completed the annual winter infrastructure upgrade across all Indian-managed student accommodations.\n\nSeparate secured wings for boys and girls feature centralized hot-water heating, high-speed study Wi-Fi, 24/7 CCTV corridors, biometric entry alerts for resident wardens, and dedicated first-aid medical rooms.\n\nIndian chefs have also introduced rotational winter meal plans featuring fresh chapatis, dal tadka, South Indian idli/dosa breakfasts, seasonal vegetables, and exam-night hot beverages.",
    detailHighlights: [
      "Separate boys and girls wings with biometric access and CCTV security",
      "24/7 resident Indian wardens and on-call medical emergency coordination",
      "Fresh hygienic North & South Indian meals cooked daily by Indian chefs",
      "Quiet reading lounges and heated high-speed Wi-Fi dormitories",
    ],
    detailStats: [
      { value: "24/7", label: "Indian Warden Support" },
      { value: "3 Meals/Day", label: "Homely Indian Mess" },
      { value: "4 Cities", label: "Uzbekistan Coverage" },
    ],
    order: 2,
    isActive: true,
  },
  {
    title: "MEA Apostille, Medical Checkup & Group Flight Schedule Notification",
    name: "MEA Apostille, Medical Checkup & Group Flight Schedule Notification",
    tag: "VISA & TRAVEL",
    badge: "VISA & TRAVEL",
    badgeBg: "bg-indigo-600 text-white",
    category: "Visa & Travel",
    date: "12 Dec 2026",
    image:
      "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=1200&auto=format&fit=crop",
    slug: "mea-apostille-visa-group-flight-schedule",
    link: "/news-updates/mea-apostille-visa-group-flight-schedule",
    description:
      "Check the complete pre-departure checklist for Embassy e-Visa clearance, MEA apostille on marksheets, diagnostic health reports, and New Delhi escorted group flights.",
    detailSummary:
      "Our New Delhi Visa & Pre-Departure Desk coordinates every stamp, apostille, health clearance, and direct group flight for admitted students.",
    detailBody:
      "Once your official university invitation letter arrives, Rare Education’s documentation desk initiates Ministry of External Affairs (MEA) apostille attestation, official translations, and student visa submission without requiring students to travel repeatedly.\n\nStudents receive an itemized pre-departure medical screening checklist, verified diagnostic testing instructions, winter packing guidance, forex card setup, and airport reporting schedules from Indira Gandhi International Airport (DEL).\n\nSenior Rare Education coordinators escort every batch on direct flights and handle seamless airport pickup, immigration orientation, SIM activation, and same-day hostel check-in.",
    detailHighlights: [
      "End-to-end MEA apostille and Uzbekistan/Mongolia student visa clearance",
      "Standardized pre-departure medical report and vaccination coordination",
      "Direct Delhi departures escorted by Rare Education coordinators",
      "On-arrival airport reception, local SIM card, and same-day hostel settling",
    ],
    detailStats: [
      { value: "100%", label: "Visa Clearance Track" },
      { value: "~3 Hrs", label: "Direct Delhi Flight" },
      { value: "Escorted", label: "Batch Airport Reception" },
    ],
    order: 3,
    isActive: true,
  },
];

export function slugifyNewsUpdate(input: string): string {
  return (input || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function resolveNewsUpdateSlug(item: Partial<NewsUpdateCardItem>): string {
  if (item.slug && item.slug.trim()) {
    return slugifyNewsUpdate(item.slug);
  }
  const link = (item.link || "").trim();
  if (link.startsWith("/news-updates/")) {
    const slugPart = link
      .replace(/^\/news-updates\//, "")
      .split(/[?#]/)[0]
      .replace(/\/+$/, "");
    if (slugPart) return slugifyNewsUpdate(slugPart);
  }
  return slugifyNewsUpdate(item.title || item.name || "admission-update");
}

export function buildNewsUpdateDetailFromItem(
  item: Partial<NewsUpdateCardItem>,
  index = 0
): NewsUpdateDetail {
  const title = (item.title || item.name || `MBBS Update #${index + 1}`).trim();
  const slug = resolveNewsUpdateSlug(item);
  const badge = (item.badge || item.tag || "UPDATE").trim();
  const tag = (item.tag || item.badge || "UPDATE").trim();
  const category = (item.category || "Admissions").trim();
  const date = (item.date || "Latest 2026–27").trim();
  const description = (item.description || "").trim();
  const coverImage =
    (item.image || "").trim() ||
    "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1200&auto=format&fit=crop";
  const detailSummary = (item.detailSummary || description || title).trim();
  const rawBody = (item.detailBody || "").trim();
  const detailParagraphs = rawBody
    ? rawBody
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [
        description ||
          `${title} — Official update published by Rare Education for MBBS abroad aspirants and parents.`,
        "For personalized seat guidance, verified university fee tables, and direct admission support, contact our official New Delhi counselling desk.",
      ];

  const hasExplicitHighlights = Array.isArray(item.detailHighlights);
  const detailHighlights = (item.detailHighlights || [])
    .map((h) => h.trim())
    .filter(Boolean);

  const hasExplicitStats = Array.isArray(item.detailStats);
  const detailStats = (item.detailStats || []).filter(
    (s) => s && (s.value?.trim() || s.label?.trim())
  );

  return {
    slug,
    badge,
    tag,
    category,
    date,
    title,
    description,
    coverImage,
    detailSummary,
    detailParagraphs:
      detailParagraphs.length > 0 ? detailParagraphs : [detailSummary],
    detailHighlights: hasExplicitHighlights
      ? detailHighlights
      : [
          "Verified directly by Rare Education official university desk",
          "100% NMC 2021 Gazette & WDOMS aligned admission process",
          "Zero hidden fees with direct university bank fee remittance",
        ],
    detailStats: hasExplicitStats
      ? detailStats
      : [
          { value: category, label: "Update Category" },
          { value: date, label: "Published Date" },
          { value: "Verified", label: "Rare Education Desk" },
        ],
    seoTitle: `${title} | News & Updates | Rare Education`,
    seoDescription: description.slice(0, 155) || detailSummary.slice(0, 155),
  };
}
