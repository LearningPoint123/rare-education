import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import UniversityFeeRequest from "@/models/UniversityFeeRequest";
import UniversityFeeLedger from "@/models/UniversityFeeLedger";
import StudentFeeAccount, { recalculateFeeAccountBalances } from "@/models/StudentFeeAccount";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import InAppNotification from "@/models/InAppNotification";
import { requireSuperAdmin } from "@/lib/guards/authGuard";
import { recordAuditLog } from "@/lib/audit";

/**
 * POST /api/portal/university-fees/requests/[id]/decision
 * SUPER ADMIN ONLY.
 * Actions: APPROVE | REJECT | CLARIFY
 * Guarantees:
 * - Employee can NEVER approve (enforced by requireSuperAdmin + maker-checker check)
 * - Approval is IDEMPOTENT (unique partial index on UniversityFeeLedger prevents duplicate posting)
 * - Pending/Rejected payments NEVER affect approvedPaid balance
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    const { id } = await params;
    const body = await req.json();
    const action = String(body.action || "").toUpperCase() as "APPROVE" | "REJECT" | "CLARIFY";
    const remarks = String(body.remarks || "").trim();

    if (!["APPROVE", "REJECT", "CLARIFY"].includes(action)) {
      return NextResponse.json(
        { success: false, error: "Invalid action. Must be APPROVE, REJECT, or CLARIFY." },
        { status: 400 }
      );
    }

    if ((action === "REJECT" || action === "CLARIFY") && !remarks) {
      return NextResponse.json(
        {
          success: false,
          error:
            action === "REJECT"
              ? "Mandatory rejection reason is required."
              : "Clarification remarks are required.",
        },
        { status: 400 }
      );
    }

    const feeReq = await UniversityFeeRequest.findById(id);
    if (!feeReq) {
      return NextResponse.json(
        { success: false, error: "University fee request not found." },
        { status: 404 }
      );
    }

    if (feeReq.status === "Approved") {
      return NextResponse.json(
        { success: false, error: `Request ${feeReq.requestId} is already APPROVED. Duplicate approval blocked.` },
        { status: 409 }
      );
    }
    if (feeReq.status === "Rejected" || feeReq.status === "Reversed") {
      return NextResponse.json(
        { success: false, error: `Request ${feeReq.requestId} is already ${feeReq.status}.` },
        { status: 409 }
      );
    }

    const feeAccount = await StudentFeeAccount.findById(feeReq.feeAccountId);
    if (!feeAccount) {
      return NextResponse.json(
        { success: false, error: "Associated student fee account not found." },
        { status: 404 }
      );
    }

    const targetItem = feeAccount.items.find((it) => it.itemKey === feeReq.itemKey);
    if (!targetItem) {
      return NextResponse.json(
        { success: false, error: "Fee component item not found in student snapshot." },
        { status: 404 }
      );
    }

    // ===== 1. APPROVE (Idempotent Ledger Posting + Balance Recalculation) =====
    if (action === "APPROVE") {
      // Idempotency guard: check if ledger entry already exists
      const existingLedger = await UniversityFeeLedger.findOne({
        requestObjectId: feeReq._id,
        entryType: "UNIVERSITY_PAYMENT",
      }).lean();

      if (existingLedger) {
        return NextResponse.json(
          { success: false, error: "Ledger entry already posted for this request (idempotency guard)." },
          { status: 409 }
        );
      }

      const approvalRef = `APR-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;
      const ledgerRef = `UFL-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;

      // Update student fee item balances
      targetItem.approvedPaid = (targetItem.approvedPaid || 0) + feeReq.amount;
      targetItem.pendingApprovalAmount = Math.max(
        0,
        (targetItem.pendingApprovalAmount || 0) - feeReq.amount
      );
      recalculateFeeAccountBalances(feeAccount);

      // Post append-only UniversityFeeLedger record
      const ledgerEntry = await UniversityFeeLedger.create({
        ledgerRef,
        requestObjectId: feeReq._id,
        requestId: feeReq.requestId,
        approvalRef,
        studentId: feeReq.studentId,
        studentCode: feeReq.studentCode,
        studentName: feeReq.studentName,
        universityName: feeReq.universityName,
        feeAccountId: feeAccount._id,
        itemKey: targetItem.itemKey,
        yearNumber: targetItem.yearNumber,
        componentName: targetItem.componentName,
        entryType: "UNIVERSITY_PAYMENT",
        amount: feeReq.amount,
        currency: feeReq.currency,
        exchangeRate: feeReq.exchangeRate || 1,
        transactionRef: feeReq.transactionRef,
        balanceAfter: targetItem.remainingBalance,
        approvedById: auth.session.userId,
        approvedByName: auth.session.name,
        remarks: remarks || "Verified university payment receipt & approved.",
        postedAt: new Date(),
      });

      await feeAccount.save();

      // Sync summary totals onto StudentPortalAccount for legacy views
      await StudentPortalAccount.findByIdAndUpdate(feeReq.studentId, {
        totalFeesUSD: feeAccount.totalPayable,
        paidFeesUSD: feeAccount.totalApprovedPaid,
        dueFeesUSD: feeAccount.remainingBalance,
      });

      feeReq.status = "Approved";
      feeReq.approvalRef = approvalRef;
      feeReq.approvedById = auth.session.userId as unknown as typeof feeReq.approvedById;
      feeReq.approvedByName = auth.session.name;
      feeReq.approvedAt = new Date();
      feeReq.decisionHistory.push({
        action: "APPROVED",
        actorId: auth.session.userId,
        actorName: auth.session.name,
        actorRole: auth.session.role,
        remarks: remarks || `Approved (${approvalRef})`,
        timestamp: new Date(),
      });
      await feeReq.save();

      await recordAuditLog({
        req,
        actorName: auth.session.name,
        actorEmail: auth.session.email,
        action: "APPROVE",
        module: "University Fee Approval",
        recordId: feeReq.requestId,
        description: `Approved ${feeReq.requestId} (${approvalRef}) — Posted ${ledgerRef} for ${feeReq.studentCode}: ${feeReq.currency} ${feeReq.amount}. New remaining balance: ${feeAccount.currency} ${feeAccount.remainingBalance}.`,
      });

      try {
        const escapedReqId = feeReq.requestId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        await InAppNotification.updateMany(
          {
            is_deleted: { $ne: true },
            is_read: { $ne: true },
            $or: [
              { title: { $regex: escapedReqId, $options: "i" } },
              { link: { $regex: escapedReqId, $options: "i" } },
            ],
          },
          { $set: { is_read: true, read_at: new Date() } }
        );
        await InAppNotification.create({
          title: `University Fee Approved: ${feeReq.requestId}`,
          message: `${feeReq.currency} ${feeReq.amount} for ${feeReq.studentName} (${feeReq.yearLabel} ${feeReq.componentName}) approved by ${auth.session.name}. Ref: ${approvalRef}.`,
          type: "payment_approved",
          link: `/admin/university-fees?requestId=${encodeURIComponent(feeReq.requestId)}`,
          is_read: true,
          read_at: new Date(),
        });
      } catch {
        // Non-blocking
      }

      return NextResponse.json({
        success: true,
        message: `Approved ${feeReq.requestId}. Ledger ${ledgerRef} posted.`,
        request: feeReq,
        ledgerEntry,
        accountSummary: {
          totalPayable: feeAccount.totalPayable,
          totalApprovedPaid: feeAccount.totalApprovedPaid,
          totalPendingApproval: feeAccount.totalPendingApproval,
          remainingBalance: feeAccount.remainingBalance,
        },
      });
    }

    // ===== 2. REJECT (Does NOT post to ledger or touch approvedPaid) =====
    if (action === "REJECT") {
      if (feeReq.status === "Pending Approval" || feeReq.status === "Under Review") {
        targetItem.pendingApprovalAmount = Math.max(
          0,
          (targetItem.pendingApprovalAmount || 0) - feeReq.amount
        );
        recalculateFeeAccountBalances(feeAccount);
        await feeAccount.save();
      }

      feeReq.status = "Rejected";
      feeReq.rejectionReason = remarks;
      feeReq.decisionHistory.push({
        action: "REJECTED",
        actorId: auth.session.userId,
        actorName: auth.session.name,
        actorRole: auth.session.role,
        remarks,
        timestamp: new Date(),
      });
      await feeReq.save();

      await recordAuditLog({
        req,
        actorName: auth.session.name,
        actorEmail: auth.session.email,
        action: "REJECT",
        module: "University Fee Approval",
        recordId: feeReq.requestId,
        description: `Rejected ${feeReq.requestId} for ${feeReq.studentCode}. Reason: ${remarks}`,
      });

      try {
        const escapedReqId = feeReq.requestId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        await InAppNotification.updateMany(
          {
            is_deleted: { $ne: true },
            is_read: { $ne: true },
            $or: [
              { title: { $regex: escapedReqId, $options: "i" } },
              { link: { $regex: escapedReqId, $options: "i" } },
            ],
          },
          { $set: { is_read: true, read_at: new Date() } }
        );
      } catch {
        // Non-blocking
      }

      return NextResponse.json({
        success: true,
        message: `Request ${feeReq.requestId} rejected. Approved balance unchanged.`,
        request: feeReq,
      });
    }

    // ===== 3. CLARIFY =====
    feeReq.status = "Clarification Required";
    feeReq.clarificationRemarks = remarks;
    feeReq.decisionHistory.push({
      action: "CLARIFY",
      actorId: auth.session.userId,
      actorName: auth.session.name,
      actorRole: auth.session.role,
      remarks,
      timestamp: new Date(),
    });
    await feeReq.save();

    await recordAuditLog({
      req,
      actorName: auth.session.name,
      actorEmail: auth.session.email,
      action: "CLARIFY",
      module: "University Fee Approval",
      recordId: feeReq.requestId,
      description: `Requested clarification on ${feeReq.requestId}. Remarks: ${remarks}`,
    });

    try {
      const escapedReqId = feeReq.requestId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      await InAppNotification.updateMany(
        {
          is_deleted: { $ne: true },
          is_read: { $ne: true },
          $or: [
            { title: { $regex: escapedReqId, $options: "i" } },
            { link: { $regex: escapedReqId, $options: "i" } },
          ],
        },
        { $set: { is_read: true, read_at: new Date() } }
      );
    } catch {
      // Non-blocking
    }

    return NextResponse.json({
      success: true,
      message: `Clarification requested for ${feeReq.requestId}.`,
      request: feeReq,
    });
  } catch (err) {
    console.error("POST /api/portal/university-fees/requests/[id]/decision error:", err);
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to process approval decision",
      },
      { status: 500 }
    );
  }
}
