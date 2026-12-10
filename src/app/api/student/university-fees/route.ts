import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import StudentFeeAccount, {
  IStudentFeeItem,
  recalculateFeeAccountBalances,
} from "@/models/StudentFeeAccount";
import PortalCountry from "@/models/PortalCountry";
import UniversityFeeRequest from "@/models/UniversityFeeRequest";
import UniversityFeeLedger from "@/models/UniversityFeeLedger";
import InAppNotification from "@/models/InAppNotification";
import { requireStudent } from "@/lib/guards/authGuard";
import { savePrivateFile } from "@/lib/storage/privateStorage";
import { recordAuditLog } from "@/lib/audit";

async function generateUniqueRequestId(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `UFR-${year}-`;
  const latest = await UniversityFeeRequest.findOne({
    requestId: { $regex: `^${prefix}` },
  })
    .sort({ requestId: -1 })
    .select("requestId")
    .lean();

  let seq = 1;
  if (latest?.requestId) {
    const tail = Number(latest.requestId.split("-").pop() || 0);
    if (!Number.isNaN(tail)) seq = tail + 1;
  }
  return `${prefix}${String(seq).padStart(4, "0")}`;
}

async function ensureFeeAccountForStudent(studentId: string) {
  let feeAccount = await StudentFeeAccount.findOne({ studentId });
  if (feeAccount) return feeAccount;

  const student = await StudentPortalAccount.findById(studentId).lean();
  if (!student) return null;

  const countryDoc = student.country
    ? await PortalCountry.findOne({
        name: { $regex: new RegExp(`^${student.country.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
      })
        .select("currencyCode")
        .lean()
    : null;

  const currency =
    countryDoc?.currencyCode?.toUpperCase() ||
    (student.country?.toLowerCase() === "india" ? "INR" : "USD");
  const isINR = currency === "INR";

  const fs = student.feeStructure;
  const components: Array<{ name: string; amount: number; freq: string }> = [
    { name: "Tuition Fee", amount: isINR ? fs?.tuitionINR || 0 : fs?.tuitionUSD || 0, freq: "Annual" },
    { name: "Hostel Fee", amount: isINR ? fs?.hostelINR || 0 : fs?.hostelUSD || 0, freq: "Annual" },
    { name: "Mess Fee", amount: isINR ? fs?.messINR || 0 : fs?.messUSD || 0, freq: "Annual" },
    {
      name: "Visa & Registration Fee",
      amount: isINR ? fs?.registrationINR || 0 : fs?.registrationUSD || 0,
      freq: "One Time",
    },
  ].filter((c) => c.amount > 0);

  if (components.length === 0) {
    const fallbackTotal = isINR ? student.totalFeesINR || 0 : student.totalFeesUSD || 0;
    components.push({ name: "Tuition Fee", amount: fallbackTotal || 5000, freq: "Annual" });
  }

  const items: IStudentFeeItem[] = components.map((c, idx) => ({
    itemKey: `Y1-${c.name.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}-${idx + 1}`,
    yearNumber: 1,
    yearLabel: "Year 1",
    componentName: c.name,
    currency,
    isCompulsory: true,
    paymentFrequency: c.freq,
    payableAmount: c.amount,
    approvedAdjustments: 0,
    approvedPaid: 0,
    pendingApprovalAmount: 0,
    applicableCredits: 0,
    remainingBalance: c.amount,
    status: "Unpaid",
    adjustmentHistory: [],
  }));

  feeAccount = new StudentFeeAccount({
    studentId: student._id,
    studentCode: student.studentCode || student.admissionRefNo || `STU-${String(student._id).slice(-6)}`,
    studentName: student.fullName,
    countryName: student.country,
    universityName: student.university,
    courseName: student.course,
    sessionName: student.intakeYear || "2026-2027",
    durationYears: 1,
    sourcePackageCode: "AUTO-SYNC",
    sourcePackageVersion: 1,
    currency,
    items,
    snapshotCreatedAt: new Date(),
  });
  recalculateFeeAccountBalances(feeAccount);
  await feeAccount.save();
  return feeAccount;
}

/**
 * GET /api/student/university-fees
 * Strictly self-isolated — derives studentId ONLY from verified student JWT cookie.
 */
export async function GET(req: NextRequest) {
  const auth = await requireStudent(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    const studentId = auth.session.studentObjectId;

    await ensureFeeAccountForStudent(studentId);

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

    const activeYear = Number(student?.currentAcademicYear || 1);
    const projectedFeeAccount = feeAccount
      ? (() => {
          const allItems = Array.isArray(feeAccount.items) ? feeAccount.items : [];
          const filtered = allItems.filter((it) => Number(it.yearNumber || 1) === activeYear);
          const yearItems = filtered.length > 0 ? filtered : allItems;
          const totalPayable = yearItems.reduce(
            (s, it) =>
              s + Math.max(0, Number(it.payableAmount || 0) + Number(it.approvedAdjustments || 0)),
            0
          );
          const totalApprovedPaid = yearItems.reduce((s, it) => s + Number(it.approvedPaid || 0), 0);
          const totalPendingApproval = yearItems.reduce(
            (s, it) => s + Number(it.pendingApprovalAmount || 0),
            0
          );
          const remainingBalance = Math.max(0, totalPayable - totalApprovedPaid);
          return {
            ...feeAccount,
            durationYears: 1,
            items: yearItems,
            totalPayable,
            totalApprovedPaid,
            totalPendingApproval,
            remainingBalance,
          };
        })()
      : null;

    return NextResponse.json({
      success: true,
      mustChangePassword: auth.session.mustChangePassword,
      student,
      feeAccount: projectedFeeAccount,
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

/**
 * POST /api/student/university-fees
 * Allows the logged-in student to submit their own direct-to-university payment proof
 * (Amount + UTR / Transaction Ref + Receipt Image/PDF).
 * ALWAYS lands in Super Admin's Pending Approval queue — NEVER updates approvedPaid directly.
 */
export async function POST(req: NextRequest) {
  const auth = await requireStudent(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    const studentId = auth.session.studentObjectId;
    const feeAccount = await ensureFeeAccountForStudent(studentId);
    if (!feeAccount) {
      return NextResponse.json(
        { success: false, error: "Your fee account could not be found." },
        { status: 404 }
      );
    }

    const formData = await req.formData();
    const itemKey = String(formData.get("itemKey") || "").trim();
    const amount = Number(formData.get("amount") || 0);
    const paymentDate =
      String(formData.get("paymentDate") || "").trim() ||
      new Date().toISOString().split("T")[0];
    const paymentMethod = (String(
      formData.get("paymentMethod") || "University Online Payment"
    ).trim()) as "University Online Payment" | "Bank Transfer" | "Other";
    const transactionRef = String(formData.get("transactionRef") || "")
      .trim()
      .toUpperCase();
    const remarks = String(formData.get("remarks") || "").trim();
    const proofFile = formData.get("proof") as File | null;

    if (!itemKey || !transactionRef) {
      return NextResponse.json(
        {
          success: false,
          error: "Fee component and UTR / Transaction Reference Number are required.",
        },
        { status: 400 }
      );
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { success: false, error: "Payment amount must be greater than zero." },
        { status: 400 }
      );
    }

    if (!proofFile || proofFile.size === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Please upload your payment receipt image or PDF.",
        },
        { status: 400 }
      );
    }

    const duplicateRef = await UniversityFeeRequest.findOne({
      transactionRef,
      status: { $nin: ["Rejected", "Reversed"] },
    }).lean();
    if (duplicateRef) {
      return NextResponse.json(
        {
          success: false,
          error: `This UTR / Transaction Reference "${transactionRef}" has already been submitted (${duplicateRef.requestId}).`,
        },
        { status: 409 }
      );
    }

    const targetItem = feeAccount.items.find((it) => it.itemKey === itemKey);
    if (!targetItem) {
      return NextResponse.json(
        { success: false, error: "Selected fee component was not found in your fee structure." },
        { status: 404 }
      );
    }

    const availableToSubmit = Math.max(
      0,
      targetItem.remainingBalance - (targetItem.pendingApprovalAmount || 0)
    );
    if (amount > availableToSubmit + 0.01) {
      return NextResponse.json(
        {
          success: false,
          error: `Amount (${feeAccount.currency} ${amount}) exceeds remaining payable balance (${feeAccount.currency} ${availableToSubmit}) for ${targetItem.yearLabel} ${targetItem.componentName}.`,
        },
        { status: 400 }
      );
    }

    const saved = await savePrivateFile(proofFile, "university-receipts");
    const requestId = await generateUniqueRequestId();
    const studentActorName = `${feeAccount.studentName} (Student)`;

    const created = await UniversityFeeRequest.create({
      requestId,
      studentId: feeAccount.studentId,
      studentCode: feeAccount.studentCode,
      studentName: feeAccount.studentName,
      countryName: feeAccount.countryName,
      universityName: feeAccount.universityName,
      courseName: feeAccount.courseName,
      sessionName: feeAccount.sessionName,
      feeAccountId: feeAccount._id,
      itemKey: targetItem.itemKey,
      yearNumber: targetItem.yearNumber,
      yearLabel: targetItem.yearLabel,
      componentName: targetItem.componentName,
      totalComponentFee: targetItem.payableAmount,
      previouslyApprovedAmount: targetItem.approvedPaid || 0,
      amount,
      currency: targetItem.currency || feeAccount.currency,
      paymentCurrency: targetItem.currency || feeAccount.currency,
      exchangeRate: 1,
      exchangeRateDate: paymentDate,
      paymentDate,
      paymentMethod,
      transactionRef,
      proofStorageKey: saved.storageKey,
      proofFileName: saved.originalFileName,
      employeeRemarks: remarks || "Submitted directly by student via Student Portal",
      submittedById: studentId,
      submittedByName: studentActorName,
      submittedByEmail: auth.session.email || "",
      status: "Pending Approval",
      decisionHistory: [
        {
          action: "SUBMITTED",
          actorId: studentId,
          actorName: studentActorName,
          actorRole: "student",
          remarks: remarks || "Submitted directly by student for Super Admin verification",
          timestamp: new Date(),
        },
      ],
    });

    // Update ONLY pendingApprovalAmount — NEVER approvedPaid until Super Admin approves!
    targetItem.pendingApprovalAmount = (targetItem.pendingApprovalAmount || 0) + amount;
    recalculateFeeAccountBalances(feeAccount);
    await feeAccount.save();

    try {
      await InAppNotification.create({
        title: `Student Fee Proof Submitted: ${requestId}`,
        message: `${feeAccount.studentName} submitted ${feeAccount.currency} ${amount} (${targetItem.yearLabel} ${targetItem.componentName}) — UTR: ${transactionRef}. Pending Super Admin approval.`,
        type: "payment_approval",
        link: `/admin/university-fees?requestId=${encodeURIComponent(requestId)}`,
        is_read: false,
      });
    } catch {
      // Non-blocking
    }

    await recordAuditLog({
      req,
      actorName: studentActorName,
      actorEmail: auth.session.email || feeAccount.studentCode,
      action: "CREATE",
      module: "Student University Fee Submission",
      recordId: requestId,
      description: `Student ${feeAccount.studentName} (${feeAccount.studentCode}) submitted ${feeAccount.currency} ${amount} for ${targetItem.yearLabel} ${targetItem.componentName} (UTR: ${transactionRef})`,
    });

    return NextResponse.json(
      {
        success: true,
        message: `Payment proof submitted (${requestId})! Sent to Super Admin for verification & approval.`,
        request: created,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/student/university-fees error:", err);
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to submit payment proof",
      },
      { status: 500 }
    );
  }
}
