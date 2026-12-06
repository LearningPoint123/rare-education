import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import StudentFeeAccount from "@/models/StudentFeeAccount";
import GeneratedLetter from "@/models/GeneratedLetter";
import PortalUniversity from "@/models/PortalUniversity";
import PortalCountry from "@/models/PortalCountry";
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
    const student = await StudentPortalAccount.findById(payload.id).select("-password").lean();
    if (!student) {
      return NextResponse.json({ success: false, error: "Student account not found" }, { status: 404 });
    }

    // Search official generated letter in GeneratedLetter repository
    const passportUpper = student.passportNumber?.trim().toUpperCase();
    const [officialLetter, feeAccount, allUnis, countryDoc] = await Promise.all([
      GeneratedLetter.findOne({
        $or: [
          { passportOrReg: passportUpper },
          { refNumber: student.admissionRefNo },
          { recipientName: { $regex: new RegExp(`^${student.fullName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") } },
        ],
        letterType: { $in: ["fresh_admission", "transfer_admission"] },
      })
        .sort({ createdAt: -1 })
        .lean(),
      StudentFeeAccount.findOne({ studentId: student._id }).lean(),
      PortalUniversity.find({}).select("name logoUrl").lean(),
      student.country
        ? PortalCountry.findOne({
            name: {
              $regex: new RegExp(
                `^${student.country.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
                "i"
              ),
            },
          })
            .select("currencyCode")
            .lean()
        : null,
    ]);

    // Dynamically match university logo from PortalUniversity master (ZERO hardcoded logos)
    const uniName = (officialLetter?.letterData?.university_name || student.university || "")
      .trim()
      .toLowerCase();
    let universityLogo = "";
    if (uniName) {
      const exact = allUnis.find((u) => (u.name || "").trim().toLowerCase() === uniName);
      if (exact?.logoUrl) {
        universityLogo = exact.logoUrl;
      } else {
        const partial = allUnis.find((u) => {
          const n = (u.name || "").trim().toLowerCase();
          return n && u.logoUrl && (n.includes(uniName) || uniName.includes(n));
        });
        if (partial?.logoUrl) universityLogo = partial.logoUrl;
      }
    }

    const currency =
      countryDoc?.currencyCode?.toUpperCase() ||
      (student.country?.toLowerCase() === "india" ? "INR" : "USD");
    const isINR = currency === "INR";

    // Compute live 1-year fee summary
    let totalPackageFee = 0;
    let amountPaid = 0;
    let balanceDue = 0;
    let feeCurrency = currency;

    if (feeAccount && Array.isArray(feeAccount.items) && feeAccount.items.length > 0) {
      const activeYear = Number(student.currentAcademicYear || 1);
      const filtered = feeAccount.items.filter((it) => Number(it.yearNumber || 1) === activeYear);
      const yearItems = filtered.length > 0 ? filtered : feeAccount.items;
      totalPackageFee = yearItems.reduce(
        (sum, it) =>
          sum + Math.max(0, Number(it.payableAmount || 0) + Number(it.approvedAdjustments || 0)),
        0
      );
      amountPaid = yearItems.reduce((sum, it) => sum + Number(it.approvedPaid || 0), 0);
      balanceDue = Math.max(0, totalPackageFee - amountPaid);
      feeCurrency = (feeAccount.currency || currency).toUpperCase();
    } else {
      const fs = student.feeStructure;
      const fsSum = fs
        ? isINR
          ? (fs.tuitionINR || 0) + (fs.hostelINR || 0) + (fs.messINR || 0) + (fs.registrationINR || 0)
          : (fs.tuitionUSD || 0) + (fs.hostelUSD || 0) + (fs.messUSD || 0) + (fs.registrationUSD || 0)
        : 0;
      totalPackageFee = fsSum > 0 ? fsSum : isINR ? student.totalFeesINR || 0 : student.totalFeesUSD || 0;
      amountPaid = isINR ? student.paidFeesINR || 0 : student.paidFeesUSD || 0;
      balanceDue = Math.max(0, totalPackageFee - amountPaid);
    }

    const letterRef = (officialLetter?.refNumber || student.admissionRefNo || "").replace(
      /^UG\//i,
      ""
    );
    return NextResponse.json({
      success: true,
      student: { ...student, admissionRefNo: letterRef || student.admissionRefNo },
      officialLetter,
      universityLogo,
      feeSummary: {
        currency: feeCurrency,
        totalPackageFee,
        amountPaid,
        balanceDue,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error loading letter";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
