import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import OfficeExpense, { IOfficeExpense } from "@/models/OfficeExpense";
import PettyCashTransaction from "@/models/PettyCashTransaction";
import ActivityLog from "@/models/ActivityLog";
import CompanySetting from "@/models/CompanySetting";
import { verifyToken, AUTH_COOKIE_NAME } from "@/lib/auth";

async function getActor(req: NextRequest) {
  try {
    const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (!token) {
      return { name: "Super Admin", email: "admin@rareeducation.in", role: "admin", id: null };
    }
    const payload = await verifyToken(token);
    if (!payload) {
      return { name: "Super Admin", email: "admin@rareeducation.in", role: "admin", id: null };
    }
    return {
      name: payload.name || "Admin",
      email: payload.email || "",
      role: payload.role || "admin",
      id: payload.id || null,
    };
  } catch {
    return { name: "Super Admin", email: "admin@rareeducation.in", role: "admin", id: null };
  }
}

async function generateVoucherNumber(): Promise<string> {
  let prefix = "EXP-";
  try {
    const settings = await CompanySetting.findOne().lean();
    if (settings?.voucherPrefix) {
      prefix = settings.voucherPrefix;
    }
  } catch {
    // use default prefix
  }

  const year = new Date().getFullYear();
  const basePrefix = `${prefix}${year}-`;
  const lastExpense = await OfficeExpense.findOne({
    voucherNumber: { $regex: `^${basePrefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}` },
  })
    .sort({ createdAt: -1 })
    .lean();

  let nextSeq = 1;
  if (lastExpense?.voucherNumber) {
    const parts = lastExpense.voucherNumber.split("-");
    const lastNum = parseInt(parts[parts.length - 1], 10);
    if (!isNaN(lastNum)) {
      nextSeq = lastNum + 1;
    }
  }

  let candidate = `${basePrefix}${String(nextSeq).padStart(4, "0")}`;
  // Ensure uniqueness
  while (await OfficeExpense.exists({ voucherNumber: candidate })) {
    nextSeq += 1;
    candidate = `${basePrefix}${String(nextSeq).padStart(4, "0")}`;
  }
  return candidate;
}

async function syncPettyCashForExpense(
  expense: IOfficeExpense,
  actorName: string
) {
  const shouldHaveEntry =
    expense.paymentMode === "Petty Cash" &&
    (expense.paymentStatus === "Paid" || expense.paymentStatus === "Partially Paid") &&
    expense.approvalStatus !== "Rejected";

  const effectiveAmount =
    expense.paymentStatus === "Paid" ? expense.totalAmount : expense.paidAmount || 0;

  if (shouldHaveEntry && effectiveAmount > 0) {
    await PettyCashTransaction.findOneAndUpdate(
      { expenseId: expense._id },
      {
        $set: {
          date: expense.expenseDate,
          type: "Expense",
          amount: effectiveAmount,
          description: `${expense.voucherNumber}: ${expense.title}`,
          branch: expense.branch || "Head Office (Guwahati)",
          handledBy: expense.paidBy || actorName,
          referenceNo: expense.referenceNo || expense.voucherNumber,
          expenseId: expense._id,
          createdBy: actorName,
        },
      },
      { upsert: true, new: true }
    );
  } else {
    await PettyCashTransaction.deleteMany({ expenseId: expense._id });
  }
}

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("search") || "").trim();
    const category = searchParams.get("category");
    const branch = searchParams.get("branch");
    const paymentMode = searchParams.get("paymentMode");
    const paymentStatus = searchParams.get("paymentStatus");
    const approvalStatus = searchParams.get("approvalStatus");
    const month = searchParams.get("month"); // YYYY-MM
    const fromDate = searchParams.get("fromDate");
    const toDate = searchParams.get("toDate");
    const isRecurring = searchParams.get("isRecurring");

    const query: Record<string, unknown> = {};

    if (category && category !== "All") query.category = category;
    if (branch && branch !== "All") query.branch = branch;
    if (paymentMode && paymentMode !== "All") query.paymentMode = paymentMode;
    if (paymentStatus && paymentStatus !== "All") query.paymentStatus = paymentStatus;
    if (approvalStatus && approvalStatus !== "All") query.approvalStatus = approvalStatus;
    if (isRecurring === "true") query.isRecurring = true;

    if (month && month !== "All") {
      query.expenseDate = { $regex: `^${month}` };
    } else if (fromDate || toDate) {
      const dateFilter: Record<string, string> = {};
      if (fromDate) dateFilter.$gte = fromDate;
      if (toDate) dateFilter.$lte = toDate;
      query.expenseDate = dateFilter;
    }

    if (search) {
      query.$or = [
        { voucherNumber: { $regex: search, $options: "i" } },
        { title: { $regex: search, $options: "i" } },
        { vendorName: { $regex: search, $options: "i" } },
        { billNumber: { $regex: search, $options: "i" } },
        { referenceNo: { $regex: search, $options: "i" } },
        { paidBy: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
      ];
    }

    const expenses = await OfficeExpense.find(query)
      .sort({ expenseDate: -1, createdAt: -1 })
      .lean();

    // Compute global & period metrics from all non-rejected expenses
    const allExpenses = await OfficeExpense.find().lean();

    const now = new Date();
    const thisMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthPrefix = `${lastMonthDate.getFullYear()}-${String(
      lastMonthDate.getMonth() + 1
    ).padStart(2, "0")}`;

    let thisMonthTotal = 0;
    let lastMonthTotal = 0;
    let totalAllTime = 0;
    let paidTotal = 0;
    let pendingTotal = 0;
    let reimbursementDueTotal = 0;
    let pendingApprovalCount = 0;
    let recurringCount = 0;

    const categoryMap = new Map<string, { category: string; total: number; count: number }>();
    const modeMap = new Map<string, { mode: string; total: number; count: number }>();
    const branchMap = new Map<string, { branch: string; total: number; count: number }>();

    // Prepare last 6 months trend buckets
    const trendBuckets: { monthKey: string; label: string; total: number; count: number }[] = [];
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mk = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      trendBuckets.push({
        monthKey: mk,
        label: `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`,
        total: 0,
        count: 0,
      });
    }
    const trendMap = new Map(trendBuckets.map((b) => [b.monthKey, b]));

    for (const exp of allExpenses) {
      if (exp.approvalStatus === "Pending Approval") {
        pendingApprovalCount += 1;
      }
      if (exp.approvalStatus === "Rejected") {
        continue;
      }

      const amt = Number(exp.totalAmount) || 0;
      totalAllTime += amt;

      if (exp.isRecurring) recurringCount += 1;

      if (exp.expenseDate?.startsWith(thisMonthPrefix)) {
        thisMonthTotal += amt;
      } else if (exp.expenseDate?.startsWith(lastMonthPrefix)) {
        lastMonthTotal += amt;
      }

      if (exp.paymentStatus === "Paid") {
        paidTotal += amt;
      } else if (exp.paymentStatus === "Partially Paid") {
        const paid = Number(exp.paidAmount) || 0;
        paidTotal += paid;
        pendingTotal += Math.max(0, amt - paid);
      } else if (exp.paymentStatus === "Reimbursement Due") {
        reimbursementDueTotal += amt;
        pendingTotal += amt;
      } else {
        pendingTotal += amt;
      }

      const expMonthKey = (exp.expenseDate || "").slice(0, 7);
      const bucket = trendMap.get(expMonthKey);
      if (bucket) {
        bucket.total += amt;
        bucket.count += 1;
      }
    }

    // Breakdown based on currently filtered expenses (excluding rejected)
    let filteredTotal = 0;
    for (const exp of expenses) {
      if (exp.approvalStatus === "Rejected") continue;
      const amt = Number(exp.totalAmount) || 0;
      filteredTotal += amt;

      const catKey = exp.category || "Miscellaneous";
      const catEntry = categoryMap.get(catKey) || { category: catKey, total: 0, count: 0 };
      catEntry.total += amt;
      catEntry.count += 1;
      categoryMap.set(catKey, catEntry);

      const modeKey = exp.paymentMode || "Cash";
      const modeEntry = modeMap.get(modeKey) || { mode: modeKey, total: 0, count: 0 };
      modeEntry.total += amt;
      modeEntry.count += 1;
      modeMap.set(modeKey, modeEntry);

      const branchKey = exp.branch || "Head Office (Guwahati)";
      const branchEntry = branchMap.get(branchKey) || { branch: branchKey, total: 0, count: 0 };
      branchEntry.total += amt;
      branchEntry.count += 1;
      branchMap.set(branchKey, branchEntry);
    }

    // Petty Cash balance summary
    const pettyTxns = await PettyCashTransaction.find().lean();
    let pettyCashBalance = 0;
    for (const txn of pettyTxns) {
      const a = Number(txn.amount) || 0;
      if (txn.type === "Top-Up" || txn.type === "Refund") {
        pettyCashBalance += a;
      } else if (txn.type === "Expense") {
        pettyCashBalance -= a;
      } else if (txn.type === "Adjustment") {
        pettyCashBalance += a;
      }
    }

    const monthOverMonthPercent =
      lastMonthTotal > 0
        ? Math.round(((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100)
        : thisMonthTotal > 0
        ? 100
        : 0;

    return NextResponse.json({
      success: true,
      expenses,
      metrics: {
        filteredCount: expenses.length,
        filteredTotal,
        totalAllTime,
        thisMonthTotal,
        lastMonthTotal,
        monthOverMonthPercent,
        paidTotal,
        pendingTotal,
        reimbursementDueTotal,
        pendingApprovalCount,
        recurringCount,
        pettyCashBalance,
      },
      analytics: {
        categoryBreakdown: Array.from(categoryMap.values()).sort((a, b) => b.total - a.total),
        paymentModeBreakdown: Array.from(modeMap.values()).sort((a, b) => b.total - a.total),
        branchBreakdown: Array.from(branchMap.values()).sort((a, b) => b.total - a.total),
        monthlyTrend: trendBuckets,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error fetching office expenses";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const actor = await getActor(req);
    const body = await req.json();

    if (!body.title || !String(body.title).trim()) {
      return NextResponse.json(
        { success: false, error: "Expense title is required" },
        { status: 400 }
      );
    }
    if (!body.category || !String(body.category).trim()) {
      return NextResponse.json(
        { success: false, error: "Expense category is required" },
        { status: 400 }
      );
    }

    const amount = Math.max(0, Number(body.amount) || 0);
    const gstAmount = Math.max(0, Number(body.gstAmount) || 0);
    const totalAmount = Math.round((amount + gstAmount) * 100) / 100;

    if (totalAmount <= 0) {
      return NextResponse.json(
        { success: false, error: "Expense amount must be greater than zero" },
        { status: 400 }
      );
    }

    const paymentStatus = body.paymentStatus || "Paid";
    let paidAmount = totalAmount;
    if (paymentStatus === "Pending" || paymentStatus === "Reimbursement Due") {
      paidAmount = 0;
    } else if (paymentStatus === "Partially Paid") {
      paidAmount = Math.min(totalAmount, Math.max(0, Number(body.paidAmount) || 0));
    }

    const approvalStatus =
      body.approvalStatus ||
      (actor.role === "admin" ? "Approved" : "Pending Approval");

    const voucherNumber = await generateVoucherNumber();
    const todayStr = new Date().toISOString().split("T")[0];

    const newExpense = await OfficeExpense.create({
      voucherNumber,
      title: String(body.title).trim(),
      category: String(body.category).trim(),
      branch: body.branch || "Head Office (Guwahati)",
      vendorName: body.vendorName || "",
      vendorPhone: body.vendorPhone || "",
      billNumber: body.billNumber || "",
      amount,
      gstAmount,
      totalAmount,
      currency: body.currency || "INR",
      expenseDate: body.expenseDate || todayStr,
      paymentMode: body.paymentMode || "UPI",
      paymentStatus,
      paidAmount,
      dueDate: body.dueDate || "",
      referenceNo: body.referenceNo || "",
      approvalStatus,
      approvedBy: approvalStatus === "Approved" ? actor.name : "",
      approvedAt: approvalStatus === "Approved" ? new Date() : null,
      paidBy: body.paidBy || actor.name,
      paidByEmployeeId: body.paidByEmployeeId || null,
      receiptUrl: body.receiptUrl || "",
      isRecurring: Boolean(body.isRecurring),
      recurringFrequency: body.isRecurring ? body.recurringFrequency || "Monthly" : "",
      notes: body.notes || "",
      createdBy: actor.name,
      createdById: actor.id || null,
    });

    await syncPettyCashForExpense(newExpense, actor.name);

    try {
      await ActivityLog.create({
        user_name: actor.name,
        user_email: actor.email,
        action: "created",
        module: "office_expenses",
        record_id: newExpense._id.toString(),
        description: `Recorded office expense ${newExpense.voucherNumber} (${newExpense.title}) — ₹${newExpense.totalAmount.toLocaleString("en-IN")} [${newExpense.category} | ${newExpense.paymentMode}]`,
      });
    } catch {
      // ignore activity log error
    }

    return NextResponse.json({
      success: true,
      message: `Expense ${newExpense.voucherNumber} recorded successfully!`,
      expense: newExpense,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error creating office expense";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await dbConnect();
    const actor = await getActor(req);
    const body = await req.json();

    if (!body.id) {
      return NextResponse.json(
        { success: false, error: "Expense ID is required" },
        { status: 400 }
      );
    }

    const expense = await OfficeExpense.findById(body.id);
    if (!expense) {
      return NextResponse.json(
        { success: false, error: "Expense record not found" },
        { status: 404 }
      );
    }

    if (body.title !== undefined) expense.title = String(body.title).trim();
    if (body.category !== undefined) expense.category = String(body.category).trim();
    if (body.branch !== undefined) expense.branch = body.branch;
    if (body.vendorName !== undefined) expense.vendorName = body.vendorName;
    if (body.vendorPhone !== undefined) expense.vendorPhone = body.vendorPhone;
    if (body.billNumber !== undefined) expense.billNumber = body.billNumber;
    if (body.expenseDate !== undefined) expense.expenseDate = body.expenseDate;
    if (body.paymentMode !== undefined) expense.paymentMode = body.paymentMode;
    if (body.dueDate !== undefined) expense.dueDate = body.dueDate;
    if (body.referenceNo !== undefined) expense.referenceNo = body.referenceNo;
    if (body.paidBy !== undefined) expense.paidBy = body.paidBy;
    if (body.paidByEmployeeId !== undefined) {
      expense.paidByEmployeeId = body.paidByEmployeeId || null;
    }
    if (body.receiptUrl !== undefined) expense.receiptUrl = body.receiptUrl;
    if (body.isRecurring !== undefined) {
      expense.isRecurring = Boolean(body.isRecurring);
      expense.recurringFrequency = expense.isRecurring
        ? body.recurringFrequency || expense.recurringFrequency || "Monthly"
        : "";
    } else if (body.recurringFrequency !== undefined) {
      expense.recurringFrequency = body.recurringFrequency;
    }
    if (body.notes !== undefined) expense.notes = body.notes;

    if (body.amount !== undefined || body.gstAmount !== undefined) {
      const amount =
        body.amount !== undefined ? Math.max(0, Number(body.amount) || 0) : expense.amount;
      const gstAmount =
        body.gstAmount !== undefined ? Math.max(0, Number(body.gstAmount) || 0) : expense.gstAmount;
      expense.amount = amount;
      expense.gstAmount = gstAmount;
      expense.totalAmount = Math.round((amount + gstAmount) * 100) / 100;
    }

    if (body.paymentStatus !== undefined) {
      expense.paymentStatus = body.paymentStatus;
      if (body.paymentStatus === "Paid") {
        expense.paidAmount = expense.totalAmount;
      } else if (
        body.paymentStatus === "Pending" ||
        body.paymentStatus === "Reimbursement Due"
      ) {
        expense.paidAmount = 0;
      } else if (body.paymentStatus === "Partially Paid" && body.paidAmount !== undefined) {
        expense.paidAmount = Math.min(
          expense.totalAmount,
          Math.max(0, Number(body.paidAmount) || 0)
        );
      }
    } else if (body.paidAmount !== undefined) {
      expense.paidAmount = Math.min(
        expense.totalAmount,
        Math.max(0, Number(body.paidAmount) || 0)
      );
    }

    if (body.approvalStatus !== undefined) {
      expense.approvalStatus = body.approvalStatus;
      if (body.approvalStatus === "Approved") {
        expense.approvedBy = actor.name;
        expense.approvedAt = new Date();
        expense.rejectionReason = "";
      } else if (body.approvalStatus === "Rejected") {
        expense.approvedBy = actor.name;
        expense.approvedAt = new Date();
        expense.rejectionReason = body.rejectionReason || "Rejected by Admin";
      }
    }

    await expense.save();
    await syncPettyCashForExpense(expense, actor.name);

    try {
      await ActivityLog.create({
        user_name: actor.name,
        user_email: actor.email,
        action: "updated",
        module: "office_expenses",
        record_id: expense._id.toString(),
        description: `Updated office expense ${expense.voucherNumber} (${expense.title}) — Status: ${expense.paymentStatus} / ${expense.approvalStatus}, Total: ₹${expense.totalAmount.toLocaleString("en-IN")}`,
      });
    } catch {
      // ignore
    }

    return NextResponse.json({
      success: true,
      message: `Expense ${expense.voucherNumber} updated successfully!`,
      expense,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error updating office expense";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await dbConnect();
    const actor = await getActor(req);
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Expense ID is required" },
        { status: 400 }
      );
    }

    const deleted = await OfficeExpense.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Expense record not found" },
        { status: 404 }
      );
    }

    await PettyCashTransaction.deleteMany({ expenseId: deleted._id });

    try {
      await ActivityLog.create({
        user_name: actor.name,
        user_email: actor.email,
        action: "deleted",
        module: "office_expenses",
        record_id: id,
        description: `Deleted office expense ${deleted.voucherNumber} (${deleted.title}) — ₹${deleted.totalAmount.toLocaleString("en-IN")}`,
      });
    } catch {
      // ignore
    }

    return NextResponse.json({
      success: true,
      message: `Expense ${deleted.voucherNumber} deleted successfully`,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error deleting office expense";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
