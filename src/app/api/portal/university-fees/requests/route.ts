import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import StudentFeeAccount, { recalculateFeeAccountBalances } from "@/models/StudentFeeAccount";
import UniversityFeeRequest from "@/models/UniversityFeeRequest";
import UniversityFeeLedger from "@/models/UniversityFeeLedger";
import InAppNotification from "@/models/InAppNotification";
import { requireStaff } from "@/lib/guards/authGuard";
import { savePrivateFile } from "@/lib/storage/privateStorage";
import { recordAuditLog } from "@/lib/audit";

function projectSingleYearAccount<
  T extends {
    items?: Array<{
      yearNumber?: number;
      payableAmount?: number;
      approvedAdjustments?: number;
      approvedPaid?: number;
      pendingApprovalAmount?: number;
      remainingBalance?: number;
    }>;
    durationYears?: number;
    totalPayable?: number;
    totalApprovedPaid?: number;
    totalPendingApproval?: number;
    remainingBalance?: number;
  },
>(account: T | null | undefined, activeYear = 1): T | null {
  if (!account) return null;
  const allItems = Array.isArray(account.items) ? account.items : [];
  const filtered = allItems.filter((it) => Number(it.yearNumber || 1) === activeYear);
  const yearItems = filtered.length > 0 ? filtered : allItems;

  const totalPayable = yearItems.reduce(
    (s, it) => s + Math.max(0, Number(it.payableAmount || 0) + Number(it.approvedAdjustments || 0)),
    0
  );
  const totalApprovedPaid = yearItems.reduce((s, it) => s + Number(it.approvedPaid || 0), 0);
  const totalPendingApproval = yearItems.reduce(
    (s, it) => s + Number(it.pendingApprovalAmount || 0),
    0
  );
  const remainingBalance = Math.max(0, totalPayable - totalApprovedPaid);

  return {
    ...account,
    durationYears: 1,
    items: yearItems,
    totalPayable,
    totalApprovedPaid,
    totalPendingApproval,
    remainingBalance,
  };
}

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

/**
 * GET /api/portal/university-fees/requests
 * Super Admin sees ALL requests & accounts.
 * Employee sees their own submitted requests and assigned students' fee accounts.
 */
export async function GET(req: NextRequest) {
  const auth = await requireStaff(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "All";
    const search = (searchParams.get("search") || "").trim();
    const studentSearch = (searchParams.get("studentSearch") || "").trim();
    const listStudents = searchParams.get("listStudents") === "1";

    // Quick student + feeAccount list/search for Employee "Add University Fee Update" form
    if (studentSearch || listStudents) {
      const studentQuery: Record<string, unknown> = {
        isActive: { $ne: false },
      };
      if (studentSearch) {
        studentQuery.$or = [
          { studentCode: { $regex: studentSearch, $options: "i" } },
          { admissionRefNo: { $regex: studentSearch, $options: "i" } },
          { fullName: { $regex: studentSearch, $options: "i" } },
          { phone: { $regex: studentSearch, $options: "i" } },
          { university: { $regex: studentSearch, $options: "i" } },
        ];
      }
      if (!auth.session.isSuperAdmin) {
        studentQuery.$and = [
          {
            $or: [
              { assignedEmployeeId: auth.session.userId },
              { assignedEmployeeId: null },
            ],
          },
        ];
      }

      const students = await StudentPortalAccount.find(studentQuery)
        .select("studentCode admissionRefNo fullName phone country university course academicSession currentAcademicYear")
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();

      const studentIds = students.map((s) => s._id);
      const accounts = await StudentFeeAccount.find({ studentId: { $in: studentIds } }).lean();
      const accMap = new Map(accounts.map((a) => [String(a.studentId), a]));

      const enriched = students.map((s) => ({
        ...s,
        feeAccount: projectSingleYearAccount(
          accMap.get(String(s._id)) || null,
          Number(s.currentAcademicYear || 1)
        ),
      }));

      return NextResponse.json({ success: true, students: enriched });
    }

    const reqFilter: Record<string, unknown> = {};
    if (!auth.session.isSuperAdmin) {
      reqFilter.submittedById = auth.session.userId;
    }
    if (status && status !== "All") {
      reqFilter.status = status;
    }
    if (search) {
      reqFilter.$or = [
        { requestId: { $regex: search, $options: "i" } },
        { studentCode: { $regex: search, $options: "i" } },
        { studentName: { $regex: search, $options: "i" } },
        { universityName: { $regex: search, $options: "i" } },
        { transactionRef: { $regex: search, $options: "i" } },
      ];
    }

    const [requests, summaryAgg, accounts, ledgerEntries] = await Promise.all([
      UniversityFeeRequest.find(reqFilter).sort({ createdAt: -1 }).limit(150).lean(),
      UniversityFeeRequest.aggregate([
        ...(auth.session.isSuperAdmin ? [] : [{ $match: { submittedById: auth.session.userId } }]),
        { $group: { _id: "$status", count: { $sum: 1 }, amount: { $sum: "$amount" } } },
      ]),
      StudentFeeAccount.find(
        auth.session.isSuperAdmin ? {} : {}
      )
        .sort({ updatedAt: -1 })
        .limit(100)
        .lean(),
      UniversityFeeLedger.find({}).sort({ postedAt: -1 }).limit(100).lean(),
    ]);

    const summary = {
      total: 0,
      pendingApproval: 0,
      underReview: 0,
      clarificationRequired: 0,
      approved: 0,
      rejected: 0,
      approvedAmount: 0,
      pendingAmount: 0,
    };
    for (const row of summaryAgg) {
      summary.total += row.count;
      if (row._id === "Pending Approval") {
        summary.pendingApproval = row.count;
        summary.pendingAmount += row.amount;
      } else if (row._id === "Under Review") {
        summary.underReview = row.count;
        summary.pendingAmount += row.amount;
      } else if (row._id === "Clarification Required") {
        summary.clarificationRequired = row.count;
      } else if (row._id === "Approved") {
        summary.approved = row.count;
        summary.approvedAmount += row.amount;
      } else if (row._id === "Rejected") {
        summary.rejected = row.count;
      }
    }

    return NextResponse.json({
      success: true,
      role: auth.session.role,
      isSuperAdmin: auth.session.isSuperAdmin,
      summary,
      requests,
      accounts: accounts.map((a) => projectSingleYearAccount(a, 1)),
      ledgerEntries,
    });
  } catch (err) {
    console.error("GET /api/portal/university-fees/requests error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to load university fee requests" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/portal/university-fees/requests
 * Employee records a student's direct-to-university payment with receipt upload.
 * NEVER updates approvedPaid balance — only creates Pending Approval (or Draft) request.
 */
export async function POST(req: NextRequest) {
  const auth = await requireStaff(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    const formData = await req.formData();

    const studentId = String(formData.get("studentId") || "").trim();
    const itemKey = String(formData.get("itemKey") || "").trim();
    const amount = Number(formData.get("amount") || 0);
    const paymentDate = String(formData.get("paymentDate") || "").trim();
    const paymentMethod = (String(formData.get("paymentMethod") || "University Online Payment").trim()) as
      | "University Online Payment"
      | "Bank Transfer"
      | "Other";
    const transactionRef = String(formData.get("transactionRef") || "").trim().toUpperCase();
    const paymentCurrency = String(formData.get("paymentCurrency") || "USD").trim().toUpperCase();
    const exchangeRate = Math.max(0.0001, Number(formData.get("exchangeRate") || 1));
    const employeeRemarks = String(formData.get("employeeRemarks") || "").trim();
    const saveAsDraft = formData.get("saveAsDraft") === "true";
    const proofFile = formData.get("proof") as File | null;

    if (!studentId || !itemKey || !paymentDate || !transactionRef) {
      return NextResponse.json(
        {
          success: false,
          error: "Student, Fee Component, Payment Date, and Transaction ID / UTR are required.",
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

    // Duplicate transaction reference check (blocks duplicate UTRs across non-rejected requests)
    const duplicateRef = await UniversityFeeRequest.findOne({
      transactionRef,
      status: { $nin: ["Rejected", "Reversed"] },
    }).lean();
    if (duplicateRef) {
      return NextResponse.json(
        {
          success: false,
          error: `Duplicate Transaction Reference "${transactionRef}" already exists in request ${duplicateRef.requestId}.`,
        },
        { status: 409 }
      );
    }

    const feeAccount = await StudentFeeAccount.findOne({ studentId });
    if (!feeAccount) {
      return NextResponse.json(
        { success: false, error: "Student fee account snapshot not found." },
        { status: 404 }
      );
    }

    const targetItem = feeAccount.items.find((it) => it.itemKey === itemKey);
    if (!targetItem) {
      return NextResponse.json(
        { success: false, error: "Selected fee component not found in student's fee structure." },
        { status: 404 }
      );
    }

    // Prevent unauthorized overpayment beyond remaining component balance
    const availableToSubmit = Math.max(
      0,
      targetItem.remainingBalance - (targetItem.pendingApprovalAmount || 0)
    );
    if (amount > availableToSubmit + 0.01) {
      return NextResponse.json(
        {
          success: false,
          error: `Amount (${feeAccount.currency} ${amount}) exceeds remaining available balance (${feeAccount.currency} ${availableToSubmit}) for ${targetItem.yearLabel} ${targetItem.componentName}.`,
        },
        { status: 400 }
      );
    }

    if (!saveAsDraft && (!proofFile || proofFile.size === 0)) {
      return NextResponse.json(
        {
          success: false,
          error: "University payment receipt / proof file (PDF, JPG, PNG) is required for submission.",
        },
        { status: 400 }
      );
    }

    let proofStorageKey = "";
    let proofFileName = "";
    if (proofFile && proofFile.size > 0) {
      const saved = await savePrivateFile(proofFile, "university-receipts");
      proofStorageKey = saved.storageKey;
      proofFileName = saved.originalFileName;
    }

    const requestId = await generateUniqueRequestId();
    const initialStatus = saveAsDraft ? "Draft" : "Pending Approval";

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
      paymentCurrency,
      exchangeRate,
      exchangeRateDate: paymentDate,
      paymentDate,
      paymentMethod,
      transactionRef,
      proofStorageKey,
      proofFileName,
      employeeRemarks,
      submittedById: auth.session.userId,
      submittedByName: auth.session.name,
      submittedByEmail: auth.session.email,
      status: initialStatus,
      decisionHistory: [
        {
          action: "SUBMITTED",
          actorId: auth.session.userId,
          actorName: auth.session.name,
          actorRole: auth.session.role,
          remarks: employeeRemarks || `Submitted ${initialStatus}`,
          timestamp: new Date(),
        },
      ],
    });

    // Update ONLY pendingApprovalAmount (never approvedPaid!) when submitted
    if (!saveAsDraft) {
      targetItem.pendingApprovalAmount = (targetItem.pendingApprovalAmount || 0) + amount;
      recalculateFeeAccountBalances(feeAccount);
      await feeAccount.save();

      try {
        await InAppNotification.create({
          title: `University Fee Approval Pending: ${requestId}`,
          message: `${auth.session.name} submitted ${feeAccount.currency} ${amount} for ${feeAccount.studentName} (${feeAccount.studentCode}) — ${targetItem.yearLabel} ${targetItem.componentName}.`,
          type: "payment_approval",
          link: `/admin/university-fees?requestId=${encodeURIComponent(requestId)}`,
          is_read: false,
        });
      } catch {
        // Non-blocking
      }
    }

    await recordAuditLog({
      req,
      actorName: auth.session.name,
      actorEmail: auth.session.email,
      action: "CREATE",
      module: "University Fee Request",
      recordId: requestId,
      description: `Submitted university fee update ${requestId} (${initialStatus}) for ${feeAccount.studentCode} — ${targetItem.yearLabel} ${targetItem.componentName}: ${feeAccount.currency} ${amount} (Ref: ${transactionRef})`,
    });

    return NextResponse.json({ success: true, request: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/portal/university-fees/requests error:", err);
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to submit university fee update",
      },
      { status: 500 }
    );
  }
}
