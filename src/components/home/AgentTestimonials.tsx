"use client";

import { useState, useEffect, useRef } from "react";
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
  ShieldCheck,
  Building2,
  Award,
} from "lucide-react";
import { TestimonialItem } from "./StudentTestimonials";

interface AgentTestimonialsProps {
  title?: string;
  items?: TestimonialItem[];
}

export const DEFAULT_AGENT_TESTIMONIALS: TestimonialItem[] = [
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
      "Rare Education sets the benchmark for transparency in medical admissions abroad. Direct university fee deposits, prompt telex invitation codes, and round-the-clock student assistance make them our preferred choice.",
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
];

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

// Helper: Extract YouTube embed URL
function getEmbedUrl(url: string): string | null {
  if (!url) return null;
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/
  );
  if (ytMatch && ytMatch[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0&modestbranding=1`;
  }
  const vimeoMatch = url.match(/vimeo\.com\/([0-9]+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`;
  }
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

export default function AgentTestimonials({
  title = "What Our Education Partners & Agents Say",
  items,
}: AgentTestimonialsProps) {
  const agentItems =
    items && items.length > 0
      ? items
      : DEFAULT_AGENT_TESTIMONIALS;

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

  const maxIndex = Math.max(0, agentItems.length - visibleCount);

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

  // Touch Handlers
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
        name: item.name || item.title || "Agent Testimonial",
        title: item.title || "Rare Education Channel Partner",
        role: item.category || "Authorized Education Partner",
        link: item.link && item.link.startsWith("http") ? item.link : undefined,
      });
    }
  };

  return (
    <>
      <section
        id="agent-testimonials"
        className="bg-[#F5F5F7] py-12 sm:py-16 border-b border-slate-200 relative"
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8 border-b border-slate-200 pb-4">
            <div>
              <div className="flex items-center space-x-2 mb-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 font-dm-sans flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-blue-600 inline" />
                  <span>B2B Channel Partners &amp; Educational Consultants</span>
                </span>
              </div>
              <h2 className="heading-tiempos-h2-dark font-tiempos max-w-2xl text-2xl sm:text-3xl text-slate-900">
                {title}
              </h2>
              <p className="text-xs text-slate-500 mt-1 font-dm-sans">
                Trusted by 500+ overseas education consultants, regional admission directors, and counseling desks across India
              </p>
            </div>

            {/* Slider Navigation Arrows */}
            <div className="flex items-center space-x-1.5 shrink-0">
              <button
                type="button"
                onClick={prevSlide}
                disabled={agentItems.length <= visibleCount}
                aria-label="Previous agent reviews"
                className="w-9 h-9 rounded-full border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-[#002147] hover:text-white hover:border-[#002147] transition-colors cursor-pointer shadow-2xs disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                disabled={agentItems.length <= visibleCount}
                aria-label="Next agent reviews"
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
              {agentItems.map((item, index) => {
                const partnerName = item.name || "Authorized Education Partner";
                const consultancy = item.title || "Overseas Education Consultancy";
                const role = item.category || "Authorized Channel Partner";
                const location = item.tag || "India";
                const hasVideo = Boolean(
                  item.videoUrl || (item.link && item.link.startsWith("http"))
                );
                const ytThumb = getYouTubeThumbnail(item.videoUrl || item.link);
                const thumbnailImage =
                  ytThumb ||
                  item.image ||
                  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800";

                return (
                  <div
                    key={item._id || index}
                    className="px-3 shrink-0"
                    style={{ width: `${100 / visibleCount}%` }}
                  >
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between h-full group hover:border-blue-500/50 relative">
                      {/* Top 16:9 Video Banner */}
                      <div
                        onClick={() => hasVideo && handleOpenVideo(item)}
                        className="relative w-full aspect-video bg-slate-900 overflow-hidden cursor-pointer"
                      >
                        <Image
                          src={thumbnailImage}
                          alt={partnerName}
                          fill
                          loading="lazy"
                          decoding="async"
                          placeholder="blur"
                          blurDataURL={IMAGE_BLUR_DATA_URL}
                          draggable={false}
                          sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100 pointer-events-none"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-black/30" />

                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="relative group/play">
                            <span className="absolute -inset-2 rounded-full bg-blue-600/40 animate-ping pointer-events-none" />
                            <div className="relative w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xl group-hover/play:scale-110 group-hover/play:bg-blue-500 transition-all">
                              <Play className="w-5 h-5 fill-white text-white ml-0.5" />
                            </div>
                          </div>
                        </div>

                        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-white text-[11px] pointer-events-none">
                          <span className="font-semibold drop-shadow-xs flex items-center space-x-1">
                            <span className="text-amber-400 font-bold">★ 5.0</span>
                            <span className="text-white/80">• {location}</span>
                          </span>
                          <span className="text-[10px] bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded text-white/90">
                            ▶ Watch Video
                          </span>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 flex flex-col justify-between flex-1">
                        <div>
                          <div className="relative mb-4">
                            <Quote className="w-6 h-6 text-[#002147]/12 absolute -top-2 -left-1 pointer-events-none" />
                            <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed italic relative z-10 pl-5 line-clamp-3">
                              &ldquo;{item.description}&rdquo;
                            </p>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-slate-100 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="min-w-0">
                              <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate group-hover:text-blue-700 transition-colors">
                                {partnerName}
                              </h4>
                              <p className="text-[11px] text-slate-500 truncate">
                                {role} • {location}
                              </p>
                            </div>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 bg-blue-50 text-blue-800 border-blue-200">
                              {item.badge || "5.0 ★ Authorized Partner"}
                            </span>
                          </div>

                          <div className="pt-1">
                            <button
                              type="button"
                              onClick={() => handleOpenVideo(item)}
                              className="w-full py-2.5 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200/80 font-bold text-[11px] flex items-center justify-center space-x-1.5 shadow-2xs hover:shadow-xs transition-all cursor-pointer group/btn"
                            >
                              <Play className="w-3.5 h-3.5 fill-blue-700 text-blue-700" />
                              <span>Watch Partner Video</span>
                            </button>
                          </div>
                        </div>
                      </div>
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
                      ? "w-6 bg-blue-700"
                      : "w-2 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Video Player Modal */}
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
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
                  <span className="text-[10px] uppercase font-bold text-blue-400 tracking-wider">
                    Authorized Education Partner Video Review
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
                    title="Open Video Link"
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
                    title={`${activeVideo.name} Partner Review`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                )
              ) : (
                <div className="p-8 text-center text-white space-y-4">
                  <Video className="w-12 h-12 text-blue-400 mx-auto" />
                  <div>
                    <h4 className="text-base font-bold">Watch Video on External Platform</h4>
                    <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                      Click the button below to view the full partner review and agency interview.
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
                <ShieldCheck className="w-4 h-4 text-blue-400" />
                <span>Authorized Government Medical Contractor • B2B Partnership Desk</span>
              </span>
              <a
                href="#contact"
                onClick={() => setActiveVideo(null)}
                className="text-cyan-400 hover:text-cyan-300 font-bold hover:underline"
              >
                Become an Authorized Partner &rarr;
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
