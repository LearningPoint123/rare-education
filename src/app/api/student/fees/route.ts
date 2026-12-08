import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import dbConnect from "@/lib/dbConnect";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import StudentFeePayment from "@/models/StudentFeePayment";
import StudentFeeAccount from "@/models/StudentFeeAccount";
import UniversityFeeRequest from "@/models/UniversityFeeRequest";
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
      return NextResponse.json({ success: false, error: "Invalid token" }, { status: 401 });
    }

    await dbConnect();
    const student = await StudentPortalAccount.findById(payload.id).select("-password").lean();
    if (!student) {
      return NextResponse.json({ success: false, error: "Student not found" }, { status: 404 });
    }

    const escapedCountry = (student.country || "").trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const [legacyPayments, directRequests, feeAccount, countryDoc] = await Promise.all([
      StudentFeePayment.find({ studentId: student._id }).sort({ createdAt: -1 }).lean(),
      UniversityFeeRequest.find({
        studentId: student._id,
        status: { $ne: "Draft" },
      })
        .sort({ createdAt: -1 })
        .lean(),
      StudentFeeAccount.findOne({ studentId: student._id }).select("currency items").lean(),
      escapedCountry
        ? PortalCountry.findOne({ name: { $regex: new RegExp(`^${escapedCountry}$`, "i") } })
            .select("currencyCode currency")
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

    let liveFeeSummary: { total: number; paid: number; due: number; currency: string } | null =
      null;
    let liveFeeItems: Array<{
      itemKey: string;
      yearLabel: string;
      componentName: string;
      payableAmount: number;
      approvedPaid: number;
      remainingBalance: number;
      currency: string;
      status: string;
    }> = [];

    if (feeAccount && Array.isArray(feeAccount.items) && feeAccount.items.length > 0) {
      const activeYear = Number(student.currentAcademicYear || 1);
      const filtered = feeAccount.items.filter((it) => Number(it.yearNumber || 1) === activeYear);
      const yearItems = filtered.length > 0 ? filtered : feeAccount.items;
      const total = yearItems.reduce(
        (sum, it) =>
          sum + Math.max(0, Number(it.payableAmount || 0) + Number(it.approvedAdjustments || 0)),
        0
      );
      const paid = yearItems.reduce((sum, it) => sum + Number(it.approvedPaid || 0), 0);
      liveFeeSummary = {
        total,
        paid,
        due: Math.max(0, total - paid),
        currency: currencyCode,
      };
      liveFeeItems = yearItems.map((it) => {
        const netPayable = Math.max(
          0,
          Number(it.payableAmount || 0) + Number(it.approvedAdjustments || 0)
        );
        const approvedPaid = Number(it.approvedPaid || 0);
        return {
          itemKey: it.itemKey,
          yearLabel: it.yearLabel || `Year ${it.yearNumber || 1}`,
          componentName: it.componentName,
          payableAmount: netPayable,
          approvedPaid,
          remainingBalance: Math.max(0, netPayable - approvedPaid),
          currency: (it.currency || currencyCode).toUpperCase(),
          status: it.status || "Unpaid",
        };
      });
    }

    const mappedDirectPayments = directRequests.map((r) => ({
      _id: String(r._id),
      receiptNumber: r.approvalRef || r.requestId,
      amount: Number(r.amount || 0),
      currency: (r.currency || currencyCode).toUpperCase(),
      feeType: `${r.yearLabel || `Year ${r.yearNumber || 1}`} — ${r.componentName}`,
      paymentMethod: r.paymentMethod || "Bank Transfer",
      transactionId: r.transactionRef,
      status: r.status === "Approved" ? "Verified" : r.status,
      paymentDate: r.paymentDate,
      notes: r.employeeRemarks || "",
      verifiedBy:
        r.approvedByName ||
        (r.status === "Approved" ? "Super Admin" : "Awaiting Super Admin Verification"),
      createdAt: r.createdAt,
    }));

    const payments = [...mappedDirectPayments, ...legacyPayments].sort((a, b) => {
      const ta = new Date(a.createdAt || a.paymentDate || 0).getTime();
      const tb = new Date(b.createdAt || b.paymentDate || 0).getTime();
      return tb - ta;
    });

    return NextResponse.json({
      success: true,
      student: {
        ...student,
        currencyCode,
        liveFeeSummary,
        liveFeeItems,
      },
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

    let amount = 0;
    let currency = (student.country || "").trim().toLowerCase() === "india" ? "INR" : "USD";
    let feeType = "Tuition Fee";
    let paymentMethod: "UPI / QR" | "Bank Transfer (NEFT/RTGS)" | "Card" | "Cash / Desk" = "UPI / QR";
    let transactionId = "";
    let slipUrl = "";
    let notes = "";

    const normalizePaymentMethod = (
      raw: unknown
    ): "UPI / QR" | "Bank Transfer (NEFT/RTGS)" | "Card" | "Cash / Desk" => {
      const v = String(raw || "").trim();
      if (
        v === "UPI / QR" ||
        v === "Bank Transfer (NEFT/RTGS)" ||
        v === "Card" ||
        v === "Cash / Desk"
      ) {
        return v;
      }
      return "UPI / QR";
    };

    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      amount = Number(formData.get("amount") || 0);
      currency = String(formData.get("currency") || currency).trim().toUpperCase();
      feeType = String(formData.get("feeType") || "Tuition Fee").trim();
      paymentMethod = normalizePaymentMethod(formData.get("paymentMethod"));
      transactionId = String(formData.get("transactionId") || "").trim();
      notes = String(formData.get("notes") || "").trim();

      const slipFile = formData.get("slip") as File | null;
      if (slipFile && slipFile.size > 0) {
        const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "application/pdf"];
        if (!allowedTypes.includes(slipFile.type)) {
          return NextResponse.json(
            { success: false, error: "Only JPG, PNG, WEBP images or PDF receipts are allowed." },
            { status: 400 }
          );
        }
        if (slipFile.size > 10 * 1024 * 1024) {
          return NextResponse.json(
            { success: false, error: "Receipt file size must be under 10 MB." },
            { status: 400 }
          );
        }
        const safeName = slipFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const fileName = `${Date.now()}-${Math.floor(Math.random() * 10000)}-${safeName}`;
        const uploadDir = path.join(process.cwd(), "public", "uploads", "fee_slips");
        await mkdir(uploadDir, { recursive: true });
        const bytes = await slipFile.arrayBuffer();
        await writeFile(path.join(uploadDir, fileName), Buffer.from(bytes));
        slipUrl = `/uploads/fee_slips/${fileName}`;
      }
    } else {
      const body = await req.json();
      amount = Number(body.amount);
      currency = String(body.currency || currency).trim().toUpperCase();
      feeType = String(body.feeType || "Tuition Fee").trim();
      paymentMethod = normalizePaymentMethod(body.paymentMethod);
      transactionId = String(body.transactionId || "").trim();
      slipUrl = String(body.slipUrl || "").trim();
      notes = String(body.notes || "").trim();
    }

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
      message: `Payment entry of ${currency === "INR" ? `₹${amount.toLocaleString("en-IN")}` : `${currency} ${amount.toLocaleString("en-US")}`} submitted successfully (Ref: ${receiptNumber}). It is currently Pending Approval and will be verified by the Central Accounts Desk within 24 working hours.`,
      payment: newPayment,
      student,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error processing fee payment";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
