export default function JsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        "@id": "https://rareeducation.com/#organization",
        name: "Rare Education",
        url: "https://rareeducation.com",
        logo: "https://rareeducation.com/images/logo/main-logo.webp",
        description:
          "Rare Education is a premier overseas education consultancy specializing in MBBS Abroad and international university admissions across Uzbekistan, Russia, Kazakhstan, Georgia, and Europe.",
        areaServed: ["India", "Uzbekistan", "Russia", "Kazakhstan", "Georgia"],
        serviceType: [
          "MBBS Abroad Admissions",
          "Overseas University Selection",
          "Student Visa Assistance",
          "Apostille & Document Legalization",
          "On-Ground Student Support Abroad",
        ],
      },
      {
        "@type": "WebSite",
        "@id": "https://rareeducation.com/#website",
        url: "https://rareeducation.com",
        name: "Rare Education - Overseas Admissions",
        publisher: {
          "@id": "https://rareeducation.com/#organization",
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
