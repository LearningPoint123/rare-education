import { NextRequest, NextResponse } from "next/server";
import { uploadToCloudinary } from "@/lib/cloudinary";
import sharp from "sharp";
import fs from "fs/promises";
import path from "path";

function shouldPersistInDb(folder: string): boolean {
  const clean = folder.toLowerCase();
  return clean.includes("medical_certificates") || clean.includes("university_logos");
}

function guessMimeType(filenameOrMime: string): string {
  const lower = filenameOrMime.toLowerCase();
  if (lower.includes("png")) return "image/png";
  if (lower.includes("webp")) return "image/webp";
  if (lower.includes("svg")) return "image/svg+xml";
  if (lower.includes("gif")) return "image/gif";
  return "image/jpeg";
}

async function toPersistentDataUrl(buffer: Buffer, filenameOrMime: string): Promise<string> {
  const lower = filenameOrMime.toLowerCase();
  if (!lower.endsWith(".svg") && !lower.includes("svg")) {
    try {
      const optimized = await sharp(buffer)
        .rotate()
        .resize({ width: 800, withoutEnlargement: true })
        .webp({ quality: 82, effort: 5 })
        .toBuffer();
      if (optimized.length <= 750 * 1024) {
        return `data:image/webp;base64,${optimized.toString("base64")}`;
      }
      const smaller = await sharp(buffer)
        .rotate()
        .resize({ width: 520, withoutEnlargement: true })
        .webp({ quality: 68, effort: 5 })
        .toBuffer();
      return `data:image/webp;base64,${smaller.toString("base64")}`;
    } catch {
      // Fallback to raw base64 below
    }
  }
  const mime = guessMimeType(filenameOrMime);
  return `data:${mime};base64,${buffer.toString("base64")}`;
}

/**
 * Save file locally in public/uploads when Cloudinary is unavailable
 */
async function saveLocally(buffer: Buffer, originalFilename: string, subfolder: string) {
  // Normalize subfolder (e.g. rare_education/hero_banners -> hero_banners)
  const cleanSubfolder = subfolder
    .replace(/^rare_education[\/\\]?/, "")
    .replace(/[^a-zA-Z0-9_\-\/]/g, "_") || "hero_banners";

  const targetDir = path.join(process.cwd(), "public", "uploads", cleanSubfolder);
  await fs.mkdir(targetDir, { recursive: true });

  const ext = path.extname(originalFilename) || ".webp";
  const baseName = path.basename(originalFilename, ext).replace(/[^a-zA-Z0-9_\-]/g, "_").slice(0, 40) || "banner";
  const uniqueName = `${Date.now()}-${baseName}${ext}`;
  const fullPath = path.join(targetDir, uniqueName);

  await fs.writeFile(fullPath, buffer);

  const publicUrl = `/uploads/${cleanSubfolder}/${uniqueName}`.replace(/\/+/g, "/");
  return publicUrl;
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";

    // 1. Handle FormData (File upload from input type="file")
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file") as File | null;
      const folder = (formData.get("folder") as string) || "hero_banners";

      if (!file) {
        return NextResponse.json(
          { success: false, error: "No file provided in form data ('file' field required)" },
          { status: 400 }
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      let imageUrl: string = "";
      let storageType = "cloudinary";

      // Attempt Cloudinary upload first
      try {
        const result = await uploadToCloudinary(buffer, folder);
        if (result && result.secure_url) {
          imageUrl = result.secure_url;
        } else {
          throw new Error("No secure_url returned by Cloudinary");
        }
      } catch (cloudErr) {
        console.warn("Cloudinary upload failed, falling back:", cloudErr instanceof Error ? cloudErr.message : cloudErr);
        if (shouldPersistInDb(folder)) {
          imageUrl = await toPersistentDataUrl(buffer, file.type || file.name);
          storageType = "database";
        } else {
          try {
            imageUrl = await saveLocally(buffer, file.name, folder);
            storageType = "local";
          } catch {
            imageUrl = await toPersistentDataUrl(buffer, file.type || file.name);
            storageType = "database";
          }
        }
      }

      return NextResponse.json({
        success: true,
        message: storageType === "cloudinary" ? "Image uploaded to Cloudinary" : "Image saved locally in public/uploads",
        url: imageUrl,
        secure_url: imageUrl,
        imageUrl: imageUrl,
        data: {
          secure_url: imageUrl,
          url: imageUrl,
          imageUrl: imageUrl,
          storage: storageType,
        },
      });
    }

    // 2. Handle JSON payload (Base64 data URI)
    if (contentType.includes("application/json")) {
      const body = await request.json();
      const { file, folder = "hero_banners" } = body;

      if (!file || typeof file !== "string") {
        return NextResponse.json(
          { success: false, error: "Base64 data URI string ('file') is required" },
          { status: 400 }
        );
      }

      let imageUrl: string = "";
      let storageType = "cloudinary";

      try {
        const result = await uploadToCloudinary(file, folder);
        if (result && result.secure_url) {
          imageUrl = result.secure_url;
        } else {
          throw new Error("No secure_url returned by Cloudinary");
        }
      } catch (cloudErr) {
        console.warn("Cloudinary base64 upload failed, falling back:", cloudErr instanceof Error ? cloudErr.message : cloudErr);

        // Convert base64 data to buffer
        const match = file.match(/^data:image\/([a-zA-Z0-9]+);base64,(.+)$/);
        const ext = match ? `.${match[1]}` : ".webp";
        const base64Data = match ? match[2] : file.replace(/^data:image\/\w+;base64,/, "");
        const buffer = Buffer.from(base64Data, "base64");

        if (shouldPersistInDb(folder)) {
          imageUrl = await toPersistentDataUrl(buffer, `upload${ext}`);
          storageType = "database";
        } else {
          try {
            imageUrl = await saveLocally(buffer, `upload${ext}`, folder);
            storageType = "local";
          } catch {
            imageUrl = await toPersistentDataUrl(buffer, `upload${ext}`);
            storageType = "database";
          }
        }
      }

      return NextResponse.json({
        success: true,
        message: storageType === "cloudinary" ? "Image uploaded to Cloudinary" : "Image saved locally in public/uploads",
        url: imageUrl,
        secure_url: imageUrl,
        imageUrl: imageUrl,
        data: {
          secure_url: imageUrl,
          url: imageUrl,
          imageUrl: imageUrl,
          storage: storageType,
        },
      });
    }

    return NextResponse.json(
      { success: false, error: "Unsupported Content-Type. Use multipart/form-data or application/json" },
      { status: 415 }
    );
  } catch (error) {
    console.error("Upload Route Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to upload image",
      },
      { status: 500 }
    );
  }
}
