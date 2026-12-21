import { cacheLife, cacheTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import CompanySetting from "@/models/CompanySetting";
import { decryptForSuperAdmin } from "@/lib/crypto/vault";

export interface DynamicRuntimeConfig {
  siteUrl: string;
  siteUrlSource: "database" | "environment" | "default";
  googleSiteVerification: string;
  cloudinary: {
    configured: boolean;
    cloudName: string;
    apiKey: string;
    apiSecret: string;
    source: "database" | "environment" | "none";
  };
  masterAdminSecret: string;
  masterAdminSecretSource: "database" | "environment" | "default";
}

function normalizeSiteUrl(raw: string): string {
  return raw.trim().replace(/\/+$/, "");
}

function buildRuntimeConfig(
  dbEnv:
    | {
        siteUrl?: string;
        googleSiteVerification?: string;
        cloudinaryEnabled?: boolean;
        cloudinaryCloudName?: string;
        cloudinaryApiKey?: string;
        cloudinaryApiSecretEncrypted?: string;
        masterAdminSecretEncrypted?: string;
      }
    | undefined
): DynamicRuntimeConfig {
  // 1. Site URL (NEXT_PUBLIC_SITE_URL override)
  const dbSiteUrl = normalizeSiteUrl(dbEnv?.siteUrl || "");
  const envSiteUrl = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL || "");
  const siteUrl = dbSiteUrl || envSiteUrl || "https://rareeducation.com";
  const siteUrlSource: DynamicRuntimeConfig["siteUrlSource"] = dbSiteUrl
    ? "database"
    : envSiteUrl
    ? "environment"
    : "default";

  // 2. Google Search Console verification
  const dbGoogleVerif = (dbEnv?.googleSiteVerification || "").trim();
  const envGoogleVerif = (process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "").trim();
  const googleSiteVerification = dbGoogleVerif || envGoogleVerif || "";

  // 3. Cloudinary credentials (DB if enabled & complete, else process.env)
  const dbCloudName = (dbEnv?.cloudinaryCloudName || "").trim();
  const dbApiKey = (dbEnv?.cloudinaryApiKey || "").trim();
  const dbApiSecret = decryptForSuperAdmin(dbEnv?.cloudinaryApiSecretEncrypted);

  const envCloudName = (process.env.CLOUDINARY_CLOUD_NAME || "").trim();
  const envApiKey = (process.env.CLOUDINARY_API_KEY || "").trim();
  const envApiSecret = (process.env.CLOUDINARY_API_SECRET || "").trim();

  let cloudinary: DynamicRuntimeConfig["cloudinary"];
  if (dbEnv?.cloudinaryEnabled && dbCloudName && dbApiKey && dbApiSecret) {
    cloudinary = {
      configured: true,
      cloudName: dbCloudName,
      apiKey: dbApiKey,
      apiSecret: dbApiSecret,
      source: "database",
    };
  } else if (envCloudName && envApiKey && envApiSecret) {
    cloudinary = {
      configured: true,
      cloudName: envCloudName,
      apiKey: envApiKey,
      apiSecret: envApiSecret,
      source: "environment",
    };
  } else {
    cloudinary = {
      configured: false,
      cloudName: "",
      apiKey: "",
      apiSecret: "",
      source: "none",
    };
  }

  // 4. Master Admin Registration Secret
  const dbMaster = decryptForSuperAdmin(dbEnv?.masterAdminSecretEncrypted).trim();
  const envMaster = (process.env.MASTER_ADMIN_SECRET || "").trim();
  const masterAdminSecret = dbMaster || envMaster || "RARE_SUPER_ADMIN_2026";
  const masterAdminSecretSource: DynamicRuntimeConfig["masterAdminSecretSource"] = dbMaster
    ? "database"
    : envMaster
    ? "environment"
    : "default";

  return {
    siteUrl,
    siteUrlSource,
    googleSiteVerification,
    cloudinary,
    masterAdminSecret,
    masterAdminSecretSource,
  };
}

async function readDbRuntimeEnvRaw() {
  try {
    await dbConnect();
    const doc = await CompanySetting.collection.findOne(
      {},
      { projection: { runtimeEnvConfig: 1 } }
    );
    const re = doc?.runtimeEnvConfig;
    return re ? JSON.parse(JSON.stringify(re)) : undefined;
  } catch {
    return undefined;
  }
}

async function getCachedDbRuntimeEnv() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("site-settings");
  return readDbRuntimeEnvRaw();
}

export async function getDynamicRuntimeConfig(): Promise<DynamicRuntimeConfig> {
  const dbEnv = await getCachedDbRuntimeEnv();
  return buildRuntimeConfig(dbEnv);
}

export async function getFreshDynamicRuntimeConfig(): Promise<DynamicRuntimeConfig> {
  const dbEnv = await readDbRuntimeEnvRaw();
  return buildRuntimeConfig(dbEnv);
}

export async function getDynamicSiteUrl(defaultFallback = "https://rareeducation.com"): Promise<string> {
  const cfg = await getDynamicRuntimeConfig();
  if (cfg.siteUrlSource === "default" && defaultFallback !== "https://rareeducation.com") {
    return normalizeSiteUrl(defaultFallback);
  }
  return cfg.siteUrl;
}

export async function getDynamicMasterAdminSecret(): Promise<string> {
  const cfg = await getFreshDynamicRuntimeConfig();
  return cfg.masterAdminSecret;
}
