import type { Metadata } from "next";
import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import CountryDestination from "@/models/CountryDestination";
import University from "@/models/University";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import {
  Home,
  ChevronRight,
  Utensils,
  ShieldCheck,
  Wifi,
  CheckCircle2,
  ArrowRight,
  Users,
  Thermometer,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Indian Hostels & Homely Mess Abroad",
  description:
    "Safe separate boys & girls hostels, 24/7 CCTV security, central heating/AC, and fresh North & South Indian mess facilities across Uzbekistan, Mongolia & Philippines.",
  alternates: { canonical: "/indian-hostels-mess" },
  openGraph: {
    title: "Indian Hostels & Homely Mess Abroad | Rare Education",
    description:
      "Separate hostels, biometric security, wardens & fresh North/South Indian meals across partner medical campuses.",
    url: "/indian-hostels-mess",
    type: "website",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Indian Hostels & Mess Abroad | Rare Education",
    description: "Safe Indian hostels and homely meals for MBBS students abroad.",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
};

async function getHostelPageData() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("footer-data");
  try {
    await dbConnect();
    const [settings, destinations, universities] = await Promise.all([
      SiteSetting.findOne().lean(),
      CountryDestination.find({ isActive: true }).sort({ displayOrder: 1, country: 1 }).lean(),
      University.find({ isActive: { $ne: false } }).sort({ displayOrder: 1, name: 1 }).lean(),
    ]);
    return {
      settings: settings ? JSON.parse(JSON.stringify(settings)) : null,
      destinations: JSON.parse(JSON.stringify(destinations || [])),
      universities: JSON.parse(JSON.stringify(universities || [])),
    };
  } catch {
    return { settings: null, destinations: [], universities: [] };
  }
}

export default async function IndianHostelsMessPage() {
  const { settings, destinations, universities } = await getHostelPageData();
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
          <span className="font-semibold text-[#002147]">Indian Hostels &amp; Homely Mess</span>
        </div>
      </nav>

      <section className="bg-gradient-to-br from-[#00152e] via-[#002147] to-[#072a57] text-white py-12 sm:py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#ffdf00] text-xs font-bold uppercase tracking-wider">
            <Utensils className="w-3.5 h-3.5" />
            <span>Home Away From Home</span>
          </span>
          <h1 className="heading-tiempos-h2 font-tiempos">
            Indian Hostels &amp; Homely Mess Facilities
          </h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            Safe, fully furnished separate hostels and hygienic North &amp; South Indian dining
            arrangements across our partner medical universities in Uzbekistan, Mongolia, and the
            Philippines.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-12 sm:py-16 space-y-14 w-full">
        {/* 4 Core Hostel Pillars */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: "Separate Boys & Girls Hostels",
              desc: "Dedicated wings/buildings with biometric entry gates, 24/7 CCTV surveillance, and resident wardens.",
              icon: ShieldCheck,
            },
            {
              title: "Climate-Controlled Rooms",
              desc: "24/7 centralized winter heating in Uzbekistan & Mongolia, and air-conditioned rooms in the Philippines.",
              icon: Thermometer,
            },
            {
              title: "High-Speed Wi-Fi & Study Rooms",
              desc: "2-seater & 3-seater furnished rooms with study desks, wardrobes, laundry rooms, and quiet reading halls.",
              icon: Wifi,
            },
            {
              title: "Indian Coordinators On-Campus",
              desc: "Dedicated local Indian coordinators assisting students with daily comfort, health support, and parent updates.",
              icon: Users,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-6 rounded-2xl bg-[#f8fafc] border border-slate-200 space-y-3"
              >
                <div className="w-11 h-11 rounded-xl bg-[#002147] text-[#ffdf00] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-[#002147]">{item.title}</h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </section>

        {/* Indian Mess Weekly Menu Highlights */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-700">
              Authentic Indian Dining
            </span>
            <h2 className="heading-tiempos-h2-dark font-tiempos">
              Fresh North &amp; South Indian Mess Meals
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Healthy, familiar Indian food helps students stay focused on their medical studies.
              Partner campus messes prepare fresh daily meals using Indian spices and strict hygiene
              standards — with dedicated pure vegetarian utensils and counters.
            </p>
            <ul className="space-y-2.5 pt-2">
              {[
                "Breakfast: Poha, Aloo Paratha, Idli-Sambar, Boiled Eggs, Chai & Seasonal Fruits",
                "Lunch & Dinner: Fresh Roti, Dal Tadka, Rajma, Paneer, Sabzi, Rice, Curd & Salads",
                "Weekend Specials: Veg / Chicken Biryani, Chole Bhature & Festival Sweets",
                "Pure Vegetarian & Self-Cooking Kitchen Options Available",
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-md aspect-[4/3] bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=900&auto=format&fit=crop"
                alt="Indian Mess Dining Hall"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-md aspect-[4/3] bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=900&auto=format&fit=crop"
                alt="Student Hostel Community"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="bg-[#002147] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="space-y-1.5">
            <h3 className="font-tiempos text-2xl font-light text-white">
              Want Hostel Room Photos &amp; Exact Mess Charges?
            </h3>
            <p className="text-xs sm:text-sm text-slate-200">
              Speak with our counsellors for campus-wise hostel tours in Uzbekistan, Mongolia, and
              the Philippines.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#00c0f3] hover:bg-[#00a8d6] text-[#002147] font-bold text-xs sm:text-sm uppercase tracking-wider shrink-0"
          >
            <span>Request Hostel Details</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </main>

      <HomeFooter
        socialLinks={socialLinks}
        whatsappClean={whatsappClean}
        logoUrl={logoUrl}
        destinations={destinations}
        universities={universities}
      />
    </div>
  );
}
