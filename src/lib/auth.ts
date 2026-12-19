import { SignJWT, jwtVerify } from "jose";

const JWT_SECRET = process.env.JWT_SECRET || "rare_education_jwt_super_secret_key_2026_secure_auth";
const key = new TextEncoder().encode(JWT_SECRET);

export const AUTH_COOKIE_NAME = "rare_admin_token";
export const STUDENT_AUTH_COOKIE = "rare_student_token";

export interface TokenPayload {
  id: string;
  email: string;
  role: string;
  name: string;
  staffSource?: "user" | "complaint_staff";
  accountType?: "staff" | "partner";
  teamType?: "india" | "overseas";
  [key: string]: unknown;
}

/**
 * Sign a new JWT token for admin session
 */
export async function signToken(payload: TokenPayload): Promise<string> {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key);
}

/**
 * Verify a JWT token
 */
export async function verifyToken(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, key);
    return payload as TokenPayload;
  } catch {
    return null;
  }
}
