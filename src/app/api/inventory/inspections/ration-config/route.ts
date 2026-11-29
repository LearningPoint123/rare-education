import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import InventoryItem from "@/models/InventoryItem";
import CompanySetting from "@/models/CompanySetting";
import ActivityLog from "@/models/ActivityLog";

export async function GET() {
  try {
    await connectDB();
    const company = await CompanySetting.findOne();
    const activeStudents = company?.hostelActiveStudents || 80;
    const items = await InventoryItem.find({ status: true }).sort({ categoryName: 1, name: 1 });

    return NextResponse.json({
      success: true,
      activeStudents,
      items,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();

    if (body.activeStudents !== undefined) {
      await CompanySetting.findOneAndUpdate(
        {},
        { hostelActiveStudents: Number(body.activeStudents) },
        { upsert: true, new: true }
      );
    }

    if (Array.isArray(body.items)) {
      for (const item of body.items) {
        if (item._id && item.baseRationQty !== undefined) {
          await InventoryItem.findByIdAndUpdate(item._id, {
            baseRationQty: Number(item.baseRationQty),
          });
        }
      }
    }

    try {
      await ActivityLog.create({
        user_name: "Super Admin",
        action: "updated",
        module: "ration_config",
        description: `Updated hostel ration configuration. Active student count: ${body.activeStudents || 80}`,
      });
    } catch {}

    return NextResponse.json({ success: true, message: "Ration configuration saved successfully" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
