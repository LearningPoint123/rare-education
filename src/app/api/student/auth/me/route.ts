import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import { verifyToken } from "@/lib/auth";

const STUDENT_AUTH_COOKIE = "rare_student_token";

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get(STUDENT_AUTH_COOKIE)?.value;
    if (!token) {
      return NextResponse.json({ success: false, authenticated: false }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload || !payload.id) {
      return NextResponse.json({ success: false, authenticated: false }, { status: 401 });
    }

    await dbConnect();
    const student = await StudentPortalAccount.findById(payload.id);
    if (!student || !student.isActive) {
      return NextResponse.json({ success: false, authenticated: false }, { status: 401 });
    }

    return NextResponse.json({
      success: true,
      authenticated: true,
      student,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error fetching student session";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({
    success: true,
    message: "Logged out successfully",
  });
  response.cookies.delete(STUDENT_AUTH_COOKIE);
  return response;
}
