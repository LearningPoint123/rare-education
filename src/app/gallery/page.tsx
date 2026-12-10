import type { Metadata } from "next";
import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import GalleryItem from "@/models/GalleryItem";
import { DEFAULT_GALLERY_ITEMS } from "@/app/api/gallery/route";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import { GalleryClientView } from "@/components/resources/ResourceInteractiveViews";
import { Home, ChevronRight, Camera } from "lucide-react";

export const metadata: Metadata = {
  title: "Campus, Hostel & Student Life Gallery",
  description:
    "Explore photos from MBBS abroad counselling events, separate Indian hostels, medical campuses, and clinical hospitals across Uzbekistan, Mongolia & Philippines.",
  alternates: { canonical: "/gallery" },
  openGraph: {
    title: "Campus & Student Life Gallery | Rare Education",
    description:
      "View photos of partner medical university campuses, Indian hostels, mess facilities & student events.",
    url: "/gallery",
    type: "website",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Campus & Hostel Gallery | Rare Education",
    description: "Explore campus and student life photos across our partner destinations.",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
};

async function getPageData() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("gallery-page");
  try {
    await dbConnect();
    const [settings, items] = await Promise.all([
      SiteSetting.findOne().lean(),
      GalleryItem.find({ isActive: { $ne: false } }).sort({ displayOrder: 1, createdAt: -1 }).lean(),
    ]);
    return {
      settings: settings ? JSON.parse(JSON.stringify(settings)) : null,
      items: items && items.length > 0 ? JSON.parse(JSON.stringify(items)) : DEFAULT_GALLERY_ITEMS,
    };
  } catch {
    return { settings: null, items: DEFAULT_GALLERY_ITEMS };
  }
}

export default async function GalleryPage() {
  const { settings, items } = await getPageData();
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
          <span className="font-semibold text-[#002147]">Gallery</span>
        </div>
      </nav>

      <section className="bg-gradient-to-br from-[#00152e] via-[#002147] to-[#072a57] text-white py-12 sm:py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#ffdf00] text-xs font-bold uppercase tracking-wider">
            <Camera className="w-3.5 h-3.5" />
            <span>Visual Campus &amp; Student Highlights</span>
          </span>
          <h1 className="heading-tiempos-h2 font-tiempos">Photo Gallery</h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            Glimpses of student orientation sessions, medical university campuses, affiliated
            teaching hospitals, and Indian hostels across Uzbekistan, Mongolia, and the Philippines.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-12 sm:py-16 w-full">
        <GalleryClientView items={items} />
      </main>

      <HomeFooter socialLinks={socialLinks} whatsappClean={whatsappClean} logoUrl={logoUrl} />
    </div>
  );
}
