import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://rareeducation.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/_next/",
          "/admin/",
          "/admin",
          "/student/",
          "/student",
        ],
      },
      {
        userAgent: [
          "HTTrack",
          "Wget",
          "Scrapy",
          "Python-urllib",
          "Teleport",
          "Offline Explorer",
        ],
        disallow: ["/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
