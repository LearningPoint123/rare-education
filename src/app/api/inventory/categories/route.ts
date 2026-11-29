import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import InventoryCategory from "@/models/InventoryCategory";

export async function GET() {
  try {
    await dbConnect();
    const categories = await InventoryCategory.find().sort({ name: 1 }).lean();
    return NextResponse.json({ success: true, categories });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    if (!body.name) {
      return NextResponse.json(
        { success: false, error: "Category name is required" },
        { status: 400 }
      );
    }

    const code =
      body.code || body.name.replace(/[^A-Za-z]/g, "").toUpperCase();

    const category = await InventoryCategory.create({
      name: body.name,
      code,
      description: body.description || "",
      status: body.status !== undefined ? body.status : true,
    });

    return NextResponse.json({ success: true, category }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to create category" },
      { status: 500 }
    );
  }
}
