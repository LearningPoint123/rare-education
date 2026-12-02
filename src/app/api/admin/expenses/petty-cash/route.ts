import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import PettyCashTransaction from "@/models/PettyCashTransaction";
import ActivityLog from "@/models/ActivityLog";
import { verifyToken, AUTH_COOKIE_NAME } from "@/lib/auth";

async function getActor(req: NextRequest) {
  try {
    const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (!token) return { name: "Super Admin", email: "admin@rareeducation.in" };
    const payload = await verifyToken(token);
    return {
      name: payload?.name || "Super Admin",
      email: payload?.email || "",
    };
  } catch {
    return { name: "Super Admin", email: "admin@rareeducation.in" };
  }
}

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const branch = searchParams.get("branch");

    const query: Record<string, unknown> = {};
    if (branch && branch !== "All") query.branch = branch;

    // Fetch chronologically ascending to calculate accurate running balance
    const ascending = await PettyCashTransaction.find(query)
      .sort({ date: 1, createdAt: 1 })
      .lean();

    let runningBalance = 0;
    let totalTopUps = 0;
    let totalExpenses = 0;
    let totalRefunds = 0;

    const withBalance = ascending.map((txn) => {
      const amt = Number(txn.amount) || 0;
      const isCredit = txn.type === "Top-Up" || txn.type === "Refund" || txn.type === "Adjustment";
      if (txn.type === "Top-Up") totalTopUps += amt;
      else if (txn.type === "Refund") totalRefunds += amt;
      else if (txn.type === "Expense") totalExpenses += amt;

      runningBalance += isCredit ? amt : -amt;
      return {
        ...txn,
        isCredit,
        runningBalance,
      };
    });

    // Reverse to show newest first in table
    const transactions = withBalance.reverse();

    return NextResponse.json({
      success: true,
      transactions,
      summary: {
        currentBalance: runningBalance,
        totalTopUps,
        totalRefunds,
        totalExpenses,
        transactionCount: transactions.length,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error loading petty cash ledger";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const actor = await getActor(req);
    const body = await req.json();

    const amount = Math.max(0, Number(body.amount) || 0);
    if (amount <= 0) {
      return NextResponse.json(
        { success: false, error: "Amount must be greater than zero" },
        { status: 400 }
      );
    }

    if (!body.description || !String(body.description).trim()) {
      return NextResponse.json(
        { success: false, error: "Description is required" },
        { status: 400 }
      );
    }

    const txn = await PettyCashTransaction.create({
      date: body.date || new Date().toISOString().split("T")[0],
      type: body.type || "Top-Up",
      amount,
      description: String(body.description).trim(),
      branch: body.branch || "Head Office (Guwahati)",
      handledBy: body.handledBy || actor.name,
      referenceNo: body.referenceNo || "",
      createdBy: actor.name,
    });

    try {
      await ActivityLog.create({
        user_name: actor.name,
        user_email: actor.email,
        action: "created",
        module: "office_expenses",
        record_id: txn._id.toString(),
        description: `Petty Cash ${txn.type}: ₹${txn.amount.toLocaleString("en-IN")} — ${txn.description}`,
      });
    } catch {
      // ignore
    }

    return NextResponse.json({
      success: true,
      message: `Petty cash ${txn.type} recorded!`,
      transaction: txn,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error recording petty cash transaction";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Transaction ID is required" },
        { status: 400 }
      );
    }

    const txn = await PettyCashTransaction.findById(id);
    if (!txn) {
      return NextResponse.json(
        { success: false, error: "Transaction not found" },
        { status: 404 }
      );
    }

    if (txn.expenseId) {
      return NextResponse.json(
        {
          success: false,
          error: "This entry is linked to an Office Expense voucher. Edit or delete the expense voucher instead.",
        },
        { status: 400 }
      );
    }

    await PettyCashTransaction.findByIdAndDelete(id);
    return NextResponse.json({
      success: true,
      message: "Petty cash entry deleted",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error deleting petty cash entry";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
