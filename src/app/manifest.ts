import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Rare Education — MBBS Abroad Official University Contractor",
    short_name: "Rare Education",
    description:
      "Official University Contractor for NMC & WHO recognized MBBS Abroad admissions in Uzbekistan, Mongolia, and the Philippines.",
    start_url: "/",
    display: "standalone",
    background_color: "#002147",
    theme_color: "#002147",
    icons: [
      {
        src: "/images/logo/fav.webp",
        sizes: "192x192",
        type: "image/webp",
      },
      {
        src: "/images/logo/main-logo.webp",
        sizes: "512x512",
        type: "image/webp",
      },
    ],
  };
}
