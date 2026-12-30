import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import CompanySetting from "@/models/CompanySetting";
import { cacheLife, cacheTag } from "next/cache";

async function getDynamicSiteSettings() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("site-settings");
  try {
    await dbConnect();
    const [s, doc] = await Promise.all([
      SiteSetting.findOne().lean(),
      CompanySetting.collection.findOne(
        {},
        { projection: { "runtimeEnvConfig.siteUrl": 1 } }
      ),
    ]);
    const dbSiteUrl =
      typeof doc?.runtimeEnvConfig?.siteUrl === "string"
        ? doc.runtimeEnvConfig.siteUrl.trim()
        : "";
    return {
      settings: s ? JSON.parse(JSON.stringify(s)) : null,
      dynamicSiteUrl: dbSiteUrl.replace(/\/+$/, ""),
    };
  } catch {
    return { settings: null, dynamicSiteUrl: "" };
  }
}

export default async function JsonLd() {
  const { settings, dynamicSiteUrl } = await getDynamicSiteSettings();
  const siteUrl =
    dynamicSiteUrl ||
    (process.env.NEXT_PUBLIC_SITE_URL || "https://rareeducation.com").replace(/\/+$/, "");
  const officeAddress =
    settings?.address ||
    "Vatika Business Centre, 1st Floor, Suite No - S 11, Tower-A, Bhutani Cyber Park, C Block, Phase 2, Industrial Area, Sector 62, Noida, Uttar Pradesh 201309";
  const contactPhone = settings?.contactPhone || "+919667644116";
  const contactEmail = settings?.contactEmail || "hello@rareeducation.in";
  const socialLinks = settings?.socialLinks || {};
  const sameAs = [
    socialLinks.facebook || "https://facebook.com/rareeducation",
    socialLinks.instagram || "https://instagram.com/rareeducation",
    socialLinks.youtube || "https://youtube.com/@rareeducation",
    socialLinks.linkedin || "https://linkedin.com/company/rareeducation",
    socialLinks.twitter || "https://x.com/rareeducation",
  ].filter(Boolean);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        "@id": `${siteUrl}/#organization`,
        name: settings?.siteName || "Rare Education",
        alternateName: ["Rare Edutech", "Rare Education MBBS Abroad"],
        url: siteUrl,
        email: contactEmail,
        telephone: contactPhone,
        logo: {
          "@type": "ImageObject",
          url: `${siteUrl}/images/logo/main-logo.webp`,
        },
        image: `${siteUrl}/images/mbbs-abroad-consultancy-in-india-best.webp`,
        description:
          "Rare Education is an Official University Contractor for NMC & WHO recognized MBBS Abroad admissions in Uzbekistan, Mongolia, and the Philippines, offering direct university admissions, Indian hostels & mess, visa processing, and FMGE/NExT guidance.",
        founder: {
          "@type": "Person",
          name: "Dr. Rekib Uddin",
          jobTitle: "Founder & Director",
        },
        address: {
          "@type": "PostalAddress",
          streetAddress: officeAddress,
          addressLocality: "Noida",
          addressRegion: "Uttar Pradesh",
          postalCode: "201309",
          addressCountry: "IN",
        },
        sameAs,
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: contactPhone,
            email: contactEmail,
            contactType: "admissions",
            areaServed: ["IN", "UZ", "MN", "PH"],
            availableLanguage: ["English", "Hindi"],
          },
        ],
        areaServed: [
          { "@type": "Country", name: "India" },
          { "@type": "Country", name: "Uzbekistan" },
          { "@type": "Country", name: "Mongolia" },
          { "@type": "Country", name: "Philippines" },
        ],
        knowsAbout: [
          "MBBS Abroad",
          "MBBS in Uzbekistan",
          "MBBS in Mongolia",
          "MBBS in Philippines",
          "NMC FMGL 2021 Guidelines",
          "NEET UG Eligibility for MBBS Abroad",
          "FMGE and NExT Exam Guidance",
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "MBBS Abroad Direct Admission Programs",
          itemListElement: [
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Course",
                name: "MBBS in Uzbekistan (MD Physician)",
                description:
                  "NMC & WHO recognized English-medium MBBS admissions in Samarkand, Tashkent, Andijan & Bukhara government medical universities.",
                provider: { "@id": `${siteUrl}/#organization` },
                url: `${siteUrl}/mbbs-in-uzbekistan`,
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Course",
                name: "MBBS in Mongolia (MD General Medicine)",
                description:
                  "NMC & WHO recognized MBBS admissions in Mongolian National University & Ikh Zasag International University.",
                provider: { "@id": `${siteUrl}/#organization` },
                url: `${siteUrl}/mbbs-in-mongolia`,
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Course",
                name: "MBBS in Philippines (BS + MD)",
                description:
                  "English-medium US-pattern medical education at AMA School of Medicine with high FMGE/USMLE readiness.",
                provider: { "@id": `${siteUrl}/#organization` },
                url: `${siteUrl}/mbbs-in-philippines`,
              },
            },
          ],
        },
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "Rare Education — Official University Contractor for MBBS Abroad",
        inLanguage: "en-IN",
        publisher: {
          "@id": `${siteUrl}/#organization`,
        },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${siteUrl}/our-partners-university?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
