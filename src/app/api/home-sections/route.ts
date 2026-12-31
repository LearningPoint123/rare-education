import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import HomeSection from "@/models/HomeSection";
import {
  DEFAULT_NEWS_UPDATES_ITEMS,
  DEFAULT_NEWS_UPDATES_META,
} from "@/data/newsUpdatesData";

export const DEFAULT_HOME_SECTIONS = [
  {
    sectionKey: "why_choose_us",
    sectionTitle: "Why Aspiring Doctors Choose Rare Education",
    linkText: "Our student promises",
    linkHref: "#why-rare-education",
    order: 1,
    isActive: true,
    items: [
      {
        tag: "GOVT CONTRACTOR",
        title: "Official Authorized Contractor for Top 4 Uzbek Universities",
        description:
          "Official university invitation letters and transparent direct university fee deposits.",
        image:
          "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop",
        link: "#why-rare-education",
      },
      {
        tag: "STUDENT WELFARE",
        title: "100% Indian Managed Hostels with Separate Wings",
        description:
          "Dedicated boys and girls accommodations with CCTV surveillance, biometric access, and Indian wardens.",
        image:
          "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?q=80&w=800&auto=format&fit=crop",
        link: "#why-rare-education",
      },
      {
        tag: "HOMELY MESS",
        title: "Authentic North & South Indian Daily Meals",
        description:
          "Three fresh hygienic meals daily prepared by Indian chefs so students never miss home flavours.",
        image:
          "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?q=80&w=800&auto=format&fit=crop",
        link: "#why-rare-education",
      },
      {
        tag: "24/7 SUPPORT",
        title: "On-Ground Local Coordinators & Emergency Assistance",
        description:
          "Round-the-clock Indian staff present in Tashkent, Samarkand, Bukhara, and Karshi for complete peace of mind.",
        image:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=800&auto=format&fit=crop",
        link: "#why-rare-education",
      },
      {
        tag: "DIRECT ADMISSIONS",
        title: "Direct Admission Desk with Zero Sub-Agents",
        description:
          "Direct university fee transfers with official payment receipts and no middlemen markups or misleading assurances.",
        image:
          "https://images.unsplash.com/photo-1450133064473-71024230f91b?q=80&w=800&auto=format&fit=crop",
        link: "#why-rare-education",
      },
      {
        tag: "NExT COACHING",
        title: "Integrated FMGE & NExT Classes from 1st Year",
        description:
          "Top Indian faculties conduct weekend subject classes and mock tests alongside university hospital rotations.",
        image:
          "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=800&auto=format&fit=crop",
        link: "#why-rare-education",
      },
      {
        tag: "EMBASSY DESK",
        title: "Complete MEA Apostille & Visa Clearance",
        description:
          "Full document legalization, HRD attestation, and embassy student visa filing handled directly by our legal team.",
        image:
          "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=800&auto=format&fit=crop",
        link: "#why-rare-education",
      },
      {
        tag: "ESCORTED TRAVEL",
        title: "Airport Welcome & Guided Campus Settling",
        description:
          "Indian team escorts student batches from Delhi/Kolkata directly to university hostels with SIM card & forex setup.",
        image:
          "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=800&auto=format&fit=crop",
        link: "#why-rare-education",
      },
    ],
  },
  {
    sectionKey: "clinical_training",
    sectionTitle: "Clinical Training & Medical Licensing Excellence",
    linkText: "Licensing & FMGE overview",
    linkHref: "#licensing",
    order: 2,
    isActive: true,
    items: [
      {
        tag: "FMGE & NEXT SUPPORT",
        title: "From Admission to Licensure",
        description:
          "End-to-end guidance from first semester anatomy to rigorous Indian FMGE/NExT screening test coaching.",
        image:
          "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=800&auto=format&fit=crop",
        link: "#licensing",
      },
      {
        tag: "CLINICAL ROTATIONS",
        title: "19+ Affiliated Clinical Hospitals",
        description:
          "Direct clinical hospital rotations, patient bedside case studies, and surgical theater observations.",
        image:
          "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=800&auto=format&fit=crop",
        link: "#licensing",
      },
      {
        tag: "NMC COMPLIANT",
        title: "NMC & WHO Aligned 6-Year Program",
        description:
          "5.5 years academic course + 12 months clinical internship fully compliant with NMC India Gazette rules.",
        image:
          "https://images.unsplash.com/photo-1579154204601-01588f351e67?q=80&w=800&auto=format&fit=crop",
        link: "#licensing",
      },
      {
        tag: "GLOBAL ACCREDITATION",
        title: "Global Medical Recognition (WDOMS)",
        description:
          "Degrees listed in WDOMS, ECFMG (USA), GMC (UK), and valid for medical licensure worldwide.",
        image:
          "https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=800&auto=format&fit=crop",
        link: "#licensing",
      },
      {
        tag: "SIMULATION LABS",
        title: "3D Digital Anatomy & Surgical Robotics",
        description:
          "Virtual dissection tables, high-fidelity emergency medical mannequins, and state-of-the-art diagnostic laboratories.",
        image:
          "https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=800&auto=format&fit=crop",
        link: "#licensing",
      },
      {
        tag: "EXPOSURE",
        title: "High Patient Inflow & Clinical Rotations",
        description:
          "Practical bedside patient case studies starting from 3rd year across government tertiary healthcare hospitals.",
        image:
          "https://images.unsplash.com/photo-1527613426441-4da17471b66d?q=80&w=800&auto=format&fit=crop",
        link: "#licensing",
      },
    ],
  },
  {
    sectionKey: "top_universities",
    sectionTitle: "Our Top Medical Universities for Studying Abroad",
    linkText: "Explore all universities",
    linkHref: "/universities",
    order: 3,
    isActive: true,
    items: [
      {
        name: "Tashkent Medical Academy",
        title: "Tashkent Medical Academy",
        description:
          "Advanced affiliated clinical hospitals, interview-based admissions, direct official contractor access, and premier capital city medical center.",
        image:
          "https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?q=80&w=800&auto=format&fit=crop",
        link: "#universities",
      },
      {
        name: "Samarkand State Medical University",
        title: "Samarkand State Medical University",
        description:
          "19 teaching hospitals, 50% Indian faculty, historic UNESCO Silk Road city, and one of Central Asia's oldest medical universities established in 1930.",
        image:
          "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop",
        link: "#universities",
      },
      {
        name: "Karshi State University",
        title: "Karshi State University",
        description:
          "Largest modern campus with govt hostels, exclusive bilateral collaboration with Rare Education, and tailored scholarships for Indian students.",
        image:
          "https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=800&auto=format&fit=crop",
        link: "#universities",
      },
      {
        name: "Bukhara State Medical Institute",
        title: "Bukhara State Medical Institute",
        description:
          "All facilities on one comprehensive modern campus, peaceful academic environment, high clinical exposure, and strong FMGE pass records.",
        image:
          "https://images.unsplash.com/photo-1581056771107-24ca5f033842?q=80&w=800&auto=format&fit=crop",
        link: "#universities",
      },
      {
        name: "Andijan State Medical Institute",
        title: "Andijan State Medical Institute",
        description:
          "700+ bed multispecialty hospital, top clinical faculty, dedicated Indian hostel mess, and comprehensive USMLE / FMGE licensing support.",
        image:
          "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=800&auto=format&fit=crop",
        link: "#universities",
      },
      {
        name: "Fergana Public Health Medical Institute",
        title: "Fergana Public Health Medical Institute",
        description:
          "Modern healthcare simulation center, affordable tuition fee structure, English-medium curriculum, and high clinical patient inflow.",
        image:
          "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?q=80&w=800&auto=format&fit=crop",
        link: "#universities",
      },
      {
        name: "Termez Branch of TMA",
        title: "Termez Branch of TMA",
        description:
          "Specialized southern regional clinical center with direct academic curriculum oversight and faculty rotations from Tashkent Medical Academy.",
        image:
          "https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=800&auto=format&fit=crop",
        link: "#universities",
      },
      {
        name: "Urgench Branch of TMA",
        title: "Urgench Branch of TMA",
        description:
          "Premier Khorezm state healthcare institution featuring world-class simulation labs and 100% English-medium medical faculties.",
        image:
          "https://images.unsplash.com/photo-1527613426441-4da17471b66d?q=80&w=800&auto=format&fit=crop",
        link: "#universities",
      },
    ],
  },
  {
    sectionKey: "latest_news",
    sectionTitle: "Latest News & Admission Announcements",
    linkText: "Read all blogs & articles",
    linkHref: "/blog",
    order: 4,
    isActive: true,
    items: [
      {
        badge: "OFFICIAL MOU",
        badgeBg: "bg-[#ffdf00] text-slate-950",
        title: "Dr. Rekib Uddin signs strategic MOU with Rector of Tashkent Medical Academy",
        description:
          "Exclusive bilateral agreement expands direct clinical training quotas and English-medium seats for Indian medical aspirants.",
        date: "19 Nov 2026",
        category: "University Partnerships",
        categoryColor: "text-blue-700",
        image:
          "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=800&auto=format&fit=crop",
        link: "/blog",
      },
      {
        badge: "CAMPUS LIFE",
        badgeBg: "bg-[#ffdf00] text-slate-950",
        title: "New batch of Indian students settles into secure Samarkand University hostels",
        description:
          "Comfortable living with dedicated North & South Indian mess, biometric 24/7 security, and local Indian caretakers.",
        date: "18 Nov 2026",
        category: "Student Welfare",
        categoryColor: "text-emerald-700",
        image:
          "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=800&auto=format&fit=crop",
        link: "/blog",
      },
      {
        badge: "ACADEMIC",
        badgeBg: "bg-[#ffdf00] text-slate-950",
        title: "Integrated FMGE & NExT coaching classes commence for 2026 batch",
        description:
          "Specialized medical licensing preparation starting from 1st year led by top Indian faculties alongside hospital rotations.",
        date: "16 Nov 2026",
        category: "Medical Licensing",
        categoryColor: "text-indigo-700",
        image:
          "https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=800&auto=format&fit=crop",
        link: "/blog",
      },
      {
        badge: "ADMISSIONS",
        badgeBg: "bg-[#ffdf00] text-slate-950",
        title: "Direct Admission & Visa processing open for Uzbekistan Govt Universities",
        description:
          "Streamlined admissions without sub-agents, complete MEA apostille, official university invitation letters, and airport reception.",
        date: "14 Nov 2026",
        category: "Admissions 2026-27",
        categoryColor: "text-amber-700",
        image:
          "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800&auto=format&fit=crop",
        link: "/blog",
      },
      {
        badge: "NMC UPDATE",
        badgeBg: "bg-[#ffdf00] text-slate-950",
        title: "NMC Gazette Guidelines 2026: 100% compliance verified across partner colleges",
        description:
          "Rigorous alignment with 54 months English-medium curriculum, bedside clinical rotations, and license to practice verification.",
        date: "12 Nov 2026",
        category: "Regulatory Advisory",
        categoryColor: "text-purple-700",
        image:
          "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=800&auto=format&fit=crop",
        link: "/blog",
      },
      {
        badge: "EVENT",
        badgeBg: "bg-[#ffdf00] text-slate-950",
        title: "Rare Education hosts national parent orientation & student felicitation meet",
        description:
          "Parents connect live with hostel wardens, Indian mess chefs, and senior scholars currently pursuing clinical years in Uzbekistan.",
        date: "09 Nov 2026",
        category: "Parent Desk",
        categoryColor: "text-teal-700",
        image:
          "https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=800&auto=format&fit=crop",
        link: "/blog",
      },
      {
        badge: "BILATERAL",
        badgeBg: "bg-[#ffdf00] text-slate-950",
        title: "Uzbek Ministry of Higher Education delegation visits Rare Education corporate desk",
        description:
          "High-level bilateral dialogue establishing expanded hostel blocks, student safety protocols, and direct fee payment channels.",
        date: "05 Nov 2026",
        category: "Government Relations",
        categoryColor: "text-blue-700",
        image:
          "https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=800&auto=format&fit=crop",
        link: "/blog",
      },
      {
        badge: "SCHOLARSHIP",
        badgeBg: "bg-[#ffdf00] text-slate-950",
        title: "Merit scholarships announced for NEET 2026 qualifiers from Assam & North East",
        description:
          "Exclusive grants providing tuition fee waivers for meritorious medical aspirants joining government medical universities.",
        date: "02 Nov 2026",
        category: "Student Grants",
        categoryColor: "text-emerald-700",
        image:
          "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=800&auto=format&fit=crop",
        link: "/blog",
      },
    ],
  },
  {
    sectionKey: "explore_campuses",
    sectionTitle: "Explore Our Premier Partner Medical Campuses",
    linkText: "All partner universities",
    linkHref: "#universities",
    order: 5,
    isActive: true,
    items: [
      {
        name: "Tashkent Medical Academy",
        title: "Tashkent Medical Academy",
        description:
          "Capital city campus with ultra-modern simulation centers, advanced diagnostic labs, and referral clinical hospitals.",
        image:
          "https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?q=80&w=800&auto=format&fit=crop",
        link: "#universities",
      },
      {
        name: "Samarkand State Medical University",
        title: "Samarkand State Medical University",
        description:
          "Centuries-old medical legacy with state-of-the-art digital 3D anatomy tables and 19 affiliated hospitals.",
        image:
          "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop",
        link: "#universities",
      },
      {
        name: "Karshi State University",
        title: "Karshi State University",
        description:
          "Sprawling green university campus with exclusive Indian student hostels, sports grounds, and research faculties.",
        image:
          "https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=800&auto=format&fit=crop",
        link: "#universities",
      },
      {
        name: "Bukhara State Medical Institute",
        title: "Bukhara State Medical Institute",
        description:
          "Integrated medical campus featuring on-site hostels, clinics, sports complexes, and extensive medical libraries.",
        image:
          "https://images.unsplash.com/photo-1581056771107-24ca5f033842?q=80&w=800&auto=format&fit=crop",
        link: "#universities",
      },
      {
        name: "Andijan State Medical Institute",
        title: "Andijan State Medical Institute",
        description:
          "Premier Fergana Valley medical campus with dedicated 700+ bed clinical training complex and Indian hostel mess.",
        image:
          "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=800&auto=format&fit=crop",
        link: "#universities",
      },
      {
        name: "Fergana Public Health Medical Institute",
        title: "Fergana Public Health Medical Institute",
        description:
          "Contemporary healthcare campus offering English-medium MBBS, modern anatomy simulation labs, and peaceful study zones.",
        image:
          "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?q=80&w=800&auto=format&fit=crop",
        link: "#universities",
      },
      {
        name: "Termez Branch of TMA",
        title: "Termez Branch of TMA",
        description:
          "Southern regional medical academy featuring direct faculty mentorship and high clinical patient inflow.",
        image:
          "https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=800&auto=format&fit=crop",
        link: "#universities",
      },
      {
        name: "Urgench Branch of TMA",
        title: "Urgench Branch of TMA",
        description:
          "Khorezm region medical center with cutting-edge emergency care simulation suites and comprehensive library facilities.",
        image:
          "https://images.unsplash.com/photo-1527613426441-4da17471b66d?q=80&w=800&auto=format&fit=crop",
        link: "#universities",
      },
    ],
  },
  {
    sectionKey: "admission_process",
    sectionTitle: "Admission Process: How to Apply with Rare Education",
    linkText: "Complete admission checklist",
    linkHref: "#admissions-guide",
    order: 6,
    isActive: true,
    items: [
      {
        step: "STEP 01",
        title: "Step 1: Apply Online with Official Contractor",
        description:
          "Fill out the application with your NEET scorecard and academic certificates for instant eligibility check.",
        image:
          "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=800&auto=format&fit=crop",
        link: "#admissions-guide",
      },
      {
        step: "STEP 02",
        title: "Step 2: Receive Official Admission Letter",
        description:
          "Our direct university desk processes your application and the government medical college issues your verified admission letter.",
        image:
          "https://images.unsplash.com/photo-1455390582262-044cdead277a?q=80&w=800&auto=format&fit=crop",
        link: "#admissions-guide",
      },
      {
        step: "STEP 03",
        title: "Step 3: Visa Approval & MEA Apostille",
        description:
          "Complete documentation handling including Ministry of External Affairs (MEA) apostille and embassy student visa clearance.",
        image:
          "https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=800&auto=format&fit=crop",
        link: "#admissions-guide",
      },
      {
        step: "STEP 04",
        title: "Step 4: Airport Reception & Hostel Settling",
        description:
          "Group departure from India, reception at airport by team Rare Education, direct hostel check-in, and local city orientation.",
        image:
          "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=800&auto=format&fit=crop",
        link: "#admissions-guide",
      },
      {
        step: "STEP 05",
        title: "Step 5: Campus Registration & Medical Checkup",
        description:
          "Completion of official university enrollment registers, state student ID issuance, and routine preventive health checkup.",
        image:
          "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=800&auto=format&fit=crop",
        link: "#admissions-guide",
      },
      {
        step: "STEP 06",
        title: "Step 6: Class Induction & Mess Allocation",
        description:
          "Orientation tour of digital anatomy labs, allocation of student wing rooms, and registration with North & South Indian mess chefs.",
        image:
          "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=800&auto=format&fit=crop",
        link: "#admissions-guide",
      },
    ],
  },
  {
    sectionKey: "student_life",
    sectionTitle: "Student Life Across Our Partner Countries",
    linkText: "Explore partner universities",
    linkHref: "/universities",
    order: 7,
    isActive: true,
    items: [
      {
        title: "Indian Hostels & Homely Mess (All 3 Countries)",
        description:
          "Separate student hostels and North & South Indian food options across Uzbekistan, Mongolia, and the Philippines — keeping students comfortable away from home.",
        image:
          "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=800&auto=format&fit=crop",
        link: "/universities",
      },
      {
        title: "100% English-Medium Classes Across 8 Universities",
        description:
          "Structured English-medium MBBS/MD cohorts across Samarkand, Tashkent, Bukhara, Andijan, Karshi, Mongolian National, Ikh Zasag & AMA School of Medicine.",
        image:
          "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=800&auto=format&fit=crop",
        link: "/universities",
      },
      {
        title: "Uzbekistan Student Cities (5 Partner Universities)",
        description:
          "Historic Silk Road living across Samarkand, Tashkent, Bukhara & Andijan with ~2.5 to 3 hour direct flights from New Delhi and vibrant Indian cohorts.",
        image:
          "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800&auto=format&fit=crop",
        link: "/mbbs-in-uzbekistan",
      },
      {
        title: "Mongolia Campus Life (2 Partner Universities)",
        description:
          "International medical campus life in Ulaanbaatar at Mongolian National University & Ikh Zasag International University with centrally heated hostels and clinical labs.",
        image:
          "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop",
        link: "/mbbs-in-mongolia",
      },
      {
        title: "Philippines English Immersion (AMA School of Medicine)",
        description:
          "Warm tropical student living in Makati, Metro Manila with 100% English-speaking hospital clerkships, US-patterned MD learning, and active Indian associations.",
        image:
          "https://images.unsplash.com/photo-1526676037777-05a232554f77?q=80&w=800&auto=format&fit=crop",
        link: "/mbbs-in-philippines",
      },
      {
        title: "24/7 On-Ground Coordinators & Parent Support",
        description:
          "Dedicated local wardens, biometric hostel safety, Diwali & Holi campus celebrations, sports facilities, and regular parent updates across all 3 countries.",
        image:
          "https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?q=80&w=800&auto=format&fit=crop",
        link: "/contact",
      },
    ],
  },
  {
    sectionKey: "student_testimonials",
    sectionTitle: "Student and Parent Testimonials",
    linkText: "Watch all video testimonials",
    linkHref: "#testimonials",
    order: 8,
    isActive: true,
    items: [
      {
        name: "Shakkat Ali",
        title: "Tashkent Medical Academy (TMA), Uzbekistan",
        category: "Army Officer (Parent Review)",
        tag: "Assam, India",
        badge: "5.0 ★ Verified Parent",
        badgeBg: "bg-emerald-100 text-emerald-800 border border-emerald-300",
        description:
          "Father of Asif Sheikh, a TMA student enrolled under Rare Education. Direct university invitation, 100% transparent fee structure, and genuine on-ground parent support.",
        image: "https://img.youtube.com/vi/lF0urP-yBb8/hqdefault.jpg",
        link: "https://youtu.be/lF0urP-yBb8?feature=shared",
        videoUrl: "https://youtu.be/lF0urP-yBb8?feature=shared",
        testimonialType: "student",
      },
      {
        name: "Rokibul Islam",
        title: "Tashkent Medical Academy (TMA), Uzbekistan",
        category: "Retired Teacher (Parent Review)",
        tag: "Assam, India",
        badge: "5.0 ★ Verified Parent",
        badgeBg: "bg-emerald-100 text-emerald-800 border border-emerald-300",
        description:
          "Father of Sanaur Talukdar, a TMA student enrolled under Rare Education. Best choice for MBBS abroad with NMC 2021 gazette compliance and safe hostel environment.",
        image: "https://img.youtube.com/vi/oXHqy8oegNk/hqdefault.jpg",
        link: "https://www.youtube.com/watch?v=oXHqy8oegNk",
        videoUrl: "https://www.youtube.com/watch?v=oXHqy8oegNk",
        testimonialType: "student",
      },
      {
        name: "M Sasikumar",
        title: "Bukhara State Medical Institute (BSMI), Uzbekistan",
        category: "1st Year MBBS Student",
        tag: "Tamil Nadu, India",
        badge: "5.0 ★ Verified Student",
        badgeBg: "bg-emerald-100 text-emerald-800 border border-emerald-300",
        description:
          "A BSMI student from Tamil Nadu, enrolled under Rare Education. Complete English medium medical classes, friendly professors, and authentic Indian mess food.",
        image: "https://img.youtube.com/vi/uUzT-KUs_a8/hqdefault.jpg",
        link: "https://www.youtube.com/watch?v=uUzT-KUs_a8",
        videoUrl: "https://www.youtube.com/watch?v=uUzT-KUs_a8",
        testimonialType: "student",
      },
      {
        name: "Rakib Hasan",
        title: "Samarkand State Medical University (SSMU), Uzbekistan",
        category: "2nd Year MBBS Student",
        tag: "Assam, India",
        badge: "5.0 ★ Verified Student",
        badgeBg: "bg-emerald-100 text-emerald-800 border border-emerald-300",
        description:
          "An SSMU student from Assam, enrolled under Rare Education. How I chose MBBS in Uzbekistan and the high-volume clinical hospital training in Samarkand.",
        image: "https://img.youtube.com/vi/1srLgcc3VvE/hqdefault.jpg",
        link: "https://www.youtube.com/watch?v=1srLgcc3VvE",
        videoUrl: "https://www.youtube.com/watch?v=1srLgcc3VvE",
        testimonialType: "student",
      },
      {
        name: "Hazrat Ali",
        title: "Samarkand State Medical University (SSMU), Uzbekistan",
        category: "2nd Year MBBS Student",
        tag: "Assam, India",
        badge: "5.0 ★ Verified Student",
        badgeBg: "bg-emerald-100 text-emerald-800 border border-emerald-300",
        description:
          "An SSMU student from Assam, enrolled under Rare Education. Modern 3D digital dissection tables, clinical case discussions, and reliable 24/7 coordinator support.",
        image: "https://img.youtube.com/vi/jdKoLFec8KA/hqdefault.jpg",
        link: "https://www.youtube.com/watch?v=jdKoLFec8KA",
        videoUrl: "https://www.youtube.com/watch?v=jdKoLFec8KA",
        testimonialType: "student",
      },
      {
        name: "Tashkent Medical Academy Student",
        title: "Tashkent Medical Academy (TMA), Uzbekistan",
        category: "MBBS Student Experience",
        tag: "Tashkent, Uzbekistan",
        badge: "5.0 ★ Campus Video Story",
        badgeBg: "bg-emerald-100 text-emerald-800 border border-emerald-300",
        description:
          "Campus video review and authentic student experience at Tashkent Medical Academy under direct Rare Education facilitation.",
        image: "https://img.youtube.com/vi/1UqHQC_hOyo/hqdefault.jpg",
        link: "https://youtube.com/shorts/1UqHQC_hOyo?feature=share",
        videoUrl: "https://youtube.com/shorts/1UqHQC_hOyo?feature=share",
        testimonialType: "student",
      },
      {
        name: "Samarkand Medical Student",
        title: "Samarkand State Medical University (SSMU), Uzbekistan",
        category: "Clinical Rotation Experience",
        tag: "Samarkand, Uzbekistan",
        badge: "5.0 ★ Campus Video Story",
        badgeBg: "bg-emerald-100 text-emerald-800 border border-emerald-300",
        description:
          "MBBS in Uzbekistan: A Tashkent & Samarkand Medical Academy student's honest review about university hospital rotations and student life.",
        image: "https://img.youtube.com/vi/RL_UxOOvCw4/hqdefault.jpg",
        link: "https://youtube.com/shorts/RL_UxOOvCw4?feature=share",
        videoUrl: "https://youtube.com/shorts/RL_UxOOvCw4?feature=share",
        testimonialType: "student",
      },
      {
        name: "Karnataka Student at Tashkent",
        title: "Tashkent Medical University (TMA), Uzbekistan",
        category: "South Indian Student Review",
        tag: "Karnataka, India",
        badge: "5.0 ★ Campus Video Story",
        badgeBg: "bg-emerald-100 text-emerald-800 border border-emerald-300",
        description:
          "Karnataka student reviews Tashkent Medical University! English medium curriculum, faculty support, and dedicated South Indian mess meals.",
        image: "https://img.youtube.com/vi/ITKEdtrADTs/hqdefault.jpg",
        link: "https://youtube.com/shorts/ITKEdtrADTs?feature=share",
        videoUrl: "https://youtube.com/shorts/ITKEdtrADTs?feature=share",
        testimonialType: "student",
      },
      {
        name: "Bukhara Medical Student",
        title: "Bukhara State Medical Institute (BSMI), Uzbekistan",
        category: "Hostel & Lab Experience",
        tag: "Bukhara, Uzbekistan",
        badge: "5.0 ★ Campus Video Story",
        badgeBg: "bg-emerald-100 text-emerald-800 border border-emerald-300",
        description:
          "Bukhara State Medical Institute student experience on digital anatomy laboratories, air-conditioned hostels, and NMC-aligned curriculum.",
        image: "https://img.youtube.com/vi/-n4r4oahXSE/hqdefault.jpg",
        link: "https://youtube.com/shorts/-n4r4oahXSE?feature=share",
        videoUrl: "https://youtube.com/shorts/-n4r4oahXSE?feature=share",
        testimonialType: "student",
      },
    ],
  },
  {
    sectionKey: "agent_testimonials",
    sectionTitle: "What Our Education Partners & Agents Say",
    linkText: "Partner with Rare Education",
    linkHref: "#agent-testimonials",
    order: 9,
    isActive: true,
    items: [
      {
        name: "Mr. Rameshwar Singhania",
        title: "MedOverseas Admissions, New Delhi",
        category: "Managing Director (Partner since 2019)",
        tag: "Connaught Place, New Delhi",
        badge: "5.0 ★ Authorized Partner",
        badgeBg: "bg-blue-100 text-blue-900 border-blue-300",
        description:
          "As an overseas admission consultancy for 8+ years, Rare Education is our most reliable government contractor for Uzbekistan and Philippines. Direct rectorate tie-ups, zero middle-agent hassles, and prompt seat confirmation letters within 48 hours.",
        image:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop",
        link: "https://www.youtube.com/watch?v=1srLgcc3VvE",
        videoUrl: "https://www.youtube.com/watch?v=1srLgcc3VvE",
        testimonialType: "agent",
      },
      {
        name: "Adv. Mohammad Tariq",
        title: "Global Doctors Consultancy, Bihar",
        category: "Founder & Director (120+ Students Enrolled)",
        tag: "Patna, Bihar",
        badge: "5.0 ★ Authorized Partner",
        badgeBg: "bg-blue-100 text-blue-900 border-blue-300",
        description:
          "Our consultancy has sent over 120 students through Rare Education to Samarkand State Medical University and Tashkent Medical Academy. Their dedicated Indian coordinators and on-campus North & South Indian food arrangements give parents 100% peace of mind.",
        image:
          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=800&auto=format&fit=crop",
        link: "https://www.youtube.com/watch?v=jdKoLFec8KA",
        videoUrl: "https://www.youtube.com/watch?v=jdKoLFec8KA",
        testimonialType: "agent",
      },
      {
        name: "Mrs. Sunita Deshmukh",
        title: "Apex Medical Guidance Network, Maharashtra",
        category: "Senior Education Partner (Partner since 2021)",
        tag: "Mumbai, Maharashtra",
        badge: "5.0 ★ Authorized Partner",
        badgeBg: "bg-blue-100 text-blue-900 border-blue-300",
        description:
          "Rare Education sets the benchmark for transparency in the medical abroad industry. Direct university fee deposits, official telex invitation codes within 48 hours, and round-the-clock student assistance abroad make them our #1 choice.",
        image:
          "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?q=80&w=800&auto=format&fit=crop",
        link: "https://www.youtube.com/watch?v=oXHqy8oegNk",
        videoUrl: "https://www.youtube.com/watch?v=oXHqy8oegNk",
        testimonialType: "agent",
      },
      {
        name: "Mr. Vikramaditya Rathore",
        title: "EduAbroad Consultants, Rajasthan",
        category: "Regional Partner (Jaipur & Kota Desks)",
        tag: "Jaipur, Rajasthan",
        badge: "5.0 ★ Authorized Partner",
        badgeBg: "bg-blue-100 text-blue-900 border-blue-300",
        description:
          "For NEET aspirants from Rajasthan looking for verified NMC-compliant medical universities in Uzbekistan and Mongolia, Rare Education is a reliable partner. Timely documentation and dedicated visa filing support make working together seamless.",
        image:
          "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=800&auto=format&fit=crop",
        link: "https://www.youtube.com/watch?v=uUzT-KUs_a8",
        videoUrl: "https://www.youtube.com/watch?v=uUzT-KUs_a8",
        testimonialType: "agent",
      },
      {
        name: "Dr. K. S. Venkatesh",
        title: "Southern MedAbroad Consultancy, Karnataka",
        category: "Chief Academic Counselor (Partner since 2020)",
        tag: "Bengaluru, Karnataka",
        badge: "5.0 ★ Authorized Partner",
        badgeBg: "bg-blue-100 text-blue-900 border-blue-300",
        description:
          "What stands out about Rare Education is their strict adherence to NMC 2021 gazette regulations. Every student gets a 5.8-year English medium program with genuine bedside hospital training and complete licensing guidance.",
        image:
          "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=800&auto=format&fit=crop",
        link: "https://youtu.be/lF0urP-yBb8",
        videoUrl: "https://youtu.be/lF0urP-yBb8",
        testimonialType: "agent",
      },
    ],
  },
  {
    sectionKey: "partner_universities",
    sectionTitle: "Official Partner Medical Universities & Global Colleges",
    linkText: "Explore Partner Universities",
    linkHref: "/our-partners-university",
    order: 10,
    isActive: true,
    pageMeta: {
      heroBadge: "OFFICIAL AUTHORIZED ADMISSION CONTRACTOR",
      heroSubtitle:
        "Rare Education holds direct bilateral agreements and exclusive admission mandates with premier government medical universities across {countries}. Zero middlemen markup, direct university fee deposits, and 100% NMC 2021 Gazette compliance.",
      stat2Value: "100%",
      stat2Label: "NMC & WHO Recognized",
      stat3Value: "5,000+",
      stat3Label: "Doctors Placed",
      bannerTitle: "Official University Authorization Stamped Letters",
      bannerDescription:
        "Admission letters and Ministry Telex invitations are issued directly by university rectorates with no third-party sub-agents.",
      directoryBadge: "ACCREDITED GLOBAL DIRECTORY",
      directoryTitle: "Explore Partner Government Medical Colleges",
      directorySubtitle:
        "Click on any university to view comprehensive fee structures, hostel videos, and eligibility criteria.",
      selectionBadge: "100% REGULATORY ASSURANCE",
      selectionTitle: "How We Select Our Partner Medical Universities",
      selectionSubtitle:
        "Every partner university on Rare Education's roster undergoes stringent verification according to National Medical Commission (NMC) Gazette 2021 norms.",
      ctaBadge: "DIRECT RECTORATE ALLOTMENT",
      ctaTitle: "Want Direct Admission in a Government Medical Seat?",
      ctaDescription:
        "Official university admission letters issued within 48 to 72 hours. Talk directly to our Senior Abroad Admissions Counselor.",
    },
    items: [
      {
        title: "Full NMC 2021 Gazette Compliance",
        name: "Full NMC 2021 Gazette Compliance",
        tag: "shield",
        description:
          "All institutions strictly follow the 54-month academic course duration plus 12-month clinical internship in the same teaching hospital, conducted 100% in the English medium.",
        image: "",
        link: "/nmc-guidelines",
        order: 1,
        isActive: true,
      },
      {
        title: "Dedicated In-House Indian Mess & Hostels",
        name: "Dedicated In-House Indian Mess & Hostels",
        tag: "utensils",
        description:
          "Rare Education manages separate boys and girls hostels on campus with 24x7 security, Indian wardens, and authentic North & South Indian meal plans prepared by native Indian chefs.",
        image: "",
        link: "/indian-hostels-mess",
        order: 2,
        isActive: true,
      },
      {
        title: "Integrated NExT / FMGE / USMLE Coaching",
        name: "Integrated NExT / FMGE / USMLE Coaching",
        tag: "graduation",
        description:
          "Students receive integrated medical licensing exam prep starting from the 1st year with leading Indian clinical faculty and specialized mock test series.",
        image: "",
        link: "/clinical-training",
        order: 3,
        isActive: true,
      },
    ],
  },
  {
    sectionKey: "news_updates",
    sectionTitle: "Rare Education News & Official Updates",
    linkText: "Explore all updates",
    linkHref: "/news-updates",
    order: 9,
    isActive: true,
    pageMeta: DEFAULT_NEWS_UPDATES_META,
    items: DEFAULT_NEWS_UPDATES_ITEMS,
  },
];

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const count = await HomeSection.countDocuments();

    // Auto-seed if empty
    if (count === 0) {
      for (const section of DEFAULT_HOME_SECTIONS) {
        await HomeSection.create(section);
      }
    } else {
      // Ensure any newly added sections (e.g. student_testimonials) are seeded if missing
      for (const def of DEFAULT_HOME_SECTIONS) {
        const exists = await HomeSection.findOne({ sectionKey: def.sectionKey });
        if (!exists) {
          await HomeSection.create(def);
        }
      }
    }

    const { searchParams } = new URL(req.url);
    const key = searchParams.get("key");

    if (key) {
      const section = await HomeSection.findOne({ sectionKey: key }).lean();
      return NextResponse.json({ success: true, section });
    }

    const sections = await HomeSection.find().sort({ order: 1 }).lean();
    return NextResponse.json({ success: true, sections });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to fetch homepage sections" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();
    const { sectionKey, sectionTitle, linkText, linkHref, pageMeta, items, isActive, order } = body;

    if (!sectionKey) {
      return NextResponse.json(
        { success: false, error: "sectionKey is required" },
        { status: 400 }
      );
    }

    const updated = await HomeSection.findOneAndUpdate(
      { sectionKey },
      {
        $set: {
          sectionTitle,
          linkText,
          linkHref,
          ...(pageMeta !== undefined ? { pageMeta } : {}),
          items,
          isActive: isActive !== undefined ? isActive : true,
          order: order !== undefined ? order : 0,
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    try {
      revalidateTag("home-sections", { expire: 0 });
      revalidatePath("/");
      revalidatePath("/why-rare-education");
      revalidatePath("/clinical-training");
      revalidatePath("/admission-process");
      revalidatePath("/student-life");
      revalidatePath("/our-partners-university");
      revalidatePath("/news-updates");
      revalidatePath("/news-updates/[slug]", "page");
      if (sectionKey === "news_updates" && Array.isArray(items)) {
        for (const item of items) {
          const itemSlug =
            typeof item?.slug === "string" ? item.slug.trim() : "";
          if (itemSlug) {
            revalidatePath(`/news-updates/${itemSlug}`);
          }
        }
      }
    } catch {
      // Ignore revalidation errors outside request context
    }
    return NextResponse.json({ success: true, section: updated });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update homepage section" },
      { status: 500 }
    );
  }
}
