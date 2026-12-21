import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import ComplaintStaff from "@/models/ComplaintStaff";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import PasswordResetToken, { ResetAccountSource } from "@/models/PasswordResetToken";
import { checkRateLimit, getClientIp } from "@/lib/guards/authGuard";
import { sendPasswordResetEmail } from "@/lib/email/passwordResetMailer";
import { getDynamicRuntimeConfig } from "@/lib/runtimeConfig";

const PORTAL_TITLES: Record<string, string> = {
  super_admin: "Super Admin Panel",
  employee: "Employee Dashboard",
  official_partner: "Official Partner",
  student: "Student Portal",
  india_support: "India Support Panel",
  country_uni: "Country / Uni Panel",
};

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

async function resolveOrigin(req: NextRequest): Promise<string> {
  const cfg = await getDynamicRuntimeConfig();
  if (cfg.siteUrlSource === "database" && cfg.siteUrl) {
    return cfg.siteUrl;
  }
  const forwardedHost = req.headers.get("x-forwarded-host");
  const forwardedProto = req.headers.get("x-forwarded-proto") || "http";
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  const host = req.headers.get("host");
  if (host) {
    const proto = req.nextUrl.protocol.replace(":", "") || "http";
    return `${proto}://${host}`;
  }
  return cfg.siteUrlSource === "environment" ? cfg.siteUrl : req.nextUrl.origin;
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`forgot-pwd:${ip}`, 12, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many reset requests. Please try again in ${limit.retryAfterSec} seconds.`,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const rawIdentifier = String(body.identifier || body.email || "").trim();
    const portalKey = String(body.portal || "employee").trim();
    const portalTitle = PORTAL_TITLES[portalKey] || "Rare Global Portal";

    if (!rawIdentifier) {
      return NextResponse.json(
        { success: false, error: "Please enter your registered email address." },
        { status: 400 }
      );
    }

    await dbConnect();

    const lower = rawIdentifier.toLowerCase();
    let matchedSource: ResetAccountSource | null = null;
    let matchedId: string | null = null;
    let matchedEmail = "";
    let matchedName = "User";

    if (portalKey === "student") {
      const upper = rawIdentifier.toUpperCase();
      const digits = rawIdentifier.replace(/[\s\-+()]/g, "");
      const student = await StudentPortalAccount.findOne({
        isActive: { $ne: false },
        $or: [
          { email: lower },
          { studentCode: upper },
          { passportNumber: upper },
          ...(digits.length >= 6 ? [{ phone: { $regex: digits.slice(-10) + "$" } }] : []),
        ],
      })
        .select("_id fullName email")
        .lean();

      if (student) {
        if (!student.email || !String(student.email).includes("@")) {
          return NextResponse.json(
            {
              success: false,
              error:
                "No valid email address is registered on your Student Portal profile. Please contact Rare Admissions Support.",
            },
            { status: 400 }
          );
        }
        matchedSource = "student";
        matchedId = String(student._id);
        matchedEmail = String(student.email).toLowerCase().trim();
        matchedName = student.fullName || "Student";
      }
    } else if (portalKey === "india_support" || portalKey === "country_uni") {
      const targetTeam = portalKey === "india_support" ? "india" : "overseas";
      const requiredPerm =
        portalKey === "india_support" ? "complaints_india" : "complaints_mongolia";

      const cStaff = await ComplaintStaff.findOne({
        email: lower,
        teamType: targetTeam,
        isActive: { $ne: false },
      })
        .select("_id name email")
        .lean();

      if (cStaff) {
        matchedSource = "complaint_staff";
        matchedId = String(cStaff._id);
        matchedEmail = String(cStaff.email).toLowerCase().trim();
        matchedName = cStaff.name || "Support Executive";
      } else {
        const userFallback = await User.findOne({
          email: lower,
          isActive: { $ne: false },
          $or: [{ role: "admin" }, { permissions: requiredPerm }],
        })
          .select("_id name email")
          .lean();

        if (userFallback) {
          matchedSource = "user";
          matchedId = String(userFallback._id);
          matchedEmail = String(userFallback.email).toLowerCase().trim();
          matchedName = userFallback.name || "Support Staff";
        }
      }
    } else if (portalKey === "super_admin") {
      const adminUser = await User.findOne({
        email: lower,
        role: "admin",
        isActive: { $ne: false },
      })
        .select("_id name email")
        .lean();

      if (adminUser) {
        matchedSource = "user";
        matchedId = String(adminUser._id);
        matchedEmail = String(adminUser.email).toLowerCase().trim();
        matchedName = adminUser.name || "Super Admin";
      }
    } else if (portalKey === "official_partner") {
      const partnerUser =
        (await User.findOne({
          email: lower,
          accountType: "partner",
          isActive: { $ne: false },
        })
          .select("_id name email")
          .lean()) ||
        (await User.findOne({
          email: lower,
          isActive: { $ne: false },
        })
          .select("_id name email")
          .lean());

      if (partnerUser) {
        matchedSource = "user";
        matchedId = String(partnerUser._id);
        matchedEmail = String(partnerUser.email).toLowerCase().trim();
        matchedName = partnerUser.name || "Official Partner";
      }
    } else {
      // Employee Dashboard (or fallback across collections)
      const staffUser = await User.findOne({
        email: lower,
        isActive: { $ne: false },
      })
        .select("_id name email")
        .lean();

      if (staffUser) {
        matchedSource = "user";
        matchedId = String(staffUser._id);
        matchedEmail = String(staffUser.email).toLowerCase().trim();
        matchedName = staffUser.name || "Employee";
      } else {
        const cStaff = await ComplaintStaff.findOne({
          email: lower,
          isActive: { $ne: false },
        })
          .select("_id name email")
          .lean();

        if (cStaff) {
          matchedSource = "complaint_staff";
          matchedId = String(cStaff._id);
          matchedEmail = String(cStaff.email).toLowerCase().trim();
          matchedName = cStaff.name || "Support Staff";
        }
      }
    }

    if (!matchedSource || !matchedId || !matchedEmail) {
      return NextResponse.json(
        {
          success: false,
          error: `No active account found for "${rawIdentifier}" in ${portalTitle}. Please check your registered email.`,
        },
        { status: 404 }
      );
    }

    // Invalidate any previous unused tokens for this user
    await PasswordResetToken.updateMany(
      { accountSource: matchedSource, accountId: matchedId, usedAt: null },
      { $set: { usedAt: new Date() } }
    );

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    await PasswordResetToken.create({
      tokenHash,
      accountSource: matchedSource,
      accountId: matchedId,
      email: matchedEmail,
      portalKey,
      expiresAt,
      usedAt: null,
    });

    const origin = (await resolveOrigin(req)).replace(/\/+$/, "");
    const resetUrl = `${origin}/reset-password?token=${encodeURIComponent(
      rawToken
    )}&portal=${encodeURIComponent(portalKey)}`;

    const mailRes = await sendPasswordResetEmail({
      to: matchedEmail,
      recipientName: matchedName,
      portalTitle,
      resetUrl,
      expiresMinutes: 30,
    });

    if (!mailRes.sent) {
      return NextResponse.json(
        {
          success: false,
          error:
            mailRes.error ||
            "Unable to dispatch password reset email. Please verify SMTP settings.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      maskedEmail: maskEmail(matchedEmail),
      message: `Password reset link sent to ${maskEmail(
        matchedEmail
      )}. Please check your inbox (and spam folder). Link is valid for 30 minutes.`,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to process password reset request";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
