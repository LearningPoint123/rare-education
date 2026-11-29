import type { MetadataRoute } from "next";
import dbConnect from "@/lib/dbConnect";
import BlogPost from "@/models/BlogPost";
import University from "@/models/University";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://rareeducation.com";
  const now = new Date();

  // Static high-authority marketing pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/why-choose-us`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/our-partners`,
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
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
    },
    // Country Destination Hubs
    {
      url: `${baseUrl}/mbbs-in-uzbekistan`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/mbbs-in-russia`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/mbbs-in-kazakhstan`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/mbbs-in-kyrgyzstan`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/mbbs-in-georgia`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/mbbs-in-philippines`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/mbbs-in-bangladesh`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/mbbs-in-mongolia`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  // Dynamically include active universities
  let universityEntries: MetadataRoute.Sitemap = [];
  try {
    await dbConnect();
    const unis = await University.find({ isActive: { $ne: false } })
      .select("slug name updatedAt createdAt")
      .lean();

    if (unis && unis.length > 0) {
      universityEntries = unis.map((u: any) => {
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

  // Dynamically include published blog posts if available
  let blogEntries: MetadataRoute.Sitemap = [];
  try {
    await dbConnect();
    const posts = await BlogPost.find({ isPublished: true })
      .select("slug updatedAt createdAt")
      .lean();

    if (posts && posts.length > 0) {
      blogEntries = posts.map((p: any) => ({
        url: `${baseUrl}/blog/${p.slug}`,
        lastModified: p.updatedAt || p.createdAt || now,
        changeFrequency: "weekly",
        priority: 0.7,
      }));
    }
  } catch {
    // If DB unavailable during static build, staticPages is returned
  }

  return [...staticPages, ...universityEntries, ...blogEntries];
}
