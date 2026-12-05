import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const PRIVATE_ROOT = path.resolve(process.cwd(), "storage", "private");

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const ALLOWED_EXTENSIONS = new Set([".pdf", ".jpg", ".jpeg", ".png", ".webp"]);

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export type PrivateStorageCategory =
  | "student-documents"
  | "university-receipts"
  | "admission-evidence";

export interface SavedPrivateFile {
  storageKey: string;
  originalFileName: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
}

/**
 * Validates and saves a sensitive file outside public/ inside storage/private/.
 */
export async function savePrivateFile(
  file: File,
  category: PrivateStorageCategory
): Promise<SavedPrivateFile> {
  if (!file || file.size === 0) {
    throw new Error("Uploaded file is empty.");
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("File exceeds maximum allowed size of 10 MB.");
  }

  const ext = path.extname(file.name || "").toLowerCase();
  const mime = (file.type || "").toLowerCase();

  if (!ALLOWED_EXTENSIONS.has(ext) || (mime && !ALLOWED_MIME_TYPES.has(mime))) {
    throw new Error("Unsupported file type. Allowed formats: PDF, JPG, JPEG, PNG, WEBP.");
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");

  const safeBase = path
    .basename(file.name || "file", ext)
    .replace(/[^a-zA-Z0-9_\-]/g, "_")
    .slice(0, 45);
  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}-${safeBase}${ext}`;

  const targetDir = path.join(PRIVATE_ROOT, category);
  await fs.mkdir(targetDir, { recursive: true });

  const fullPath = path.resolve(targetDir, uniqueName);
  if (!fullPath.startsWith(PRIVATE_ROOT + path.sep)) {
    throw new Error("Invalid storage path.");
  }

  await fs.writeFile(fullPath, buffer);

  const storageKey = `${category}/${uniqueName}`;
  return {
    storageKey,
    originalFileName: file.name || uniqueName,
    mimeType: mime || (ext === ".pdf" ? "application/pdf" : "image/jpeg"),
    sizeBytes: buffer.length,
    sha256,
  };
}

/**
 * Securely reads a private file by storageKey with strict path-traversal protection.
 */
export async function readPrivateFile(
  storageKey: string
): Promise<{ buffer: Buffer; fileName: string; mimeType: string }> {
  const cleanKey = (storageKey || "").replace(/\\/g, "/").replace(/^\/+/, "");
  const fullPath = path.resolve(PRIVATE_ROOT, cleanKey);

  if (!fullPath.startsWith(PRIVATE_ROOT + path.sep)) {
    throw new Error("Access denied: invalid storage key.");
  }

  const buffer = await fs.readFile(fullPath);
  const fileName = path.basename(fullPath);
  const ext = path.extname(fileName).toLowerCase();

  let mimeType = "application/octet-stream";
  if (ext === ".pdf") mimeType = "application/pdf";
  else if (ext === ".jpg" || ext === ".jpeg") mimeType = "image/jpeg";
  else if (ext === ".png") mimeType = "image/png";
  else if (ext === ".webp") mimeType = "image/webp";

  return { buffer, fileName, mimeType };
}
