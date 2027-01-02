export interface LeadAutoReplyConfig {
  enabled: boolean;
  notifyAdmin: boolean;
  adminEmail: string;
  badgeText: string;
  subject: string;
  heading: string;
  body: string;
  footerNote: string;
}

export const DEFAULT_LEAD_AUTO_REPLY: LeadAutoReplyConfig = {
  enabled: true,
  notifyAdmin: false,
  adminEmail: "",
  badgeText: "RARE EDUCATION • ADMISSIONS DESK",
  subject: "Thank You for Your MBBS Abroad Inquiry, {{name}} – Rare Education",
  heading: "We Have Received Your Admission Inquiry",
  body: [
    "Dear {{name}},",
    "",
    "Thank you for contacting Rare Education regarding MBBS in {{country}} ({{intakeYear}}).",
    "",
    "Our senior MBBS counsellor has received your inquiry (Registered Mobile: {{phone}}) and will reach out shortly with official university fee structures, NMC 2021 Gazette eligibility verification, and available seat details.",
    "",
    "For immediate assistance, feel free to call or WhatsApp our official admissions desk at +91 96676 44116.",
    "",
    "Warm regards,",
    "Rare Education Admissions Desk",
  ].join("\n"),
  footerNote:
    "This is an automated confirmation email from Rare Education Consultancy Pvt Ltd. Need help? Call +91 96676 44116 or reply to this email.",
};

export const AUTO_REPLY_PLACEHOLDERS = [
  { token: "{{name}}", description: "Student / Visitor Name" },
  { token: "{{phone}}", description: "Mobile Number" },
  { token: "{{email}}", description: "Visitor Email" },
  { token: "{{country}}", description: "Target Country" },
  { token: "{{university}}", description: "Target University" },
  { token: "{{city}}", description: "City / State" },
  { token: "{{intakeYear}}", description: "Admission Intake Year" },
];

export function sanitizeAutoReplyConfig(raw: unknown): LeadAutoReplyConfig {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    enabled:
      typeof obj.enabled === "boolean"
        ? obj.enabled
        : DEFAULT_LEAD_AUTO_REPLY.enabled,
    notifyAdmin: Boolean(obj.notifyAdmin),
    adminEmail: typeof obj.adminEmail === "string" ? obj.adminEmail.trim() : "",
    badgeText:
      typeof obj.badgeText === "string" && obj.badgeText.trim()
        ? obj.badgeText.trim()
        : DEFAULT_LEAD_AUTO_REPLY.badgeText,
    subject:
      typeof obj.subject === "string" && obj.subject.trim()
        ? obj.subject.trim()
        : DEFAULT_LEAD_AUTO_REPLY.subject,
    heading:
      typeof obj.heading === "string" && obj.heading.trim()
        ? obj.heading.trim()
        : DEFAULT_LEAD_AUTO_REPLY.heading,
    body:
      typeof obj.body === "string" && obj.body.trim()
        ? obj.body
        : DEFAULT_LEAD_AUTO_REPLY.body,
    footerNote:
      typeof obj.footerNote === "string" && obj.footerNote.trim()
        ? obj.footerNote.trim()
        : DEFAULT_LEAD_AUTO_REPLY.footerNote,
  };
}
