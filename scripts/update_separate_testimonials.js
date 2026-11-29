const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '..', '.env.local');
let uri = '';
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split('\n')) {
    if (line.trim().startsWith('MONGODB_URI=')) {
      uri = line.trim().slice('MONGODB_URI='.length).replace(/^["']|["']$/g, '');
    }
  }
}

// 1. Pure Student & Parent Testimonials (9 items)
const STUDENT_TESTIMONIALS = [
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
    order: 1,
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
    order: 2,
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
    order: 3,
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
    order: 4,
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
    order: 5,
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
    order: 6,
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
    order: 7,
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
    order: 8,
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
    order: 9,
  },
];

// 2. Pure Agent & Education Partner Testimonials (with sample videos for testing)
const AGENT_TESTIMONIALS = [
  {
    name: "Mr. Rameshwar Singhania",
    title: "MedOverseas Admissions, New Delhi",
    category: "Managing Director (Partner since 2019)",
    tag: "Connaught Place, New Delhi",
    badge: "5.0 ★ Authorized Partner",
    badgeBg: "bg-blue-100 text-blue-900 border-blue-300",
    description:
      "As an overseas admission consultancy for 8+ years, Rare Education is our most reliable government contractor for Uzbekistan and Philippines. Direct rectorate tie-ups, zero middle-agent hassles, and prompt seat confirmation letters within 48 hours.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop",
    link: "https://www.youtube.com/watch?v=1srLgcc3VvE",
    videoUrl: "https://www.youtube.com/watch?v=1srLgcc3VvE",
    testimonialType: "agent",
    order: 1,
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
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=800&auto=format&fit=crop",
    link: "https://www.youtube.com/watch?v=jdKoLFec8KA",
    videoUrl: "https://www.youtube.com/watch?v=jdKoLFec8KA",
    testimonialType: "agent",
    order: 2,
  },
  {
    name: "Mrs. Sunita Deshmukh",
    title: "Apex Medical Guidance Network, Maharashtra",
    category: "Senior Admission Director",
    tag: "Mumbai & Pune, Maharashtra",
    badge: "5.0 ★ Authorized Partner",
    badgeBg: "bg-blue-100 text-blue-900 border-blue-300",
    description:
      "Rare Education provides 100% transparent fee breakdowns with direct payments to university accounts. Parents in Maharashtra highly appreciate their Indian food arrangements and safety protocols in girls' hostels.",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=800&auto=format&fit=crop",
    link: "https://www.youtube.com/watch?v=oXHqy8oegNk",
    videoUrl: "https://www.youtube.com/watch?v=oXHqy8oegNk",
    testimonialType: "agent",
    order: 3,
  },
  {
    name: "Mr. Vikramaditya Rathore",
    title: "EduAbroad Consultants, Rajasthan",
    category: "Regional Head (Jaipur & Jodhpur)",
    tag: "Jaipur, Rajasthan",
    badge: "5.0 ★ Authorized Partner",
    badgeBg: "bg-blue-100 text-blue-900 border-blue-300",
    description:
      "For NEET aspirants from Rajasthan looking for verified NMC-compliant medical universities in Uzbekistan and Mongolia, Rare Education is the ultimate partner. Timely documentation and zero visa rejection record make working together a pleasure.",
    image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=800&auto=format&fit=crop",
    link: "https://www.youtube.com/watch?v=uUzT-KUs_a8",
    videoUrl: "https://www.youtube.com/watch?v=uUzT-KUs_a8",
    testimonialType: "agent",
    order: 4,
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
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=800&auto=format&fit=crop",
    link: "https://youtu.be/lF0urP-yBb8",
    videoUrl: "https://youtu.be/lF0urP-yBb8",
    testimonialType: "agent",
    order: 5,
  },
];

async function updateDB() {
  if (!uri) {
    console.error('No MONGODB_URI found');
    process.exit(1);
  }
  await mongoose.connect(uri);
  const db = mongoose.connection.db;

  // 1. Update student_testimonials to ONLY hold students & parents (no agents)
  await db.collection('homesections').updateOne(
    { sectionKey: 'student_testimonials' },
    {
      $set: {
        sectionTitle: 'Student and Parent Testimonials',
        linkText: 'Watch all video testimonials',
        linkHref: '#testimonials',
        items: STUDENT_TESTIMONIALS,
        order: 8,
        isActive: true,
        updatedAt: new Date(),
      },
    },
    { upsert: true }
  );

  // 2. Update/Upsert agent_testimonials as its own separate section
  await db.collection('homesections').updateOne(
    { sectionKey: 'agent_testimonials' },
    {
      $set: {
        sectionTitle: 'What Our Education Partners & Agents Say',
        linkText: 'Partner with Rare Education',
        linkHref: '#agent-testimonials',
        items: AGENT_TESTIMONIALS,
        order: 9,
        isActive: true,
        updatedAt: new Date(),
      },
    },
    { upsert: true }
  );

  console.log('Successfully separated sections in MongoDB Atlas:');
  console.log('1. student_testimonials:', STUDENT_TESTIMONIALS.length, 'student & parent items');
  console.log('2. agent_testimonials:', AGENT_TESTIMONIALS.length, 'agent partner items with sample videos');
  await mongoose.disconnect();
}

updateDB().catch(console.error);
