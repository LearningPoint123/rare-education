import crypto from "crypto";

function getVaultKey(): Buffer {
  const secret =
    process.env.JWT_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "rare-education-super-admin-vault-key";
  return crypto.createHash("sha256").update(secret).digest();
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
    const [ivHex, tagHex, encHex] = payload.split(":");
    if (!ivHex || !tagHex || !encHex) return "";
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      getVaultKey(),
      Buffer.from(ivHex, "hex")
    );
    decipher.setAuthTag(Buffer.from(tagHex, "hex"));
    const dec = Buffer.concat([
      decipher.update(Buffer.from(encHex, "hex")),
      decipher.final(),
    ]);
    return dec.toString("utf8");
  } catch {
    return "";
  }
}
