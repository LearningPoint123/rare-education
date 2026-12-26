"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  MapPin,
  Phone,
  Play,
  Quote,
  Search,
  Star,
  Users,
  Video,
  X,
} from "lucide-react";
import type { TestimonialItem } from "@/components/home/StudentTestimonials";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import { formatTelHref } from "@/lib/siteConfig";

interface TestimonialsClientViewProps {
  studentItems: TestimonialItem[];
  agentItems: TestimonialItem[];
  whatsappClean: string;
  contactPhone: string;
}

type FilterTab = "all" | "student" | "agent" | "video";

interface EnrichedTestimonial extends TestimonialItem {
  sourceType: "student" | "agent";
  resolvedVideoUrl: string;
  resolvedThumb: string;
  embedUrl: string | null;
}

function getYouTubeId(url?: string): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/
  );
  return match && match[1] ? match[1] : null;
}

function getEmbedUrl(url: string): string | null {
  if (!url) return null;
  const ytId = getYouTubeId(url);
  if (ytId) {
    return `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1`;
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

function isDirectVideoFile(url: string): boolean {
  return (
    url.includes(".mp4") ||
    url.includes(".webm") ||
    url.includes("/video/") ||
    (url.startsWith("/uploads/") && !url.match(/\.(jpg|jpeg|png|webp|avif)$/i))
  );
}

export default function TestimonialsClientView({
  studentItems,
  agentItems,
  whatsappClean,
  contactPhone,
}: TestimonialsClientViewProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeItem, setActiveItem] = useState<EnrichedTestimonial | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const allItems = useMemo<EnrichedTestimonial[]>(() => {
    const normalize = (
      list: TestimonialItem[],
      sourceType: "student" | "agent"
    ): EnrichedTestimonial[] =>
      list.map((item) => {
        const videoCandidate = item.videoUrl || item.link || "";
        const cleanVideo =
          videoCandidate &&
          videoCandidate !== "#" &&
          videoCandidate !== "#testimonials" &&
          videoCandidate !== "#agent-testimonials"
            ? videoCandidate
            : "";
        const ytId = getYouTubeId(cleanVideo);
        const fallbackThumb = ytId
          ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
          : "/images/mbbs-abroad-consultancy-in-india-best.webp";

        return {
          ...item,
          sourceType,
          resolvedVideoUrl: cleanVideo,
          resolvedThumb: item.image || fallbackThumb,
          embedUrl: cleanVideo ? getEmbedUrl(cleanVideo) : null,
        };
      });

    return [
      ...normalize(studentItems, "student"),
      ...normalize(agentItems, "agent"),
    ];
  }, [studentItems, agentItems]);

  const counts = useMemo(
    () => ({
      all: allItems.length,
      student: allItems.filter((i) => i.sourceType === "student").length,
      agent: allItems.filter((i) => i.sourceType === "agent").length,
      video: allItems.filter((i) => Boolean(i.resolvedVideoUrl)).length,
    }),
    [allItems]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allItems.filter((item) => {
      if (activeTab === "student" && item.sourceType !== "student") return false;
      if (activeTab === "agent" && item.sourceType !== "agent") return false;
      if (activeTab === "video" && !item.resolvedVideoUrl) return false;

      if (!q) return true;
      return (
        item.name?.toLowerCase().includes(q) ||
        item.title?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q) ||
        item.tag?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
      );
    });
  }, [allItems, activeTab, searchQuery]);

  const tabs: { key: FilterTab; label: string; count: number }[] = [
    { key: "all", label: "All Reviews", count: counts.all },
    { key: "student", label: "Students & Parents", count: counts.student },
    { key: "agent", label: "Education Partners", count: counts.agent },
    { key: "video", label: "Video Stories", count: counts.video },
  ];

  return (
    <div className="space-y-10">
      {/* Filter & Search Toolbar */}
      <div className="bg-slate-50/90 border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                activeTab === tab.key
                  ? "bg-[#002147] text-white shadow-xs"
                  : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                  activeTab === tab.key
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search student, parent, university, city..."
            className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#002147]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Testimonials Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-10 text-center space-y-2">
          <p className="text-base font-bold text-[#002147]">
            No matching testimonials found
          </p>
          <p className="text-xs sm:text-sm text-slate-500">
            Try clearing your search filter or switching to &quot;All Reviews&quot;.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveTab("all");
              setSearchQuery("");
            }}
            className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#002147] text-white text-xs font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, idx) => {
            const hasVideo = Boolean(item.resolvedVideoUrl);
            return (
              <article
                key={item._id || `${item.sourceType}-${idx}`}
                className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl hover:border-blue-200 transition-all flex flex-col justify-between"
              >
                {/* Thumbnail / Video Preview */}
                <div>
                  <div
                    onClick={() => setActiveItem(item)}
                    className="relative aspect-[16/10] bg-slate-900 overflow-hidden cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.resolvedThumb}
                      alt={item.name || "Rare Education Testimonial"}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#00152e]/85 via-[#00152e]/20 to-transparent" />

                    {/* Top Left Type & Verified Badge */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-xs ${
                          item.sourceType === "agent"
                            ? "bg-blue-600 text-white"
                            : "bg-emerald-600 text-white"
                        }`}
                      >
                        {item.sourceType === "agent" ? (
                          <Users className="w-3 h-3" />
                        ) : (
                          <GraduationCap className="w-3 h-3" />
                        )}
                        <span>
                          {item.sourceType === "agent" ? "Partner Review" : "Student / Parent"}
                        </span>
                      </span>

                      {hasVideo && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-600 text-white text-[10px] font-bold uppercase tracking-wider shadow-xs">
                          <Video className="w-3 h-3" />
                          <span>Video</span>
                        </span>
                      )}
                    </div>

                    {/* Center Play Trigger */}
                    {hasVideo && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="w-12 h-12 rounded-full bg-white/95 group-hover:bg-[#ffdf00] text-[#002147] flex items-center justify-center shadow-xl group-hover:scale-110 transition-all">
                          <Play className="w-5 h-5 fill-current ml-0.5" />
                        </span>
                      </div>
                    )}

                    {/* Bottom Name & Location Strip */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-bold truncate">
                          {item.name || "Verified Reviewer"}
                        </h3>
                        {item.category && (
                          <p className="text-[11px] text-cyan-200 font-medium truncate">
                            {item.category}
                          </p>
                        )}
                      </div>
                      {item.tag && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/15 backdrop-blur-xs text-[10px] font-medium shrink-0">
                          <MapPin className="w-3 h-3 text-[#ffdf00]" />
                          {item.tag}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: 5 }).map((_, sIdx) => (
                          <Star key={sIdx} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                      {item.badge && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{item.badge.replace("5.0 ★ ", "")}</span>
                        </span>
                      )}
                    </div>

                    {item.title && (
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#1e3e8a]">
                        <Building2 className="w-3.5 h-3.5 shrink-0" />
                        <span className="line-clamp-1">{item.title}</span>
                      </div>
                    )}

                    <div className="relative pl-4 border-l-2 border-blue-200">
                      <Quote className="w-3.5 h-3.5 text-blue-300 absolute -left-2 -top-0.5 bg-white" />
                      <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-4">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setActiveItem(item)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#002147] hover:text-[#1e3e8a] transition-colors cursor-pointer"
                  >
                    {hasVideo ? (
                      <>
                        <Play className="w-3.5 h-3.5 text-rose-600 fill-current" />
                        <span>Watch Video Review</span>
                      </>
                    ) : (
                      <span>Read Full Review</span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveItem(item)}
                    className="text-slate-400 hover:text-[#002147] transition-colors cursor-pointer"
                    aria-label="Open testimonial details"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Bottom Counselling & Student Connect CTA */}
      <div className="bg-gradient-to-br from-[#00152e] via-[#002147] to-[#072a57] text-white rounded-2xl p-6 sm:p-10 shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-white/10">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#ffdf00] text-[11px] font-bold uppercase tracking-wider">
            Direct Parent &amp; Student Verification
          </span>
          <h2 className="font-tiempos text-2xl sm:text-3xl font-normal text-white">
            Want to Speak Directly with Our Enrolled Students &amp; Parents?
          </h2>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            Connect with our academic desk to arrange a call with Indian families whose children
            are already studying MBBS in Uzbekistan, Mongolia, and the Philippines.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={whatsappClean}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#1ebe5b] text-white text-xs sm:text-sm font-bold shadow-md transition-colors"
          >
            <WhatsAppIcon className="w-4 h-4 text-white" />
            <span>WhatsApp Desk</span>
          </a>
          <a
            href={formatTelHref(contactPhone)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <Phone className="w-4 h-4 text-cyan-300" />
            <span>{contactPhone}</span>
          </a>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#ffdf00] hover:bg-[#f2d200] text-[#002147] text-xs sm:text-sm font-bold transition-colors"
          >
            <span>Book Counselling</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Video & Full Review Modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50">
              <div className="min-w-0">
                <h3 className="text-base font-bold text-[#002147] truncate">
                  {activeItem.name || "Verified Testimonial"}
                </h3>
                <p className="text-xs text-slate-500 truncate">
                  {[activeItem.category, activeItem.title, activeItem.tag]
                    .filter(Boolean)
                    .join(" • ")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                className="p-2 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer shrink-0"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto">
              {activeItem.embedUrl ? (
                <div className="w-full aspect-video bg-black">
                  {isDirectVideoFile(activeItem.embedUrl) ? (
                    <video
                      src={activeItem.embedUrl}
                      controls
                      autoPlay
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <iframe
                      src={activeItem.embedUrl}
                      title={activeItem.name || "Testimonial Video"}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  )}
                </div>
              ) : (
                <div className="relative h-56 sm:h-72 bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeItem.resolvedThumb}
                    alt={activeItem.name || "Reviewer"}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  {activeItem.badge && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{activeItem.badge}</span>
                    </span>
                  )}
                </div>

                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  &ldquo;{activeItem.description}&rdquo;
                </p>

                {activeItem.resolvedVideoUrl && (
                  <div className="pt-2 border-t border-slate-100 flex justify-end">
                    <a
                      href={activeItem.resolvedVideoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#002147] text-xs font-bold transition-colors"
                    >
                      <span>Open Original Video</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
