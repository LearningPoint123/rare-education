import type { Metadata, Viewport } from "next";
import { DM_Sans, Newsreader } from "next/font/google";
import JsonLd from "@/components/JsonLd";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const tiemposFallback = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-tiempos",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://rareeducation.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Rare Education | Premier Overseas Education & MBBS Abroad Admissions",
    template: "%s | Rare Education",
  },
  description:
    "Rare Education is your trusted gateway for MBBS and Higher Education abroad in Uzbekistan, Russia, Kazakhstan, Georgia, and Europe. 100% transparent admissions in NMC and WHO recognized government universities.",
  keywords: [
    "Rare Education",
    "MBBS Abroad",
    "Study in Uzbekistan",
    "MBBS in Russia",
    "Medical Admissions Abroad",
    "NMC Approved Medical Universities",
    "Study Abroad Consultancy",
    "Foreign Medical Graduates",
    "Uzbekistan Medical University Admission",
  ],
  authors: [{ name: "Rare Education Abroad Admissions Team" }],
  creator: "Rare Education",
  publisher: "Rare Education",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/images/logo/fav.webp",
    shortcut: "/images/logo/fav.webp",
    apple: "/images/logo/fav.webp",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    title: "Rare Education | Premier Overseas Education & MBBS Abroad Admissions",
    description:
      "Guiding students toward global medical careers with direct admissions in top government medical universities in Uzbekistan, Russia, Kazakhstan, and Europe.",
    siteName: "Rare Education",
    images: [
      {
        url: "/images/logo/main-logo.webp",
        alt: "Rare Education - Overseas Admissions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rare Education | Premier Overseas Education & MBBS Abroad Admissions",
    description:
      "Guiding students toward global medical careers with direct admissions in top government medical universities in Uzbekistan, Russia, Kazakhstan, and Europe.",
    images: ["/images/logo/main-logo.webp"],
  },
};

export const viewport: Viewport = {
  themeColor: "#020617",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${dmSans.variable} ${tiemposFallback.variable}`}
    >
      <body
        suppressHydrationWarning
        className="antialiased bg-slate-950 text-slate-100 font-dm-sans selection:bg-[#13469c] selection:text-white"
      >
        <JsonLd />
        {children}
      </body>
    </html>
  );
}
