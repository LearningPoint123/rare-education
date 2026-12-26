"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import { IMAGE_BLUR_DATA_URL } from "@/lib/imagePlaceholder";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Star,
  Quote,
  CheckCircle2,
  Play,
  Video,
  ExternalLink,
  X,
  Users,
  GraduationCap,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

export interface TestimonialItem {
  _id?: string;
  name?: string;
  title?: string;
  description: string;
  image: string;
  category?: string;
  tag?: string;
  badge?: string;
  badgeBg?: string;
  link?: string;
  videoUrl?: string;
  testimonialType?: "student" | "agent";
}

interface StudentTestimonialsProps {
  title?: string;
  linkText?: string;
  linkHref?: string;
  items?: TestimonialItem[];
}

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  // 1. Student and Parent Testimonials (Authentic Rare Education Experiences)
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
];

// Helper: Extract YouTube embed URL
function getEmbedUrl(url: string): string | null {
  if (!url) return null;
  // YouTube watch?v= or youtu.be/ or shorts/
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/
  );
  if (ytMatch && ytMatch[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0&modestbranding=1`;
  }
  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/([0-9]+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`;
  }
  // Direct MP4 / WebM or relative upload
  if (
    url.includes(".mp4") ||
    url.includes(".webm") ||
    url.includes("/video/") ||
    url.startsWith("/uploads/")
  ) {
    return url;
  }
  return null;
}

// Helper: Extract YouTube Thumbnail
function getYouTubeThumbnail(url?: string): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/
  );
  if (match && match[1]) {
    return `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;
  }
  return null;
}

export default function StudentTestimonials({
  title = "Student and Parent Testimonials",
  linkText = "Watch all video testimonials",
  linkHref = "#testimonials",
  items = DEFAULT_TESTIMONIALS,
}: StudentTestimonialsProps) {
  const displayItems = items && items.length > 0 ? items : DEFAULT_TESTIMONIALS;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(4);
  const [isHovered, setIsHovered] = useState(false);

  // Video Player Modal State
  const [activeVideo, setActiveVideo] = useState<{
    url: string;
    name: string;
    title: string;
    role: string;
    link?: string;
  } | null>(null);

  // Mouse & Touch Drag-to-slide state
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [hasDragged, setHasDragged] = useState(false);

  // Responsive items count detector (4 cards on desktop)
  useEffect(() => {
    const updateVisible = () => {
      if (window.innerWidth < 640) {
        setVisibleCount(1);
      } else if (window.innerWidth < 768) {
        setVisibleCount(2);
      } else if (window.innerWidth < 1024) {
        setVisibleCount(3);
      } else {
        setVisibleCount(4);
      }
    };
    updateVisible();
    window.addEventListener("resize", updateVisible);
    return () => window.removeEventListener("resize", updateVisible);
  }, []);

  const maxIndex = Math.max(0, displayItems.length - visibleCount);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  // Autoplay (7s cycle, paused on hover or when video modal is open)
  useEffect(() => {
    if (isHovered || activeVideo || maxIndex === 0) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 7000);
    return () => clearInterval(interval);
  }, [isHovered, activeVideo, maxIndex]);

  // Close video modal on ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveVideo(null);
    };
    if (activeVideo) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeVideo]);

  // Mouse Drag Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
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

  // Touch Swipe Handlers for Mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    setDragStartX(e.touches[0].clientX);
    setDragOffset(0);
    setHasDragged(false);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const diff = e.touches[0].clientX - dragStartX;
    setDragOffset(diff);
    if (Math.abs(diff) > 8) {
      setHasDragged(true);
    }
  };

  const handleTouchEnd = () => {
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

  const handleOpenVideo = (item: TestimonialItem) => {
    if (hasDragged) return;
    const videoLink = item.videoUrl || item.link;
    if (videoLink && videoLink !== "#testimonials" && videoLink !== "#") {
      setActiveVideo({
        url: videoLink,
        name: item.name || item.title || "Video Testimonial",
        title: item.title || "Rare Education",
        role: item.category || (item.testimonialType === "agent" ? "Authorized Partner" : "Medical Student"),
        link: item.link && item.link.startsWith("http") ? item.link : undefined,
      });
    }
  };

  return (
    <>
      <section id="testimonials" className="bg-[#FFFFFF] py-12 sm:py-16 border-b border-slate-200 relative">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8 border-b border-slate-200 pb-4">
            <div>
              <div className="flex items-center space-x-2 mb-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 font-dm-sans flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-blue-600 inline" />
                  <span>Real MBBS Video Stories</span>
                </span>
              </div>
              <h2 className="heading-tiempos-h2-dark font-tiempos max-w-2xl text-2xl sm:text-3xl text-slate-900">
                {title}
              </h2>
              <p className="text-xs text-slate-500 mt-1 font-dm-sans">
                Watch verified video reviews from Indian MBBS students abroad &amp; their proud parents
              </p>
            </div>

            {/* Slider Navigation Arrows */}
            <div className="flex items-center space-x-1.5 shrink-0">
              <button
                type="button"
                onClick={prevSlide}
                disabled={displayItems.length <= visibleCount}
                aria-label="Previous testimonials"
                className="w-9 h-9 rounded-full border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-[#002147] hover:text-white hover:border-[#002147] transition-colors cursor-pointer shadow-2xs disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                disabled={displayItems.length <= visibleCount}
                aria-label="Next testimonials"
                className="w-9 h-9 rounded-full border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-[#002147] hover:text-white hover:border-[#002147] transition-colors cursor-pointer shadow-2xs disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Slider Carousel Container */}
          <div
            className={`overflow-hidden ${
              isDragging ? "select-none cursor-grabbing" : "cursor-grab"
            }`}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => {
              setIsHovered(false);
              handleMouseLeave();
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div
              className={`flex ${
                isDragging ? "" : "transition-transform duration-500 ease-out"
              }`}
              style={{
                transform: `translateX(calc(-${currentIndex * (100 / visibleCount)}% + ${dragOffset}px))`,
              }}
            >
              {displayItems.map((item, index) => {
                const personName = item.name || item.title || "Medical Student";
                const organization =
                  item.title && item.name
                    ? item.title
                    : item.testimonialType === "agent"
                    ? "Authorized Education Partner Agency"
                    : "Premier Government Medical University";
                const role =
                  item.category ||
                  (item.testimonialType === "agent" ? "Authorized Channel Partner" : "MBBS Student");
                const location = item.tag || "India";
                const hasVideo = Boolean(
                  item.videoUrl ||
                    (item.link &&
                      (item.link.includes("youtube") ||
                        item.link.includes("youtu.be") ||
                        item.link.includes("vimeo") ||
                        item.link.includes(".mp4")))
                );
                const isAgent = item.testimonialType === "agent";
                const thumbnailImage =
                  item.image ||
                  getYouTubeThumbnail(item.videoUrl || item.link) ||
                  "https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=800";

                return (
                  <div
                    key={item._id || index}
                    className="px-3 shrink-0"
                    style={{ width: `${100 / visibleCount}%` }}
                  >
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between h-full group hover:border-[#002147]/40 relative">
                      {hasVideo ? (
                        <>
                          {/* Top Video Preview Thumbnail Banner */}
                          <div
                            onClick={() => handleOpenVideo(item)}
                            className="relative w-full aspect-video bg-slate-900 overflow-hidden cursor-pointer"
                          >
                            <Image
                              src={thumbnailImage}
                              alt={personName}
                              fill
                              loading="lazy"
                              decoding="async"
                              placeholder="blur"
                              blurDataURL={IMAGE_BLUR_DATA_URL}
                              draggable={false}
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                              className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100 pointer-events-none"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-black/30" />

                            {/* Centered Glowing Blue Play Button */}
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="relative group/play">
                                <span className="absolute -inset-2 rounded-full bg-blue-600/40 animate-ping pointer-events-none" />
                                <div className="relative w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xl group-hover/play:scale-110 group-hover/play:bg-[#002147] transition-all">
                                  <Play className="w-5 h-5 fill-white text-white ml-0.5" />
                                </div>
                              </div>
                            </div>

                            {/* Bottom Tag over Thumbnail */}
                            <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-white text-[11px] pointer-events-none">
                              <span className="font-semibold drop-shadow-sm flex items-center space-x-1">
                                <span className="text-amber-400 font-bold">★ 5.0</span>
                                <span className="text-white/80">• {location}</span>
                              </span>
                              <span className="text-[10px] bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded text-white/90">
                                ▶ Watch Video
                              </span>
                            </div>
                          </div>

                          {/* Card Content Below Video */}
                          <div className="p-5 flex flex-col justify-between flex-1">
                            <div>
                              {/* Quote Snippet */}
                              <div className="relative mb-4">
                                <Quote className="w-6 h-6 text-[#002147]/12 absolute -top-2 -left-1 pointer-events-none" />
                                <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed italic relative z-10 pl-5 line-clamp-3">
                                  &ldquo;{item.description}&rdquo;
                                </p>
                              </div>
                            </div>

                            <div className="pt-3 border-t border-slate-100 space-y-3">
                              {/* Details */}
                              <div className="flex items-center justify-between">
                                <div className="min-w-0">
                                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate group-hover:text-[#002147] transition-colors">
                                    {personName}
                                  </h4>
                                  <p className="text-[11px] text-slate-500 truncate">
                                    {role} • {location}
                                  </p>
                                </div>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                                    isAgent
                                      ? "bg-blue-50 text-blue-800 border-blue-200"
                                      : "bg-emerald-50 text-emerald-800 border-emerald-200"
                                  }`}
                                >
                                  {item.badge || (isAgent ? "Partner" : "Verified")}
                                </span>
                              </div>

                              {/* Action Button: Watch Video */}
                              <div className="pt-1">
                                <button
                                  type="button"
                                  onClick={() => handleOpenVideo(item)}
                                  className="w-full py-2.5 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200/80 font-bold text-[11px] flex items-center justify-center space-x-1.5 shadow-2xs hover:shadow-xs transition-all cursor-pointer"
                                >
                                  <Play className="w-3.5 h-3.5 fill-blue-700 text-blue-700" />
                                  <span>Watch Video Testimonial</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </>
                      ) : (
                        /* Content-Only Testimonial Card (Pure Text Review) */
                        <div className="p-6 flex flex-col justify-between h-full">
                          {/* Accent Top Strip */}
                          <div
                            className={`absolute top-0 left-0 right-0 h-1.5 ${
                              isAgent
                                ? "bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500"
                                : "bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-500"
                            }`}
                          />

                          <div>
                            {/* Stars & Badge */}
                            <div className="flex items-center justify-between mb-4 mt-1">
                              <div className="flex items-center space-x-0.5">
                                {[...Array(5)].map((_, i) => (
                                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                ))}
                              </div>
                              <span
                                className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                  isAgent
                                    ? "bg-blue-50 text-blue-800 border-blue-200"
                                    : "bg-emerald-50 text-emerald-800 border-emerald-200"
                                }`}
                              >
                                <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                                <span>{item.badge || (isAgent ? "5.0 ★ Authorized Partner" : "5.0 ★ Verified Student")}</span>
                              </span>
                            </div>

                            {/* Quote Content */}
                            <div className="relative mb-5">
                              <Quote className="w-8 h-8 text-[#002147]/10 absolute -top-3 -left-2 pointer-events-none" />
                              <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed italic relative z-10 font-dm-sans">
                                &ldquo;{item.description}&rdquo;
                              </p>
                            </div>
                          </div>

                          {/* Profile Footer */}
                          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="relative w-11 h-11 rounded-full overflow-hidden shrink-0 border-2 border-slate-200 bg-slate-100">
                                <Image
                                  src={thumbnailImage}
                                  alt={personName}
                                  fill
                                  loading="lazy"
                                  decoding="async"
                                  draggable={false}
                                  sizes="44px"
                                  className="object-cover pointer-events-none"
                                />
                              </div>
                              <div className="min-w-0">
                                <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate group-hover:text-[#002147] transition-colors">
                                  {personName}
                                </h4>
                                <p className="text-[11px] font-semibold text-[#002147] truncate">
                                  {organization}
                                </p>
                                <p className="text-[10px] text-slate-500 truncate">
                                  {role} • {location}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Carousel Pagination Dots */}
          {maxIndex > 0 && (
            <div className="flex items-center justify-center space-x-1.5 mt-8">
              {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    currentIndex === idx
                      ? "w-6 bg-[#002147]"
                      : "w-2 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ========================================================
          VIDEO PLAYER MODAL
          ======================================================== */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="relative w-full max-w-3xl bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-3.5 bg-gradient-to-r from-[#002147] via-[#092c57] to-[#001733] flex items-center justify-between text-white border-b border-white/10">
              <div className="min-w-0 pr-4">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
                  <span className="text-[10px] uppercase font-bold text-blue-300 tracking-wider">
                    Verified Video Testimonial
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-white truncate">
                  {activeVideo.name}
                </h3>
                <p className="text-[11px] text-slate-300 truncate">
                  {activeVideo.title} • {activeVideo.role}
                </p>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                {activeVideo.link && (
                  <a
                    href={activeVideo.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 text-xs font-semibold flex items-center space-x-1"
                    title="Open on YouTube / External Page"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                  aria-label="Close video player"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Video Player Body */}
            <div className="relative w-full aspect-video bg-black flex items-center justify-center">
              {getEmbedUrl(activeVideo.url) ? (
                getEmbedUrl(activeVideo.url)!.endsWith(".mp4") ||
                getEmbedUrl(activeVideo.url)!.endsWith(".webm") ? (
                  <video
                    src={getEmbedUrl(activeVideo.url)!}
                    controls
                    autoPlay
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <iframe
                    src={getEmbedUrl(activeVideo.url)!}
                    title={`${activeVideo.name} Video Testimonial`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                )
              ) : (
                <div className="p-8 text-center text-white space-y-4">
                  <Video className="w-12 h-12 text-blue-400 mx-auto" />
                  <div>
                    <h4 className="text-base font-bold">Watch Testimonial on External Website</h4>
                    <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                      Click the button below to view the official student video interview and testimonials on the external platform.
                    </p>
                  </div>
                  <a
                    href={activeVideo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-lg transition-colors"
                  >
                    <span>Open Video on Website</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              )}
            </div>

            {/* Modal Footer Banner */}
            <div className="px-5 py-3 bg-slate-900 text-slate-400 text-[11px] flex items-center justify-between border-t border-white/5">
              <span className="flex items-center gap-1.5 text-slate-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Authorized Government Contractor Direct Admission Desk</span>
              </span>
              <a
                href="#contact"
                onClick={() => setActiveVideo(null)}
                className="text-cyan-400 hover:text-cyan-300 font-bold hover:underline"
              >
                Apply for MBBS / MD &rarr;
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
