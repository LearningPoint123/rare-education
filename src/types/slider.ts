export interface HeroSlide {
  id?: string;
  badge?: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  buttonText?: string;
  buttonLink?: string;
}

export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-1",
    badge: "DIRECT ADMISSION 2026-27 | OFFICIAL GOVT CONTRACTOR",
    title: "Direct Admission to Top 4 Govt Medical Universities in Uzbekistan",
    subtitle: "100% Hostel Security, Indian Food & FMGE Coaching Included. Official Contractor of Tashkent State Medical University, Samarkand State Medical University, Bukhara State Medical Institute & Karshi State University.",
    imageUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=1600&auto=format&fit=crop",
    buttonText: "Explore Medical Admissions",
    buttonLink: "#admissions",
  },
  {
    id: "slide-2",
    badge: "NMC & WHO RECOGNIZED | 100% ENGLISH MEDIUM",
    title: "World-Class Medical Education at Samarkand & Tashkent",
    subtitle: "Study MBBS with hands-on hospital rotations across 19+ teaching clinics, digital 3D anatomy laboratories, and recognized English-medium faculty.",
    imageUrl: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=1600&auto=format&fit=crop",
    buttonText: "View Partner Universities",
    buttonLink: "#universities",
  },
  {
    id: "slide-3",
    badge: "INDIAN STUDENT WELFARE | 24/7 ON-GROUND SUPPORT",
    title: "100% Safe Indian Hostels with North & South Indian Mess",
    subtitle: "Separate hostel wings for girls and boys, Indian chefs serving 3 hot meals daily, CCTV surveillance, biometric security, and dedicated local Indian caretakers.",
    imageUrl: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1600&auto=format&fit=crop",
    buttonText: "Discover Student Life",
    buttonLink: "#student-life",
  },
  {
    id: "slide-4",
    badge: "INTEGRATED LICENSING PROGRAM | FMGE & NEXT",
    title: "Comprehensive FMGE & NExT Coaching from 1st Year",
    subtitle: "Rigorous medical licensing training alongside MBBS coursework, mentored by experienced Indian faculties with dedicated mock test series and clinical drills.",
    imageUrl: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=1600&auto=format&fit=crop",
    buttonText: "Explore Licensing Programs",
    buttonLink: "#licensing",
  },
];
