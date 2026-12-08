import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import StudentFeeAccount from "@/models/StudentFeeAccount";
import PortalUniversity from "@/models/PortalUniversity";
import PortalCountry from "@/models/PortalCountry";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function maskPassport(passport: string): string {
  const clean = (passport || "").trim();
  if (!clean) return "N/A";
  if (clean.length <= 4) return clean;
  return `${clean.slice(0, 2)}${"*".repeat(Math.max(2, clean.length - 4))}${clean.slice(-2)}`;
}

export async function GET(req: NextRequest) {
  try {
    const rawRef = (req.nextUrl.searchParams.get("ref") || "").trim();
    if (!rawRef) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid Admission Reference Number or Student ID." },
        { status: 400 }
      );
    }

    await dbConnect();

    const exactRegex = new RegExp(`^${escapeRegex(rawRef)}$`, "i");
    const student = await StudentPortalAccount.findOne({
      $or: [
        { admissionRefNo: { $regex: exactRegex } },
        { studentCode: { $regex: exactRegex } },
        { passportNumber: { $regex: exactRegex } },
      ],
    })
      .select(
        "fullName studentCode admissionRefNo passportNumber nationality country university course intakeYear academicSession stage avatar isActive currentAcademicYear totalFeesUSD totalFeesINR paidFeesUSD paidFeesINR createdAt"
      )
      .lean();

    if (!student) {
      return NextResponse.json(
        {
          success: false,
          verified: false,
          error: "No registered student record found for this reference number.",
        },
        { status: 404 }
      );
    }

    const escapedUni = (student.university || "").trim()
      ? escapeRegex((student.university || "").trim())
      : "";
    const escapedCountry = (student.country || "").trim()
      ? escapeRegex((student.country || "").trim())
      : "";

    const [feeAccount, uniDoc, countryDoc] = await Promise.all([
      StudentFeeAccount.findOne({ studentId: student._id }).select("currency items").lean(),
      escapedUni
        ? PortalUniversity.findOne({ name: { $regex: new RegExp(`^${escapedUni}$`, "i") } })
            .select("logoUrl name")
            .lean()
        : null,
      escapedCountry
        ? PortalCountry.findOne({ name: { $regex: new RegExp(`^${escapedCountry}$`, "i") } })
            .select("currencyCode")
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

    let totalFee = 0;
    let paidFee = 0;
    if (feeAccount && Array.isArray(feeAccount.items) && feeAccount.items.length > 0) {
      const activeYear = Number(student.currentAcademicYear || 1);
      const filtered = feeAccount.items.filter((it) => Number(it.yearNumber || 1) === activeYear);
      const yearItems = filtered.length > 0 ? filtered : feeAccount.items;
      totalFee = yearItems.reduce(
        (sum, it) =>
          sum + Math.max(0, Number(it.payableAmount || 0) + Number(it.approvedAdjustments || 0)),
        0
      );
      paidFee = yearItems.reduce((sum, it) => sum + Number(it.approvedPaid || 0), 0);
    } else {
      const isINR = currencyCode === "INR";
      totalFee = isINR ? Number(student.totalFeesINR || 0) : Number(student.totalFeesUSD || 0);
      paidFee = isINR ? Number(student.paidFeesINR || 0) : Number(student.paidFeesUSD || 0);
    }

    const feeStatus: "Paid" | "Partially Paid" | "Pending" =
      totalFee > 0 && paidFee >= totalFee
        ? "Paid"
        : paidFee > 0
        ? "Partially Paid"
        : "Pending";

    return NextResponse.json({
      success: true,
      verified: true,
      student: {
        fullName: student.fullName,
        studentCode: student.studentCode || "",
        admissionRefNo: student.admissionRefNo,
        passportMasked: maskPassport(student.passportNumber || ""),
        nationality: student.nationality || "Indian",
        country: student.country,
        university: student.university,
        universityLogoUrl: uniDoc?.logoUrl || "",
        course: student.course,
        academicSession: student.academicSession || student.intakeYear || "",
        stage: student.stage || "Application Submitted",
        isActive: student.isActive !== false,
        avatar: student.avatar || "",
        feeStatus,
        registeredAt: student.createdAt,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Verification lookup failed";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
