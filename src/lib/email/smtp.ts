import nodemailer from "nodemailer";
import dbConnect from "@/lib/dbConnect";
import CompanySetting from "@/models/CompanySetting";
import { decryptForSuperAdmin } from "@/lib/crypto/vault";

export interface EmailSendResult {
  sent: boolean;
  skipped?: boolean;
  messageId?: string;
  error?: string;
  diagnostics?: {
    source: "database" | "environment" | "test_override";
    mode: "gmail_app_password" | "custom_smtp";
    host: string;
    port: number;
    secure: boolean;
    user: string;
    from: string;
    durationMs: number;
  };
}

export interface SmtpRuntimeOverride {
  mode: "gmail_app_password" | "custom_smtp";
  host?: string;
  port?: number;
  secure?: boolean;
  user: string;
  pass?: string;
  fromName?: string;
  fromEmail?: string;
  replyTo?: string;
}

interface ResolvedSmtpConfig {
  source: "database" | "environment" | "test_override";
  mode: "gmail_app_password" | "custom_smtp";
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  replyTo?: string;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatFromHeader(fromName: string, fromEmail: string, fallbackUser: string): string {
  const email = (fromEmail || fallbackUser || "").trim();
  if (!email) return "";
  if (email.includes("<") && email.includes(">")) return email;
  const name = fromName.trim().replace(/"/g, "");
  return name ? `"${name}" <${email}>` : `"Rare Global Support" <${email}>`;
}

function normalizeSmtpPass(pass: string, mode: "gmail_app_password" | "custom_smtp", host: string): string {
  if (!pass) return "";
  if (mode === "gmail_app_password" || host.toLowerCase() === "smtp.gmail.com") {
    return pass.replace(/\s+/g, "");
  }
  return pass;
}

function getEnvSmtpConfig(): ResolvedSmtpConfig | null {
  const host = process.env.SMTP_HOST?.trim() || "";
  const port = Number(process.env.SMTP_PORT || "587");
  const user = process.env.SMTP_USER?.trim() || "";
  const rawPass = process.env.SMTP_PASS || "";
  if (!host || !user || !rawPass) return null;

  const secureEnv = (process.env.SMTP_SECURE || "").toLowerCase().trim();
  const resolvedPort = Number.isFinite(port) && port > 0 ? port : 587;
  const secure = secureEnv === "true" || resolvedPort === 465;
  const mode: "gmail_app_password" | "custom_smtp" =
    host.toLowerCase() === "smtp.gmail.com" ? "gmail_app_password" : "custom_smtp";
  const pass = normalizeSmtpPass(rawPass, mode, host);
  const from =
    process.env.SMTP_FROM?.trim() ||
    (user ? `"Rare Global Support" <${user}>` : "");

  return {
    source: "environment",
    mode,
    host,
    port: resolvedPort,
    secure,
    user,
    pass,
    from,
  };
}

export function getEnvSmtpStatus() {
  const cfg = getEnvSmtpConfig();
  return {
    configured: Boolean(cfg),
    host: cfg?.host || "",
    port: cfg?.port || 587,
    secure: cfg?.secure || false,
    user: cfg?.user || "",
    mode: cfg?.mode || "gmail_app_password",
  };
}

async function getDbSmtpConfig(): Promise<ResolvedSmtpConfig | null> {
  try {
    await dbConnect();
    const setting = await CompanySetting.collection.findOne(
      {},
      { projection: { smtpConfig: 1 } }
    );
    const sc = setting?.smtpConfig as Record<string, unknown> | undefined;
    if (!sc || !sc.enabled) return null;

    const mode: "gmail_app_password" | "custom_smtp" =
      sc.mode === "custom_smtp" ? "custom_smtp" : "gmail_app_password";
    const host =
      mode === "gmail_app_password"
        ? "smtp.gmail.com"
        : typeof sc.host === "string"
        ? sc.host.trim()
        : "";
    const parsedPort = Number(sc.port) || 587;
    const port = parsedPort > 0 ? parsedPort : 587;
    const secure = Boolean(sc.secure) || port === 465;
    const user = typeof sc.user === "string" ? sc.user.trim() : "";
    const decryptedPass = decryptForSuperAdmin(
      typeof sc.passEncrypted === "string" ? sc.passEncrypted : undefined
    );
    const pass = normalizeSmtpPass(decryptedPass, mode, host);

    if (!host || !user || !pass) return null;

    return {
      source: "database",
      mode,
      host,
      port,
      secure,
      user,
      pass,
      from: formatFromHeader(
        typeof sc.fromName === "string" && sc.fromName
          ? sc.fromName
          : "Rare Global Support",
        typeof sc.fromEmail === "string" ? sc.fromEmail : "",
        user
      ),
      replyTo:
        typeof sc.replyTo === "string" ? sc.replyTo.trim() || undefined : undefined,
    };
  } catch (err) {
    console.warn("[Mailer] Failed to read DB SMTP config, checking env fallback:", err);
    return null;
  }
}

async function resolveSmtpConfig(override?: SmtpRuntimeOverride): Promise<ResolvedSmtpConfig | null> {
  if (override) {
    const mode: "gmail_app_password" | "custom_smtp" =
      override.mode === "custom_smtp" ? "custom_smtp" : "gmail_app_password";
    const host =
      mode === "gmail_app_password" ? "smtp.gmail.com" : (override.host || "").trim();
    const parsedPort = Number(override.port) || 587;
    const port = parsedPort > 0 ? parsedPort : 587;
    const secure = Boolean(override.secure) || port === 465;
    const user = (override.user || "").trim();

    let rawPass = override.pass || "";
    if (!rawPass) {
      try {
        await dbConnect();
        const setting = await CompanySetting.findOne().select("smtpConfig.passEncrypted").lean();
        rawPass = decryptForSuperAdmin(setting?.smtpConfig?.passEncrypted);
      } catch {
        rawPass = "";
      }
    }
    const pass = normalizeSmtpPass(rawPass, mode, host);

    if (!host || !user || !pass) return null;

    return {
      source: "test_override",
      mode,
      host,
      port,
      secure,
      user,
      pass,
      from: formatFromHeader(override.fromName || "Rare Global Support", override.fromEmail || "", user),
      replyTo: (override.replyTo || "").trim() || undefined,
    };
  }

  const dbCfg = await getDbSmtpConfig();
  if (dbCfg) return dbCfg;

  return getEnvSmtpConfig();
}

export async function sendMailSafely(params: {
  to: string;
  subject: string;
  text: string;
  html: string;
  overrideConfig?: SmtpRuntimeOverride;
  verifyFirst?: boolean;
}): Promise<EmailSendResult> {
  const startedAt = Date.now();
  const to = params.to.trim();
  if (!to) {
    return { sent: false, skipped: true, error: "Recipient email address is empty." };
  }

  const cfg = await resolveSmtpConfig(params.overrideConfig);
  if (!cfg) {
    const msg =
      "SMTP is not configured (enable SMTP in Super Admin Settings or configure SMTP_HOST, SMTP_USER, and SMTP_PASS in environment).";
    console.warn("[Mailer]", msg);
    return { sent: false, skipped: true, error: msg };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      auth: {
        user: cfg.user,
        pass: cfg.pass,
      },
      connectionTimeout: 12000,
      greetingTimeout: 12000,
      socketTimeout: 15000,
    });

    if (params.verifyFirst) {
      await transporter.verify();
    }

    const info = await transporter.sendMail({
      from: cfg.from || cfg.user,
      to,
      replyTo: cfg.replyTo,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });

    return {
      sent: true,
      messageId: info.messageId || "",
      diagnostics: {
        source: cfg.source,
        mode: cfg.mode,
        host: cfg.host,
        port: cfg.port,
        secure: cfg.secure,
        user: cfg.user,
        from: cfg.from || cfg.user,
        durationMs: Date.now() - startedAt,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to send email";
    console.error("[Mailer] Email dispatch error:", message);
    return {
      sent: false,
      error: message,
      diagnostics: {
        source: cfg.source,
        mode: cfg.mode,
        host: cfg.host,
        port: cfg.port,
        secure: cfg.secure,
        user: cfg.user,
        from: cfg.from || cfg.user,
        durationMs: Date.now() - startedAt,
      },
    };
  }
}
