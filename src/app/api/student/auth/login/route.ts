import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/dbConnect";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import { signToken } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/guards/authGuard";

const STUDENT_AUTH_COOKIE = "rare_student_token";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`student-login:${ip}`, 20, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: `Too many login attempts. Retry in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    await dbConnect();

    const body = await req.json();
    const rawIdentifier = String(body.identifier || body.passportNumber || body.studentId || "").trim();
    const identifierUpper = rawIdentifier.toUpperCase();
    const identifierLower = rawIdentifier.toLowerCase();
    const dateOfBirth = String(body.dateOfBirth || "").trim();
    const password = String(body.password || "").trim();

    if (!rawIdentifier) {
      return NextResponse.json(
        { success: false, error: "Please enter your Student ID (RARE-YYYY-XXXX), Username, or Passport Number" },
        { status: 400 }
      );
    }

    // Normalize phone digits so "+91 98765 43210", "919876543210", or "9876543210" all match
    const digitsOnly = rawIdentifier.replace(/[^0-9]/g, "");
    const last10Digits = digitsOnly.length >= 10 ? digitsOnly.slice(-10) : "";

    // Find student by phone, studentCode, username, passportNumber, admissionRefNo, or email
    const orClauses: Record<string, unknown>[] = [
      { phone: rawIdentifier },
      { whatsapp: rawIdentifier },
      { studentCode: identifierUpper },
      { username: identifierLower },
      { passportNumber: identifierUpper },
      { admissionRefNo: identifierUpper },
      { email: identifierLower },
    ];
    if (last10Digits) {
      const flexiblePhoneRegex = last10Digits.split("").join("[\\s\\-]*");
      orClauses.push({ phone: { $regex: `${flexiblePhoneRegex}$` } });
      orClauses.push({ whatsapp: { $regex: `${flexiblePhoneRegex}$` } });
    }

    const student = await StudentPortalAccount.findOne({
      $or: orClauses,
      isActive: true,
    });

    if (!student) {
      return NextResponse.json(
        {
          success: false,
          error: "No active student account found. Please verify your Student ID / Passport Number or contact RARE GLOBAL desk.",
        },
        { status: 401 }
      );
    }

    // Verify by bcrypt-hashed password (or legacy plain-text / DOB for pre-existing records)
    let pwdMatch = false;
    if (password && student.password) {
      const isHashed = student.password.startsWith("$2a$") || student.password.startsWith("$2b$");
      pwdMatch = isHashed
        ? await bcrypt.compare(password, student.password)
        : student.password === password;
    }
    const dobMatch = Boolean(dateOfBirth && student.dateOfBirth === dateOfBirth && !student.mustChangePassword);

    if (!dobMatch && !pwdMatch) {
      return NextResponse.json(
        {
          success: false,
          error: "Incorrect password or credentials. Please try again.",
        },
        { status: 401 }
      );
    }

    // Sign student JWT
    const token = await signToken({
      id: student._id.toString(),
      email: student.email || `${(student.studentCode || student.passportNumber).toLowerCase()}@student.rareedu.com`,
      name: student.fullName,
      role: "student",
      studentCode: student.studentCode || student.admissionRefNo,
      passportNumber: student.passportNumber,
      university: student.university,
      country: student.country,
    });

    const response = NextResponse.json({
      success: true,
      message: `Welcome back, ${student.fullName}!`,
      mustChangePassword: Boolean(student.mustChangePassword),
      student: {
        id: student._id,
        studentCode: student.studentCode || student.admissionRefNo,
        fullName: student.fullName,
        passportNumber: student.passportNumber,
        country: student.country,
        university: student.university,
        course: student.course,
        stage: student.stage,
        admissionRefNo: student.admissionRefNo,
        mustChangePassword: Boolean(student.mustChangePassword),
      },
    });

    // Set cookie
    response.cookies.set(STUDENT_AUTH_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Student login error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
