export interface UniversityItem {
  name: string;
  established: string;
  ranking: string;
  city: string;
  tuitionUSD: string;
  tuitionINR: string;
  hostelUSD: string;
  image: string;
  features: string[];
}

export interface BenefitItem {
  iconName: "Award" | "Globe" | "DollarSign" | "Utensils" | "BookOpen" | "Plane" | "ShieldCheck" | "Stethoscope";
  title: string;
  desc: string;
}

export interface FeeRow {
  university: string;
  tuition: string;
  hostel: string;
  firstYear: string;
  totalINR: string;
}

export interface StepItem {
  step: string;
  title: string;
  desc: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface CountryPageData {
  slug: string;
  country: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  heroTag: string;
  heroHeading: string;
  heroSubheading: string;
  heroHighlight: string;
  heroBgImage: string;
  circleImage: string;
  circleBadge: string;
  stats: {
    duration: string;
    durationSub: string;
    medium: string;
    mediumSub: string;
    recognition: string;
    recognitionSub: string;
    startingFee: string;
    startingFeeSub: string;
  };
  about: {
    badge: string;
    heading: string;
    paragraphs: string[];
    heritageYears: string;
    heritageLabel: string;
    image: string;
    bulletPoints: string[];
  };
  quickFacts: { label: string; value: string }[];
  universities: UniversityItem[];
  benefits: BenefitItem[];
  eligibility: string[];
  documents: string[];
  feeTable: FeeRow[];
  feeNotes: string[];
  admissionSteps: StepItem[];
  studentLife: {
    badge: string;
    title: string;
    description: string;
    messTitle: string;
    messDesc: string;
    securityTitle: string;
    securityDesc: string;
    communityTitle: string;
    communityDesc: string;
    galleryImages: string[];
  };
  faqs: FaqItem[];
}

export const ALL_DESTINATIONS = [
  { country: "Uzbekistan", link: "/mbbs-in-uzbekistan", tag: "NMC & WHO Recognized", fee: "From ₹2.65 Lakh/yr" },
  { country: "Mongolia", link: "/mbbs-in-mongolia", tag: "Emerging Medical Hub", fee: "From ₹2.65 Lakh/yr" },
  { country: "Philippines", link: "/mbbs-in-philippines", tag: "US-Based Curriculum", fee: "From ₹2.8 Lakh/yr" },
];

export const COUNTRIES_DATA: Record<string, CountryPageData> = {
  mongolia: {
    slug: "mbbs-in-mongolia",
    country: "Mongolia",
    metaTitle: "MBBS in Mongolia 2026-27 | Top English Medium Universities & Direct Admission",
    metaDescription: "Study MBBS in Mongolia at NMC & WHO recognized universities including Mongolian National University & Ikh Zasag. 100% English medium, affordable tuition. Apply with Rare Education.",
    keywords: ["MBBS in Mongolia", "Study MBBS in Mongolia", "Mongolian National University", "Ikh Zasag International University", "NMC approved medical universities Mongolia", "Rare Education"],
    heroTag: "NMC & WHO Recognized | Admissions Open 2026-27",
    heroHeading: "MBBS in Mongolia 2026-27",
    heroSubheading: "Pursue globally recognized medical education in Ulaanbaatar, Mongolia. WHO & NMC compliant 5+1 year curriculum with subsidized tuition starting from",
    heroHighlight: "₹2.65 Lakhs/year",
    heroBgImage: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=1200&auto=format&fit=crop",
    circleImage: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop",
    circleBadge: "Official University Quota",
    stats: {
      duration: "5+1 Years",
      durationSub: "NMC Compliant",
      medium: "100%",
      mediumSub: "English Medium",
      recognition: "WHO & NMC",
      recognitionSub: "Globally Approved",
      startingFee: "₹2.65L/yr",
      startingFeeSub: "Starting Tuition",
    },
    about: {
      badge: "Emerging Medical Hub",
      heading: "Study MBBS in Mongolia: European Standard Clinical Labs & English Medium Curriculum",
      paragraphs: [
        "Mongolia offers exceptional high-standard medical education with fully NMC & WHO compliant 5+1 years medical programs. Top universities such as Mongolian National University and Ikh Zasag International University feature modern diagnostic simulation centers and high patient-volume teaching hospitals in Ulaanbaatar.",
        "With safe, friendly student cities, affordable tuition fee structures, and dedicated Indian student hostels with authentic mess facilities, Mongolia has emerged as a premier destination for aspiring medical students."
      ],
      heritageYears: "80+ Years",
      heritageLabel: "Of Academic Heritage",
      image: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1000&auto=format&fit=crop",
      bulletPoints: [
        "100% English medium instruction with NMC compliant 54 months academic + 12 months internship",
        "Modern clinical simulation centers and affiliations with apex hospitals in Ulaanbaatar",
        "Separate comfortable hostels for boys and girls with Indian food mess",
        "Affordable fee structure starting from ₹2.65 Lakhs/year"
      ],
    },
    quickFacts: [
      { label: "Degree Awarded", value: "MD Physician (Equivalent to MBBS in India)" },
      { label: "Course Structure", value: "5+1 Years (5 Years Academic + 1 Year Clinical Internship)" },
      { label: "Medium of Instruction", value: "100% English Medium" },
      { label: "Recognition & Accreditations", value: "NMC (India), WHO, ECFMG, FAIMER, WDOMS" },
      { label: "Average Tuition Fees", value: "₹2.65 Lakhs - ₹2.95 Lakhs / Year ($3,200 - $3,500/yr)" },
      { label: "Estimated Total Course Cost", value: "₹22 - ₹26 Lakhs (Including Tuition, Hostel & Indian Mess)" },
      { label: "Eligibility Criteria", value: "50% in PCB in 12th + NEET Qualification" },
      { label: "Intake Session", value: "September - October 2026" },
      { label: "IELTS / TOEFL", value: "Not Required" },
      { label: "Indian Food Availability", value: "Guaranteed Indian Mess with Indian Chefs" },
      { label: "Capital City", value: "Ulaanbaatar, Mongolia" },
    ],
    universities: [
      {
        name: "Mongolian National University",
        established: "1942",
        ranking: "Premier National Medical University of Mongolia",
        city: "Ulaanbaatar, Mongolia",
        tuitionUSD: "$3,500 / Year",
        tuitionINR: "~₹2.90 Lakhs / Year",
        hostelUSD: "$1,000 / Year",
        image: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop",
        features: [
          "Premier national university offering WHO & NMC compliant MBBS programs",
          "Comprehensive clinical rotations at top hospitals in Ulaanbaatar",
          "Dedicated Indian student hostels with authentic Indian mess",
          "Official Website: mongoliannationaluniversity.com"
        ],
      },
      {
        name: "Ikh Zasag International University",
        established: "1994",
        ranking: "Top Accredited International University in Mongolia",
        city: "Ulaanbaatar, Mongolia",
        tuitionUSD: "$3,200 / Year",
        tuitionINR: "~₹2.65 Lakhs / Year",
        hostelUSD: "$950 / Year",
        image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=800&auto=format&fit=crop",
        features: [
          "Accredited international medical education with high-tech laboratories",
          "100% English medium curriculum with personalized faculty mentoring",
          "Affordable tuition packages with convenient installment plans",
          "Official Website: ikhzasag.edu.mn"
        ],
      },
    ],
    benefits: [
      {
        iconName: "Award",
        title: "NMC & WHO Compliant",
        desc: "Course structure strictly adheres to the 54 months course + 12 months clinical internship NMC regulations.",
      },
      {
        iconName: "Globe",
        title: "100% English Medium",
        desc: "All classes, lectures, clinical viva, and exams conducted in English.",
      },
      {
        iconName: "DollarSign",
        title: "Affordable Tuition Packages",
        desc: "Annual tuition starting from just ₹2.65 Lakhs, making top-quality medical education accessible.",
      },
      {
        iconName: "Utensils",
        title: "Indian Hostels & Mess",
        desc: "Comfortable campus hostels with round-the-clock heating, high security, and hot Indian meals.",
      },
      {
        iconName: "BookOpen",
        title: "High Clinical Exposure",
        desc: "Hands-on clinical internships and patient interaction at national hospitals in Ulaanbaatar.",
      },
      {
        iconName: "Plane",
        title: "Smooth Visa & Travel Support",
        desc: "Fast-track student visa processing, airport pickup in Ulaanbaatar, and complete on-ground support.",
      },
    ],
    eligibility: [
      "Age Limit: Must have completed 17 years by 31st December of the admission year.",
      "12th Standard Marks: Minimum 50% marks in Physics, Chemistry, and Biology (PCB) for General (40% for SC/ST/OBC).",
      "NEET Qualified: Valid NEET-UG scorecard is mandatory as per NMC requirements.",
      "No IELTS or TOEFL required.",
    ],
    documents: [
      "10th and 12th Marksheets and Passing Certificates",
      "Valid Passport with minimum 18 months validity remaining",
      "NEET-UG Qualified Scorecard",
      "12 Passport-size color photos (matte finish, white background)",
      "Medical Fitness Certificate with HIV and Hepatitis tests",
      "Police Clearance Certificate (PCC) for student visa",
    ],
    feeTable: [
      { university: "Mongolian National University", tuition: "$3,500", hostel: "$1,000", firstYear: "$4,500", totalINR: "₹24 - 26 Lakhs" },
      { university: "Ikh Zasag International University", tuition: "$3,200", hostel: "$950", firstYear: "$4,150", totalINR: "₹22 - 24 Lakhs" },
    ],
    feeNotes: [
      "Tuition fees can be paid in convenient yearly or semester installments directly to the university.",
      "1st-year package covers university registration, student visa processing, and airport reception.",
      "Indian food mess charges are approximately $100 - $120 / month for 3 hot meals daily.",
    ],
    admissionSteps: [
      { step: "01", title: "Free University Shortlisting", desc: "Consult Rare Education counsellors to select the right medical college based on your budget." },
      { step: "02", title: "Document Submission & Evaluation", desc: "Submit 10th/12th marksheets and NEET score for pre-admission eligibility clearance." },
      { step: "03", title: "Provisional Admission Letter", desc: "Receive your official university Acceptance Letter directly from Mongolia." },
      { step: "04", title: "Visa Processing & Stamping", desc: "Rare Education manages the complete Mongolian student visa clearance." },
      { step: "05", title: "Delhi Orientation & Flight", desc: "Join fellow students in Delhi for briefing, Forex card assistance, and guided departure." },
      { step: "06", title: "Airport Reception & Hostel Allotment", desc: "Our team welcomes you at Ulaanbaatar airport and assists in hostel check-in." },
    ],
    studentLife: {
      badge: "Campus Welfare & Hostels",
      title: "Safe, Welcoming Environment with Warm Indian Hostels & Mess",
      description: "Universities in Ulaanbaatar provide centrally heated student hostels, high-speed Wi-Fi, and 24/7 security. The local culture is peaceful and hospitable towards Indian medical students.",
      messTitle: "Dedicated Indian Mess Facility",
      messDesc: "Authentic North & South Indian meals prepared by experienced Indian cooks.",
      securityTitle: "24/7 Security & Wardens",
      securityDesc: "Round-the-clock security personnel, electronic card access, and dedicated wardens.",
      communityTitle: "Active Indian Student Community",
      communityDesc: "Celebrations of Diwali, Holi, Independence Day, and community gatherings.",
      galleryImages: [
        "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=600&auto=format&fit=crop",
      ],
    },
    faqs: [
      {
        q: "Is MBBS from Mongolia recognized by the NMC in India?",
        a: "Yes, medical degrees from recognized universities in Mongolia such as Mongolian National University and Ikh Zasag follow the 54 months academic course + 12 months clinical internship NMC 2021 Gazette regulations and are listed in the WHO World Directory of Medical Schools (WDOMS)."
      },
      {
        q: "What is the medium of instruction for MBBS in Mongolia?",
        a: "The entire MBBS program is taught 100% in English for international students, including all lectures, laboratory practicals, viva, and examinations."
      },
      {
        q: "What is the total estimated budget for MBBS in Mongolia?",
        a: "The total estimated 6-year expense including tuition fees, accommodation, and Indian food mess ranges between ₹22 Lakhs to ₹26 Lakhs, making it one of the most cost-effective medical degrees."
      },
      {
        q: "Is Indian food available in Mongolian medical university hostels?",
        a: "Yes, partner universities have dedicated Indian messes with Indian cooks serving fresh vegetarian and non-vegetarian Indian meals daily."
      },
    ],
  },

  philippines: {
    slug: "mbbs-in-philippines",
    country: "Philippines",
    metaTitle: "MBBS in Philippines 2026-27 | BS-MD US Curriculum, Top Colleges & Direct Admission",
    metaDescription: "Study MBBS in Philippines at NMC & WHO recognized medical universities. 100% English speaking country, US-based BS-MD curriculum, high FMGE pass rate, fees from ₹2.8 Lakhs/yr. Apply with Rare Education.",
    keywords: ["MBBS in Philippines", "Study MBBS in Philippines", "AMA School of Medicine", "BS-MD in Philippines", "Rare Education"],
    heroTag: "US-Based Curriculum | Admissions Open 2026-27",
    heroHeading: "MBBS in Philippines 2026-27",
    heroSubheading: "Follow the renowned American BS-MD medical education pattern in the world's 3rd largest English-speaking nation. High FMGE pass rates with tuition starting from",
    heroHighlight: "₹2.8 Lakhs/year",
    heroBgImage: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?q=80&w=1200&auto=format&fit=crop",
    circleImage: "https://images.unsplash.com/photo-1583037189850-1921ae7c6c34?q=80&w=800&auto=format&fit=crop",
    circleBadge: "US Curriculum Quota",
    stats: {
      duration: "5.5 Years",
      durationSub: "BS-MD US Pattern",
      medium: "100%",
      mediumSub: "English Medium",
      recognition: "NMC & WHO",
      recognitionSub: "Globally Approved",
      startingFee: "₹2.8L/yr",
      startingFeeSub: "Starting Tuition",
    },
    about: {
      badge: "American Medical System",
      heading: "Study MBBS in Philippines: Tropical Disease Exposure & Highest USMLE / FMGE Success",
      paragraphs: [
        "The Philippines is globally celebrated for offering the American medical curriculum (BS-MD), making it the premier choice for students aiming for USMLE, PLAB, or India's FMGE/NExT exams. Because English is an official national language, Indian students communicate directly and fluidly with patients from day one of clinical clerkships.",
        "Crucially, the tropical climate and epidemiology of the Philippines are virtually identical to India. Students treat real cases of Dengue, Malaria, Tuberculosis, and Typhoid at top affiliated hospitals in Metro Manila."
      ],
      heritageYears: "100+ Years",
      heritageLabel: "Of US-Style Medical Excellence",
      image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=1000&auto=format&fit=crop",
      bulletPoints: [
        "English as official national language: 100% fluent clinical communication with patients",
        "US-based curriculum: Aligned directly with USMLE Step 1 and Step 2 clinical knowledge",
        "Tropical disease pattern identical to India: High FMGE and clinical competence",
        "Affordable tuition structure starting from ₹2.8 Lakhs/year"
      ],
    },
    quickFacts: [
      { label: "Degree Awarded", value: "MD (Doctor of Medicine - Equivalent to MBBS in India)" },
      { label: "Course Structure", value: "5.5 Years BS-MD (Pre-Med BS followed by 4-Year MD & Clerkship)" },
      { label: "Medium of Instruction", value: "100% English (Official National Language of the Philippines)" },
      { label: "Recognition & Accreditations", value: "NMC (India), WHO, CHED, FAIMER, ECFMG (USA)" },
      { label: "Average Tuition Fees", value: "₹2.8 Lakhs - ₹3.4 Lakhs / Year ($3,400 - $4,200/yr)" },
      { label: "Estimated Total Course Cost", value: "₹24 - ₹28 Lakhs (Including Tuition, Hostel & Indian Mess)" },
      { label: "Eligibility Criteria", value: "50% in PCB in 12th + NEET Qualification" },
      { label: "Intake Session", value: "September - October 2026" },
      { label: "IELTS / TOEFL", value: "Not Required" },
      { label: "Indian Food Availability", value: "Dedicated North & South Indian Mess with Indian Cooks" },
      { label: "Climate & Disease Pattern", value: "Tropical Climate identical to South India (Dengue, Malaria, TB)" },
    ],
    universities: [
      {
        name: "AMA School of Medicine",
        established: "2008",
        ranking: "Modern IT-Integrated Medical College in Metro Manila",
        city: "Makati City, Manila, Philippines",
        tuitionUSD: "$3,400 / Year",
        tuitionINR: "~₹2.80 Lakhs / Year",
        hostelUSD: "$650 / Year",
        image: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?q=80&w=800&auto=format&fit=crop",
        features: [
          "Located in the modern central business district of Makati, Manila",
          "State-of-the-art anatomy dissection and digital histology software",
          "Affordable tuition structure with semester payment facilities",
          "Affiliated with top government tertiary hospitals for clinical clerkship training",
          "Official Website: amaschoolofmedicine.amaes.edu.ph"
        ],
      },
    ],
    benefits: [
      {
        iconName: "Globe",
        title: "100% English Speaking",
        desc: "The Philippines is the world's 3rd largest English-speaking nation. Zero language barrier with hospital patients.",
      },
      {
        iconName: "BookOpen",
        title: "US-Patterned Curriculum",
        desc: "Curriculum is modeled directly on American medical education, preparing students seamlessly for USMLE Step 1 & 2.",
      },
      {
        iconName: "Stethoscope",
        title: "Identical Tropical Diseases",
        desc: "The Philippines has a tropical climate like India. Students gain direct bedside experience treating Dengue, Malaria, Typhoid, and TB.",
      },
      {
        iconName: "Award",
        title: "High FMGE Pass Percentage",
        desc: "Graduates from Philippine medical colleges historically record among the highest passing percentages in the Indian FMGE exam.",
      },
      {
        iconName: "Utensils",
        title: "Authentic Indian Food Mess",
        desc: "Campuses offer dedicated Indian canteens serving fresh chapatis, dal, curries, and vegetarian/non-vegetarian dishes daily.",
      },
      {
        iconName: "DollarSign",
        title: "Economical Tuition Packages",
        desc: "Tuition starts from just ₹2.8 Lakhs/year with total course fees of ₹24–28 Lakhs, much lower than Indian private medical colleges.",
      },
    ],
    eligibility: [
      "Age Limit: Must have completed 17 years by 31st December of the admission year.",
      "12th Standard Marks: Minimum 50% marks in Physics, Chemistry, and Biology (PCB) for General (40% for SC/ST/OBC).",
      "NEET Qualified: Valid NEET-UG scorecard is mandatory as per NMC requirements.",
      "No IELTS or TOEFL required.",
    ],
    documents: [
      "10th and 12th Marksheets and Passing Certificates",
      "Valid Passport with minimum 18 months validity remaining",
      "NEET-UG Qualified Scorecard",
      "12 Passport-size color photos (matte finish, white background)",
      "Medical Fitness Certificate with HIV and Hepatitis tests",
      "Police Clearance Certificate (PCC) for student visa",
    ],
    feeTable: [
      { university: "AMA School of Medicine", tuition: "$3,400", hostel: "$650", firstYear: "$4,050", totalINR: "₹24 - 26 Lakhs" },
    ],
    feeNotes: [
      "Tuition fees can be paid in convenient installments per semester directly to the university.",
      "1st-year package covers university registration, CHED admission permit, 9(f) student visa processing, and airport pickup.",
      "Indian food mess charges are approximately $110 - $130 / month for 3 hot meals daily.",
    ],
    admissionSteps: [
      { step: "01", title: "Free University Shortlisting", desc: "Consult Rare Education counsellors to select the right medical college based on your budget and clinical preference." },
      { step: "02", title: "Document Submission & Evaluation", desc: "Submit 10th/12th marksheets and NEET score for pre-admission eligibility clearance." },
      { step: "03", title: "Provisional Admission Letter", desc: "Receive your official university Acceptance Letter directly from the Philippine institution." },
      { step: "04", title: "CHED Approval & 9(f) Visa", desc: "Rare Education manages the CHED approval, red ribbon document authentication, and Philippine student visa." },
      { step: "05", title: "Delhi Orientation & Flight", desc: "Join fellow students in Delhi for orientation, Forex card issuance, and guided group departure." },
      { step: "06", title: "Airport Reception & Hostel Allotment", desc: "Our team welcomes you at Manila or Davao airport and assists in hostel check-in and Indian dinner." },
    ],
    studentLife: {
      badge: "Campus Welfare & Hostels",
      title: "Safe, English-Speaking Environment with Homely Indian Canteens",
      description: "Philippine medical universities maintain fully guarded student hostels with air conditioning, high-speed Wi-Fi, and CCTV. The people of the Philippines are known for their warm hospitality towards Indian students.",
      messTitle: "Dedicated Indian Mess Facility",
      messDesc: "Authentic North & South Indian meals prepared by Indian cooks with pure vegetarian and non-veg sections.",
      securityTitle: "24/7 Security & Female Wardens",
      securityDesc: "Round-the-clock security personnel, electronic card access, and separate hostels for boys and girls.",
      communityTitle: "Active Indian Student Body",
      communityDesc: "Celebrations of Diwali, Holi, Eid, Independence Day, and inter-collegiate sports fests organized by student councils.",
      galleryImages: [
        "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=600&auto=format&fit=crop",
      ],
    },
    faqs: [
      {
        q: "Is MBBS from the Philippines recognized in India by the NMC?",
        a: "Yes, the Doctor of Medicine (MD) degree awarded in the Philippines is recognized by the NMC (India) and WHO. It complies with the required academic coursework and hospital clinical clerkship.",
      },
      {
        q: "What is the medium of instruction in Philippine medical colleges?",
        a: "100% English. The Philippines is an English-speaking country where medical textbooks, lectures, and hospital consultations are in English.",
      },
      {
        q: "What is the total fee for MBBS in the Philippines?",
        a: "The total fee for the complete program ranges between ₹24 and ₹28 Lakhs, covering tuition, hostel, and processing.",
      },
    ],
  },
};
