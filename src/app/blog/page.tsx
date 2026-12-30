import type { Metadata } from "next";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import BlogPost from "@/models/BlogPost";
import { cacheTag } from "next/cache";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import BlogListingClient, { BlogItem } from "@/components/blog/BlogListingClient";

export const metadata: Metadata = {
  title:
    "Educational Blogs & MBBS Abroad Admissions Articles",
  description:
    "Authoritative articles and admission guides on MBBS in Uzbekistan, Mongolia, and the Philippines. NMC Gazette compliance, FMGE/NExT preparation tips, fee structures, and campus life.",
  keywords: [
    "MBBS Abroad Blog",
    "Medical Education Articles",
    "NMC Guidelines 2021",
    "MBBS in Uzbekistan",
    "MBBS in Mongolia",
    "MBBS in Philippines",
    "FMGE Exam Tips",
    "NExT Exam Preparation",
    "Medical College Fees",
    "Rare Education",
  ],
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: "MBBS Abroad Articles & Admission Guides | Rare Education",
    description:
      "Verified guides on NMC 2021 rules, FMGE/NExT preparation, fee structures, and MBBS admissions in Uzbekistan, Mongolia & Philippines.",
    url: "/blog",
    type: "website",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "MBBS Abroad Articles & Guides | Rare Education",
    description:
      "Verified MBBS abroad admission guides for Uzbekistan, Mongolia & the Philippines.",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
};

async function getSiteSettings() {
  "use cache";
  cacheTag("site-settings");
  try {
    await dbConnect();
    const settings = await SiteSetting.findOne().lean();
    return settings ? JSON.parse(JSON.stringify(settings)) : null;
  } catch {
    return null;
  }
}

async function getBlogs(): Promise<{ blogs: BlogItem[]; categories: string[] }> {
  "use cache";
  cacheTag("blogs");
  try {
    await dbConnect();
    const rawBlogs = await BlogPost.find({
      status: { $ne: "draft" },
      isPublished: { $ne: false },
    })
      .sort({ publishedAt: -1 })
      .lean();
    const blogs: BlogItem[] = JSON.parse(JSON.stringify(rawBlogs));
    const categories = [
      "All",
      "Country Guide",
      "NMC Guidelines",
      "Medical Licensing",
      "Campus Life",
      "Admissions",
    ];
    return { blogs, categories };
  } catch (err) {
    console.error("Failed to fetch blogs:", err);
    return { blogs: [], categories: ["All"] };
  }
}

export default async function BlogIndexPage() {
  const [settings, { blogs, categories }] = await Promise.all([
    getSiteSettings(),
    getBlogs(),
  ]);

  const logoUrl = settings?.logoUrl || "/images/logo/main-logo.webp";
  const contactPhone = settings?.contactPhone || "+919667644116";
  const contactEmail = settings?.contactEmail || "info@rareeducation.in";
  const socialLinks = settings?.socialLinks || {
    whatsapp: "+919667644116",
    facebook: "https://facebook.com/rareeducation",
    instagram: "https://instagram.com/rareeducation",
    youtube: "https://youtube.com/@rareeducation",
    linkedin: "https://linkedin.com/company/rareeducation",
    twitter: "https://x.com/rareeducation",
  };
  const whatsappClean = socialLinks.whatsapp
    ? socialLinks.whatsapp.startsWith("http")
      ? socialLinks.whatsapp
      : "https://wa.me/" + socialLinks.whatsapp.replace(/[^0-9]/g, "")
    : "https://wa.me/919667644116";

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 font-dm-sans selection:bg-[#002147] selection:text-white">
      {/* 1. Oxford Site Header */}
      <SiteHeader logoUrl={logoUrl} />

      {/* 2. Interactive Blog Listing Body */}
      <main className="flex-1">
        <BlogListingClient
          initialBlogs={blogs}
          categories={categories}
          whatsappClean={whatsappClean}
          contactPhone={contactPhone}
          contactEmail={contactEmail}
        />
      </main>

      {/* 3. Oxford Institutional Mega Footer */}
      <HomeFooter
        socialLinks={socialLinks}
        whatsappClean={whatsappClean}
        logoUrl={logoUrl}
      />
    </div>
  );
}
