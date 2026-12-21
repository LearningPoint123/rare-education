import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import fs from "node:fs";
import path from "node:path";
import dbConnect from "@/lib/dbConnect";
import CompanySetting from "@/models/CompanySetting";
import SiteSetting from "@/models/SiteSetting";
import { getStaffSession } from "@/lib/guards/authGuard";
import { hasPermission } from "@/lib/permissions";

function sanitizeCompanySetting(
  setting: Record<string, unknown>,
  includeSmtpMeta: boolean
): Record<string, unknown> {
  const copy = { ...setting };
  const rawSmtp = copy.smtpConfig as Record<string, unknown> | undefined;
  delete copy.smtpConfig;
  delete copy.runtimeEnvConfig;

  if (includeSmtpMeta && rawSmtp) {
    copy.smtpConfig = {
      enabled: Boolean(rawSmtp.enabled),
      mode: rawSmtp.mode === "custom_smtp" ? "custom_smtp" : "gmail_app_password",
      host: typeof rawSmtp.host === "string" ? rawSmtp.host : "smtp.gmail.com",
      port: Number(rawSmtp.port) || 587,
      secure: Boolean(rawSmtp.secure),
      user: typeof rawSmtp.user === "string" ? rawSmtp.user : "",
      hasPassword: Boolean(rawSmtp.passEncrypted),
      fromName:
        typeof rawSmtp.fromName === "string" ? rawSmtp.fromName : "Rare Global Support",
      fromEmail: typeof rawSmtp.fromEmail === "string" ? rawSmtp.fromEmail : "",
      replyTo: typeof rawSmtp.replyTo === "string" ? rawSmtp.replyTo : "",
      lastTestedAt: rawSmtp.lastTestedAt || null,
      lastTestStatus: rawSmtp.lastTestStatus || "",
      lastTestMessage: rawSmtp.lastTestMessage || "",
    };
  }
  return copy;
}

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const session = await getStaffSession(req);
    let setting = await CompanySetting.findOne().lean();
    if (!setting) {
      const created = await CompanySetting.create({});
      setting = created.toObject();
    }
    if (
      setting.qrCodePath &&
      (setting.qrCodePath.startsWith("/images/") || setting.qrCodePath.startsWith("/uploads/"))
    ) {
      const fullPath = path.join(process.cwd(), "public", setting.qrCodePath.replace(/^\/+/, ""));
      if (!fs.existsSync(fullPath)) {
        setting.qrCodePath = "";
      }
    }

    const sanitized = sanitizeCompanySetting(
      setting as unknown as Record<string, unknown>,
      Boolean(session?.isSuperAdmin)
    );
    return NextResponse.json({ success: true, setting: sanitized });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to fetch company settings",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getStaffSession(req);
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    if (
      !session.isSuperAdmin &&
      !hasPermission(session.role, session.permissions, "invoices")
    ) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    await dbConnect();
    const body = (await req.json()) as Record<string, unknown>;
    const sanitizedBody = { ...body };
    // Dedicated /api/admin/smtp and /api/admin/env-settings handle encrypted credential updates safely
    delete sanitizedBody.smtpConfig;
    delete sanitizedBody.runtimeEnvConfig;

    let setting = await CompanySetting.findOne();
    if (!setting) {
      setting = await CompanySetting.create(sanitizedBody);
    } else {
      Object.assign(setting, sanitizedBody);
      await setting.save();
    }

    // Sync Company Logo to Website Header & Footer (SiteSetting.logoUrl)
    if (sanitizedBody.logoPath && typeof sanitizedBody.logoPath === "string") {
      await SiteSetting.findOneAndUpdate(
        {},
        { $set: { logoUrl: sanitizedBody.logoPath } },
        { upsert: true }
      );
      try {
        revalidateTag("site-settings", "max");
        revalidatePath("/", "layout");
      } catch {
        // Ignore revalidation errors outside request context
      }
    }

    const out = sanitizeCompanySetting(
      setting.toObject() as unknown as Record<string, unknown>,
      session.isSuperAdmin
    );
    return NextResponse.json({ success: true, setting: out });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to update company settings",
      },
      { status: 500 }
    );
  }
}
