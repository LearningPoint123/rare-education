import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/dbConnect";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import { requireStudent } from "@/lib/guards/authGuard";
import { recordAuditLog } from "@/lib/audit";

/**
 * POST /api/student/auth/change-password
 * Allows logged-in student to change temporary or existing password securely.
 */
export async function POST(req: NextRequest) {
  const auth = await requireStudent(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    const body = await req.json();
    const currentPassword = String(body.currentPassword || "");
    const newPassword = String(body.newPassword || "");

    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json(
        { success: false, error: "New password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const student = await StudentPortalAccount.findById(auth.session.studentObjectId);
    if (!student) {
      return NextResponse.json({ success: false, error: "Student not found" }, { status: 404 });
    }

    // Verify current password if stored (supports both bcrypt hashes and legacy plain-text)
    if (student.password && currentPassword) {
      const isHashed = student.password.startsWith("$2a$") || student.password.startsWith("$2b$");
      const valid = isHashed
        ? await bcrypt.compare(currentPassword, student.password)
        : student.password === currentPassword;
      if (!valid) {
        return NextResponse.json(
          { success: false, error: "Current password is incorrect." },
          { status: 400 }
        );
      }
    }

    student.password = await bcrypt.hash(newPassword, 10);
    student.mustChangePassword = false;
    await student.save();

    await recordAuditLog({
      req,
      actorName: student.fullName,
      actorEmail: student.email,
      action: "PASSWORD_CHANGE",
      module: "Student Auth",
      recordId: student.studentCode || String(student._id),
      description: `Student ${student.studentCode || student.fullName} updated account password.`,
    });

    return NextResponse.json({
      success: true,
      message: "Password updated successfully!",
    });
  } catch (err) {
    console.error("POST /api/student/auth/change-password error:", err);
    return NextResponse.json({ success: false, error: "Failed to change password" }, { status: 500 });
  }
}
