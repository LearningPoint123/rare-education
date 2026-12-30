import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireStaff } from "@/lib/guards/authGuard";

const TAG_GROUPS: Record<string, string[]> = {
  cms: [
    "home-sections",
    "hero-banners",
    "site-settings",
    "testimonials",
    "faqs",
    "faqs-page",
    "popup",
  ],
  universities: [
    "universities",
    "destinations",
    "country-destinations",
    "portal-master",
    "footer-data",
    "courses",
  ],
  resources: [
    "blogs",
    "events",
    "gallery",
    "careers",
  ],
};

const PATH_GROUPS: Record<string, string[]> = {
  cms: [
    "/",
    "/about",
    "/why-choose-us",
    "/contact",
    "/faq",
    "/testimonials",
    "/services",
    "/admission-process",
    "/nmc-guidelines",
    "/indian-hostels-mess",
    "/mbbs-fee-structures",
  ],
  universities: [
    "/admissions",
    "/our-partners-university",
    "/mbbs-in-uzbekistan",
    "/mbbs-in-mongolia",
    "/mbbs-in-philippines",
  ],
  resources: [
    "/blog",
    "/events",
    "/gallery",
    "/career",
    "/sitemap.xml",
  ],
};

export async function POST(request: NextRequest) {
  const auth = await requireStaff(request);
  if (auth.error) return auth.error;

  try {
    let scope = "all";
    try {
      const body = await request.json();
      if (body?.scope && typeof body.scope === "string") {
        scope = body.scope;
      }
    } catch {
      scope = "all";
    }

    const tagsToClear =
      scope === "all"
        ? [...TAG_GROUPS.cms, ...TAG_GROUPS.universities, ...TAG_GROUPS.resources]
        : TAG_GROUPS[scope] || [];

    const pathsToClear =
      scope === "all"
        ? [...PATH_GROUPS.cms, ...PATH_GROUPS.universities, ...PATH_GROUPS.resources]
        : PATH_GROUPS[scope] || [];

    let clearedTags = 0;
    let clearedPaths = 0;

    for (const tag of tagsToClear) {
      try {
        revalidateTag(tag, "max");
        clearedTags++;
      } catch {
        // Ignore tag revalidation errors
      }
    }

    if (scope === "all") {
      try {
        revalidatePath("/", "layout");
        clearedPaths++;
      } catch {
        // Ignore
      }
    }

    for (const p of pathsToClear) {
      try {
        revalidatePath(p);
        clearedPaths++;
      } catch {
        // Ignore path revalidation errors
      }
    }

    return NextResponse.json({
      success: true,
      scope,
      clearedTags,
      clearedPaths,
      timestamp: new Date().toISOString(),
      message:
        scope === "all"
          ? `All site cache cleared (${clearedTags} tags, ${clearedPaths} routes refreshed).`
          : `Cleared ${scope} cache (${clearedTags} tags, ${clearedPaths} routes refreshed).`,
    });
  } catch (error) {
    console.error("POST /api/admin/clear-cache error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to clear server cache" },
      { status: 500 }
    );
  }
}
