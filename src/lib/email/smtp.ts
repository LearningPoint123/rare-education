import nodemailer from "nodemailer";

export interface EmailSendResult {
  sent: boolean;
  skipped?: boolean;
  messageId?: string;
  error?: string;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim() || "";
  const port = Number(process.env.SMTP_PORT || "587");
  const user = process.env.SMTP_USER?.trim() || "";
  const pass = process.env.SMTP_PASS || "";
  const secureEnv = (process.env.SMTP_SECURE || "").toLowerCase().trim();
  const secure = secureEnv === "true" || port === 465;
  const from =
    process.env.SMTP_FROM?.trim() ||
    (user ? `"Rare Global Support" <${user}>` : "");

  return { host, port, user, pass, secure, from };
}

export async function sendMailSafely(params: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<EmailSendResult> {
  const to = params.to.trim();
  if (!to) {
    return { sent: false, skipped: true, error: "Recipient email address is empty." };
  }

  const cfg = getSmtpConfig();
  if (!cfg.host || !cfg.user || !cfg.pass) {
    const msg =
      "SMTP is not configured (missing SMTP_HOST, SMTP_USER, or SMTP_PASS in environment).";
    console.warn("[Mailer]", msg);
    return { sent: false, skipped: true, error: msg };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: cfg.host,
      port: Number.isFinite(cfg.port) && cfg.port > 0 ? cfg.port : 587,
      secure: cfg.secure,
      auth: {
        user: cfg.user,
        pass: cfg.pass,
      },
    });

    const info = await transporter.sendMail({
      from: cfg.from || cfg.user,
      to,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });

    return {
      sent: true,
      messageId: info.messageId || "",
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to send email";
    console.error("[Mailer] Email dispatch error:", message);
    return {
      sent: false,
      error: message,
    };
  }
}
