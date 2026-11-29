import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import StockAdjustment from "@/models/StockAdjustment";
import InventoryItem from "@/models/InventoryItem";

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const adjustments = await StockAdjustment.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, adjustments, total: adjustments.length });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to fetch stock adjustments" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    if (!body.itemId || !body.quantity || !body.adjustmentType || !body.reason) {
      return NextResponse.json(
        { success: false, error: "Item, quantity, adjustment type, and reason are required." },
        { status: 400 }
      );
    }

    const item = await InventoryItem.findById(body.itemId);
    if (!item) {
      return NextResponse.json(
        { success: false, error: "Inventory item not found." },
        { status: 404 }
      );
    }

    const qty = parseFloat(body.quantity) || 0;
    const unitCost = item.avgPurchaseRate || 0;
    const totalCost = Math.round(qty * unitCost * 100) / 100;

    const adjustment = await StockAdjustment.create({
      itemId: item._id,
      itemName: item.name,
      adjustmentType: body.adjustmentType,
      quantity: qty,
      unit: item.unit || "KG",
      unitCost,
      totalCost,
      reason: body.reason,
      adjustedDate: body.adjustedDate || new Date().toISOString().split("T")[0],
    });

    // Update inventory item quantity
    const isPositive =
      body.adjustmentType === "in" ||
      body.adjustmentType === "Surplus Found" ||
      body.adjustmentType === "Surplus";

    if (isPositive) {
      item.currentQuantity += qty;
    } else {
      // out, Damage, Kitchen Issue, Wastage, Supplier Return
      item.currentQuantity = Math.max(0, item.currentQuantity - qty);
    }
    item.currentStockValue = Math.round(item.currentQuantity * item.avgPurchaseRate * 100) / 100;
    await item.save();

    return NextResponse.json({ success: true, adjustment, currentQuantity: item.currentQuantity }, { status: 201 });
  } catch (err: any) {
    console.error("POST /api/inventory/adjustments error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to record adjustment" },
      { status: 500 }
    );
  }
}
