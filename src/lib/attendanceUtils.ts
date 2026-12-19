import { NextRequest } from "next/server";
import { verifyToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { ALL_PERMISSION_KEYS, hasPermission } from "@/lib/permissions";

export interface AuthenticatedActor {
  id: string;
  name: string;
  email: string;
  role: string;
  designation: string;
  assignedCountry: string;
  permissions: string[];
  isManager: boolean;
  isSuperAdmin: boolean;
}

/** Returns YYYY-MM-DD in Asia/Kolkata (+05:30) */
export function getISTDateString(date: Date = new Date()): string {
  const istMs = date.getTime() + 5.5 * 60 * 60 * 1000;
  return new Date(istMs).toISOString().slice(0, 10);
}

/** Returns minutes since midnight in Asia/Kolkata (+05:30) */
export function getISTMinutesOfDay(date: Date = new Date()): number {
  const istMs = date.getTime() + 5.5 * 60 * 60 * 1000;
  const d = new Date(istMs);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
}

export function getMonthFromDate(dateStr: string): string {
  return dateStr.slice(0, 7);
}

export function calculateWorkHours(checkIn: Date | null, checkOut: Date | null): number {
  if (!checkIn || !checkOut) return 0;
  const diffMs = checkOut.getTime() - checkIn.getTime();
  if (diffMs <= 0) return 0;
  return Number((diffMs / (1000 * 60 * 60)).toFixed(2));
}

export function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "127.0.0.1"
  );
}

export async function getAuthenticatedActor(
  request: NextRequest
): Promise<AuthenticatedActor | null> {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifyToken(token);
  if (!payload?.id) return null;

  await connectDB();
  const liveUser = await User.findById(payload.id).select("-password").lean();
  if (!liveUser || liveUser.isActive === false) return null;

  const permissions: string[] =
    liveUser.role === "admin"
      ? [...ALL_PERMISSION_KEYS]
      : Array.isArray(liveUser.permissions)
      ? Array.from(liveUser.permissions, (p) => String(p))
      : [];

  const isSuperAdmin = liveUser.role === "admin";
  const isManager =
    isSuperAdmin ||
    hasPermission(liveUser.role, permissions, "attendance") ||
    hasPermission(liveUser.role, permissions, "employees");

  return {
    id: String(liveUser._id),
    name: liveUser.name,
    email: liveUser.email,
    role: liveUser.role,
    designation: liveUser.designation || "Consultant / Staff",
    assignedCountry: liveUser.assignedCountry || "Uzbekistan",
    permissions,
    isManager,
    isSuperAdmin,
  };
}

export function getISTDateRange(startDateStr: string, endDateStr: string): string[] {
  const start = new Date(`${startDateStr}T00:00:00+05:30`);
  const end = new Date(`${endDateStr}T00:00:00+05:30`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return [];
  }
  const dates: string[] = [];
  const cursor = new Date(start.getTime());
  // Cap at 31 days per single leave submission for safety
  for (let i = 0; i < 31 && cursor <= end; i += 1) {
    dates.push(getISTDateString(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return dates;
}

export function parseDateAndTime(dateStr: string, timeStr?: string | null): Date | null {
  if (!timeStr) return null;
  // Support full ISO timestamp or HH:mm (IST)
  if (timeStr.includes("T")) {
    const parsed = new Date(timeStr);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  const match = /^(\d{1,2}):(\d{2})$/.exec(timeStr.trim());
  if (!match) return null;
  const hh = match[1].padStart(2, "0");
  const mm = match[2];
  const parsed = new Date(`${dateStr}T${hh}:${mm}:00+05:30`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}
