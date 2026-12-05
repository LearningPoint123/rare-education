import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import StudentFeePayment from "@/models/StudentFeePayment";
import { requireStaff } from "@/lib/guards/authGuard";

export async function GET(req: NextRequest) {
  const auth = await requireStaff(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const country = searchParams.get("country");
    const university = searchParams.get("university");
    const search = searchParams.get("search");

    // Build filter query for students
    const studentQuery: Record<string, unknown> = { isActive: true };
    if (country && country !== "All") {
      studentQuery.country = country;
    }
    if (university && university !== "All") {
      studentQuery.university = university;
    }
    if (search) {
      studentQuery.$or = [
        { fullName: { $regex: search, $options: "i" } },
        { passportNumber: { $regex: search, $options: "i" } },
        { admissionRefNo: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    const students = await StudentPortalAccount.find(studentQuery).sort({ createdAt: -1 });

    // Payment query
    const paymentQuery: Record<string, unknown> = {};
    if (country && country !== "All") paymentQuery.country = country;
    if (university && university !== "All") paymentQuery.university = university;

    const payments = await StudentFeePayment.find(paymentQuery).sort({ createdAt: -1 }).limit(100);

    // Global Aggregate Metrics using high-performance MongoDB aggregation
    const [aggregateResult, pendingApprovalsCount] = await Promise.all([
      StudentPortalAccount.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: null,
            totalStudents: { $sum: 1 },
            totalBilledINR: { $sum: { $ifNull: ["$totalFeesINR", 0] } },
            totalCollectedINR: { $sum: { $ifNull: ["$paidFeesINR", 0] } },
            totalDueINR: { $sum: { $ifNull: ["$dueFeesINR", 0] } },
            totalBilledUSD: { $sum: { $ifNull: ["$totalFeesUSD", 0] } },
            totalCollectedUSD: { $sum: { $ifNull: ["$paidFeesUSD", 0] } },
            totalDueUSD: { $sum: { $ifNull: ["$dueFeesUSD", 0] } },
          },
        },
      ]),
      StudentFeePayment.countDocuments({
        status: "Pending Approval",
      }),
    ]);

    const metricsData = aggregateResult[0] || {
      totalStudents: 0,
      totalBilledINR: 0,
      totalCollectedINR: 0,
      totalDueINR: 0,
      totalBilledUSD: 0,
      totalCollectedUSD: 0,
      totalDueUSD: 0,
    };

    return NextResponse.json({
      success: true,
      metrics: {
        totalStudents: metricsData.totalStudents,
        totalBilledINR: metricsData.totalBilledINR,
        totalCollectedINR: metricsData.totalCollectedINR,
        totalDueINR: metricsData.totalDueINR,
        totalBilledUSD: metricsData.totalBilledUSD,
        totalCollectedUSD: metricsData.totalCollectedUSD,
        totalDueUSD: metricsData.totalDueUSD,
        pendingApprovalsCount,
      },
      students,
      payments,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error loading admin fees";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// Record manual fee payment or create student account
export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    if (body.action === "create_student") {
      const passportNumber = String(body.passportNumber || "").trim().toUpperCase();
      const existing = await StudentPortalAccount.findOne({ passportNumber });
      if (existing) {
        return NextResponse.json(
          { success: false, error: "A student with this passport number already exists" },
          { status: 400 }
        );
      }

      const count = await StudentPortalAccount.countDocuments();
      const refNo = `UG/MBBS/${body.country?.substring(0, 3).toUpperCase() || "MED"}/2026/${String(count + 21).padStart(3, "0")}`;

      const totalINR = Number(body.totalFeesINR) || 450000;
      const paidINR = Number(body.paidFeesINR) || 0;
      const dueINR = Math.max(0, totalINR - paidINR);

      const newStudent = await StudentPortalAccount.create({
        fullName: body.fullName,
        passportNumber,
        dateOfBirth: body.dateOfBirth,
        email: body.email,
        phone: body.phone,
        state: body.state || "Delhi NCR",
        city: body.city || "New Delhi",
        country: body.country || "Uzbekistan",
        university: body.university || "Samarkand State Medical University",
        course: body.course || "General Medicine - MD Physician",
        intakeYear: body.intakeYear || "2026-2027",
        admissionRefNo: refNo,
        stage: body.stage || "Admission Letter Issued",
        totalFeesINR: totalINR,
        paidFeesINR: paidINR,
        dueFeesINR: dueINR,
        totalFeesUSD: Number(body.totalFeesUSD) || 5400,
        paidFeesUSD: Number(body.paidFeesUSD) || 0,
        dueFeesUSD: Math.max(0, (Number(body.totalFeesUSD) || 5400) - (Number(body.paidFeesUSD) || 0)),
        feeStructure: body.feeStructure || {
          tuitionUSD: 3400,
          hostelUSD: 600,
          messUSD: 1000,
          registrationUSD: 400,
          tuitionINR: 285000,
          hostelINR: 50000,
          messINR: 85000,
          registrationINR: 30000,
        },
      });

      return NextResponse.json({
        success: true,
        message: "Student account enrolled successfully!",
        student: newStudent,
      });
    }

    // Default: Record Fee Payment
    const student = await StudentPortalAccount.findById(body.studentId);
    if (!student) {
      return NextResponse.json({ success: false, error: "Student not found" }, { status: 404 });
    }

    const amount = Number(body.amount);
    const currency = body.currency === "USD" ? "USD" : "INR";
    const count = await StudentFeePayment.countDocuments();
    const receiptNumber = `REC-${new Date().getFullYear()}-${String(count + 1050).padStart(5, "0")}`;

    const payment = await StudentFeePayment.create({
      studentId: student._id,
      studentName: student.fullName,
      passportNumber: student.passportNumber,
      country: student.country,
      university: student.university,
      receiptNumber,
      amount,
      currency,
      feeType: body.feeType || "Installment 1",
      paymentMethod: body.paymentMethod || "Bank Transfer (NEFT/RTGS)",
      transactionId: body.transactionId || `TXN-${Date.now()}`,
      status: "Verified",
      paymentDate: body.paymentDate || new Date().toISOString().split("T")[0],
      verifiedBy: "Central Accounts Admin Desk",
      notes: body.notes || "",
    });

    if (currency === "INR") {
      student.paidFeesINR = (student.paidFeesINR || 0) + amount;
      student.dueFeesINR = Math.max(0, (student.totalFeesINR || 0) - student.paidFeesINR);
    } else {
      student.paidFeesUSD = (student.paidFeesUSD || 0) + amount;
      student.dueFeesUSD = Math.max(0, (student.totalFeesUSD || 0) - student.paidFeesUSD);
    }
    await student.save();

    return NextResponse.json({
      success: true,
      message: `Payment registered successfully! Receipt: ${receiptNumber}`,
      payment,
      student,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error saving payment";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// Approve payment or update student fee details
export async function PUT(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    if (body.action === "update_payment_status") {
      const payment = await StudentFeePayment.findById(body.paymentId);
      if (!payment) {
        return NextResponse.json({ success: false, error: "Payment not found" }, { status: 404 });
      }

      const prevStatus = payment.status;
      const nextStatus = body.status;
      payment.status = nextStatus;

      if (nextStatus === "Verified") {
        payment.verifiedBy = body.verifiedBy || "Central Accounts Admin Desk";
      }

      // Synchronize ledger with student portal balance
      const student = await StudentPortalAccount.findById(payment.studentId);
      if (student) {
        if (prevStatus !== "Verified" && nextStatus === "Verified") {
          // Deduct from due fees upon Admin Verification
          if (payment.currency === "USD") {
            student.paidFeesUSD = (student.paidFeesUSD || 0) + payment.amount;
            student.dueFeesUSD = Math.max(0, (student.totalFeesUSD || 0) - student.paidFeesUSD);
          } else {
            student.paidFeesINR = (student.paidFeesINR || 0) + payment.amount;
            student.dueFeesINR = Math.max(0, (student.totalFeesINR || 0) - student.paidFeesINR);
          }
          await student.save();
        } else if (prevStatus === "Verified" && nextStatus !== "Verified") {
          // Revert verification if rejected or cancelled
          if (payment.currency === "USD") {
            student.paidFeesUSD = Math.max(0, (student.paidFeesUSD || 0) - payment.amount);
            student.dueFeesUSD = Math.max(0, (student.totalFeesUSD || 0) - student.paidFeesUSD);
          } else {
            student.paidFeesINR = Math.max(0, (student.paidFeesINR || 0) - payment.amount);
            student.dueFeesINR = Math.max(0, (student.totalFeesINR || 0) - student.paidFeesINR);
          }
          await student.save();
        }
      }

      await payment.save();

      return NextResponse.json({
        success: true,
        message: `Payment ${payment.receiptNumber} status updated to ${nextStatus}`,
        payment,
        student,
      });
    }

    if (body.action === "edit_student_fees") {
      const student = await StudentPortalAccount.findById(body.studentId);
      if (!student) {
        return NextResponse.json({ success: false, error: "Student not found" }, { status: 404 });
      }

      if (body.totalFeesINR !== undefined) student.totalFeesINR = Number(body.totalFeesINR);
      if (body.totalFeesUSD !== undefined) student.totalFeesUSD = Number(body.totalFeesUSD);
      if (body.stage !== undefined) student.stage = body.stage;

      student.dueFeesINR = Math.max(0, (student.totalFeesINR || 0) - (student.paidFeesINR || 0));
      student.dueFeesUSD = Math.max(0, (student.totalFeesUSD || 0) - (student.paidFeesUSD || 0));
      await student.save();

      return NextResponse.json({
        success: true,
        message: "Student fee plan updated successfully",
        student,
      });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error updating fees";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
