import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import PurchaseEntry from "@/models/PurchaseEntry";
import InventoryItem from "@/models/InventoryItem";

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";

    const query: Record<string, any> = {};
    if (search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      query.$or = [{ purchaseNumber: regex }, { supplierName: regex }, { invoiceNumber: regex }];
    }

    const purchases = await PurchaseEntry.find(query).sort({ createdAt: -1 }).lean();

    return NextResponse.json({ success: true, purchases, total: purchases.length });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to fetch purchases" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    if (!body.supplierName || !body.items || body.items.length === 0) {
      return NextResponse.json(
        { success: false, error: "Supplier name and at least one item are required." },
        { status: 400 }
      );
    }

    const totalCount = await PurchaseEntry.countDocuments();
    const purchaseNumber =
      body.purchaseNumber || `PUR-${new Date().getFullYear()}-${String(totalCount + 1).padStart(4, "0")}`;

    let subtotal = 0;
    const items = body.items.map((it: any) => {
      const qty = parseFloat(it.quantity) || 1;
      const rate = parseFloat(it.rate) || 0;
      const total = Math.round(qty * rate * 100) / 100;
      subtotal += total;
      return {
        itemId: it.itemId,
        itemName: it.itemName,
        unit: it.unit || "KG",
        quantity: qty,
        rate,
        total,
      };
    });

    const taxAmount = parseFloat(body.taxAmount) || 0;
    const grandTotal = Math.round((subtotal + taxAmount) * 100) / 100;

    const purchase = await PurchaseEntry.create({
      purchaseNumber,
      supplierId: body.supplierId || undefined,
      supplierName: body.supplierName,
      invoiceNumber: body.invoiceNumber || `BILL-${Date.now().toString().slice(-6)}`,
      purchaseDate: body.purchaseDate || new Date().toISOString().split("T")[0],
      items,
      subtotal,
      taxAmount,
      grandTotal,
      paymentStatus: body.paymentStatus || "Paid",
      notes: body.notes || "",
    });

    // Auto-update inventory items: increment current quantity & update stock value
    for (const it of items) {
      if (it.itemId) {
        const existing = await InventoryItem.findById(it.itemId);
        if (existing) {
          existing.currentQuantity = (existing.currentQuantity || 0) + it.quantity;
          existing.avgPurchaseRate = it.rate;
          existing.currentStockValue = Math.round(existing.currentQuantity * it.rate * 100) / 100;
          await existing.save();
        }
      }
    }

    return NextResponse.json({ success: true, purchase }, { status: 201 });
  } catch (err: any) {
    console.error("POST /api/inventory/purchases error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to record purchase" },
      { status: 500 }
    );
  }
}
