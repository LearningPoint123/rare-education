import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import KitchenInspection from "@/models/KitchenInspection";
import ActivityLog from "@/models/ActivityLog";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const inspection = await KitchenInspection.findById(id);
    if (!inspection) {
      return NextResponse.json({ success: false, error: "Inspection not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, inspection });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await request.json();

    const inspection = await KitchenInspection.findById(id);
    if (!inspection) {
      return NextResponse.json({ success: false, error: "Inspection not found" }, { status: 404 });
    }

    if (body.action === "approve") {
      inspection.status = "approved";
      inspection.approver_name = body.approver_name || "Super Admin";
      inspection.approved_at = new Date();
      if (body.admin_remarks) inspection.admin_remarks = body.admin_remarks;
    } else if (body.action === "reject") {
      inspection.status = "rejected";
      inspection.rejection_reason = body.rejection_reason || "Rejected by Admin";
    } else {
      if (body.status) inspection.status = body.status;
      if (body.admin_remarks !== undefined) inspection.admin_remarks = body.admin_remarks;
      if (body.items) inspection.items = body.items;
      if (body.gas_amount !== undefined) inspection.gas_amount = Number(body.gas_amount);
      if (body.extra_amount !== undefined) inspection.extra_amount = Number(body.extra_amount);
      if (body.grand_total_budget !== undefined) inspection.grand_total_budget = Number(body.grand_total_budget);
    }

    await inspection.save();

    try {
      await ActivityLog.create({
        user_name: body.approver_name || "Admin",
        action: body.action || "updated",
        module: "inspections",
        record_id: inspection._id.toString(),
        description: `Updated inspection ${inspection.inspection_number} status to ${inspection.status}`,
      });
    } catch {}

    return NextResponse.json({ success: true, inspection });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const inspection = await KitchenInspection.findByIdAndDelete(id);
    if (!inspection) {
      return NextResponse.json({ success: false, error: "Inspection not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Inspection deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
