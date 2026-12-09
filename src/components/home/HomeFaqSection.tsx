"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  HelpCircle,
  ChevronDown,
  Search,
  PhoneCall,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  X,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import { useSiteContact } from "@/hooks/useSiteContact";

export interface FaqItemProp {
  _id?: string;
  question: string;
  answer: string;
  category: string;
  order?: number;
  isActive?: boolean;
  isFeatured?: boolean;
}

interface HomeFaqSectionProps {
  faqs?: FaqItemProp[];
  whatsappClean?: string;
  contactPhone?: string;
}

export default function HomeFaqSection({
  faqs = [],
  whatsappClean,
  contactPhone,
}: HomeFaqSectionProps) {
  const siteContact = useSiteContact();
  const resolvedPhone = contactPhone || siteContact.contactPhone;
  const resolvedPhoneHref = `tel:${resolvedPhone.replace(/[^0-9+]/g, "")}`;
  const resolvedWhatsapp = whatsappClean || siteContact.whatsappClean;
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  // Keep all questions closed by default
  const [openIndexes, setOpenIndexes] = useState<number[]>([]);

  // Extract unique categories from active FAQs
  const categories = useMemo(() => {
    const set = new Set<string>();
    faqs.forEach((f) => {
      if (f.category && f.isActive !== false) {
        set.add(f.category);
      }
    });
    return ["All", ...Array.from(set)];
  }, [faqs]);

  // Filtered FAQs based on category, search, and active status
  const displayedFaqs = useMemo(() => {
    return faqs
      .filter((f) => f.isActive !== false)
      .filter((f) => {
        const matchesCategory =
          activeCategory === "All" || f.category === activeCategory;

        const matchesSearch =
          !searchQuery.trim() ||
          f.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
          f.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (f.category && f.category.toLowerCase().includes(searchQuery.toLowerCase()));

        return matchesCategory && matchesSearch;
      });
  }, [faqs, activeCategory, searchQuery]);

  const toggleAccordion = (index: number) => {
    setOpenIndexes((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const expandAll = () => {
    setOpenIndexes(displayedFaqs.map((_, i) => i));
  };

  const collapseAll = () => {
    setOpenIndexes([]);
  };

  if (!faqs || faqs.length === 0) {
    return null;
  }

  return (
    <section
      id="faqs"
      className="py-16 sm:py-24 bg-[#F5F5F7] text-slate-800 border-b border-slate-200 select-text relative"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 pb-6 border-b border-slate-200">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff532b] animate-pulse" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#ff532b] font-dm-sans flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-[#ff532b] inline" />
                <span>FREQUENTLY ASKED QUESTIONS</span>
              </span>
            </div>

            <h2 className="heading-tiempos-h2-dark font-tiempos max-w-3xl text-2xl sm:text-3xl md:text-4xl text-slate-900 leading-tight">
              Got Questions About MBBS Abroad? We Have Clear Answers.
            </h2>

            <p className="text-xs sm:text-sm text-slate-500 mt-2 font-dm-sans max-w-2xl leading-relaxed">
              Authentic, verified information regarding NMC 2021 gazette regulations, official university contractor status, tuition fees, Indian mess food, and licensing exams.
            </p>
          </div>

          {/* Quick Stats & Expand All */}
          <div className="flex items-center space-x-3 shrink-0">
            <button
              type="button"
              onClick={openIndexes.length === displayedFaqs.length ? collapseAll : expandAll}
              className="text-xs font-bold text-[#002147] hover:text-[#ff532b] px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer shadow-2xs"
            >
              {openIndexes.length === displayedFaqs.length ? "Collapse All" : "Expand All"}
            </button>
            <span className="text-xs font-semibold text-slate-500 bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-2xs">
              {displayedFaqs.length} Questions
            </span>
          </div>
        </div>

        {/* Search Input */}
        <div className="mb-8">
          <div className="relative w-full sm:max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search any question (e.g. NMC, Fees, Food, Visa)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#ff532b]/20 focus:border-[#ff532b] font-dm-sans shadow-2xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 2-Column FAQ Grid Layout (Matching User Reference Image) */}
        {displayedFaqs.length === 0 ? (
          <div className="p-12 text-center rounded-2xl border border-slate-200 bg-white space-y-3 shadow-2xs">
            <HelpCircle className="w-10 h-10 mx-auto text-slate-400" />
            <h3 className="text-base font-bold text-slate-800 font-tiempos">
              No matching questions found
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              We couldn&apos;t find any questions matching &ldquo;{searchQuery}&rdquo;. Try another keyword or connect with our counselors directly.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("All");
              }}
              className="text-xs text-[#002147] hover:underline font-bold mt-2"
            >
              Reset search &amp; show all questions
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4 lg:gap-5 items-start">
            {displayedFaqs.map((faq, index) => {
              const isOpen = openIndexes.includes(index);
              return (
                <div
                  key={faq._id || index}
                  className={`bg-white rounded-r-xl rounded-l-none border border-slate-200/90 border-l-4 border-l-[#ff532b] shadow-2xs hover:shadow-md transition-all duration-200 overflow-hidden ${
                    isOpen ? "ring-1 ring-slate-200 shadow-sm" : ""
                  }`}
                >
                  {/* Card Trigger Row */}
                  <button
                    type="button"
                    onClick={() => toggleAccordion(index)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer group bg-white"
                  >
                    <span className="text-sm sm:text-[15px] font-semibold text-slate-800 group-hover:text-slate-950 transition-colors leading-snug font-dm-sans flex-1">
                      {faq.question}
                    </span>

                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 group-hover:text-slate-600 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#ff532b]" : ""
                      }`}
                    />
                  </button>

                  {/* Accordion Answer Content (rendered in DOM for SEO crawlability; toggled via CSS) */}
                  <div
                    className={
                      isOpen
                        ? "px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed font-dm-sans animate-fade-in border-t border-slate-100/90 bg-white"
                        : "hidden"
                    }
                  >
                    <div className="pt-3 space-y-2 whitespace-pre-line">
                      <p>{faq.answer}</p>
                    </div>

                    {/* Micro Category & Verification Bar */}
                    <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                        {faq.category}
                      </span>
                      <span className="flex items-center gap-1 text-emerald-700 font-medium">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 inline" />
                        <span>Verified Answer</span>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Fast Action Banner */}
        <div className="mt-12 p-6 sm:p-8 rounded-2xl bg-white text-slate-900 shadow-md flex flex-col md:flex-row items-center justify-between gap-6 border border-slate-200">
          <div className="space-y-1.5 text-center md:text-left">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#ff532b] bg-[#ff532b]/10 px-2.5 py-1 rounded-md border border-[#ff532b]/20 inline-block">
              STILL HAVE QUESTIONS?
            </span>
            <h4 className="heading-tiempos-h2-dark text-xl sm:text-2xl font-tiempos">
              Speak directly with an Authorized University Admissions Advisor
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 font-dm-sans max-w-xl">
              Get 100% transparent fee breakdowns, hostel tour videos, and eligibility analysis over a direct phone call or WhatsApp.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <a
              href={resolvedPhoneHref}
              className="inline-flex items-center space-x-2 bg-[#002147] hover:bg-[#0c396d] text-white font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-xl transition-all shadow-md active:scale-95"
            >
              <PhoneCall className="w-4 h-4 text-[#ffdf00]" />
              <span>{resolvedPhone}</span>
            </a>

            <a
              href={resolvedWhatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-xl transition-all shadow-md active:scale-95"
            >
              <WhatsAppIcon className="w-4 h-4 text-white" />
              <span>Ask on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
