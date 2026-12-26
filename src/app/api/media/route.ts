import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import fs from "fs/promises";
import path from "path";
import sharp from "sharp";
import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import { requireStaff } from "@/lib/guards/authGuard";
import { uploadToCloudinary, hasActiveCloudinary } from "@/lib/cloudinary";

function extToMime(ext: string): string {
  switch (ext.toLowerCase()) {
    case ".webp":
      return "image/webp";
    case ".png":
      return "image/png";
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".gif":
      return "image/gif";
    case ".svg":
      return "image/svg+xml";
    default:
      return "image/webp";
  }
}

const PUBLIC_DIR = path.join(process.cwd(), "public");
const UPLOADS_ROOT = path.join(PUBLIC_DIR, "uploads");
const IMAGES_ROOT = path.join(PUBLIC_DIR, "images");

const IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".gif",
  ".svg",
  ".bmp",
  ".tiff",
  ".tif",
]);

const CONVERTIBLE_TO_WEBP = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".gif",
  ".avif",
  ".tiff",
  ".tif",
]);

const COMPRESSIBLE_EXTS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
]);

export interface MediaFileItem {
  url: string;
  name: string;
  folder: string;
  root: "uploads" | "images";
  ext: string;
  size: number;
  modifiedAt: string;
  isWebp: boolean;
  convertible: boolean;
  compressible: boolean;
}

function resolveSafePublicPath(urlPath: string): { fullPath: string; normalizedUrl: string } | null {
  if (!urlPath || typeof urlPath !== "string") return null;
  const cleaned = urlPath.trim().replace(/\\/g, "/");
  if (!cleaned.startsWith("/uploads/") && !cleaned.startsWith("/images/")) {
    return null;
  }
  const relative = cleaned.replace(/^\/+/, "");
  const fullPath = path.resolve(PUBLIC_DIR, relative);

  const isInsideUploads = fullPath.startsWith(UPLOADS_ROOT + path.sep);
  const isInsideImages = fullPath.startsWith(IMAGES_ROOT + path.sep);
  if (!isInsideUploads && !isInsideImages) {
    return null;
  }

  return { fullPath, normalizedUrl: "/" + relative };
}

async function scanDirectory(
  dirPath: string,
  root: "uploads" | "images",
  items: MediaFileItem[]
) {
  let entries;
  try {
    entries = await fs.readdir(dirPath, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      await scanDirectory(fullPath, root, items);
    } else if (entry.isFile()) {
      const extWithDot = path.extname(entry.name).toLowerCase();
      if (!IMAGE_EXTENSIONS.has(extWithDot)) continue;

      try {
        const stat = await fs.stat(fullPath);
        const relFromPublic = path.relative(PUBLIC_DIR, fullPath).replace(/\\/g, "/");
        const url = "/" + relFromPublic;
        const folder = path.dirname(relFromPublic).replace(/\\/g, "/");
        const ext = extWithDot.replace(".", "");

        items.push({
          url,
          name: entry.name,
          folder,
          root,
          ext,
          size: stat.size,
          modifiedAt: stat.mtime.toISOString(),
          isWebp: ext === "webp",
          convertible: CONVERTIBLE_TO_WEBP.has(extWithDot),
          compressible: COMPRESSIBLE_EXTS.has(extWithDot),
        });
      } catch {
        // Skip unreadable files
      }
    }
  }
}

function replaceUrlInValue(val: unknown, replacements: Map<string, string>): { value: unknown; changed: boolean } {
  if (typeof val === "string") {
    const direct = replacements.get(val);
    if (direct) return { value: direct, changed: true };
    let updated = val;
    let changed = false;
    for (const [oldUrl, newUrl] of replacements.entries()) {
      if (updated.includes(oldUrl)) {
        updated = updated.split(oldUrl).join(newUrl);
        changed = true;
      }
    }
    return { value: updated, changed };
  }
  if (Array.isArray(val)) {
    let anyChanged = false;
    const nextArr = val.map((item) => {
      const res = replaceUrlInValue(item, replacements);
      if (res.changed) anyChanged = true;
      return res.value;
    });
    return { value: anyChanged ? nextArr : val, changed: anyChanged };
  }
  if (val && typeof val === "object") {
    // Skip Date, ObjectId, RegExp, Buffer
    if (
      val instanceof Date ||
      val instanceof RegExp ||
      Buffer.isBuffer(val) ||
      (val as { _bsontype?: string })._bsontype
    ) {
      return { value: val, changed: false };
    }
    let anyChanged = false;
    const obj = val as Record<string, unknown>;
    const nextObj: Record<string, unknown> = {};
    for (const key of Object.keys(obj)) {
      if (key === "_id") {
        nextObj[key] = obj[key];
        continue;
      }
      const res = replaceUrlInValue(obj[key], replacements);
      if (res.changed) anyChanged = true;
      nextObj[key] = res.value;
    }
    return { value: anyChanged ? nextObj : val, changed: anyChanged };
  }
  return { value: val, changed: false };
}

async function updateMongoUrlReferences(replacements: Map<string, string>): Promise<number> {
  if (replacements.size === 0) return 0;
  let updatedDocs = 0;
  try {
    await dbConnect();
    const db = mongoose.connection.db;
    if (!db) return 0;

    const collectionsToScan = [
      "universities",
      "countrydestinations",
      "blogposts",
      "homesections",
      "galleryitems",
      "events",
      "popupmodals",
      "sitesettings",
      "companysettings",
      "courseprograms",
    ];

    const existingCols = await db.listCollections().toArray();
    const existingNames = new Set(existingCols.map((c) => c.name));

    for (const colName of collectionsToScan) {
      if (!existingNames.has(colName)) continue;
      const col = db.collection(colName);
      const docs = await col.find({}).toArray();
      for (const doc of docs) {
        const res = replaceUrlInValue(doc, replacements);
        if (res.changed && res.value && typeof res.value === "object") {
          const updated = { ...(res.value as Record<string, unknown>) };
          delete updated._id;
          await col.updateOne({ _id: doc._id }, { $set: updated });
          updatedDocs++;
        }
      }
    }

    if (updatedDocs > 0) {
      try {
        revalidateTag("home-sections", "max");
        revalidateTag("universities", "max");
        revalidateTag("destinations", "max");
        revalidateTag("blogs", "max");
        revalidateTag("gallery", "max");
        revalidateTag("events", "max");
        revalidatePath("/");
      } catch {
        // Ignore revalidation errors in edge cases
      }
    }
  } catch (err) {
    console.warn("Media DB reference update warning:", err);
  }
  return updatedDocs;
}

async function compressSingleFile(
  fullPath: string,
  extWithDot: string,
  quality: number,
  maxWidth: number
): Promise<{ originalSize: number; newSize: number; changed: boolean }> {
  const inputBuffer = await fs.readFile(fullPath);
  const originalSize = inputBuffer.length;

  let pipeline = sharp(inputBuffer, { animated: extWithDot === ".gif" || extWithDot === ".webp" }).rotate();

  if (maxWidth > 0) {
    const meta = await pipeline.metadata();
    if (meta.width && meta.width > maxWidth) {
      pipeline = pipeline.resize({ width: maxWidth, withoutEnlargement: true });
    }
  }

  let outputBuffer: Buffer;
  if (extWithDot === ".jpg" || extWithDot === ".jpeg") {
    outputBuffer = await pipeline.jpeg({ quality, mozjpeg: true }).toBuffer();
  } else if (extWithDot === ".png") {
    outputBuffer = await pipeline.png({ quality, compressionLevel: 9, palette: true }).toBuffer();
  } else if (extWithDot === ".webp") {
    outputBuffer = await pipeline.webp({ quality, effort: 5 }).toBuffer();
  } else if (extWithDot === ".avif") {
    outputBuffer = await pipeline.avif({ quality }).toBuffer();
  } else {
    return { originalSize, newSize: originalSize, changed: false };
  }

  // Only overwrite if actually smaller (or resized)
  if (outputBuffer.length < originalSize) {
    await fs.writeFile(fullPath, outputBuffer);
    return { originalSize, newSize: outputBuffer.length, changed: true };
  }

  return { originalSize, newSize: originalSize, changed: false };
}

async function convertSingleToWebp(
  fullPath: string,
  oldUrl: string,
  quality: number,
  maxWidth: number,
  deleteOriginal: boolean
): Promise<{
  oldUrl: string;
  newUrl: string;
  originalSize: number;
  newSize: number;
  deletedOriginal: boolean;
}> {
  const inputBuffer = await fs.readFile(fullPath);
  const originalSize = inputBuffer.length;
  const extWithDot = path.extname(fullPath).toLowerCase();

  let pipeline = sharp(inputBuffer, { animated: extWithDot === ".gif" }).rotate();
  if (maxWidth > 0) {
    const meta = await pipeline.metadata();
    if (meta.width && meta.width > maxWidth) {
      pipeline = pipeline.resize({ width: maxWidth, withoutEnlargement: true });
    }
  }

  const webpBuffer = await pipeline.webp({ quality, effort: 5 }).toBuffer();
  const dir = path.dirname(fullPath);
  const baseName = path.basename(fullPath, path.extname(fullPath));
  const newFullPath = path.join(dir, `${baseName}.webp`);
  const relFromPublic = path.relative(PUBLIC_DIR, newFullPath).replace(/\\/g, "/");
  const newUrl = "/" + relFromPublic;

  await fs.writeFile(newFullPath, webpBuffer);

  let deletedOriginal = false;
  if (deleteOriginal && newFullPath.toLowerCase() !== fullPath.toLowerCase()) {
    try {
      await fs.unlink(fullPath);
      deletedOriginal = true;
    } catch {
      // Ignore unlink failure
    }
  }

  return {
    oldUrl,
    newUrl,
    originalSize,
    newSize: webpBuffer.length,
    deletedOriginal,
  };
}

/**
 * GET /api/media
 * Lists all images in public/uploads and public/images with stats
 */
export async function GET(request: NextRequest) {
  const auth = await requireStaff(request);
  if (auth.error) return auth.error;

  try {
    const items: MediaFileItem[] = [];
    await scanDirectory(UPLOADS_ROOT, "uploads", items);
    await scanDirectory(IMAGES_ROOT, "images", items);

    items.sort((a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime());

    const foldersSet = new Set<string>();
    let totalSizeBytes = 0;
    let webpCount = 0;
    let nonWebpConvertibleCount = 0;

    for (const item of items) {
      foldersSet.add(item.folder);
      totalSizeBytes += item.size;
      if (item.isWebp) webpCount++;
      if (item.convertible) nonWebpConvertibleCount++;
    }

    return NextResponse.json({
      success: true,
      items,
      stats: {
        totalFiles: items.length,
        totalSizeBytes,
        webpCount,
        nonWebpConvertibleCount,
        folders: Array.from(foldersSet).sort(),
      },
    });
  } catch (error) {
    console.error("GET /api/media error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to scan media files" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/media
 * Upload one or multiple images with optional auto-compression & WebP conversion
 */
export async function POST(request: NextRequest) {
  const auth = await requireStaff(request);
  if (auth.error) return auth.error;

  try {
    const formData = await request.formData();
    const rawFiles = formData.getAll("files");
    const singleFile = formData.get("file");
    const files: File[] = [];

    for (const f of rawFiles) {
      if (f instanceof File) files.push(f);
    }
    if (files.length === 0 && singleFile instanceof File) {
      files.push(singleFile);
    }

    if (files.length === 0) {
      return NextResponse.json(
        { success: false, error: "No image files provided" },
        { status: 400 }
      );
    }

    const rawFolder = (formData.get("folder") as string) || "media";
    const cleanSubfolder =
      rawFolder
        .replace(/^\/?uploads\/?/, "")
        .replace(/[^a-zA-Z0-9_\-\/]/g, "_")
        .replace(/\.\./g, "") || "media";

    const convertToWebp = formData.get("convertToWebp") !== "false";
    const quality = Math.min(100, Math.max(10, Number(formData.get("quality") || 80)));
    const maxWidth = Math.max(0, Number(formData.get("maxWidth") || 0));
    const persistInDb =
      formData.get("persistInDb") === "true" ||
      cleanSubfolder === "university_logos" ||
      cleanSubfolder === "medical_certificates";
    const hasCloudinary = await hasActiveCloudinary();

    const targetDir = path.join(UPLOADS_ROOT, cleanSubfolder);

    const uploaded: Array<{
      url: string;
      name: string;
      originalSize: number;
      finalSize: number;
      savedBytes: number;
      convertedToWebp: boolean;
    }> = [];

    for (const file of files) {
      const arrayBuffer = await file.arrayBuffer();
      const inputBuffer = Buffer.from(arrayBuffer);
      const originalSize = inputBuffer.length;

      const origExt = (path.extname(file.name) || ".webp").toLowerCase();
      const baseName =
        path
          .basename(file.name, origExt)
          .replace(/[^a-zA-Z0-9_\-]/g, "_")
          .slice(0, 50) || "image";

      let finalBuffer: Buffer = inputBuffer;
      let finalExt = origExt;
      let didConvert = false;

      if (origExt !== ".svg" && origExt !== ".bmp") {
        try {
          let pipeline = sharp(inputBuffer, { animated: origExt === ".gif" || origExt === ".webp" }).rotate();
          if (maxWidth > 0) {
            const meta = await pipeline.metadata();
            if (meta.width && meta.width > maxWidth) {
              pipeline = pipeline.resize({ width: maxWidth, withoutEnlargement: true });
            }
          }

          if (convertToWebp) {
            finalBuffer = await pipeline.webp({ quality, effort: 5 }).toBuffer();
            finalExt = ".webp";
            didConvert = origExt !== ".webp";
          } else if (origExt === ".jpg" || origExt === ".jpeg") {
            finalBuffer = await pipeline.jpeg({ quality, mozjpeg: true }).toBuffer();
          } else if (origExt === ".png") {
            finalBuffer = await pipeline.png({ quality, compressionLevel: 9, palette: true }).toBuffer();
          } else if (origExt === ".webp") {
            finalBuffer = await pipeline.webp({ quality, effort: 5 }).toBuffer();
          }
        } catch (sharpErr) {
          console.warn("Sharp processing skipped for", file.name, sharpErr);
          finalBuffer = inputBuffer;
          finalExt = origExt;
        }
      }

      const uniqueName = `${Date.now()}-${Math.floor(Math.random() * 1000)}-${baseName}${finalExt}`;
      let url = "";

      if (hasCloudinary) {
        try {
          const cloudRes = await uploadToCloudinary(
            finalBuffer,
            `rare_education/${cleanSubfolder}`
          );
          if (cloudRes?.secure_url) {
            url = cloudRes.secure_url;
          }
        } catch (cloudErr) {
          console.warn(
            "Cloudinary upload skipped in /api/media:",
            cloudErr instanceof Error ? cloudErr.message : cloudErr
          );
        }
      }

      if (!url && persistInDb) {
        let dbBuffer = finalBuffer;
        let dbExt = finalExt;
        if (dbBuffer.length > 500 * 1024 && origExt !== ".svg" && origExt !== ".bmp") {
          try {
            dbBuffer = await sharp(inputBuffer)
              .rotate()
              .resize({ width: 600, withoutEnlargement: true })
              .webp({ quality: 70, effort: 5 })
              .toBuffer();
            dbExt = ".webp";
          } catch {
            // Keep original buffer if sharp re-compression fails
          }
        }
        if (dbBuffer.length <= 750 * 1024) {
          const mime = extToMime(dbExt);
          url = `data:${mime};base64,${dbBuffer.toString("base64")}`;
          finalBuffer = dbBuffer;
          finalExt = dbExt;
        }
      }

      if (!url) {
        await fs.mkdir(targetDir, { recursive: true });
        const fullPath = path.join(targetDir, uniqueName);
        await fs.writeFile(fullPath, finalBuffer);
        url = `/uploads/${cleanSubfolder}/${uniqueName}`.replace(/\/+/g, "/");
      }

      uploaded.push({
        url,
        name: uniqueName,
        originalSize,
        finalSize: finalBuffer.length,
        savedBytes: Math.max(0, originalSize - finalBuffer.length),
        convertedToWebp: didConvert,
      });
    }

    return NextResponse.json({
      success: true,
      uploaded,
      count: uploaded.length,
    });
  } catch (error) {
    console.error("POST /api/media error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to upload media",
      },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/media
 * Compress or convert single/selected/all images to WebP
 */
export async function PATCH(request: NextRequest) {
  const auth = await requireStaff(request);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const action = body.action as
      | "compress"
      | "convert_webp"
      | "convert_all_webp"
      | "compress_all";

    const quality = Math.min(100, Math.max(10, Number(body.quality ?? 80)));
    const maxWidth = Math.max(0, Number(body.maxWidth ?? 0));
    const deleteOriginal = body.deleteOriginal !== false;
    const updateDbRefs = body.updateDbRefs !== false;
    const folderFilter = typeof body.folder === "string" ? body.folder : "all";

    let targetUrls: string[] = Array.isArray(body.urls) ? body.urls : [];

    // For bulk-all actions, scan disk for matching candidates
    if (action === "convert_all_webp" || action === "compress_all") {
      const allItems: MediaFileItem[] = [];
      await scanDirectory(UPLOADS_ROOT, "uploads", allItems);
      await scanDirectory(IMAGES_ROOT, "images", allItems);

      targetUrls = allItems
        .filter((item) => {
          if (folderFilter && folderFilter !== "all") {
            if (folderFilter === "uploads" || folderFilter === "images") {
              if (item.root !== folderFilter) return false;
            } else if (item.folder !== folderFilter) {
              return false;
            }
          }
          return action === "convert_all_webp" ? item.convertible : item.compressible;
        })
        .map((i) => i.url);
    }

    if (targetUrls.length === 0) {
      return NextResponse.json({
        success: true,
        processed: 0,
        skipped: 0,
        failed: 0,
        totalOriginalBytes: 0,
        totalNewBytes: 0,
        savedBytes: 0,
        dbUpdatedCount: 0,
        message: "No eligible images found to process.",
      });
    }

    let processed = 0;
    let skipped = 0;
    let failed = 0;
    let totalOriginalBytes = 0;
    let totalNewBytes = 0;
    const replacements = new Map<string, string>();
    const results: Array<{
      oldUrl: string;
      newUrl: string;
      originalSize: number;
      newSize: number;
      status: string;
    }> = [];

    for (const url of targetUrls) {
      const resolved = resolveSafePublicPath(url);
      if (!resolved) {
        failed++;
        continue;
      }

      const extWithDot = path.extname(resolved.fullPath).toLowerCase();

      try {
        if (action === "compress" || action === "compress_all") {
          if (!COMPRESSIBLE_EXTS.has(extWithDot)) {
            skipped++;
            continue;
          }
          const res = await compressSingleFile(resolved.fullPath, extWithDot, quality, maxWidth);
          totalOriginalBytes += res.originalSize;
          totalNewBytes += res.newSize;
          if (res.changed) {
            processed++;
            results.push({
              oldUrl: resolved.normalizedUrl,
              newUrl: resolved.normalizedUrl,
              originalSize: res.originalSize,
              newSize: res.newSize,
              status: "compressed",
            });
          } else {
            skipped++;
          }
        } else if (action === "convert_webp" || action === "convert_all_webp") {
          if (!CONVERTIBLE_TO_WEBP.has(extWithDot)) {
            skipped++;
            continue;
          }
          const res = await convertSingleToWebp(
            resolved.fullPath,
            resolved.normalizedUrl,
            quality,
            maxWidth,
            deleteOriginal
          );
          totalOriginalBytes += res.originalSize;
          totalNewBytes += res.newSize;
          processed++;
          if (res.oldUrl !== res.newUrl) {
            replacements.set(res.oldUrl, res.newUrl);
          }
          results.push({
            oldUrl: res.oldUrl,
            newUrl: res.newUrl,
            originalSize: res.originalSize,
            newSize: res.newSize,
            status: "converted",
          });
        }
      } catch (err) {
        console.warn("Media process error for", url, err);
        failed++;
      }
    }

    let dbUpdatedCount = 0;
    if (updateDbRefs && replacements.size > 0) {
      dbUpdatedCount = await updateMongoUrlReferences(replacements);
    }

    return NextResponse.json({
      success: true,
      action,
      processed,
      skipped,
      failed,
      totalOriginalBytes,
      totalNewBytes,
      savedBytes: Math.max(0, totalOriginalBytes - totalNewBytes),
      dbUpdatedCount,
      results,
    });
  } catch (error) {
    console.error("PATCH /api/media error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to process media",
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/media
 * Delete one or multiple images from public/uploads or public/images
 */
export async function DELETE(request: NextRequest) {
  const auth = await requireStaff(request);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const urls: string[] = Array.isArray(body.urls)
      ? body.urls
      : typeof body.url === "string"
        ? [body.url]
        : [];

    if (urls.length === 0) {
      return NextResponse.json(
        { success: false, error: "No file URLs provided for deletion" },
        { status: 400 }
      );
    }

    const deleted: string[] = [];
    const failed: string[] = [];

    for (const url of urls) {
      const resolved = resolveSafePublicPath(url);
      if (!resolved) {
        failed.push(url);
        continue;
      }
      try {
        await fs.unlink(resolved.fullPath);
        deleted.push(resolved.normalizedUrl);
      } catch {
        failed.push(url);
      }
    }

    return NextResponse.json({
      success: true,
      deleted,
      failed,
    });
  } catch (error) {
    console.error("DELETE /api/media error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete media files" },
      { status: 500 }
    );
  }
}
