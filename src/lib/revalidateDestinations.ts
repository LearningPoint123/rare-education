import { revalidatePath, revalidateTag } from "next/cache";

/**
 * Immediately invalidates Next.js cache tags & routes for active country
 * destinations and universities whenever an Admin creates, edits, or deletes
 * a university, destination, course, or image.
 */
export function revalidateDestinationContent(extraSlug?: string) {
  const tags = [
    "mongolia-universities",
    "uzbekistan-universities",
    "philippines-universities",
    "country-destinations",
    "destinations",
    "universities",
    "portal-master",
    "footer-data",
    "home-sections",
    "site-settings",
  ];

  for (const tag of tags) {
    try {
      revalidateTag(tag, { expire: 0 });
    } catch {
      // Fallback for profiles expecting string
      try {
        revalidateTag(tag, "max");
      } catch {}
    }
  }

  const paths = [
    "/",
    "/admissions",
    "/universities",
    "/our-partners-university",
    "/mbbs-fee-structures",
    "/mbbs-in-mongolia",
    "/mbbs-in-uzbekistan",
    "/mbbs-in-philippines",
  ];
  if (extraSlug) {
    const normalized = extraSlug.startsWith("/") ? extraSlug : `/${extraSlug}`;
    if (!paths.includes(normalized)) paths.push(normalized);
  }

  for (const path of paths) {
    try {
      revalidatePath(path, "page");
    } catch {}
  }
}
