import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, STUDENT_AUTH_COOKIE, verifyToken } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import ComplaintStaff from "@/models/ComplaintStaff";
import StudentPortalAccount from "@/models/StudentPortalAccount";

export interface StaffSession {
  userId: string;
  name: string;
  email: string;
  phone?: string;
  role: "admin" | "employee";
  isSuperAdmin: boolean;
  staffSource: "user" | "complaint_staff";
  accountType?: "staff" | "partner";
  agencyName?: string;
  teamType?: "india" | "overseas";
  permittedUniversities?: string[];
  permissions: string[];
}

export interface StudentSession {
  studentObjectId: string;
  studentCode: string;
  fullName: string;
  email: string;
  mustChangePassword: boolean;
}

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

/**
 * Sliding-window in-memory rate limiter for login and sensitive endpoints.
 */
export function checkRateLimit(
  key: string,
  maxRequests = 15,
  windowMs = 15 * 60 * 1000
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = rateLimitStore.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  entry.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "127.0.0.1"
  );
}

/**
 * Verifies the staff JWT cookie against live User record in MongoDB.
 */
export async function getStaffSession(req: NextRequest): Promise<StaffSession | null> {
  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifyToken(token);
  if (!payload || !payload.id) return null;

  await dbConnect();

  if (payload.staffSource === "complaint_staff") {
    const cStaff = await ComplaintStaff.findById(payload.id)
      .select("name email phone teamType permittedUniversities isActive")
      .lean();
    if (!cStaff || cStaff.isActive === false) return null;

    const perms =
      cStaff.teamType === "india"
        ? ["complaints_india"]
        : ["complaints_mongolia"];

    return {
      userId: String(cStaff._id),
      name: cStaff.name || String(payload.name || "Support Staff"),
      email: cStaff.email || String(payload.email || ""),
      phone: cStaff.phone || "",
      role: "employee",
      isSuperAdmin: false,
      staffSource: "complaint_staff",
      teamType: cStaff.teamType,
      permittedUniversities: Array.isArray(cStaff.permittedUniversities)
        ? cStaff.permittedUniversities
        : [],
      permissions: perms,
    };
  }

  const user = await User.findById(payload.id)
    .select("name email phone role permissions isActive accountType agencyName")
    .lean();
  if (!user || user.isActive === false) return null;

  const role: "admin" | "employee" = user.role === "admin" ? "admin" : "employee";
  return {
    userId: String(user._id),
    name: user.name || String(payload.name || "Staff"),
    email: user.email || String(payload.email || ""),
    phone: user.phone || "",
    role,
    isSuperAdmin: role === "admin",
    staffSource: "user",
    accountType: user.accountType === "partner" ? "partner" : "staff",
    agencyName: user.agencyName || "",
    permissions: Array.isArray(user.permissions) ? user.permissions : [],
  };
}

/**
 * Requires an authenticated Super Admin or Employee.
 */
export async function requireStaff(
  req: NextRequest
): Promise<{ session: StaffSession; error?: never } | { session?: never; error: NextResponse }> {
  const session = await getStaffSession(req);
  if (!session) {
    return {
      error: NextResponse.json(
        { success: false, error: "Unauthorized. Staff login required." },
        { status: 401 }
      ),
    };
  }
  return { session };
}

/**
 * Requires an authenticated Super Admin strictly.
 */
export async function requireSuperAdmin(
  req: NextRequest
): Promise<{ session: StaffSession; error?: never } | { session?: never; error: NextResponse }> {
  const res = await requireStaff(req);
  if (res.error) return res;
  if (!res.session.isSuperAdmin) {
    return {
      error: NextResponse.json(
        { success: false, error: "Forbidden. Super Admin authorization required." },
        { status: 403 }
      ),
    };
  }
  return { session: res.session };
}

/**
 * Verifies the Student JWT cookie strictly from session — never trusts client studentId params.
 */
export async function requireStudent(
  req: NextRequest
): Promise<{ session: StudentSession; error?: never } | { session?: never; error: NextResponse }> {
  const token = req.cookies.get(STUDENT_AUTH_COOKIE)?.value;
  if (!token) {
    return {
      error: NextResponse.json(
        { success: false, error: "Unauthorized. Student login required." },
        { status: 401 }
      ),
    };
  }

  const payload = await verifyToken(token);
  if (!payload || !payload.id) {
    return {
      error: NextResponse.json(
        { success: false, error: "Invalid or expired student session." },
        { status: 401 }
      ),
    };
  }

  await dbConnect();
  const student = await StudentPortalAccount.findById(payload.id)
    .select("fullName email admissionRefNo studentCode mustChangePassword isActive")
    .lean();

  if (!student || student.isActive === false) {
    return {
      error: NextResponse.json(
        { success: false, error: "Student account is inactive or not found." },
        { status: 401 }
      ),
    };
  }

  const s = student as unknown as {
    _id: unknown;
    fullName?: string;
    email?: string;
    admissionRefNo?: string;
    studentCode?: string;
    mustChangePassword?: boolean;
  };

  return {
    session: {
      studentObjectId: String(s._id),
      studentCode: s.studentCode || s.admissionRefNo || "",
      fullName: s.fullName || "",
      email: s.email || "",
      mustChangePassword: Boolean(s.mustChangePassword),
    },
  };
}
