import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import GeneratedLetter from "@/models/GeneratedLetter";
import PortalUniversity from "@/models/PortalUniversity";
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

    // Lookup University Logo from PortalUniversity master
    const uniName = officialLetter?.letterData?.university_name || student.university || "";
    const escapedUni = uniName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const portalUni = escapedUni
      ? await PortalUniversity.findOne({ name: { $regex: new RegExp(`^${escapedUni}$`, "i") } })
          .select("logoUrl")
          .lean()
      : null;

    let universityLogo = portalUni?.logoUrl || "";
    if (
      !universityLogo &&
      (uniName.toLowerCase().includes("mongol") ||
        (student.country || "").toLowerCase() === "mongolia")
    ) {
      universityLogo = "/uploads/university_logos/1796464542073-70-LOGO-NEW_jpg__2_.webp";
    }

    return NextResponse.json({
      success: true,
      student,
      officialLetter,
      universityLogo,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error loading letter";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
