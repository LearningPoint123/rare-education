"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_SITE_NAME,
  DEFAULT_OFFICE_ADDRESS,
  DEFAULT_CONTACT_PHONE,
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_WHATSAPP_RAW,
  formatTelHref,
  formatWhatsAppDigits,
  formatWhatsAppUrl,
} from "@/lib/siteConfig";

export interface DynamicSiteContact {
  siteName: string;
  address: string;
  contactPhone: string;
  contactPhoneHref: string;
  contactEmail: string;
  whatsappClean: string;
  whatsappDigits: string;
}

const DEFAULT_STATE: DynamicSiteContact = {
  siteName: DEFAULT_SITE_NAME,
  address: DEFAULT_OFFICE_ADDRESS,
  contactPhone: DEFAULT_CONTACT_PHONE,
  contactPhoneHref: formatTelHref(DEFAULT_CONTACT_PHONE),
  contactEmail: DEFAULT_CONTACT_EMAIL,
  whatsappClean: formatWhatsAppUrl(DEFAULT_WHATSAPP_RAW),
  whatsappDigits: formatWhatsAppDigits(DEFAULT_WHATSAPP_RAW),
};

let cachedContact: DynamicSiteContact | null = null;
let inflightPromise: Promise<DynamicSiteContact> | null = null;

function loadSiteContact(): Promise<DynamicSiteContact> {
  if (cachedContact) return Promise.resolve(cachedContact);
  if (!inflightPromise) {
    inflightPromise = fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        const s = data?.settings;
        if (!s) return DEFAULT_STATE;
        const phone = s.contactPhone || DEFAULT_CONTACT_PHONE;
        const whatsapp = s.socialLinks?.whatsapp || phone || DEFAULT_WHATSAPP_RAW;
        const next: DynamicSiteContact = {
          siteName: s.siteName || DEFAULT_SITE_NAME,
          address: s.address || DEFAULT_OFFICE_ADDRESS,
          contactPhone: phone,
          contactPhoneHref: formatTelHref(phone),
          contactEmail: s.contactEmail || DEFAULT_CONTACT_EMAIL,
          whatsappClean: formatWhatsAppUrl(whatsapp),
          whatsappDigits: formatWhatsAppDigits(whatsapp),
        };
        cachedContact = next;
        return next;
      })
      .catch(() => DEFAULT_STATE);
  }
  return inflightPromise;
}

export function useSiteContact(): DynamicSiteContact {
  const [contact, setContact] = useState<DynamicSiteContact>(cachedContact || DEFAULT_STATE);

  useEffect(() => {
    let active = true;
    loadSiteContact().then((data) => {
      if (active) setContact(data);
    });
    return () => {
      active = false;
    };
  }, []);

  return contact;
}
