import crypto from "crypto";

function deriveKey(secret: string): Buffer {
  return crypto.createHash("sha256").update(secret).digest();
}

function getVaultKey(): Buffer {
  const secret =
    process.env.JWT_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "rare_education_jwt_super_secret_key_2026_secure_auth";
  return deriveKey(secret);
}

function decryptWithKey(payload: string, key: Buffer): string {
  const [ivHex, tagHex, encHex] = payload.split(":");
  if (!ivHex || !tagHex || !encHex) return "";
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    key,
    Buffer.from(ivHex, "hex")
  );
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));
  const dec = Buffer.concat([
    decipher.update(Buffer.from(encHex, "hex")),
    decipher.final(),
  ]);
  return dec.toString("utf8");
}

export function encryptForSuperAdmin(plain: string): string {
  if (!plain) return "";
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getVaultKey(), iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${enc.toString("hex")}`;
}

export function decryptForSuperAdmin(payload?: string): string {
  if (!payload || !payload.includes(":")) return "";
  try {
    return decryptWithKey(payload, getVaultKey());
  } catch {
    try {
      return decryptWithKey(payload, deriveKey("rare-education-super-admin-vault-key"));
    } catch {
      return "";
    }
  }
}
