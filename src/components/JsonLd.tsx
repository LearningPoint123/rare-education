const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://rareeducation.com").replace(/\/+$/, "");

export default function JsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        "@id": `${siteUrl}/#organization`,
        name: "Rare Education",
        alternateName: ["Rare Edutech", "Rare Education MBBS Abroad"],
        url: siteUrl,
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
          streetAddress: "35, 2nd floor, Opp. Metropolitan Girls High School, Six Mile, Panjabari Road",
          addressLocality: "Guwahati",
          addressRegion: "Assam",
          postalCode: "781022",
          addressCountry: "IN",
        },
        sameAs: [
          "https://facebook.com/rareeducation",
          "https://instagram.com/rareeducation",
          "https://youtube.com/@rareeducation",
          "https://linkedin.com/company/rareeducation",
          "https://x.com/rareeducation",
        ],
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: "+91-96690-19969",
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
            urlTemplate: `${siteUrl}/our-partners?q={search_term_string}`,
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
