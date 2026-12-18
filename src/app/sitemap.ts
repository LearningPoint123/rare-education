import type { MetadataRoute } from "next";
import dbConnect from "@/lib/dbConnect";
import BlogPost from "@/models/BlogPost";
import University from "@/models/University";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://rareeducation.com").replace(/\/+$/, "");
  const now = new Date();

  // Static high-authority Rare Education pages (canonical non-redirect URLs only)
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    // Active 3 MBBS Destination Hubs
    {
      url: `${baseUrl}/mbbs-in-uzbekistan`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/mbbs-in-mongolia`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/mbbs-in-philippines`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    // Core Admissions & Trust Pages
    {
      url: `${baseUrl}/our-partners`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/mbbs-fee-structures`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/admission-process`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/nmc-guidelines`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/why-choose-us`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/indian-hostels-mess`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    // Resources & Content Hubs
    {
      url: `${baseUrl}/blog`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/testimonials`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/events`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.75,
    },
    {
      url: `${baseUrl}/gallery`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.75,
    },
    {
      url: `${baseUrl}/career`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    // Legal Pages
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/terms-of-service`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/cookie-statement`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  // Dynamically include active partner universities
  let universityEntries: MetadataRoute.Sitemap = [];
  try {
    await dbConnect();
    const unis = await University.find({ isActive: { $ne: false } })
      .select("slug name updatedAt createdAt")
      .lean();

    if (unis && unis.length > 0) {
      universityEntries = unis.map((u: { slug?: string; name: string; updatedAt?: Date; createdAt?: Date }) => {
        const slug =
          u.slug ||
          u.name
            .toLowerCase()
            .replace(/\(.*?\)/g, "")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");
        return {
          url: `${baseUrl}/university/${slug}`,
          lastModified: u.updatedAt || u.createdAt || now,
          changeFrequency: "weekly",
          priority: 0.9,
        };
      });
    }
  } catch {
    // If DB unavailable during static build, staticPages is returned
  }

  // Dynamically include published & indexable blog posts
  let blogEntries: MetadataRoute.Sitemap = [];
  try {
    await dbConnect();
    const posts = await BlogPost.find({
      isPublished: { $ne: false },
      status: { $ne: "draft" },
      "seo.robotsIndex": { $ne: "noindex" },
      "seo.sitemapEnabled": { $ne: false },
    })
      .select("slug updatedAt createdAt")
      .lean();

    if (posts && posts.length > 0) {
      blogEntries = posts.map((p: { slug: string; updatedAt?: Date; createdAt?: Date }) => ({
        url: `${baseUrl}/blog/${p.slug}`,
        lastModified: p.updatedAt || p.createdAt || now,
        changeFrequency: "weekly",
        priority: 0.75,
      }));
    }
  } catch {
    // If DB unavailable during static build, staticPages is returned
  }

  return [...staticPages, ...universityEntries, ...blogEntries];
}
