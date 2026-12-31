import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import CompanySetting from "@/models/CompanySetting";
import ActivityLog from "@/models/ActivityLog";
import { getClientIp, getStaffSession } from "@/lib/guards/authGuard";
import { encryptForSuperAdmin } from "@/lib/crypto/vault";
import {
  escapeHtml,
  getEnvSmtpStatus,
  HttpsEmailProvider,
  sendMailSafely,
  SmtpMode,
  SmtpRuntimeOverride,
} from "@/lib/email/smtp";
import {
  buildAutoReplyEmailPayload,
  sanitizeAutoReplyConfig,
} from "@/lib/email/leadAutoReplyMailer";

function parseMode(raw: unknown): SmtpMode {
  if (raw === "custom_smtp") return "custom_smtp";
  if (raw === "https_api") return "https_api";
  return "gmail_app_password";
}

function parseProvider(raw: unknown): HttpsEmailProvider {
  if (raw === "brevo_api") return "brevo_api";
  if (raw === "resend_api") return "resend_api";
  return "google_apps_script";
}

function sanitizeSmtpResponse(rawSmtp: Record<string, unknown> | undefined | null) {
  const sc = rawSmtp || {};
  return {
    enabled: Boolean(sc.enabled),
    mode: parseMode(sc.mode),
    apiProvider: parseProvider(sc.apiProvider),
    host: typeof sc.host === "string" && sc.host ? sc.host : "smtp.gmail.com",
    port: Number(sc.port) || 587,
    secure: Boolean(sc.secure),
    user: typeof sc.user === "string" ? sc.user : "",
    hasPassword: Boolean(sc.passEncrypted),
    fromName:
      typeof sc.fromName === "string" && sc.fromName
        ? sc.fromName
        : "Rare Global Support",
    fromEmail: typeof sc.fromEmail === "string" ? sc.fromEmail : "",
    replyTo: typeof sc.replyTo === "string" ? sc.replyTo : "",
    lastTestedAt: sc.lastTestedAt || null,
    lastTestStatus: sc.lastTestStatus || "",
    lastTestMessage: typeof sc.lastTestMessage === "string" ? sc.lastTestMessage : "",
    autoReply: sanitizeAutoReplyConfig(sc.autoReply),
  };
}

export async function GET(req: NextRequest) {
  try {
    const session = await getStaffSession(req);
    if (!session || !session.isSuperAdmin) {
      return NextResponse.json(
        { success: false, error: "Super Admin access required." },
        { status: session ? 403 : 401 }
      );
    }

    await dbConnect();
    let setting = await CompanySetting.collection.findOne(
      {},
      { projection: { smtpConfig: 1, email: 1, companyName: 1 } }
    );
    if (!setting) {
      const created = await CompanySetting.create({});
      setting = created.toObject();
    }

    return NextResponse.json({
      success: true,
      smtpConfig: sanitizeSmtpResponse(
        setting.smtpConfig as unknown as Record<string, unknown> | undefined
      ),
      envStatus: getEnvSmtpStatus(),
      defaultTestRecipient:
        session.email || (typeof setting.email === "string" ? setting.email : ""),
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to load SMTP settings",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getStaffSession(req);
    if (!session || !session.isSuperAdmin) {
      return NextResponse.json(
        { success: false, error: "Super Admin access required." },
        { status: session ? 403 : 401 }
      );
    }

    const body = (await req.json()) as Record<string, unknown>;
    const mode = parseMode(body.mode);
    const apiProvider = parseProvider(body.apiProvider);
    const enabled = body.enabled !== false;
    const rawHost = typeof body.host === "string" ? body.host.trim() : "";
    const host =
      mode === "gmail_app_password"
        ? "smtp.gmail.com"
        : mode === "https_api"
        ? apiProvider === "google_apps_script"
          ? rawHost
          : apiProvider === "brevo_api"
          ? "https://api.brevo.com"
          : "https://api.resend.com"
        : rawHost;
    const parsedPort = Number(body.port) || (mode === "https_api" ? 443 : 587);
    const port =
      mode === "https_api"
        ? 443
        : parsedPort > 0 && parsedPort <= 65535
        ? parsedPort
        : 587;
    const secure = mode === "https_api" ? true : Boolean(body.secure) || port === 465;
    const user = typeof body.user === "string" ? body.user.trim() : "";
    const rawPass = typeof body.pass === "string" ? body.pass : "";
    const clearPassword = Boolean(body.clearPassword);
    const fromName =
      typeof body.fromName === "string" && body.fromName.trim()
        ? body.fromName.trim()
        : "Rare Global Support";
    const fromEmail =
      typeof body.fromEmail === "string" && body.fromEmail.trim()
        ? body.fromEmail.trim()
        : user;
    const replyTo = typeof body.replyTo === "string" ? body.replyTo.trim() : "";

    if (enabled) {
      if (mode === "https_api") {
        if (apiProvider === "google_apps_script") {
          if (!host || !/^https:\/\/script\.google\.com\//i.test(host)) {
            return NextResponse.json(
              {
                success: false,
                error:
                  "Please enter a valid Google Apps Script Web App URL (https://script.google.com/macros/s/.../exec).",
              },
              { status: 400 }
            );
          }
        } else if (!fromEmail) {
          return NextResponse.json(
            { success: false, error: "Verified From Email address is required." },
            { status: 400 }
          );
        }
      } else {
        if (!host) {
          return NextResponse.json(
            { success: false, error: "SMTP Server Host is required." },
            { status: 400 }
          );
        }
        if (!user) {
          return NextResponse.json(
            {
              success: false,
              error:
                mode === "gmail_app_password"
                  ? "Gmail email address is required."
                  : "SMTP Username / Email is required.",
            },
            { status: 400 }
          );
        }
      }
    }

    await dbConnect();
    let existingDoc = await CompanySetting.collection.findOne(
      {},
      { projection: { _id: 1, smtpConfig: 1 } }
    );
    if (!existingDoc) {
      const created = await CompanySetting.create({});
      existingDoc = created.toObject();
    }

    const prevSmtp = (existingDoc.smtpConfig || {}) as Record<string, unknown>;
    const existingEncrypted =
      typeof prevSmtp.passEncrypted === "string" ? prevSmtp.passEncrypted : "";
    let nextEncrypted = existingEncrypted;

    if (clearPassword) {
      nextEncrypted = "";
    } else if (rawPass.trim()) {
      const normalized =
        mode === "gmail_app_password" || host.toLowerCase() === "smtp.gmail.com"
          ? rawPass.replace(/\s+/g, "")
          : rawPass.trim();
      nextEncrypted = encryptForSuperAdmin(normalized);
    }

    const passwordRequired =
      enabled && !(mode === "https_api" && apiProvider === "google_apps_script");
    if (passwordRequired && !nextEncrypted) {
      return NextResponse.json(
        {
          success: false,
          error:
            mode === "https_api"
              ? "Please enter your Email API Key."
              : mode === "gmail_app_password"
              ? "Please enter your 16-digit Gmail App Password."
              : "Please enter the SMTP Email Password.",
        },
        { status: 400 }
      );
    }

    const nextAutoReply = sanitizeAutoReplyConfig(
      body.autoReply !== undefined ? body.autoReply : prevSmtp.autoReply
    );

    const nextSmtpConfig = {
      enabled,
      mode,
      apiProvider,
      host,
      port,
      secure,
      user: user || fromEmail,
      passEncrypted: nextEncrypted,
      fromName,
      fromEmail,
      replyTo,
      lastTestedAt: prevSmtp.lastTestedAt || null,
      lastTestStatus: prevSmtp.lastTestStatus || "",
      lastTestMessage: prevSmtp.lastTestMessage || "",
      autoReply: nextAutoReply,
    };

    await CompanySetting.collection.updateOne(
      { _id: existingDoc._id },
      { $set: { smtpConfig: nextSmtpConfig, updatedAt: new Date() } }
    );

    try {
      await ActivityLog.create({
        user_name: session.name,
        user_email: session.email,
        action: "smtp_settings_updated",
        module: "settings",
        record_id: String(existingDoc._id),
        description: `${session.name} updated email configuration (${mode}${mode === "https_api" ? `/${apiProvider}` : ""}: ${host}:${port}, enabled=${enabled})`,
        ip_address: getClientIp(req),
      });
    } catch {}

    return NextResponse.json({
      success: true,
      message: enabled
        ? "Email configuration saved & activated for all live portal emails."
        : "Email configuration saved (disabled — environment fallback will be used).",
      smtpConfig: sanitizeSmtpResponse(
        nextSmtpConfig as unknown as Record<string, unknown>
      ),
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to save email settings",
      },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getStaffSession(req);
    if (!session || !session.isSuperAdmin) {
      return NextResponse.json(
        { success: false, error: "Super Admin access required." },
        { status: session ? 403 : 401 }
      );
    }

    const body = (await req.json()) as Record<string, unknown>;
    const to = typeof body.to === "string" ? body.to.trim() : "";
    if (!to || !to.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid recipient email address for testing." },
        { status: 400 }
      );
    }

    const useSavedActive = Boolean(body.useSavedActive);
    const subject =
      typeof body.subject === "string" && body.subject.trim()
        ? body.subject.trim()
        : "Rare Education Live Email Delivery Test";
    const customNote =
      typeof body.message === "string" && body.message.trim()
        ? body.message.trim()
        : "This is a live verification email sent from the Rare Education Super Admin Email Testing Desk.";

    let overrideConfig: SmtpRuntimeOverride | undefined;
    if (!useSavedActive) {
      const mode = parseMode(body.mode);
      const apiProvider = parseProvider(body.apiProvider);
      const host =
        mode === "gmail_app_password"
          ? "smtp.gmail.com"
          : typeof body.host === "string"
          ? body.host.trim()
          : "";
      const port = Number(body.port) || (mode === "https_api" ? 443 : 587);
      const secure = mode === "https_api" ? true : Boolean(body.secure) || port === 465;
      const user = typeof body.user === "string" ? body.user.trim() : "";
      const pass = typeof body.pass === "string" ? body.pass : "";
      const fromName =
        typeof body.fromName === "string" && body.fromName.trim()
          ? body.fromName.trim()
          : "Rare Global Support";
      const fromEmail =
        typeof body.fromEmail === "string" && body.fromEmail.trim()
          ? body.fromEmail.trim()
          : user;
      const replyTo = typeof body.replyTo === "string" ? body.replyTo.trim() : "";

      if (mode === "https_api") {
        if (apiProvider === "google_apps_script" && !host) {
          return NextResponse.json(
            { success: false, error: "Please paste the Google Apps Script Web App URL." },
            { status: 400 }
          );
        }
        if (apiProvider !== "google_apps_script" && !fromEmail) {
          return NextResponse.json(
            { success: false, error: "Please enter the From Email address." },
            { status: 400 }
          );
        }
      } else if (!host || !user) {
        return NextResponse.json(
          {
            success: false,
            error: "Please fill SMTP Host and Email/Username before running test.",
          },
          { status: 400 }
        );
      }

      overrideConfig = {
        mode,
        apiProvider,
        host,
        port,
        secure,
        user: user || fromEmail,
        pass,
        fromName,
        fromEmail,
        replyTo,
      };
    }

    const testedAt = new Date();
    const isAutoReplyTest = Boolean(body.testAutoReply);

    let finalSubject = subject;
    let text = [
      "Rare Education — Email Configuration Test",
      "",
      customNote,
      "",
      `Tested By: ${session.name} (${session.email})`,
      `Recipient: ${to}`,
      `Timestamp (UTC): ${testedAt.toISOString()}`,
    ].join("\n");

    let html = `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
          <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;">
            <div style="background:#002147;padding:20px 24px;color:#ffffff;">
              <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;color:#ffdf00;text-transform:uppercase;margin-bottom:4px;">
                RARE EDUCATION • EMAIL TEST
              </div>
              <h2 style="margin:0;font-size:18px;font-weight:700;">Email Delivery Verified</h2>
            </div>
            <div style="padding:22px 24px;font-size:14px;line-height:1.6;color:#334155;">
              <p style="margin-top:0;">${escapeHtml(customNote)}</p>
              <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px 14px;font-size:12px;">
                <p style="margin:3px 0;"><strong>Tested By:</strong> ${escapeHtml(session.name)} (${escapeHtml(session.email)})</p>
                <p style="margin:3px 0;"><strong>Recipient:</strong> ${escapeHtml(to)}</p>
                <p style="margin:3px 0;"><strong>Sent At:</strong> ${escapeHtml(testedAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }))} IST</p>
              </div>
            </div>
          </div>
        </body>
      </html>
    `;

    if (isAutoReplyTest) {
      const previewConfig = sanitizeAutoReplyConfig(body.autoReply);
      const rendered = buildAutoReplyEmailPayload(previewConfig, {
        fullName: "Rahul Sharma",
        phone: "+91 98765 43210",
        email: to,
        targetCountry: "Uzbekistan",
        targetUniversity: "Samarkand State Medical University",
        city: "New Delhi",
        state: "Delhi",
        intakeYear: "2026-2027",
      });
      finalSubject = `[TEST PREVIEW] ${rendered.subject}`;
      text = rendered.text;
      html = rendered.html;
    }

    const result = await sendMailSafely({
      to,
      subject: finalSubject,
      text,
      html,
      overrideConfig,
      verifyFirst: true,
    });

    await dbConnect();
    await CompanySetting.collection.updateOne(
      {},
      {
        $set: {
          "smtpConfig.lastTestedAt": testedAt,
          "smtpConfig.lastTestStatus": result.sent ? "success" : "failed",
          "smtpConfig.lastTestMessage": result.sent
            ? `Delivered to ${to} (${result.diagnostics?.host}:${result.diagnostics?.port})`
            : result.error || "Email test failed",
        },
      },
      { upsert: true }
    );

    try {
      await ActivityLog.create({
        user_name: session.name,
        user_email: session.email,
        action: result.sent ? "smtp_test_passed" : "smtp_test_failed",
        module: "settings",
        record_id: to,
        description: result.sent
          ? `Test email delivered to ${to} via ${result.diagnostics?.host}:${result.diagnostics?.port}`
          : `Test email failed for ${to}: ${result.error}`,
        ip_address: getClientIp(req),
      });
    } catch {}

    return NextResponse.json(
      {
        success: result.sent,
        result,
      },
      { status: result.sent ? 200 : 400 }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to run email test",
      },
      { status: 500 }
    );
  }
}
