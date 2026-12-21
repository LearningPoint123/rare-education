import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import CompanySetting from "@/models/CompanySetting";
import ActivityLog from "@/models/ActivityLog";
import { getClientIp, getStaffSession } from "@/lib/guards/authGuard";
import { encryptForSuperAdmin } from "@/lib/crypto/vault";
import { testCloudinaryConnection } from "@/lib/cloudinary";
import { getFreshDynamicRuntimeConfig } from "@/lib/runtimeConfig";

function maskMongoUriHost(uri: string): string {
  if (!uri) return "";
  try {
    const match = uri.match(/@([^/?]+)/);
    return match ? match[1] : "Configured";
  } catch {
    return "Configured";
  }
}

function sanitizeEnvResponse(raw: Record<string, unknown> | undefined | null) {
  const rec = raw || {};
  return {
    siteUrl: typeof rec.siteUrl === "string" ? rec.siteUrl : "",
    googleSiteVerification:
      typeof rec.googleSiteVerification === "string" ? rec.googleSiteVerification : "",
    cloudinaryEnabled: Boolean(rec.cloudinaryEnabled),
    cloudinaryCloudName:
      typeof rec.cloudinaryCloudName === "string" ? rec.cloudinaryCloudName : "",
    cloudinaryApiKey:
      typeof rec.cloudinaryApiKey === "string" ? rec.cloudinaryApiKey : "",
    hasCloudinarySecret: Boolean(rec.cloudinaryApiSecretEncrypted),
    hasMasterAdminSecret: Boolean(rec.masterAdminSecretEncrypted),
    lastCloudinaryTestAt: rec.lastCloudinaryTestAt || null,
    lastCloudinaryTestStatus: rec.lastCloudinaryTestStatus || "",
    lastCloudinaryTestMessage:
      typeof rec.lastCloudinaryTestMessage === "string"
        ? rec.lastCloudinaryTestMessage
        : "",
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
      { projection: { runtimeEnvConfig: 1 } }
    );
    if (!setting) {
      const created = await CompanySetting.create({});
      setting = created.toObject();
    }

    const active = await getFreshDynamicRuntimeConfig();

    return NextResponse.json({
      success: true,
      runtimeEnvConfig: sanitizeEnvResponse(
        setting.runtimeEnvConfig as unknown as Record<string, unknown> | undefined
      ),
      activeSummary: {
        siteUrl: active.siteUrl,
        siteUrlSource: active.siteUrlSource,
        googleSiteVerification: active.googleSiteVerification,
        cloudinaryConfigured: active.cloudinary.configured,
        cloudinarySource: active.cloudinary.source,
        cloudinaryCloudName: active.cloudinary.cloudName,
        masterAdminSecretSource: active.masterAdminSecretSource,
      },
      serverEnvInfo: {
        nodeEnv: process.env.NODE_ENV || "development",
        mongodbHost: maskMongoUriHost(process.env.MONGODB_URI || ""),
        jwtConfigured: Boolean(process.env.JWT_SECRET),
        envSiteUrl: process.env.NEXT_PUBLIC_SITE_URL || "",
        envGoogleVerification:
          process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
        envCloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
        envCloudinaryConfigured: Boolean(
          process.env.CLOUDINARY_CLOUD_NAME &&
            process.env.CLOUDINARY_API_KEY &&
            process.env.CLOUDINARY_API_SECRET
        ),
        envMasterSecretConfigured: Boolean(process.env.MASTER_ADMIN_SECRET),
      },
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to fetch env settings",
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
    const rawSiteUrl = typeof body.siteUrl === "string" ? body.siteUrl.trim().replace(/\/+$/, "") : "";
    const siteUrl =
      rawSiteUrl && !/^https?:\/\//i.test(rawSiteUrl)
        ? `https://${rawSiteUrl}`
        : rawSiteUrl;
    const googleSiteVerification =
      typeof body.googleSiteVerification === "string"
        ? body.googleSiteVerification.trim()
        : "";
    const cloudinaryEnabled = Boolean(body.cloudinaryEnabled);
    const cloudinaryCloudName =
      typeof body.cloudinaryCloudName === "string"
        ? body.cloudinaryCloudName.trim()
        : "";
    const cloudinaryApiKey =
      typeof body.cloudinaryApiKey === "string" ? body.cloudinaryApiKey.trim() : "";
    const rawCloudinarySecret =
      typeof body.cloudinaryApiSecret === "string"
        ? body.cloudinaryApiSecret.trim()
        : "";
    const clearCloudinarySecret = Boolean(body.clearCloudinarySecret);
    const rawMasterSecret =
      typeof body.masterAdminSecret === "string" ? body.masterAdminSecret.trim() : "";
    const clearMasterSecret = Boolean(body.clearMasterSecret);

    await dbConnect();
    let existingDoc = await CompanySetting.collection.findOne(
      {},
      { projection: { _id: 1, runtimeEnvConfig: 1 } }
    );
    if (!existingDoc) {
      const created = await CompanySetting.create({});
      existingDoc = created.toObject();
    }

    const prevRuntime = (existingDoc.runtimeEnvConfig || {}) as Record<string, unknown>;
    let nextCloudinarySecretEnc =
      typeof prevRuntime.cloudinaryApiSecretEncrypted === "string"
        ? prevRuntime.cloudinaryApiSecretEncrypted
        : "";
    if (clearCloudinarySecret) {
      nextCloudinarySecretEnc = "";
    } else if (rawCloudinarySecret) {
      nextCloudinarySecretEnc = encryptForSuperAdmin(rawCloudinarySecret);
    }

    if (
      cloudinaryEnabled &&
      (!cloudinaryCloudName || !cloudinaryApiKey || !nextCloudinarySecretEnc)
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Cloudinary Cloud Name, API Key, and API Secret are required when DB Cloudinary is enabled.",
        },
        { status: 400 }
      );
    }

    let nextMasterSecretEnc =
      typeof prevRuntime.masterAdminSecretEncrypted === "string"
        ? prevRuntime.masterAdminSecretEncrypted
        : "";
    if (clearMasterSecret) {
      nextMasterSecretEnc = "";
    } else if (rawMasterSecret) {
      nextMasterSecretEnc = encryptForSuperAdmin(rawMasterSecret);
    }

    const nextRuntimeEnvConfig = {
      siteUrl,
      googleSiteVerification,
      cloudinaryEnabled,
      cloudinaryCloudName,
      cloudinaryApiKey,
      cloudinaryApiSecretEncrypted: nextCloudinarySecretEnc,
      masterAdminSecretEncrypted: nextMasterSecretEnc,
      lastCloudinaryTestAt: prevRuntime.lastCloudinaryTestAt || null,
      lastCloudinaryTestStatus: prevRuntime.lastCloudinaryTestStatus || "",
      lastCloudinaryTestMessage: prevRuntime.lastCloudinaryTestMessage || "",
    };

    await CompanySetting.collection.updateOne(
      { _id: existingDoc._id },
      { $set: { runtimeEnvConfig: nextRuntimeEnvConfig, updatedAt: new Date() } }
    );

    try {
      revalidateTag("site-settings", "max");
      revalidatePath("/", "layout");
      revalidatePath("/sitemap.xml");
      revalidatePath("/robots.txt");
    } catch {
      // Ignore outside static/ISR contexts
    }

    try {
      await ActivityLog.create({
        user_name: session.name,
        user_email: session.email,
        action: "runtime_env_updated",
        module: "settings",
        record_id: String(existingDoc._id),
        description: `${session.name} updated dynamic runtime environment settings (Site URL: ${siteUrl || ".env fallback"}, Cloudinary DB: ${cloudinaryEnabled})`,
        ip_address: getClientIp(req),
      });
    } catch {}

    const active = await getFreshDynamicRuntimeConfig();

    return NextResponse.json({
      success: true,
      message: "Dynamic environment settings saved & activated across live server!",
      runtimeEnvConfig: sanitizeEnvResponse(
        nextRuntimeEnvConfig as unknown as Record<string, unknown>
      ),
      activeSummary: {
        siteUrl: active.siteUrl,
        siteUrlSource: active.siteUrlSource,
        googleSiteVerification: active.googleSiteVerification,
        cloudinaryConfigured: active.cloudinary.configured,
        cloudinarySource: active.cloudinary.source,
        cloudinaryCloudName: active.cloudinary.cloudName,
        masterAdminSecretSource: active.masterAdminSecretSource,
      },
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to save env settings",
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
    const useSavedActive = Boolean(body.useSavedActive);

    const res = await testCloudinaryConnection(
      useSavedActive
        ? undefined
        : {
            cloudName:
              typeof body.cloudinaryCloudName === "string"
                ? body.cloudinaryCloudName
                : "",
            apiKey:
              typeof body.cloudinaryApiKey === "string" ? body.cloudinaryApiKey : "",
            apiSecret:
              typeof body.cloudinaryApiSecret === "string"
                ? body.cloudinaryApiSecret
                : "",
          }
    );

    const testedAt = new Date();
    await dbConnect();
    await CompanySetting.collection.updateOne(
      {},
      {
        $set: {
          "runtimeEnvConfig.lastCloudinaryTestAt": testedAt,
          "runtimeEnvConfig.lastCloudinaryTestStatus": res.ok ? "success" : "failed",
          "runtimeEnvConfig.lastCloudinaryTestMessage": res.message,
        },
      },
      { upsert: true }
    );

    return NextResponse.json(
      {
        success: res.ok,
        result: res,
      },
      { status: res.ok ? 200 : 400 }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Cloudinary test failed",
      },
      { status: 500 }
    );
  }
}
