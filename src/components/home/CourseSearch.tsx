"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import { IMAGE_BLUR_DATA_URL } from "@/lib/imagePlaceholder";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ArrowRight,
  X,
  Building2,
  Globe,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  MapPin,
  ExternalLink,
  GraduationCap,
  BookOpen,
  FileText,
} from "lucide-react";

interface HierarchyCourse {
  _id: string;
  name: string;
  code?: string;
  degree?: string;
  duration: string;
  tuitionFeePerYear: string;
  hostelFeePerYear?: string;
  medium?: string;
  level?: "MBBS/MD" | "Postgraduate";
  imageUrl?: string;
}

interface HierarchyUniversity {
  _id: string;
  slug?: string;
  name: string;
  city: string;
  imageUrl?: string;
  courses: HierarchyCourse[];
}

function getUniversityHref(uni: { slug?: string; name: string }): string {
  const clean =
    (uni.slug || "").trim() ||
    uni.name
      .toLowerCase()
      .replace(/\(.*?\)/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  return `/university/${clean}`;
}

interface HierarchyCountry {
  country: string;
  slug: string;
  flag: string;
  startingFee: string;
  tag?: string;
  heroBgImage?: string;
  universities: HierarchyUniversity[];
}

interface SearchResultItem {
  id: string;
  type: "course" | "university" | "country" | "blog";
  title: string;
  subtitle: string;
  badge: string;
  flag: string;
  link: string;
  tuition?: string;
  meta?: string;
  level: "MBBS/MD" | "Postgraduate" | "All";
}

const COUNTRY_IMAGE_FALLBACKS: Record<string, string> = {
  Uzbekistan: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1200&auto=format&fit=crop",
  Mongolia: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=1200&auto=format&fit=crop",
  Philippines: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?q=80&w=1200&auto=format&fit=crop",
};

const DEFAULT_COVER = "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=1200&auto=format&fit=crop";

const FALLBACK_COUNTRIES: HierarchyCountry[] = [
  {
    country: "Uzbekistan",
    slug: "mbbs-in-uzbekistan",
    flag: "🇺🇿",
    startingFee: "From ₹2.65 Lakh/yr",
    tag: "NMC & WHO Recognized",
    heroBgImage: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1200&auto=format&fit=crop",
    universities: [
      {
        _id: "u1",
        name: "Samarkand State Medical University",
        city: "Samarkand",
        courses: [
          {
            _id: "c1",
            name: "General Medicine (MBBS / MD Physician)",
            degree: "MD Physician (MBBS Equivalent)",
            duration: "5.8 Years (NMC Compliant)",
            tuitionFeePerYear: "$3,400 / yr (~₹2.8 Lakhs)",
            level: "MBBS/MD",
          },
          {
            _id: "c2",
            name: "Clinical Residency: General Surgery (MS)",
            degree: "Master of Surgery (MS / Residency)",
            duration: "3 Years Residency",
            tuitionFeePerYear: "$3,800 / yr (~₹3.1 Lakhs)",
            level: "Postgraduate",
          },
        ],
      },
      {
        _id: "u2",
        name: "Andijan State Medical Institute",
        city: "Andijan",
        courses: [
          {
            _id: "c3",
            name: "General Medicine (MBBS / MD Physician)",
            degree: "MD Physician (MBBS Equivalent)",
            duration: "5.8 Years (NMC Compliant)",
            tuitionFeePerYear: "$3,200 / yr (~₹2.65 Lakhs)",
            level: "MBBS/MD",
          },
          {
            _id: "c4",
            name: "Clinical Residency: Obstetrics & Gynecology (MS)",
            degree: "Clinical Specialist (MS)",
            duration: "3 Years Residency",
            tuitionFeePerYear: "$3,600 / yr (~₹2.95 Lakhs)",
            level: "Postgraduate",
          },
        ],
      },
      {
        _id: "u3",
        name: "Tashkent State Medical University",
        city: "Tashkent",
        courses: [
          {
            _id: "c5",
            name: "General Medicine (MBBS / MD Physician)",
            degree: "MD Physician (MBBS Equivalent)",
            duration: "5.8 Years (NMC Compliant)",
            tuitionFeePerYear: "$3,800 / yr (~₹3.15 Lakhs)",
            level: "MBBS/MD",
          },
          {
            _id: "c6",
            name: "Clinical Residency: Internal Medicine & Cardiology",
            degree: "MD Specialist in Cardiology",
            duration: "3 Years Residency",
            tuitionFeePerYear: "$4,000 / yr (~₹3.3 Lakhs)",
            level: "Postgraduate",
          },
        ],
      },
      {
        _id: "u4",
        name: "Kursk State Medical University (KSMU)",
        city: "Tashkent",
        courses: [
          {
            _id: "c7",
            name: "General Medicine (MBBS / MD Physician)",
            degree: "MD Physician (MBBS Equivalent)",
            duration: "5.8 Years (NMC Compliant)",
            tuitionFeePerYear: "$3,700 / yr (~₹3.05 Lakhs)",
            level: "MBBS/MD",
          },
        ],
      },
      {
        _id: "u5",
        name: "Bukhara State Medical Institute",
        city: "Bukhara",
        courses: [
          {
            _id: "c8",
            name: "General Medicine (MBBS / MD Physician)",
            degree: "MD Physician (MBBS Equivalent)",
            duration: "5.8 Years (NMC Compliant)",
            tuitionFeePerYear: "$3,200 / yr (~₹2.65 Lakhs)",
            level: "MBBS/MD",
          },
        ],
      },
    ],
  },
  {
    country: "Mongolia",
    slug: "mbbs-in-mongolia",
    flag: "🇲🇳",
    startingFee: "From ₹2.65 Lakh/yr",
    tag: "Emerging Medical Hub",
    heroBgImage: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=1200&auto=format&fit=crop",
    universities: [
      {
        _id: "u6",
        name: "Mongolian National University",
        city: "Ulaanbaatar",
        courses: [
          {
            _id: "c9",
            name: "General Medicine (MBBS / MD)",
            degree: "MD Physician (MBBS Equivalent)",
            duration: "5+1 Years (NMC Compliant)",
            tuitionFeePerYear: "$3,200 / yr (~₹2.65 Lakhs)",
            level: "MBBS/MD",
          },
          {
            _id: "c10",
            name: "Clinical Residency: Critical Care & Emergency Medicine",
            degree: "Clinical Specialist (MD)",
            duration: "3 Years Residency",
            tuitionFeePerYear: "$3,600 / yr (~₹2.95 Lakhs)",
            level: "Postgraduate",
          },
        ],
      },
      {
        _id: "u7",
        name: "Ikh Zasag International University",
        city: "Ulaanbaatar",
        courses: [
          {
            _id: "c11",
            name: "General Medicine (MBBS / MD)",
            degree: "MD Physician (MBBS Equivalent)",
            duration: "5+1 Years (NMC Compliant)",
            tuitionFeePerYear: "$3,200 / yr (~₹2.65 Lakhs)",
            level: "MBBS/MD",
          },
        ],
      },
    ],
  },
  {
    country: "Philippines",
    slug: "mbbs-in-philippines",
    flag: "🇵🇭",
    startingFee: "From ₹2.8 Lakh/yr",
    tag: "US-Based Curriculum",
    heroBgImage: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?q=80&w=1200&auto=format&fit=crop",
    universities: [
      {
        _id: "u8",
        name: "AMA School of Medicine",
        city: "Makati, Manila",
        courses: [
          {
            _id: "c12",
            name: "Doctor of Medicine (MD / MBBS Equivalent)",
            degree: "Doctor of Medicine (MD)",
            duration: "5.5 Years (BS+MD NMC Compliant)",
            tuitionFeePerYear: "$3,400 / yr (~₹2.8 Lakhs)",
            level: "MBBS/MD",
          },
          {
            _id: "c13",
            name: "Clinical Fellowship: Family & Emergency Medicine",
            degree: "Fellowship (USMLE Aligned)",
            duration: "2 Years Fellowship",
            tuitionFeePerYear: "$3,800 / yr (~₹3.1 Lakhs)",
            level: "Postgraduate",
          },
        ],
      },
    ],
  },
];

const STATIC_BLOG_ITEMS: SearchResultItem[] = [
  {
    id: "blog-uzbekistan",
    type: "blog",
    title: "Complete Guide to Studying MBBS in Uzbekistan (2026-27 Intake)",
    subtitle: "Samarkand, Tashkent Academy, 5.8-Yr English Medium & NMC Rules",
    badge: "MBBS Guide",
    flag: "🇺🇿",
    link: "/blog/complete-guide-mbbs-in-uzbekistan-2026",
    level: "MBBS/MD",
    meta: "uzbekistan mbbs guide fees samarkand tashkent nmc direct admissions",
  },
  {
    id: "blog-mongolia",
    type: "blog",
    title: "MBBS in Mongolia: Emerging Medical Hub for Indian Students",
    subtitle: "Mongolian National University & Ikh Zasag • Low Fees & NMC Alignment",
    badge: "MBBS Guide",
    flag: "🇲🇳",
    link: "/blog/mbbs-in-mongolia-guide",
    level: "MBBS/MD",
    meta: "mongolia mbbs admission ulaanbaatar fees mongolian national ikh zasag",
  },
  {
    id: "blog-philippines",
    type: "blog",
    title: "Doctor of Medicine (MD) in Philippines: US-Format Curriculum",
    subtitle: "AMA School of Medicine • USMLE High Pass Rate & English Hospitals",
    badge: "MBBS Guide",
    flag: "🇵🇭",
    link: "/blog/mbbs-in-philippines-guide",
    level: "MBBS/MD",
    meta: "philippines md mbbs ama school of medicine usmle manila fees",
  },
  {
    id: "blog-nmc",
    type: "blog",
    title: "NMC 2021 Gazette & FMGL Regulations Explained",
    subtitle: "54 Months Academic + 12 Months Internship • NExT Exam Criteria",
    badge: "Regulations",
    flag: "📜",
    link: "/blog/nmc-guidelines-fmgl-regulations",
    level: "MBBS/MD",
    meta: "nmc gazette fmgl regulations next exam license abroad india rules",
  },
  {
    id: "blog-pg-residency",
    type: "blog",
    title: "Postgraduate Medical Residency & Clinical Specializations Abroad",
    subtitle: "MD / MS Clinical Residency in General Surgery, Cardiology & Pediatrics",
    badge: "PG Residency",
    flag: "🎓",
    link: "/blog/postgraduate-medical-residency-abroad-guide",
    level: "Postgraduate",
    meta: "postgraduate pg medical residency ms md surgery cardiology specializations abroad",
  },
  {
    id: "blog-usmle",
    type: "blog",
    title: "USMLE Step 1 & Step 2 Preparation for International Medical Graduates",
    subtitle: "Clinical Rotations, Residency Matching & US Clinical Experience",
    badge: "USMLE Guide",
    flag: "🏥",
    link: "/blog/usmle-preparation-guide-philippines",
    level: "Postgraduate",
    meta: "usmle step 1 step 2 pg residency united states international medical graduates",
  },
];

export default function CourseSearch() {
  const router = useRouter();
  const [hierarchy, setHierarchy] = useState<HierarchyCountry[]>([]);
  const [studyLevel, setStudyLevel] = useState<"MBBS/MD" | "Postgraduate">("MBBS/MD");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"All" | "Courses" | "Universities" | "Destinations" | "Blogs">("All");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Country destinations slider & university preview state
  const [currentSlide, setCurrentSlide] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);

  // Mouse & Touch Drag-to-slide state
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [hasDragged, setHasDragged] = useState(false);
  const touchStartXRef = useRef(0);
  const touchStartYRef = useRef(0);
  const touchActiveRef = useRef(false);
  const touchDirectionRef = useRef<"none" | "horizontal" | "vertical">("none");

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setVisibleCount(1);
      } else if (window.innerWidth < 1024) {
        setVisibleCount(2);
      } else {
        setVisibleCount(3);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const displayCountries = useMemo(() => {
    return hierarchy.length > 0 ? hierarchy : FALLBACK_COUNTRIES;
  }, [hierarchy]);

  const maxSlide = Math.max(0, displayCountries.length - visibleCount);

  // Auto-correct slide boundary
  useEffect(() => {
    if (currentSlide > maxSlide) {
      setCurrentSlide(maxSlide);
    }
  }, [currentSlide, maxSlide]);

  const prevSlide = () => {
    setHoveredCountry(null);
    setCurrentSlide((prev) => (prev <= 0 ? maxSlide : prev - 1));
  };

  const nextSlide = () => {
    setHoveredCountry(null);
    setCurrentSlide((prev) => (prev >= maxSlide ? 0 : prev + 1));
  };

  // Mouse Drag Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    // Don't start mouse drag when clicking links or buttons
    if ((e.target as HTMLElement).closest("a, button")) return;
    setIsDragging(true);
    setDragStartX(e.clientX);
    setDragOffset(0);
    setHasDragged(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const diff = e.clientX - dragStartX;
    setDragOffset(diff);
    if (Math.abs(diff) > 8) {
      setHasDragged(true);
    }
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    const threshold = 40;
    if (dragOffset < -threshold) {
      nextSlide();
    } else if (dragOffset > threshold) {
      prevSlide();
    }
    setDragOffset(0);
    setTimeout(() => {
      setHasDragged(false);
    }, 100);
  };

  const handleMouseLeave = () => {
    if (isDragging) {
      handleMouseUp();
    }
  };

  // Touch Handlers for Mobile (distinguishes tap vs vertical scroll vs horizontal swipe)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchActiveRef.current = true;
    touchDirectionRef.current = "none";
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    setDragOffset(0);
    setHasDragged(false);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchActiveRef.current || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - touchStartXRef.current;
    const dy = e.touches[0].clientY - touchStartYRef.current;

    if (touchDirectionRef.current === "none") {
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) {
        touchDirectionRef.current = "horizontal";
        setIsDragging(true);
        setHasDragged(true);
      } else if (Math.abs(dy) > 12) {
        touchDirectionRef.current = "vertical";
        return;
      } else {
        return;
      }
    }

    if (touchDirectionRef.current === "horizontal") {
      setDragOffset(dx);
    }
  };

  const handleTouchEnd = () => {
    if (!touchActiveRef.current) return;
    touchActiveRef.current = false;

    if (touchDirectionRef.current === "horizontal") {
      setIsDragging(false);
      const threshold = 40;
      if (dragOffset < -threshold) {
        nextSlide();
      } else if (dragOffset > threshold) {
        prevSlide();
      }
      setDragOffset(0);
      setTimeout(() => {
        setHasDragged(false);
      }, 120);
    }
    touchDirectionRef.current = "none";
  };

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("/api/courses");
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.hierarchy) && data.hierarchy.length > 0) {
            setHierarchy(data.hierarchy);
          }
        }
      } catch (err) {
        console.error("Failed to load course hierarchy:", err);
      }
    }
    loadData();
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Comprehensive Search Index: Countries, Universities, Courses, and Blogs
  const allSearchItems = useMemo<SearchResultItem[]>(() => {
    const items: SearchResultItem[] = [];
    const sourceData = hierarchy.length > 0 ? hierarchy : FALLBACK_COUNTRIES;
    const seenUnis = new Set<string>();

    sourceData.forEach((c) => {
      const cleanSlug = c.slug
        ? c.slug.startsWith("/")
          ? c.slug
          : `/${c.slug}`
        : `/mbbs-in-${c.country.toLowerCase()}`;

      // 1. Country Destination (MBBS / MD variant)
      items.push({
        id: `country-mbbs-${c.country}`,
        type: "country",
        title: `MBBS in ${c.country}`,
        subtitle: `${c.tag || "NMC & WHO Recognized"} • ${c.universities.length} Medical Universities`,
        badge: "Country Guide",
        flag: c.flag || "🌐",
        link: cleanSlug,
        tuition: c.startingFee,
        level: "MBBS/MD",
        meta: `${c.country} ${c.slug} MBBS abroad medical guide direct admissions fees`,
      });

      // 1b. Country Destination (Postgraduate variant)
      items.push({
        id: `country-pg-${c.country}`,
        type: "country",
        title: `Postgraduate (MD/MS) in ${c.country}`,
        subtitle: `Clinical Residency & Super-specialties • ${c.universities.length} Teaching Hospitals`,
        badge: "Residency Guide",
        flag: c.flag || "🌐",
        link: `${cleanSlug}#universities`,
        tuition: "From ₹3.1 Lakh/yr",
        level: "Postgraduate",
        meta: `${c.country} ${c.slug} postgraduate residency md ms fellowship surgical training abroad`,
      });

      // 2. Universities in this country
      c.universities.forEach((u) => {
        const uniKey = `${u.name}-${c.country}`.toLowerCase();
        if (!seenUnis.has(uniKey)) {
          seenUnis.add(uniKey);

          const totalCourses = u.courses ? u.courses.length : 0;
          items.push({
            id: `uni-${u._id || u.name}`,
            type: "university",
            title: u.name,
            subtitle: `${u.city}, ${c.country} • ${totalCourses > 0 ? `${totalCourses} Programs` : "Government Medical College"}`,
            badge: "University",
            flag: c.flag || "🌐",
            link: getUniversityHref(u),
            level: "All",
            meta: `${u.name} ${u.city} ${c.country} campus university college institute`,
          });
        }

        // 3. Courses offered by this university
        (u.courses || []).forEach((course) => {
          const isPG =
            course.level === "Postgraduate" ||
            course.name.toLowerCase().includes("residency") ||
            course.name.toLowerCase().includes("fellowship") ||
            (course.name.toLowerCase().includes("clinical") && !course.name.toLowerCase().includes("mbbs"));

          items.push({
            id: `course-${course._id || course.name}-${u._id}`,
            type: "course",
            title: course.name,
            subtitle: `${u.name} • ${u.city}, ${c.country}`,
            badge: isPG ? "Postgraduate" : "MBBS / MD",
            flag: c.flag || "🌐",
            link: `${cleanSlug}#universities`,
            tuition: course.tuitionFeePerYear,
            level: isPG ? "Postgraduate" : "MBBS/MD",
            meta: `${course.name} ${course.degree || ""} ${u.name} ${u.city} ${c.country} ${course.duration} ${course.tuitionFeePerYear}`,
          });
        });
      });
    });

    // 4. Blogs & Guides
    STATIC_BLOG_ITEMS.forEach((b) => items.push(b));

    return items;
  }, [hierarchy]);

  // Filtered search results responsive to search query, study level, and category tab
  const filteredSearchResults = useMemo(() => {
    let baseList = allSearchItems;

    // Filter by category tab if selected
    if (selectedCategory === "Courses") {
      baseList = baseList.filter((item) => item.type === "course");
    } else if (selectedCategory === "Universities") {
      baseList = baseList.filter((item) => item.type === "university");
    } else if (selectedCategory === "Destinations") {
      baseList = baseList.filter((item) => item.type === "country");
    } else if (selectedCategory === "Blogs") {
      baseList = baseList.filter((item) => item.type === "blog");
    }

    if (!searchQuery.trim()) {
      // Default initial recommendations based on active studyLevel toggle
      return baseList
        .filter((item) => item.level === studyLevel || item.level === "All")
        .slice(0, 7);
    }

    const q = searchQuery.toLowerCase().trim();

    const matches = baseList.filter((item) => {
      const matchText =
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        (item.meta && item.meta.toLowerCase().includes(q));

      const matchLevel =
        item.level === "All" ||
        item.level === studyLevel ||
        (selectedCategory !== "All" && item.type === "university");

      return matchText && matchLevel;
    });

    // Smart priority sorting:
    // 1. Starts with query in title
    // 2. Matches active studyLevel
    // 3. Type priority: country (4) > university (3) > course (2) > blog (1)
    return matches
      .sort((a, b) => {
        const aExact = a.title.toLowerCase().startsWith(q) ? 1 : 0;
        const bExact = b.title.toLowerCase().startsWith(q) ? 1 : 0;
        if (aExact !== bExact) return bExact - aExact;

        const aLevel = a.level === studyLevel ? 1 : 0;
        const bLevel = b.level === studyLevel ? 1 : 0;
        if (aLevel !== bLevel) return bLevel - aLevel;

        const priority = { country: 4, university: 3, course: 2, blog: 1 };
        return priority[b.type] - priority[a.type];
      })
      .slice(0, 8);
  }, [allSearchItems, searchQuery, studyLevel, selectedCategory]);

  // Submit search -> Navigate directly to the best matching page / university / course!
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      const target = document.getElementById("destinations");
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }

    if (filteredSearchResults.length > 0) {
      const topMatch = filteredSearchResults[0];
      setIsDropdownOpen(false);
      router.push(topMatch.link);
    } else {
      // Direct country fallback
      const q = searchQuery.toLowerCase().trim();
      const countryMatch = displayCountries.find(
        (c) =>
          c.country.toLowerCase().includes(q) ||
          (c.slug && c.slug.toLowerCase().includes(q))
      );
      if (countryMatch) {
        setIsDropdownOpen(false);
        const slug = countryMatch.slug.startsWith("/")
          ? countryMatch.slug
          : `/${countryMatch.slug}`;
        router.push(slug);
      } else {
        const target = document.getElementById("destinations");
        if (target) {
          target.scrollIntoView({ behavior: "smooth" });
        }
      }
    }
  };

  return (
    <>
      {/* ========================================================
          1. EXACT OXFORD SEARCH BANNER (WHITE OUTER SECTION, ORIGINAL CARD)
          ======================================================== */}
      <section id="search" className="bg-white text-white py-8 sm:py-14 border-t border-slate-200">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 md:px-10">
          <div className="bg-[#002147] border border-white/10 rounded-[4px] p-4 sm:p-8 lg:p-10 shadow-2xl relative">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6 lg:gap-10">
              {/* Left Headline: Tiempos Headline Light (300) */}
              <div className="max-w-xl min-w-0">
                <h2 className="heading-tiempos-h2 font-tiempos">
                  Start your medical journey; search our courses now.
                </h2>
              </div>

              {/* Right Controls: Radios + Search Input & Cyan Button */}
              <div ref={dropdownRef} className="flex flex-col space-y-3 sm:space-y-3.5 w-full min-w-0 lg:w-auto relative">
                {/* Radio Selector (MBBS Only) */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:gap-x-7 text-white text-xs sm:text-[15px] font-medium font-dm-sans">
                  <label
                    onClick={() => setStudyLevel("MBBS/MD")}
                    className="flex items-center space-x-2 sm:space-x-2.5 cursor-pointer group select-none"
                  >
                    <span className="w-4 h-4 rounded-full flex items-center justify-center transition-all shrink-0 border-2 border-[#00c0f3] bg-transparent">
                      <span className="w-2 h-2 rounded-full bg-[#00c0f3]" />
                    </span>
                    <span className="text-white font-semibold">MBBS</span>
                  </label>
                </div>

                {/* Search Form: White Input + Bright Cyan Button */}
                <form
                  onSubmit={handleSearchSubmit}
                  className="flex items-center w-full max-w-full sm:w-[420px] lg:w-[450px] shadow-lg relative rounded-[4px] overflow-hidden"
                >
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setIsDropdownOpen(true);
                    }}
                    onFocus={() => setIsDropdownOpen(true)}
                    placeholder="Search courses, universities, countries..."
                    className="min-w-0 flex-1 w-full bg-white text-slate-900 placeholder:text-slate-400 font-sans text-xs sm:text-[15px] px-3 sm:px-4 py-2.5 sm:py-3 rounded-l-[4px] focus:outline-none border-0 h-11 sm:h-12"
                  />

                  <button
                    type="submit"
                    className="bg-[#00c0f3] hover:bg-[#00a8d6] text-[#002147] font-bold text-xs sm:text-[15px] px-3.5 sm:px-6 rounded-r-[4px] transition-colors flex items-center space-x-1 sm:space-x-1.5 cursor-pointer shrink-0 font-dm-sans h-11 sm:h-12"
                  >
                    <span>Search</span>
                    <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#002147] stroke-[2.5]" />
                  </button>
                </form>

                {/* Instant Search Results Dropdown Overlay */}
                {isDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-[#001733] border border-cyan-400/30 rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 w-full sm:w-[480px] max-w-full">
                    {/* Category Filter Tabs */}
                    <div className="p-2 bg-[#001124] border-b border-white/10 flex items-center justify-between text-xs text-slate-400">
                      <div className="flex items-center space-x-1 overflow-x-auto scrollbar-none py-0.5">
                        {(["All", "Courses", "Universities", "Destinations", "Blogs"] as const).map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setSelectedCategory(cat)}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer shrink-0 ${
                              selectedCategory === cat
                                ? "bg-[#00c0f3] text-[#002147]"
                                : "text-slate-300 hover:bg-white/10 hover:text-white"
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsDropdownOpen(false)}
                        className="text-slate-400 hover:text-white p-1 cursor-pointer shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Results Count / Header */}
                    <div className="px-3 py-1.5 bg-[#001b3a] border-b border-white/5 flex items-center justify-between text-[11px] text-cyan-300 font-medium">
                      <span>
                        {searchQuery
                          ? `Results for "${searchQuery}" (${filteredSearchResults.length})`
                          : `Popular ${studyLevel} Programs & Guides`}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Showing {studyLevel} filter
                      </span>
                    </div>

                    {/* Results List */}
                    <div className="max-h-80 overflow-y-auto divide-y divide-white/5">
                      {filteredSearchResults.length === 0 ? (
                        <div className="p-5 text-center text-xs text-slate-400">
                          No matches found for &quot;{searchQuery}&quot;. Try searching &quot;Uzbekistan&quot;, &quot;Samarkand&quot;, &quot;General Medicine&quot;, or &quot;Residency&quot;.
                        </div>
                      ) : (
                        filteredSearchResults.map((item) => (
                          <Link
                            key={item.id}
                            href={item.link}
                            onClick={() => {
                              setIsDropdownOpen(false);
                              setSearchQuery(item.title);
                            }}
                            className="p-3 hover:bg-[#002147] transition-colors block text-left group cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="text-base shrink-0">{item.flag}</span>
                                <span className="text-xs sm:text-sm font-bold text-white group-hover:text-[#00c0f3] transition-colors truncate">
                                  {item.title}
                                </span>
                              </div>

                              {/* Category Badge */}
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                                  item.type === "country"
                                    ? "bg-amber-500/20 text-amber-300 border border-amber-400/30"
                                    : item.type === "university"
                                    ? "bg-sky-500/20 text-sky-300 border border-sky-400/30"
                                    : item.type === "blog"
                                    ? "bg-purple-500/20 text-purple-300 border border-purple-400/30"
                                    : "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                                }`}
                              >
                                {item.badge}
                              </span>
                            </div>

                            <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1 pl-6">
                              <span className="truncate">{item.subtitle}</span>
                              <span className="text-cyan-300 font-semibold group-hover:translate-x-0.5 transition-transform shrink-0 flex items-center gap-1">
                                {item.type === "country"
                                  ? "View Country Guide"
                                  : item.type === "university"
                                  ? "Explore Campus"
                                  : item.type === "blog"
                                  ? "Read Article"
                                  : "View Details"}
                                <ArrowRight className="w-3 h-3" />
                              </span>
                            </div>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          2. DYNAMIC COUNTRY DESTINATIONS SLIDER (MATCHING THIRD IMAGE)
          ======================================================== */}
      <section id="destinations" className="bg-[#002147] text-white py-12 sm:py-16 border-t border-b border-white/15">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-8 border-b border-white/20 pb-3 sm:pb-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00c0f3] animate-pulse" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#00c0f3] font-dm-sans">
                  Accredited MBBS Destinations
                </span>
              </div>
              <h2 className="heading-tiempos-h2 font-tiempos">
                Top Destinations &amp; Partner Universities
              </h2>
              <p className="text-xs sm:text-sm text-slate-200 mt-1 font-dm-sans">
                Drag with cursor or hover any country card to explore recognized medical universities
              </p>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
              <a
                href="#universities"
                className="nav-link-dm-sans animated-underline flex items-center space-x-1 text-xs font-semibold text-cyan-300 hover:text-white"
              >
                <span style={{ color: "white" }}>Explore all destinations</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1 inline" />
              </a>

              {/* Slider Navigation Arrows */}
              <div className="flex items-center space-x-1.5 shrink-0">
                <button
                  type="button"
                  onClick={prevSlide}
                  disabled={displayCountries.length <= visibleCount}
                  className="w-9 h-9 rounded-full border border-white/25 bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-all active:scale-95 cursor-pointer shadow-2xs disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label="Previous destination"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  disabled={displayCountries.length <= visibleCount}
                  className="w-9 h-9 rounded-full bg-[#00c0f3] text-[#002147] flex items-center justify-center hover:bg-[#00a8d6] transition-all active:scale-95 shadow-xs cursor-pointer font-bold disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label="Next destination"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Slider Viewport with Grab Cursor (Mouse & Touch Drag) */}
          <div
            className={`overflow-hidden w-full relative ${
              isDragging ? "cursor-grabbing" : "cursor-grab"
            }`}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseLeave}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div
              className={`flex -mx-2.5 ${
                isDragging ? "" : "transition-transform duration-500 ease-out"
              }`}
              style={{
                transform: `translateX(calc(-${currentSlide * (100 / visibleCount)}% + ${dragOffset}px))`,
              }}
            >
              {displayCountries.map((c) => {
                const coverImg =
                  c.heroBgImage ||
                  COUNTRY_IMAGE_FALLBACKS[c.country] ||
                  DEFAULT_COVER;
                const isHovered = hoveredCountry === (c.slug || c.country);

                const cardTitle =
                  studyLevel === "MBBS/MD"
                    ? `MBBS in ${c.country}`
                    : `Postgraduate in ${c.country}`;

                const cardFee =
                  studyLevel === "MBBS/MD"
                    ? c.startingFee || "From ₹2.65 Lakh/yr"
                    : "From ₹3.1 Lakh/yr";

                const cardTag =
                  studyLevel === "MBBS/MD"
                    ? c.tag || "NMC & WHO Recognized"
                    : "Clinical Residency & MS/MD";

                return (
                  <div
                    key={c.slug || c.country}
                    className="px-2.5 shrink-0"
                    style={{
                      width: `${100 / visibleCount}%`,
                    }}
                  >
                    <div
                      onPointerEnter={(e) => {
                        if (e.pointerType === "mouse" && !isDragging) {
                          setHoveredCountry(c.slug || c.country);
                        }
                      }}
                      onPointerLeave={(e) => {
                        if (e.pointerType === "mouse") {
                          setHoveredCountry(null);
                        }
                      }}
                      onClick={() => {
                        if (hasDragged) return;
                        setHoveredCountry((prev) =>
                          prev === (c.slug || c.country) ? null : c.slug || c.country
                        );
                      }}
                      className="group relative h-[410px] sm:h-[430px] rounded-xl overflow-hidden bg-[#002147] border border-white/15 hover:border-cyan-300/60 shadow-xl shadow-[#002147]/50 hover:shadow-[#002147]/80 transition-all duration-300 flex flex-col justify-between cursor-pointer"
                    >
                      {/* Top Vibrant Cover Image */}
                      <div className="relative h-[235px] sm:h-[250px] w-full overflow-hidden bg-slate-800 shrink-0">
                        <Image
                          src={coverImg}
                          alt={cardTitle}
                          fill
                          loading="lazy"
                          decoding="async"
                          placeholder="blur"
                          blurDataURL={IMAGE_BLUR_DATA_URL}
                          draggable={false}
                          className="object-cover group-hover:scale-105 transition-transform duration-700 pointer-events-none"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />

                        {/* Gentle bottom fade to blend with card surface */}
                        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#002147] to-transparent z-5" />

                        {/* Top Floating Badges */}
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#002147]/90 backdrop-blur-md border border-white/20 text-xs font-bold text-white shadow-sm">
                            <span className="text-sm">{c.flag || "🌐"}</span>
                            <span>{c.country}</span>
                          </span>

                          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#00c0f3] text-[#002147] text-xs font-bold shadow-sm">
                            {cardFee}
                          </span>
                        </div>
                      </div>

                      {/* Bottom Card Information */}
                      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between bg-[#002147]">
                        <div>
                          <span className="text-[10px] sm:text-[11px] font-bold tracking-wider uppercase text-[#38bdf8] block mb-1 font-dm-sans">
                            {cardTag}
                          </span>
                          <h3
                            className="text-xl sm:text-[23px] font-semibold text-white group-hover:text-cyan-200 transition-colors leading-tight"
                            style={{ fontFamily: '"Newsreader", serif' }}
                          >
                            {cardTitle}
                          </h3>
                        </div>

                        <div className="mt-3 pt-3 border-t border-white/15 flex items-center justify-between text-xs text-slate-200">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-100">
                            <Building2 className="w-3.5 h-3.5 text-cyan-300" />
                            {c.universities ? c.universities.length : 0} Universities
                          </span>
                          <span className="inline-flex items-center gap-1 font-bold text-[#38bdf8] group-hover:translate-x-0.5 transition-transform">
                            <span>View universities</span>
                            <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>

                      {/* ========================================================
                          HOVER / TAP REVEAL OVERLAY (LIGHTER SLATE GLASSMORPHISM)
                          ======================================================== */}
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className={`absolute inset-0 z-30 bg-[#002147]/98 backdrop-blur-md border-2 border-cyan-400/50 p-5 rounded-xl flex flex-col justify-between transition-all duration-300 shadow-2xl shadow-[#002147]/60 ${
                          isHovered && !isDragging
                            ? "opacity-100 pointer-events-auto"
                            : "opacity-0 pointer-events-none"
                        }`}
                      >
                        {/* Overlay Header */}
                        <div className="border-b border-white/15 pb-3">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-xl shrink-0">{c.flag || "🌐"}</span>
                              <h4 className="font-bold text-white text-base truncate">
                                {c.country} Universities
                              </h4>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-500/25 text-cyan-200 border border-cyan-400/40">
                                {c.universities ? c.universities.length : 0} Listed
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setHoveredCountry(null);
                                }}
                                aria-label="Close universities list"
                                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <p className="text-[11px] text-slate-300 mt-1 font-dm-sans">
                            {studyLevel === "MBBS/MD"
                              ? "NMC & WHO Recognized Medical Programs"
                              : "Hospital Clinical Residency & Fellowships"}
                          </p>
                        </div>

                        {/* Overlay Middle: Scrollable Universities List */}
                        <div className="flex-1 my-3 overflow-y-auto max-h-[220px] pr-1.5 space-y-2 scrollbar-thin">
                          {c.universities && c.universities.length > 0 ? (
                            c.universities.map((uni, uIdx) => (
                              <Link
                                key={uni._id || uIdx}
                                href={getUniversityHref(uni)}
                                onClick={(e) => {
                                  if (hasDragged) {
                                    e.preventDefault();
                                    return;
                                  }
                                  e.stopPropagation();
                                }}
                                className="block p-2.5 rounded-lg bg-white/10 hover:bg-cyan-500/20 border border-white/15 hover:border-cyan-400/50 transition-all text-left group/uni shadow-xs"
                              >
                                <div className="flex items-start justify-between gap-1.5">
                                  <span className="text-xs font-bold text-white group-hover/uni:text-cyan-200 line-clamp-1">
                                    {uni.name}
                                  </span>
                                  <ExternalLink className="w-3.5 h-3.5 text-slate-300 group-hover/uni:text-cyan-300 shrink-0 mt-0.5" />
                                </div>
                                <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-300">
                                  <span className="inline-flex items-center gap-1 font-medium text-slate-200">
                                    <MapPin className="w-3 h-3 text-cyan-300" />
                                    {uni.city}
                                  </span>
                                  {uni.courses && uni.courses.length > 0 && (
                                    <span className="text-cyan-200 font-semibold text-[10px]">
                                      • {uni.courses.length} {uni.courses.length === 1 ? "Program" : "Programs"}
                                    </span>
                                  )}
                                </div>
                              </Link>
                            ))
                          ) : (
                            <div className="h-full flex flex-col items-center justify-center p-4 text-center text-xs text-slate-300">
                              <Building2 className="w-6 h-6 text-slate-400 mb-1" />
                              <span>Admissions opening soon for {c.country}</span>
                            </div>
                          )}
                        </div>

                        {/* Overlay Footer: Explore Full Country Page CTA */}
                        <div className="pt-2 border-t border-white/15 shrink-0">
                          <Link
                            href={c.slug ? (c.slug.startsWith("/") ? c.slug : `/${c.slug}`) : `/mbbs-in-${c.country.toLowerCase()}`}
                            onClick={(e) => {
                              if (hasDragged) {
                                e.preventDefault();
                                return;
                              }
                              e.stopPropagation();
                            }}
                            className="w-full py-2 px-3 rounded-lg bg-[#00c0f3] hover:bg-[#00a8d6] text-[#002147] font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors shadow-xs"
                          >
                            <span>Explore {c.country} Full Guide</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Dots Indicator */}
          {displayCountries.length > visibleCount && (
            <div className="flex justify-center items-center space-x-1.5 mt-6">
              {Array.from({ length: maxSlide + 1 }).map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setCurrentSlide(index)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    currentSlide === index ? "w-6 bg-[#00c0f3]" : "w-2 bg-white/30 hover:bg-white/50"
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
