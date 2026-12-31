import dbConnect from "@/lib/dbConnect";
import CompanySetting from "@/models/CompanySetting";
import { EmailSendResult, escapeHtml, sendMailSafely } from "./smtp";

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

export interface LeadAutoReplyContext {
  fullName: string;
  phone: string;
  email: string;
  targetCountry?: string;
  targetUniversity?: string;
  city?: string;
  state?: string;
  intakeYear?: string;
  neetScore?: number;
  notes?: string;
  leadId?: string;
}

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

function interpolateTemplate(
  template: string,
  values: Record<string, string>
): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (match, key) => {
    return Object.prototype.hasOwnProperty.call(values, key)
      ? values[key]
      : match;
  });
}

function formatIstTimestamp(date: Date): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

export function buildAutoReplyEmailPayload(
  config: LeadAutoReplyConfig,
  ctx: LeadAutoReplyContext
): { subject: string; text: string; html: string } {
  const safeName = ctx.fullName.trim() || "Student";
  const safeCountry = (ctx.targetCountry || "Uzbekistan").trim();
  const safeUniversity = (ctx.targetUniversity || "To be decided").trim();
  const safeCity =
    [ctx.city?.trim(), ctx.state?.trim()].filter(Boolean).join(", ") || "India";
  const safeIntake = (ctx.intakeYear || "2026-2027").trim();

  const isCareer = safeCountry.toLowerCase() === "career application";
  const displayDestination = isCareer
    ? safeUniversity !== "To be decided"
      ? `Career (${safeUniversity})`
      : "Career Application"
    : `MBBS in ${safeCountry}`;

  const tokens: Record<string, string> = {
    name: safeName,
    phone: ctx.phone.trim() || "N/A",
    email: ctx.email.trim() || "",
    country: isCareer ? displayDestination : safeCountry,
    university: safeUniversity,
    city: safeCity,
    intakeYear: safeIntake,
    neetScore: ctx.neetScore ? String(ctx.neetScore) : "N/A",
  };

  const subject = (
    isCareer
      ? `Application Received for ${safeUniversity !== "To be decided" ? safeUniversity : "Career Role"}, ${safeName} – Rare Education`
      : interpolateTemplate(config.subject, tokens)
  ).replace(/[\r\n]+/g, " ");
  const heading = isCareer
    ? "Your Career Application Has Been Received"
    : interpolateTemplate(config.heading, tokens);
  const badgeText = interpolateTemplate(config.badgeText, tokens);
  const renderedBody = isCareer
    ? [
        `Dear ${safeName},`,
        "",
        `Thank you for applying for the position of ${safeUniversity !== "To be decided" ? safeUniversity : "Rare Education Team"} (Phone: ${tokens.phone}).`,
        "",
        "Our HR & Operations team has received your application details and will contact you if your profile is shortlisted for the next round.",
        "",
        "Warm regards,",
        "Rare Education HR & Operations Desk",
      ].join("\n")
    : interpolateTemplate(config.body, tokens);
  const footerNote = interpolateTemplate(config.footerNote, tokens);

  const submittedAt = formatIstTimestamp(new Date());

  const plainText = [
    renderedBody,
    "",
    isCareer ? "--- Submitted Application Summary ---" : "--- Submitted Inquiry Summary ---",
    `Name: ${tokens.name}`,
    `Phone: ${tokens.phone}`,
    isCareer
      ? `Applied Role: ${safeUniversity !== "To be decided" ? safeUniversity : "General Application"}`
      : `Target Country: MBBS in ${safeCountry}`,
    !isCareer && safeUniversity !== "To be decided"
      ? `Preferred University: ${safeUniversity}`
      : "",
    !isCareer ? `Intake: ${safeIntake}` : "",
    `Submitted At: ${submittedAt} IST`,
    "",
    footerNote,
  ]
    .filter(Boolean)
    .join("\n");

  const bodyHtmlParagraphs = renderedBody
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map(
      (block) =>
        `<p style="margin:0 0 14px;color:#334155;font-size:14px;line-height:1.65;">${escapeHtml(
          block
        ).replace(/\n/g, "<br/>")}</p>`
    )
    .join("");

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:24px 12px;">
          <tr>
            <td align="center">
              <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;">
                <tr>
                  <td style="background:#002147;padding:22px 28px;color:#ffffff;">
                    <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#ffdf00;margin-bottom:6px;">
                      ${escapeHtml(badgeText)}
                    </div>
                    <h1 style="margin:0;font-size:20px;line-height:1.3;font-weight:700;color:#ffffff;">
                      ${escapeHtml(heading)}
                    </h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding:26px 28px;">
                    ${bodyHtmlParagraphs}
                    <div style="margin-top:18px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px 16px;font-size:13px;color:#334155;">
                      <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:#002147;margin-bottom:8px;">
                        ${isCareer ? "Submitted Application Details" : "Submitted Inquiry Details"}
                      </div>
                      <p style="margin:3px 0;"><strong>${isCareer ? "Applicant Name:" : "Student Name:"}</strong> ${escapeHtml(tokens.name)}</p>
                      <p style="margin:3px 0;"><strong>Phone:</strong> ${escapeHtml(tokens.phone)}</p>
                      ${
                        isCareer
                          ? `<p style="margin:3px 0;"><strong>Applied Role:</strong> ${escapeHtml(safeUniversity !== "To be decided" ? safeUniversity : "General Application")}</p>`
                          : `<p style="margin:3px 0;"><strong>Target Country:</strong> MBBS in ${escapeHtml(safeCountry)}</p>${
                              safeUniversity !== "To be decided"
                                ? `<p style="margin:3px 0;"><strong>University:</strong> ${escapeHtml(safeUniversity)}</p>`
                                : ""
                            }<p style="margin:3px 0;"><strong>Intake:</strong> ${escapeHtml(safeIntake)}</p>`
                      }
                      <p style="margin:3px 0;"><strong>Submitted At:</strong> ${escapeHtml(submittedAt)} IST</p>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="background:#f8fafc;padding:16px 28px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;line-height:1.5;">
                    ${escapeHtml(footerNote)}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;

  return { subject, text: plainText, html };
}

export async function sendLeadAutoReplyAndAdminAlert(
  ctx: LeadAutoReplyContext
): Promise<{
  autoReply: EmailSendResult;
  adminAlert?: EmailSendResult;
}> {
  const cleanRecipient = (ctx.email || "").trim();
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanRecipient);

  await dbConnect();
  const setting = await CompanySetting.collection.findOne(
    {},
    { projection: { smtpConfig: 1, email: 1 } }
  );
  const sc = (setting?.smtpConfig || {}) as Record<string, unknown>;
  const autoReplyConfig = sanitizeAutoReplyConfig(sc.autoReply);

  let autoReplyResult: EmailSendResult = {
    sent: false,
    skipped: true,
    error: "No valid visitor email provided.",
  };

  if (!autoReplyConfig.enabled) {
    autoReplyResult = {
      sent: false,
      skipped: true,
      error: "Auto-reply email is disabled in SMTP settings.",
    };
  } else if (isValidEmail) {
    const payload = buildAutoReplyEmailPayload(autoReplyConfig, {
      ...ctx,
      email: cleanRecipient,
    });
    autoReplyResult = await sendMailSafely({
      to: cleanRecipient,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
    });
  }

  let adminAlertResult: EmailSendResult | undefined;
  if (autoReplyConfig.notifyAdmin) {
    const fallbackAdmin =
      (typeof sc.replyTo === "string" && sc.replyTo.trim()) ||
      (typeof sc.user === "string" && sc.user.trim()) ||
      (typeof setting?.email === "string" && setting.email.trim()) ||
      "";
    const targetAdminEmail = autoReplyConfig.adminEmail || fallbackAdmin;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetAdminEmail)) {
      const safeName = ctx.fullName.trim() || "New Lead";
      const safeCountry = (ctx.targetCountry || "Uzbekistan").trim();
      const isCareerAlert = safeCountry.toLowerCase() === "career application";
      const alertSubject = isCareerAlert
        ? `New Career Application: ${safeName}${ctx.targetUniversity ? ` (${ctx.targetUniversity})` : ""}`
        : `New Website Inquiry: ${safeName} (${safeCountry})`;
      const alertText = [
        isCareerAlert
          ? "New Career Application Received on Rare Education Website"
          : "New Inquiry Received on Rare Education Website",
        "",
        `Name: ${safeName}`,
        `Phone: ${ctx.phone}`,
        `Email: ${cleanRecipient || "Not provided"}`,
        isCareerAlert
          ? `Applied Position: ${ctx.targetUniversity || "General Application"}`
          : `Target Country: ${safeCountry}`,
        !isCareerAlert && ctx.targetUniversity ? `University: ${ctx.targetUniversity}` : "",
        ctx.city || ctx.state
          ? `Location: ${[ctx.city, ctx.state].filter(Boolean).join(", ")}`
          : "",
        ctx.neetScore ? `NEET Score: ${ctx.neetScore}` : "",
        ctx.notes ? `Notes: ${ctx.notes}` : "",
        "",
        `Auto-reply status: ${
          autoReplyResult.sent
            ? `Sent to ${cleanRecipient}`
            : autoReplyResult.skipped
            ? "Skipped"
            : `Failed (${autoReplyResult.error})`
        }`,
      ]
        .filter(Boolean)
        .join("\n");

      const alertHtml = `
        <!DOCTYPE html>
        <html>
          <body style="margin:0;padding:24px;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
            <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;">
              <div style="background:#002147;padding:18px 24px;color:#ffffff;">
                <div style="font-size:11px;font-weight:700;letter-spacing:1px;color:#ffdf00;text-transform:uppercase;margin-bottom:4px;">
                  ${isCareerAlert ? "NEW CAREER APPLICATION ALERT" : "NEW WEBSITE INQUIRY ALERT"}
                </div>
                <h2 style="margin:0;font-size:18px;">${escapeHtml(safeName)} — ${escapeHtml(
                  isCareerAlert
                    ? ctx.targetUniversity || "Career Application"
                    : `MBBS in ${safeCountry}`
                )}</h2>
              </div>
              <div style="padding:20px 24px;font-size:13px;line-height:1.6;color:#334155;">
                <p style="margin:4px 0;"><strong>Phone:</strong> ${escapeHtml(ctx.phone)}</p>
                <p style="margin:4px 0;"><strong>Email:</strong> ${escapeHtml(cleanRecipient || "Not provided")}</p>
                ${
                  isCareerAlert
                    ? `<p style="margin:4px 0;"><strong>Applied Role:</strong> ${escapeHtml(ctx.targetUniversity || "General Application")}</p>`
                    : `<p style="margin:4px 0;"><strong>Country:</strong> ${escapeHtml(safeCountry)}</p>${
                        ctx.targetUniversity ? `<p style="margin:4px 0;"><strong>University:</strong> ${escapeHtml(ctx.targetUniversity)}</p>` : ""
                      }`
                }
                ${ctx.city || ctx.state ? `<p style="margin:4px 0;"><strong>Location:</strong> ${escapeHtml([ctx.city, ctx.state].filter(Boolean).join(", "))}</p>` : ""}
                ${ctx.neetScore ? `<p style="margin:4px 0;"><strong>NEET Score:</strong> ${escapeHtml(String(ctx.neetScore))}</p>` : ""}
                ${ctx.notes ? `<p style="margin:8px 0 0;padding:10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;"><strong>Notes:</strong> ${escapeHtml(ctx.notes)}</p>` : ""}
              </div>
            </div>
          </body>
        </html>
      `;

      adminAlertResult = await sendMailSafely({
        to: targetAdminEmail,
        subject: alertSubject,
        text: alertText,
        html: alertHtml,
      });
    }
  }

  return {
    autoReply: autoReplyResult,
    ...(adminAlertResult ? { adminAlert: adminAlertResult } : {}),
  };
}
