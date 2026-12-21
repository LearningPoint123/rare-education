import { v2 as cloudinary } from "cloudinary";
import dbConnect from "@/lib/dbConnect";
import CompanySetting from "@/models/CompanySetting";
import { decryptForSuperAdmin } from "@/lib/crypto/vault";
import { getFreshDynamicRuntimeConfig } from "@/lib/runtimeConfig";

export interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
}

export async function hasActiveCloudinary(): Promise<boolean> {
  const cfg = await getFreshDynamicRuntimeConfig();
  return cfg.cloudinary.configured;
}

async function configureCloudinaryClient() {
  const cfg = await getFreshDynamicRuntimeConfig();
  if (!cfg.cloudinary.configured) {
    throw new Error(
      "Cloudinary is not configured (set credentials in Super Admin Env Settings or .env)"
    );
  }
  cloudinary.config({
    cloud_name: cfg.cloudinary.cloudName,
    api_key: cfg.cloudinary.apiKey,
    api_secret: cfg.cloudinary.apiSecret,
    secure: true,
  });
  return cfg.cloudinary;
}

/**
 * Upload an image buffer or base64 data to Cloudinary using dynamic DB or .env credentials.
 */
export async function uploadToCloudinary(
  fileBuffer: Buffer | string,
  folder = "rare_education"
): Promise<CloudinaryUploadResult> {
  await configureCloudinaryClient();

  return new Promise((resolve, reject) => {
    if (typeof fileBuffer === "string" && fileBuffer.startsWith("data:")) {
      cloudinary.uploader
        .upload(fileBuffer, { folder, resource_type: "image" })
        .then((result) => {
          resolve({
            secure_url: result.secure_url,
            public_id: result.public_id,
            format: result.format,
            width: result.width,
            height: result.height,
            bytes: result.bytes,
          });
        })
        .catch(reject);
      return;
    }

    if (!Buffer.isBuffer(fileBuffer)) {
      reject(new Error("Invalid file format. Provide a Buffer or Base64 data string."));
      return;
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "auto",
      },
      (error, result) => {
        if (error || !result) {
          reject(error || new Error("Cloudinary upload failed"));
        } else {
          resolve({
            secure_url: result.secure_url,
            public_id: result.public_id,
            format: result.format,
            width: result.width,
            height: result.height,
            bytes: result.bytes,
          });
        }
      }
    );

    uploadStream.end(fileBuffer);
  });
}

/**
 * Delete an asset from Cloudinary by its public ID.
 */
export async function deleteFromCloudinary(publicId: string) {
  await configureCloudinaryClient();
  return cloudinary.uploader.destroy(publicId);
}

/**
 * Verify Cloudinary connection (supports optional unsaved override from Super Admin UI).
 */
export async function testCloudinaryConnection(override?: {
  cloudName: string;
  apiKey: string;
  apiSecret?: string;
}): Promise<{
  ok: boolean;
  source: "database" | "environment" | "test_override" | "none";
  cloudName: string;
  message: string;
}> {
  let cloudName = "";
  let apiKey = "";
  let apiSecret = "";
  let source: "database" | "environment" | "test_override" | "none" = "none";

  if (override) {
    cloudName = override.cloudName.trim();
    apiKey = override.apiKey.trim();
    apiSecret = (override.apiSecret || "").trim();
    if (!apiSecret) {
      try {
        await dbConnect();
        const doc = await CompanySetting.collection.findOne(
          {},
          { projection: { "runtimeEnvConfig.cloudinaryApiSecretEncrypted": 1 } }
        );
        const encSecret =
          typeof doc?.runtimeEnvConfig?.cloudinaryApiSecretEncrypted === "string"
            ? doc.runtimeEnvConfig.cloudinaryApiSecretEncrypted
            : undefined;
        apiSecret = decryptForSuperAdmin(encSecret);
      } catch {
        apiSecret = "";
      }
    }
    source = "test_override";
  } else {
    const cfg = await getFreshDynamicRuntimeConfig();
    cloudName = cfg.cloudinary.cloudName;
    apiKey = cfg.cloudinary.apiKey;
    apiSecret = cfg.cloudinary.apiSecret;
    source = cfg.cloudinary.source;
  }

  if (!cloudName || !apiKey || !apiSecret) {
    return {
      ok: false,
      source,
      cloudName,
      message:
        "Cloudinary Cloud Name, API Key, and API Secret are required before testing.",
    };
  }

  try {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
    const ping = await cloudinary.api.ping();
    return {
      ok: ping?.status === "ok" || Boolean(ping),
      source,
      cloudName,
      message: `Connected cleanly to Cloudinary cloud "${cloudName}".`,
    };
  } catch (err: unknown) {
    const cloudErr = err as { error?: { message?: string }; message?: string };
    const msg =
      (err instanceof Error ? err.message : "") ||
      cloudErr?.error?.message ||
      cloudErr?.message ||
      "Cloudinary ping verification failed.";
    return {
      ok: false,
      source,
      cloudName,
      message: msg,
    };
  }
}

export default cloudinary;
