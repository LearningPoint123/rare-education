import nodemailer from "nodemailer";
import type SMTPTransport from "nodemailer/lib/smtp-transport";
import dbConnect from "@/lib/dbConnect";
import CompanySetting from "@/models/CompanySetting";
import { decryptForSuperAdmin } from "@/lib/crypto/vault";

export type SmtpMode = "gmail_app_password" | "custom_smtp" | "https_api";
export type HttpsEmailProvider = "google_apps_script" | "brevo_api" | "resend_api";

export interface EmailSendResult {
  sent: boolean;
  skipped?: boolean;
  messageId?: string;
  error?: string;
  diagnostics?: {
    source: "database" | "environment" | "test_override";
    mode: SmtpMode;
    host: string;
    port: number;
    secure: boolean;
    user: string;
    from: string;
    durationMs: number;
  };
}

export interface SmtpRuntimeOverride {
  mode: SmtpMode;
  apiProvider?: HttpsEmailProvider;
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
  mode: SmtpMode;
  apiProvider: HttpsEmailProvider;
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  fromName: string;
  fromEmail: string;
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

function normalizeSmtpPass(pass: string, mode: SmtpMode, host: string): string {
  if (!pass) return "";
  if (mode === "gmail_app_password" || host.toLowerCase() === "smtp.gmail.com") {
    return pass.replace(/\s+/g, "");
  }
  return pass.trim();
}

function normalizeMode(raw: unknown): SmtpMode {
  if (raw === "custom_smtp") return "custom_smtp";
  if (raw === "https_api") return "https_api";
  return "gmail_app_password";
}

function normalizeProvider(raw: unknown): HttpsEmailProvider {
  if (raw === "brevo_api") return "brevo_api";
  if (raw === "resend_api") return "resend_api";
  return "google_apps_script";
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
  const mode: SmtpMode =
    host.toLowerCase() === "smtp.gmail.com" ? "gmail_app_password" : "custom_smtp";
  const pass = normalizeSmtpPass(rawPass, mode, host);
  const from =
    process.env.SMTP_FROM?.trim() ||
    (user ? `"Rare Global Support" <${user}>` : "");

  return {
    source: "environment",
    mode,
    apiProvider: "google_apps_script",
    host,
    port: resolvedPort,
    secure,
    user,
    pass,
    fromName: "Rare Global Support",
    fromEmail: user,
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

    const mode = normalizeMode(sc.mode);
    const apiProvider = normalizeProvider(sc.apiProvider);
    const host =
      mode === "gmail_app_password"
        ? "smtp.gmail.com"
        : typeof sc.host === "string"
        ? sc.host.trim()
        : "";
    const parsedPort = Number(sc.port) || (mode === "https_api" ? 443 : 587);
    const port = parsedPort > 0 ? parsedPort : 587;
    const secure = mode === "https_api" ? true : Boolean(sc.secure) || port === 465;
    const user = typeof sc.user === "string" ? sc.user.trim() : "";
    const decryptedPass = decryptForSuperAdmin(
      typeof sc.passEncrypted === "string" ? sc.passEncrypted : undefined
    );
    const pass = normalizeSmtpPass(decryptedPass, mode, host);
    const fromName =
      typeof sc.fromName === "string" && sc.fromName.trim()
        ? sc.fromName.trim()
        : "Rare Global Support";
    const fromEmail =
      typeof sc.fromEmail === "string" && sc.fromEmail.trim()
        ? sc.fromEmail.trim()
        : user;
    const replyTo =
      typeof sc.replyTo === "string" ? sc.replyTo.trim() || undefined : undefined;

    if (mode === "https_api") {
      if (apiProvider === "google_apps_script") {
        if (!host) return null;
      } else if (!pass || !fromEmail) {
        return null;
      }
      return {
        source: "database",
        mode,
        apiProvider,
        host:
          apiProvider === "google_apps_script"
            ? host
            : apiProvider === "brevo_api"
            ? "api.brevo.com"
            : "api.resend.com",
        port: 443,
        secure: true,
        user: user || fromEmail,
        pass,
        fromName,
        fromEmail,
        from: formatFromHeader(fromName, fromEmail, user),
        replyTo,
      };
    }

    if (!host || !user || !pass) return null;

    return {
      source: "database",
      mode,
      apiProvider,
      host,
      port,
      secure,
      user,
      pass,
      fromName,
      fromEmail,
      from: formatFromHeader(fromName, fromEmail, user),
      replyTo,
    };
  } catch (err) {
    console.warn("[Mailer] Failed to read DB SMTP config, checking env fallback:", err);
    return null;
  }
}

async function resolveSmtpConfig(override?: SmtpRuntimeOverride): Promise<ResolvedSmtpConfig | null> {
  if (override) {
    const mode = normalizeMode(override.mode);
    const apiProvider = normalizeProvider(override.apiProvider);
    const host =
      mode === "gmail_app_password" ? "smtp.gmail.com" : (override.host || "").trim();
    const parsedPort = Number(override.port) || (mode === "https_api" ? 443 : 587);
    const port = parsedPort > 0 ? parsedPort : 587;
    const secure = mode === "https_api" ? true : Boolean(override.secure) || port === 465;
    const user = (override.user || "").trim();
    const fromName = (override.fromName || "").trim() || "Rare Global Support";
    const fromEmail = (override.fromEmail || "").trim() || user;
    const replyTo = (override.replyTo || "").trim() || undefined;

    let rawPass = override.pass || "";
    if (!rawPass) {
      try {
        await dbConnect();
        const setting = await CompanySetting.collection.findOne(
          {},
          { projection: { "smtpConfig.passEncrypted": 1 } }
        );
        const enc =
          typeof setting?.smtpConfig?.passEncrypted === "string"
            ? setting.smtpConfig.passEncrypted
            : undefined;
        rawPass = decryptForSuperAdmin(enc);
      } catch {
        rawPass = "";
      }
    }
    const pass = normalizeSmtpPass(rawPass, mode, host);

    if (mode === "https_api") {
      if (apiProvider === "google_apps_script") {
        if (!host) return null;
      } else if (!pass || !fromEmail) {
        return null;
      }
      return {
        source: "test_override",
        mode,
        apiProvider,
        host:
          apiProvider === "google_apps_script"
            ? host
            : apiProvider === "brevo_api"
            ? "api.brevo.com"
            : "api.resend.com",
        port: 443,
        secure: true,
        user: user || fromEmail,
        pass,
        fromName,
        fromEmail,
        from: formatFromHeader(fromName, fromEmail, user),
        replyTo,
      };
    }

    if (!host || !user || !pass) return null;

    return {
      source: "test_override",
      mode,
      apiProvider,
      host,
      port,
      secure,
      user,
      pass,
      fromName,
      fromEmail,
      from: formatFromHeader(fromName, fromEmail, user),
      replyTo,
    };
  }

  const dbCfg = await getDbSmtpConfig();
  if (dbCfg) return dbCfg;

  return getEnvSmtpConfig();
}

async function dispatchViaHttpsApi(
  cfg: ResolvedSmtpConfig,
  params: { to: string; subject: string; text: string; html: string }
): Promise<{ messageId: string }> {
  if (cfg.apiProvider === "google_apps_script") {
    const res = await fetch(cfg.host, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        secret: cfg.pass || undefined,
        to: params.to,
        subject: params.subject,
        text: params.text,
        html: params.html,
        fromName: cfg.fromName,
        replyTo: cfg.replyTo || cfg.fromEmail || undefined,
      }),
      signal: AbortSignal.timeout(15000),
    });
    const rawText = await res.text();
    let parsed: { ok?: boolean; error?: string; messageId?: string } | null = null;
    try {
      parsed = JSON.parse(rawText) as { ok?: boolean; error?: string; messageId?: string };
    } catch {
      parsed = null;
    }
    if (!res.ok || (parsed && parsed.ok === false)) {
      throw new Error(
        parsed?.error ||
          `Google Apps Script returned HTTP ${res.status}: ${rawText.slice(0, 180)}`
      );
    }
    return { messageId: parsed?.messageId || `gas-${Date.now()}` };
  }

  if (cfg.apiProvider === "brevo_api") {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": cfg.pass,
      },
      body: JSON.stringify({
        sender: { name: cfg.fromName, email: cfg.fromEmail },
        to: [{ email: params.to }],
        ...(cfg.replyTo ? { replyTo: { email: cfg.replyTo } } : {}),
        subject: params.subject,
        htmlContent: params.html,
        textContent: params.text,
      }),
      signal: AbortSignal.timeout(15000),
    });
    const data = (await res.json().catch(() => ({}))) as {
      messageId?: string;
      message?: string;
    };
    if (!res.ok) {
      throw new Error(data.message || `Brevo API error (${res.status})`);
    }
    return { messageId: data.messageId || `brevo-${Date.now()}` };
  }

  // resend_api
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cfg.pass}`,
    },
    body: JSON.stringify({
      from: cfg.from || cfg.fromEmail,
      to: [params.to],
      ...(cfg.replyTo ? { reply_to: cfg.replyTo } : {}),
      subject: params.subject,
      html: params.html,
      text: params.text,
    }),
    signal: AbortSignal.timeout(15000),
  });
  const data = (await res.json().catch(() => ({}))) as {
    id?: string;
    message?: string;
    name?: string;
  };
  if (!res.ok) {
    throw new Error(data.message || `Resend API error (${res.status})`);
  }
  return { messageId: data.id || `resend-${Date.now()}` };
}

async function sendViaNodemailerWithRetry(
  cfg: ResolvedSmtpConfig,
  params: { to: string; subject: string; text: string; html: string; verifyFirst?: boolean }
): Promise<{ messageId: string; usedPort: number; usedSecure: boolean }> {
  const attempt = async (port: number, secure: boolean) => {
    const options: SMTPTransport.Options & { family?: number } = {
      host: cfg.host,
      port,
      secure,
      family: 4,
      auth: {
        user: cfg.user,
        pass: cfg.pass,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    };
    const transporter = nodemailer.createTransport(options);
    if (params.verifyFirst) {
      await transporter.verify();
    }
    const info = await transporter.sendMail({
      from: cfg.from || cfg.user,
      to: params.to,
      replyTo: cfg.replyTo,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });
    return {
      messageId: info.messageId || "",
      usedPort: port,
      usedSecure: secure,
    };
  };

  try {
    return await attempt(cfg.port, cfg.secure);
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : "";
    const isNetworkTimeout =
      msg.includes("timeout") || msg.includes("etimedout") || msg.includes("econnrefused");
    // Automatic fallback from 587 STARTTLS -> 465 SSL IPv4
    if (isNetworkTimeout && cfg.port === 587 && !cfg.secure) {
      return await attempt(465, true);
    }
    throw err;
  }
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
      "SMTP is not configured (configure Email Settings in Super Admin Panel or SMTP env vars).";
    console.warn("[Mailer]", msg);
    return { sent: false, skipped: true, error: msg };
  }

  try {
    if (cfg.mode === "https_api") {
      const apiRes = await dispatchViaHttpsApi(cfg, {
        to,
        subject: params.subject,
        text: params.text,
        html: params.html,
      });
      return {
        sent: true,
        messageId: apiRes.messageId,
        diagnostics: {
          source: cfg.source,
          mode: cfg.mode,
          host: cfg.host,
          port: 443,
          secure: true,
          user: cfg.user,
          from: cfg.from || cfg.fromEmail || cfg.user,
          durationMs: Date.now() - startedAt,
        },
      };
    }

    const smtpRes = await sendViaNodemailerWithRetry(cfg, {
      to,
      subject: params.subject,
      text: params.text,
      html: params.html,
      verifyFirst: params.verifyFirst,
    });

    return {
      sent: true,
      messageId: smtpRes.messageId,
      diagnostics: {
        source: cfg.source,
        mode: cfg.mode,
        host: cfg.host,
        port: smtpRes.usedPort,
        secure: smtpRes.usedSecure,
        user: cfg.user,
        from: cfg.from || cfg.user,
        durationMs: Date.now() - startedAt,
      },
    };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : "Failed to send email";
    const lower = rawMsg.toLowerCase();
    const message =
      lower.includes("timeout") || lower.includes("etimedout")
        ? `${rawMsg} — Render Free Tier blocks outbound SMTP ports (465/587). Use "Render / HTTPS Email API (Port 443)" mode in Admin -> SMTP & Env Settings.`
        : rawMsg;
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
