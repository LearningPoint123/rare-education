import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import KitchenInspection from "@/models/KitchenInspection";
import InventoryItem from "@/models/InventoryItem";
import CompanySetting from "@/models/CompanySetting";
import ActivityLog from "@/models/ActivityLog";

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    const query: any = {};
    if (status && status !== "all") {
      query.status = status;
    }
    if (search) {
      query.$or = [
        { inspection_number: { $regex: search, $options: "i" } },
        { inspector_name: { $regex: search, $options: "i" } },
        { "items.item_name": { $regex: search, $options: "i" } },
      ];
    }

    const inspections = await KitchenInspection.find(query).sort({ inspection_date: -1, createdAt: -1 });

    const allInspections = await KitchenInspection.find();
    const totalCount = allInspections.length;
    const approvedCount = allInspections.filter((i) =>
      ["approved", "purchase_in_progress", "completed"].includes(i.status)
    ).length;
    const pendingCount = allInspections.filter((i) =>
      ["submitted", "under_review"].includes(i.status)
    ).length;
    const totalBudget = allInspections.reduce((sum, i) => sum + (i.grand_total_budget || 0), 0);

    const company = await CompanySetting.findOne();
    const activeStudents = company?.hostelActiveStudents || 80;

    return NextResponse.json({
      success: true,
      inspections,
      stats: {
        total: totalCount,
        approved: approvedCount,
        pending: pendingCount,
        totalBudget,
        activeStudents,
      },
    });
  } catch (error: any) {
    console.error("Error fetching kitchen inspections:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();

    const dateStr = (body.inspection_date ? new Date(body.inspection_date) : new Date())
      .toISOString()
      .slice(0, 10)
      .replace(/-/g, "");
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const inspectionNumber = body.inspection_number || `INSP-${dateStr}-${randomSuffix}`;

    const rawItems = Array.isArray(body.items) ? body.items : [];
    let estimatedSubtotal = 0;

    const processedItems = rawItems.map((item: any) => {
      const requiredQty = Number(item.required_qty || item.base_ration_qty || 0);
      const actualStock = Number(item.actual_kitchen_stock || 0);
      const systemStock = Number(item.current_system_stock || 0);
      const suggestedQty = Math.max(0, Number((requiredQty - actualStock).toFixed(2)));
      const approvedQty = Number(item.approved_purchase_qty ?? suggestedQty);
      const rate = Number(item.estimated_rate || 0);
      const amount = Number((approvedQty * rate).toFixed(2));
      estimatedSubtotal += amount;

      return {
        item_id: item.item_id || undefined,
        item_name: item.item_name,
        category_name: item.category_name || "General",
        unit: item.unit || "Kg",
        base_ration_qty: Number(item.base_ration_qty || 0),
        required_qty: requiredQty,
        current_system_stock: systemStock,
        actual_kitchen_stock: actualStock,
        suggested_purchase_qty: suggestedQty,
        approved_purchase_qty: approvedQty,
        estimated_rate: rate,
        estimated_amount: amount,
        actual_purchased_qty: 0,
        actual_unit_price: rate,
        actual_total_price: 0,
        supplier_name: item.supplier_name || "",
        staff_remarks: item.staff_remarks || "",
        admin_item_remarks: item.admin_item_remarks || "",
        is_purchased: false,
      };
    });

    const gasAmount = Number(body.gas_amount || 0);
    const extraAmount = Number(body.extra_amount || 0);
    const prevBalance = Number(body.previous_balance_amount || 0);
    const grandTotal = Number((estimatedSubtotal + gasAmount + extraAmount + prevBalance).toFixed(2));

    const status = body.action === "save_draft" ? "draft" : body.action === "approve" ? "approved" : "submitted";

    const inspection = await KitchenInspection.create({
      inspection_number: inspectionNumber,
      inspection_date: body.inspection_date ? new Date(body.inspection_date) : new Date(),
      student_count: Number(body.student_count || 80),
      base_student_count: Number(body.base_student_count || 80),
      inspector_name: body.inspector_name || "Hostel Warden",
      status,
      estimated_subtotal: estimatedSubtotal,
      gas_amount: gasAmount,
      extra_amount: extraAmount,
      previous_balance_amount: prevBalance,
      grand_total_budget: grandTotal,
      admin_remarks: body.admin_remarks || "",
      items: processedItems,
    });

    try {
      await ActivityLog.create({
        user_name: body.inspector_name || "Hostel Staff",
        action: "created",
        module: "inspections",
        record_id: inspection._id.toString(),
        description: `Created kitchen stock inspection ${inspection.inspection_number} (${processedItems.length} items, budget ₹${grandTotal})`,
      });
    } catch {}

    return NextResponse.json({ success: true, inspection }, { status: 201 });
  } catch (error: any) {
    console.error("Error creating kitchen inspection:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
