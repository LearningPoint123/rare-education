import crypto from "crypto";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import ComplaintStaff from "@/models/ComplaintStaff";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import PasswordResetToken from "@/models/PasswordResetToken";
import ActivityLog from "@/models/ActivityLog";
import { encryptForSuperAdmin } from "@/lib/crypto/vault";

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

export async function GET(req: NextRequest) {
  try {
    const token = req.nextUrl.searchParams.get("token")?.trim() || "";
    if (!token) {
      return NextResponse.json(
        { valid: false, error: "Reset token is missing." },
        { status: 400 }
      );
    }

    await dbConnect();
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const record = await PasswordResetToken.findOne({ tokenHash }).lean();

    if (!record) {
      return NextResponse.json(
        { valid: false, error: "Invalid password reset link." },
        { status: 404 }
      );
    }

    if (record.usedAt) {
      return NextResponse.json(
        {
          valid: false,
          error: "This password reset link has already been used. Please request a new one.",
        },
        { status: 410 }
      );
    }

    if (new Date(record.expiresAt).getTime() <= Date.now()) {
      return NextResponse.json(
        {
          valid: false,
          error: "This password reset link has expired. Please request a new link.",
        },
        { status: 410 }
      );
    }

    let recipientName = "User";
    if (record.accountSource === "user") {
      const u = await User.findById(record.accountId).select("name isActive").lean();
      if (!u || u.isActive === false) {
        return NextResponse.json(
          { valid: false, error: "Account is inactive or no longer exists." },
          { status: 403 }
        );
      }
      recipientName = u.name || "User";
    } else if (record.accountSource === "complaint_staff") {
      const cs = await ComplaintStaff.findById(record.accountId)
        .select("name isActive")
        .lean();
      if (!cs || cs.isActive === false) {
        return NextResponse.json(
          { valid: false, error: "Support account is inactive or no longer exists." },
          { status: 403 }
        );
      }
      recipientName = cs.name || "Support Executive";
    } else if (record.accountSource === "student") {
      const st = await StudentPortalAccount.findById(record.accountId)
        .select("fullName isActive")
        .lean();
      if (!st || st.isActive === false) {
        return NextResponse.json(
          { valid: false, error: "Student account is inactive or no longer exists." },
          { status: 403 }
        );
      }
      recipientName = st.fullName || "Student";
    }

    return NextResponse.json({
      valid: true,
      portalKey: record.portalKey,
      portalTitle: PORTAL_TITLES[record.portalKey] || "Rare Global Portal",
      recipientName,
      maskedEmail: maskEmail(record.email),
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to verify reset link";
    return NextResponse.json({ valid: false, error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const token = String(body.token || "").trim();
    const newPassword = String(body.newPassword || "");

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Reset token is missing." },
        { status: 400 }
      );
    }

    if (newPassword.trim().length < 6) {
      return NextResponse.json(
        { success: false, error: "New password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    await dbConnect();
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const record = await PasswordResetToken.findOne({ tokenHash });

    if (!record) {
      return NextResponse.json(
        { success: false, error: "Invalid password reset link." },
        { status: 404 }
      );
    }

    if (record.usedAt) {
      return NextResponse.json(
        {
          success: false,
          error: "This password reset link has already been used. Please request a new one.",
        },
        { status: 410 }
      );
    }

    if (record.expiresAt.getTime() <= Date.now()) {
      return NextResponse.json(
        {
          success: false,
          error: "This password reset link has expired. Please request a new link.",
        },
        { status: 410 }
      );
    }

    const cleanPassword = newPassword.trim();
    const hashedPassword = await bcrypt.hash(cleanPassword, 10);
    let actorName = record.email;

    if (record.accountSource === "user") {
      const u = await User.findById(record.accountId);
      if (!u || u.isActive === false) {
        return NextResponse.json(
          { success: false, error: "Account is inactive or unavailable." },
          { status: 403 }
        );
      }
      u.password = hashedPassword;
      u.adminViewPasswordEnc = encryptForSuperAdmin(cleanPassword);
      await u.save();
      actorName = u.name || u.email;
    } else if (record.accountSource === "complaint_staff") {
      const cs = await ComplaintStaff.findById(record.accountId);
      if (!cs || cs.isActive === false) {
        return NextResponse.json(
          { success: false, error: "Support account is inactive or unavailable." },
          { status: 403 }
        );
      }
      cs.password = hashedPassword;
      await cs.save();
      actorName = cs.name || cs.email;
    } else if (record.accountSource === "student") {
      const st = await StudentPortalAccount.findById(record.accountId);
      if (!st || st.isActive === false) {
        return NextResponse.json(
          { success: false, error: "Student account is inactive or unavailable." },
          { status: 403 }
        );
      }
      st.password = hashedPassword;
      st.mustChangePassword = false;
      await st.save();
      actorName = st.fullName || st.email;
    }

    record.usedAt = new Date();
    await record.save();

    try {
      await ActivityLog.create({
        user_name: actorName,
        action: "password_reset",
        module: "auth",
        record_id: String(record.accountId),
        description: `Password reset via email link for ${record.email} (${record.portalKey})`,
      });
    } catch {}

    return NextResponse.json({
      success: true,
      portalKey: record.portalKey,
      portalTitle: PORTAL_TITLES[record.portalKey] || "Rare Global Portal",
      loginUrl: `/admin/login?portal=${encodeURIComponent(record.portalKey)}`,
      message: "Your password has been reset successfully. You can now sign in.",
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to reset password";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
