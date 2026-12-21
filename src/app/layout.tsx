import type { Metadata, Viewport } from "next";
import { DM_Sans, Newsreader } from "next/font/google";
import JsonLd from "@/components/JsonLd";
import { getDynamicRuntimeConfig } from "@/lib/runtimeConfig";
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

export async function generateMetadata(): Promise<Metadata> {
  const runtime = await getDynamicRuntimeConfig();
  const siteUrl = runtime.siteUrl.startsWith("http")
    ? runtime.siteUrl
    : `https://${runtime.siteUrl}`;

  return {
    metadataBase: new URL(siteUrl),
  applicationName: "Rare Education",
  category: "Education",
  title: {
    default: "Rare Education | Official MBBS Abroad Admissions Portal",
    template: "%s | Rare Education",
  },
  description:
    "Direct MBBS Abroad admissions in NMC & WDOMS listed medical universities in Uzbekistan, Mongolia & the Philippines with transparent fees and Indian hostels.",
  keywords: [
    "Rare Education",
    "Rare Education MBBS Abroad",
    "Official University Contractor MBBS",
    "MBBS Abroad for Indian Students",
    "MBBS in Uzbekistan",
    "MBBS in Mongolia",
    "MBBS in Philippines",
    "NMC Approved Medical Universities Abroad",
    "WHO Listed Medical Colleges",
    "Samarkand State Medical University Admission",
    "Tashkent State Medical University",
    "Andijan State Medical Institute",
    "Bukhara State University MBBS",
    "Mongolian National University MBBS",
    "Ikh Zasag International University",
    "AMA School of Medicine Philippines",
    "NMC FMGL 2021 Guidelines",
    "Best MBBS Abroad Consultancy in India",
    "Best MBBS Abroad Consultancy Noida Delhi NCR",
  ],
  authors: [{ name: "Rare Education Admissions Team", url: siteUrl }],
  creator: "Rare Education",
  publisher: "Rare Education",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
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
  ...(runtime.googleSiteVerification
    ? {
        verification: {
          google: runtime.googleSiteVerification,
        },
      }
    : {}),
  icons: {
    icon: [
      { url: "/images/logo/fav.webp", type: "image/webp" },
    ],
    shortcut: "/images/logo/fav.webp",
    apple: "/images/logo/fav.webp",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    title:
      "Rare Education | Official University Contractor for MBBS Abroad",
    description:
      "Direct MBBS Abroad admissions in NMC & WHO recognized government medical universities across Uzbekistan, Mongolia, and the Philippines. Transparent fees, Indian mess & 24/7 campus coordinators.",
    siteName: "Rare Education",
    images: [
      {
        url: "/images/mbbs-abroad-consultancy-in-india-best.webp",
        width: 1200,
        height: 630,
        alt: "Rare Education — Official University Contractor for MBBS Abroad",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Rare Education | Official University Contractor for MBBS Abroad",
    description:
      "Direct NMC & WHO recognized MBBS admissions in Uzbekistan, Mongolia & the Philippines with transparent fees and Indian hostel support.",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
  };
}

export const viewport: Viewport = {
  themeColor: "#002147",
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
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
      </head>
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
