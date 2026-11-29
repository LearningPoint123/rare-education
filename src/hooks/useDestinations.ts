"use client";

import { useEffect, useState } from "react";

export interface ActiveDestination {
  _id?: string;
  country: string;
  flag?: string;
  tag?: string;
  slug?: string;
  isActive?: boolean;
}

const DEFAULT_DESTINATIONS: ActiveDestination[] = [
  { country: "Uzbekistan", flag: "🇺🇿", tag: "NMC & WHO Recognized" },
  { country: "Mongolia", flag: "🇲🇳", tag: "Emerging Medical Hub" },
  { country: "Philippines", flag: "🇵🇭", tag: "US-Based Curriculum" },
];

const DEFAULT_UNIVERSITIES_BY_COUNTRY: Record<string, string[]> = {
  Uzbekistan: [
    "Samarkand State Medical University",
    "Tashkent Medical Academy",
    "Bukhara State Medical Institute",
  ],
  Mongolia: [
    "Mongolian National University",
    "Ikh Zasag International University",
  ],
  Philippines: ["AMA School of Medicine"],
};

export function useDestinations() {
  const [destinations, setDestinations] = useState<ActiveDestination[]>(DEFAULT_DESTINATIONS);
  const [universitiesByCountry, setUniversitiesByCountry] = useState<Record<string, string[]>>(
    DEFAULT_UNIVERSITIES_BY_COUNTRY
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/destinations").then((r) => r.json()).catch(() => null),
      fetch("/api/universities").then((r) => r.json()).catch(() => null),
    ])
      .then(([destData, uniData]) => {
        if (!active) return;

        if (destData?.success && Array.isArray(destData.destinations)) {
          const activeDests = destData.destinations.filter(
            (d: ActiveDestination) => d.isActive !== false && d.country
          );
          if (activeDests.length > 0) {
            setDestinations(activeDests);
          }
        }

        if (uniData?.success && Array.isArray(uniData.universities)) {
          const grouped: Record<string, string[]> = {};
          for (const u of uniData.universities) {
            if (u.isActive !== false && u.country && u.name) {
              if (!grouped[u.country]) grouped[u.country] = [];
              if (!grouped[u.country].includes(u.name)) {
                grouped[u.country].push(u.name);
              }
            }
          }
          if (Object.keys(grouped).length > 0) {
            setUniversitiesByCountry(grouped);
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const countries = destinations.map((d) => d.country);

  return {
    destinations,
    countries,
    universitiesByCountry,
    loading,
  };
}
