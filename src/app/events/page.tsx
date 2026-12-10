import type { Metadata } from "next";
import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import Event from "@/models/Event";
import { DEFAULT_EVENTS } from "@/app/api/events/route";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import { Calendar, Clock, MapPin, Home, ChevronRight, ArrowRight, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "MBBS Abroad Events, Seminars & Webinars",
  description:
    "Explore upcoming MBBS abroad admission seminars, doctor-led NMC webinars, and university spot counselling events across India.",
  alternates: { canonical: "/events" },
  openGraph: {
    title: "MBBS Abroad Events & Seminars | Rare Education",
    description:
      "Attend upcoming MBBS abroad admission seminars, NMC webinars, and counselling camps.",
    url: "/events",
    type: "website",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "MBBS Abroad Events | Rare Education",
    description: "Upcoming MBBS abroad admission seminars and NMC webinars.",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
};

async function getPageData() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("events-page");
  try {
    await dbConnect();
    const [settings, events] = await Promise.all([
      SiteSetting.findOne().lean(),
      Event.find({ isActive: { $ne: false } }).sort({ displayOrder: 1, createdAt: -1 }).lean(),
    ]);
    return {
      settings: settings ? JSON.parse(JSON.stringify(settings)) : null,
      events: events && events.length > 0 ? JSON.parse(JSON.stringify(events)) : DEFAULT_EVENTS,
    };
  } catch {
    return { settings: null, events: DEFAULT_EVENTS };
  }
}

export default async function EventsPage() {
  const { settings, events } = await getPageData();
  const logoUrl = settings?.logoUrl || "/uploads/invoices/1795515166071-rare-logo.webp";
  const socialLinks = settings?.socialLinks || { whatsapp: "+917717782184" };
  const whatsappClean = socialLinks.whatsapp?.startsWith("http")
    ? socialLinks.whatsapp
    : `https://wa.me/${(socialLinks.whatsapp || "917717782184").replace(/[^0-9]/g, "")}`;

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 font-dm-sans">
      <SiteHeader logoUrl={logoUrl} />

      <nav aria-label="Breadcrumb" className="w-full bg-[#f8fafc] border-b border-slate-200 py-3">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex items-center gap-2 text-xs sm:text-sm text-slate-500">
          <Link href="/" className="inline-flex items-center hover:text-[#002147]">
            <Home className="w-3.5 h-3.5 mr-1" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
          <span className="font-semibold text-[#002147]">Events</span>
        </div>
      </nav>

      <section className="bg-gradient-to-br from-[#00152e] via-[#002147] to-[#072a57] text-white py-12 sm:py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#ffdf00] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Seminars, Webinars &amp; University Visits</span>
          </span>
          <h1 className="heading-tiempos-h2 font-tiempos">Rare Education Events</h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            Attend official MBBS abroad admission fairs, NMC compliance webinars, and direct
            university spot counselling sessions for Uzbekistan, Mongolia, and the Philippines.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-12 sm:py-16 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {events.map((ev: any, idx: number) => (
            <article
              key={ev._id || idx}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl hover:border-blue-200 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-56 bg-slate-100 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ev.imageUrl || "/images/campus.webp"}
                    alt={ev.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#002147]/90 text-white text-[10px] font-bold uppercase tracking-wider">
                      {ev.category}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        ev.status === "Upcoming"
                          ? "bg-emerald-500 text-white"
                          : "bg-slate-700 text-slate-100"
                      }`}
                    >
                      {ev.status}
                    </span>
                  </div>
                </div>

                <div className="p-6 space-y-3">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-medium">
                    <span className="inline-flex items-center gap-1 text-[#1e3e8a] font-semibold">
                      <Calendar className="w-3.5 h-3.5" />
                      {ev.date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {ev.time}
                    </span>
                  </div>
                  <h2 className="font-tiempos text-xl sm:text-2xl text-[#002147] leading-snug">
                    {ev.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {ev.description}
                  </p>
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 pt-1">
                    <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                    <span>{ev.location}</span>
                    <span className="text-slate-300">•</span>
                    <span className="font-semibold text-[#002147]">{ev.mode}</span>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-500">
                  Focus: {ev.countryFocus}
                </span>
                <Link
                  href={ev.registrationLink || "/contact"}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-bold transition-colors"
                >
                  <span>{ev.status === "Upcoming" ? "Register Free" : "Enquire Next Batch"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </main>

      <HomeFooter socialLinks={socialLinks} whatsappClean={whatsappClean} logoUrl={logoUrl} />
    </div>
  );
}
