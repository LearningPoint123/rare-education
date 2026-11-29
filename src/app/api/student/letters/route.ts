import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import GeneratedLetter from "@/models/GeneratedLetter";
import { verifyToken } from "@/lib/auth";

const STUDENT_AUTH_COOKIE = "rare_student_token";

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get(STUDENT_AUTH_COOKIE)?.value;
    if (!token) {
      return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload || !payload.id) {
      return NextResponse.json({ success: false, error: "Invalid student session" }, { status: 401 });
    }

    await dbConnect();
    const student = await StudentPortalAccount.findById(payload.id);
    if (!student) {
      return NextResponse.json({ success: false, error: "Student account not found" }, { status: 404 });
    }

    // Search official generated letter in GeneratedLetter repository
    const passportUpper = student.passportNumber?.trim().toUpperCase();
    const officialLetter = await GeneratedLetter.findOne({
      $or: [
        { passportOrReg: passportUpper },
        { refNumber: student.admissionRefNo },
        { recipientName: { $regex: new RegExp(`^${student.fullName}$`, "i") } },
      ],
      letterType: { $in: ["fresh_admission", "transfer_admission"] },
    }).sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      student,
      officialLetter,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error loading letter";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
