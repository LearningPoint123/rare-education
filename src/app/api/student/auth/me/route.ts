import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import StudentFeeAccount from "@/models/StudentFeeAccount";
import PortalCountry from "@/models/PortalCountry";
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
    const student = await StudentPortalAccount.findById(payload.id).select("-password").lean();
    if (!student || !student.isActive) {
      return NextResponse.json({ success: false, authenticated: false }, { status: 401 });
    }

    const escapedCountry = (student.country || "").trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const [feeAccount, countryDoc] = await Promise.all([
      StudentFeeAccount.findOne({ studentId: student._id }).select("currency items").lean(),
      escapedCountry
        ? PortalCountry.findOne({ name: { $regex: new RegExp(`^${escapedCountry}$`, "i") } })
            .select("currencyCode currency")
            .lean()
        : null,
    ]);

    const currencyCode = (
      feeAccount?.currency ||
      countryDoc?.currencyCode ||
      ((student.country || "").trim().toLowerCase() === "india" ? "INR" : "USD")
    )
      .trim()
      .toUpperCase();

    let liveFeeSummary: { total: number; paid: number; due: number; currency: string } | null =
      null;
    if (feeAccount && Array.isArray(feeAccount.items) && feeAccount.items.length > 0) {
      const activeYear = Number(student.currentAcademicYear || 1);
      const filtered = feeAccount.items.filter((it) => Number(it.yearNumber || 1) === activeYear);
      const yearItems = filtered.length > 0 ? filtered : feeAccount.items;
      const total = yearItems.reduce(
        (sum, it) =>
          sum + Math.max(0, Number(it.payableAmount || 0) + Number(it.approvedAdjustments || 0)),
        0
      );
      const paid = yearItems.reduce((sum, it) => sum + Number(it.approvedPaid || 0), 0);
      liveFeeSummary = {
        total,
        paid,
        due: Math.max(0, total - paid),
        currency: currencyCode,
      };
    }

    return NextResponse.json({
      success: true,
      authenticated: true,
      student: {
        ...student,
        currencyCode,
        liveFeeSummary,
      },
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
