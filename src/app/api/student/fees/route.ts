import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import StudentFeePayment from "@/models/StudentFeePayment";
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
      return NextResponse.json({ success: false, error: "Invalid token" }, { status: 401 });
    }

    await dbConnect();
    const student = await StudentPortalAccount.findById(payload.id);
    if (!student) {
      return NextResponse.json({ success: false, error: "Student not found" }, { status: 404 });
    }

    const payments = await StudentFeePayment.find({ studentId: student._id }).sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      student,
      payments,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error loading fees";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get(STUDENT_AUTH_COOKIE)?.value;
    if (!token) {
      return NextResponse.json({ success: false, error: "Please log in to make fee payments" }, { status: 401 });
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

    const body = await req.json();
    const amount = Number(body.amount);
    const currency = body.currency === "USD" ? "USD" : "INR";
    const feeType = body.feeType || "Installment 1";
    const paymentMethod = body.paymentMethod || "UPI / QR";
    const transactionId = String(body.transactionId || "").trim();
    const slipUrl = String(body.slipUrl || "").trim();
    const notes = String(body.notes || "").trim();

    if (!amount || amount <= 0) {
      return NextResponse.json({ success: false, error: "Please enter a valid payment amount" }, { status: 400 });
    }

    if (!transactionId) {
      return NextResponse.json(
        { success: false, error: "Please provide the Bank UTR / UPI Transaction Reference ID" },
        { status: 400 }
      );
    }

    // Check for duplicate UTR submission
    const existingTxn = await StudentFeePayment.findOne({ transactionId });
    if (existingTxn) {
      return NextResponse.json(
        {
          success: false,
          error: `A payment with transaction reference "${transactionId}" is already submitted and recorded in the system.`,
        },
        { status: 400 }
      );
    }

    // Generate unique official Receipt Reference
    const count = await StudentFeePayment.countDocuments();
    const receiptNumber = `REC-${new Date().getFullYear()}-${String(count + 1042).padStart(5, "0")}`;

    // Create payment entry with "Pending Approval" status (Securing against self-verification fraud)
    const newPayment = await StudentFeePayment.create({
      studentId: student._id,
      studentName: student.fullName,
      passportNumber: student.passportNumber,
      country: student.country,
      university: student.university,
      receiptNumber,
      amount,
      currency,
      feeType,
      paymentMethod,
      transactionId,
      slipUrl,
      status: "Pending Approval",
      paymentDate: new Date().toISOString().split("T")[0],
      verifiedBy: "Awaiting Accounts Admin Verification",
      notes: notes || `Direct portal fee submission by student for ${student.university}`,
    });

    return NextResponse.json({
      success: true,
      message: `Payment entry of ${currency === "INR" ? "₹" : "$"}${amount.toLocaleString()} submitted successfully (Ref: ${receiptNumber}). It is currently Pending Approval and will be verified by the Central Accounts Desk within 24 working hours.`,
      payment: newPayment,
      student,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error processing fee payment";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
