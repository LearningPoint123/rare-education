import { NextRequest, NextResponse } from "next/server";
import { uploadToCloudinary } from "@/lib/cloudinary";
import fs from "fs/promises";
import path from "path";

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
        console.warn("Cloudinary upload failed, falling back to reliable local storage:", cloudErr instanceof Error ? cloudErr.message : cloudErr);
        // Fallback to local storage in public/uploads/
        imageUrl = await saveLocally(buffer, file.name, folder);
        storageType = "local";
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
        console.warn("Cloudinary base64 upload failed, falling back to local storage:", cloudErr instanceof Error ? cloudErr.message : cloudErr);

        // Convert base64 data to buffer
        const match = file.match(/^data:image\/([a-zA-Z0-9]+);base64,(.+)$/);
        const ext = match ? `.${match[1]}` : ".webp";
        const base64Data = match ? match[2] : file.replace(/^data:image\/\w+;base64,/, "");
        const buffer = Buffer.from(base64Data, "base64");

        imageUrl = await saveLocally(buffer, `upload${ext}`, folder);
        storageType = "local";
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
