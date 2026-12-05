import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import StudentFeeAccount from "@/models/StudentFeeAccount";
import UniversityFeeRequest from "@/models/UniversityFeeRequest";
import UniversityFeeLedger from "@/models/UniversityFeeLedger";
import { requireStudent } from "@/lib/guards/authGuard";

/**
 * GET /api/student/university-fees
 * Strictly self-isolated — derives studentId ONLY from verified student JWT cookie.
 * Returns profile, immutable year-wise StudentFeeAccount snapshot, and payment history.
 */
export async function GET(req: NextRequest) {
  const auth = await requireStudent(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    const studentId = auth.session.studentObjectId;

    const [student, feeAccount, requests, ledger] = await Promise.all([
      StudentPortalAccount.findById(studentId).select("-password").lean(),
      StudentFeeAccount.findOne({ studentId }).lean(),
      UniversityFeeRequest.find({ studentId }).sort({ createdAt: -1 }).lean(),
      UniversityFeeLedger.find({ studentId }).sort({ postedAt: -1 }).lean(),
    ]);

    const pendingRequests = requests.filter(
      (r) =>
        r.status === "Pending Approval" ||
        r.status === "Under Review" ||
        r.status === "Clarification Required"
    );
    const approvedRequests = requests.filter((r) => r.status === "Approved");
    const rejectedRequests = requests.filter((r) => r.status === "Rejected");

    return NextResponse.json({
      success: true,
      mustChangePassword: auth.session.mustChangePassword,
      student,
      feeAccount,
      requests: {
        all: requests,
        pending: pendingRequests,
        approved: approvedRequests,
        rejected: rejectedRequests,
      },
      ledger,
    });
  } catch (err) {
    console.error("GET /api/student/university-fees error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to load student university fee account" },
      { status: 500 }
    );
  }
}
