export const DEFAULT_SITE_NAME = "Rare Education";
export const DEFAULT_OFFICE_ADDRESS =
  "Vatika Business Centre, 1st Floor, Suite No - S 11, Tower-A, Bhutani Cyber Park, C Block, Phase 2, Industrial Area, Sector 62, Noida, Uttar Pradesh 201309";
export const DEFAULT_CONTACT_PHONE = "+91 77177 82184";
export const DEFAULT_CONTACT_EMAIL = "hello@rareeducation.in";
export const DEFAULT_WHATSAPP_RAW = "+917717782184";

export const DEFAULT_SOCIAL_LINKS = {
  whatsapp: DEFAULT_WHATSAPP_RAW,
  facebook: "https://facebook.com/rareeducation",
  instagram: "https://instagram.com/rareeducation",
  youtube: "https://youtube.com/@rareeducation",
  linkedin: "https://linkedin.com/company/rareeducation",
  twitter: "https://x.com/rareeducation",
};

export function formatTelHref(phone?: string | null): string {
  const clean = (phone || DEFAULT_CONTACT_PHONE).replace(/[^0-9+]/g, "");
  return `tel:${clean || "+917717782184"}`;
}

export function formatWhatsAppDigits(whatsappOrPhone?: string | null): string {
  const raw = whatsappOrPhone || DEFAULT_WHATSAPP_RAW;
  if (raw.startsWith("http")) {
    const m = raw.match(/wa\.me\/([0-9]+)/);
    if (m?.[1]) return m[1];
  }
  const digits = raw.replace(/[^0-9]/g, "");
  return digits || "917717782184";
}

export function formatWhatsAppUrl(whatsappOrPhone?: string | null): string {
  const raw = whatsappOrPhone || DEFAULT_WHATSAPP_RAW;
  if (raw.startsWith("http")) return raw;
  return `https://wa.me/${formatWhatsAppDigits(raw)}`;
}
