import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import SupplierPayment from "@/models/SupplierPayment";
import Supplier from "@/models/Supplier";
import ActivityLog from "@/models/ActivityLog";

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const supplier_id = searchParams.get("supplier_id");
    const payment_method = searchParams.get("payment_method");

    const query: any = {};
    if (supplier_id) query.supplier_id = supplier_id;
    if (payment_method) query.payment_method = payment_method;

    const payments = await SupplierPayment.find(query).sort({ payment_date: -1, createdAt: -1 });
    const suppliers = await Supplier.find().select("name contactPerson phone currentBalance");

    const totalPaid = payments.reduce((sum, p) => sum + (p.current_payment || 0), 0);
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const thisMonthPaid = payments
      .filter((p) => {
        const d = new Date(p.payment_date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .reduce((sum, p) => sum + (p.current_payment || 0), 0);

    return NextResponse.json({
      success: true,
      payments,
      suppliers,
      stats: {
        totalPaid,
        thisMonthPaid,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();

    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const paymentNumber = body.payment_number || `PAY-${dateStr}-${randomSuffix}`;

    const payment = await SupplierPayment.create({
      payment_number: paymentNumber,
      supplier_id: body.supplier_id || undefined,
      supplier_name: body.supplier_name,
      invoice_number: body.invoice_number || "",
      invoice_amount: Number(body.invoice_amount || 0),
      previous_paid_amount: Number(body.previous_paid_amount || 0),
      current_payment: Number(body.current_payment || 0),
      remaining_balance: Number(body.remaining_balance || 0),
      payment_date: body.payment_date ? new Date(body.payment_date) : new Date(),
      payment_method: body.payment_method || "bank_transfer",
      transaction_reference: body.transaction_reference || "",
      payment_notes: body.payment_notes || "",
      created_by: body.created_by || "Super Admin",
    });

    try {
      await ActivityLog.create({
        user_name: body.created_by || "Super Admin",
        action: "created",
        module: "supplier_payments",
        record_id: payment._id.toString(),
        description: `Disbursed ₹${payment.current_payment} to supplier ${payment.supplier_name} via ${payment.payment_method} (${payment.payment_number})`,
      });
    } catch {}

    return NextResponse.json({ success: true, payment }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
