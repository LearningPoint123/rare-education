import type { MetadataRoute } from "next";
import { getDynamicSiteUrl } from "@/lib/runtimeConfig";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const baseUrl = await getDynamicSiteUrl();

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
          "/employee/",
          "/employee",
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
    host: baseUrl,
  };
}
