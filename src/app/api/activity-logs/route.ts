import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import ActivityLog from "@/models/ActivityLog";

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const moduleFilter = searchParams.get("module");

    const query: any = {};
    if (moduleFilter && moduleFilter !== "all") {
      query.module = moduleFilter;
    }
    if (search) {
      query.$or = [
        { description: { $regex: search, $options: "i" } },
        { user_name: { $regex: search, $options: "i" } },
        { ip_address: { $regex: search, $options: "i" } },
      ];
    }

    const logs = await ActivityLog.find(query).sort({ createdAt: -1 }).limit(100);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [totalCount, todayCount, correctionsCount, purchasesCount] = await Promise.all([
      ActivityLog.countDocuments({}),
      ActivityLog.countDocuments({ createdAt: { $gte: startOfToday } }),
      ActivityLog.countDocuments({
        $or: [
          { module: { $in: ["updated", "adjustments", "items"] } },
          { action: "updated" },
        ],
      }),
      ActivityLog.countDocuments({
        module: { $in: ["purchase_entries", "supplier_payments", "inward"] },
      }),
    ]);

    return NextResponse.json({
      success: true,
      logs,
      stats: {
        total: totalCount,
        today: todayCount,
        corrections: correctionsCount,
        purchases: purchasesCount,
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

    if (body.action === "purge") {
      await ActivityLog.deleteMany({});
      return NextResponse.json({ success: true, message: "All activity logs purged successfully" });
    }

    const log = await ActivityLog.create({
      user_name: body.user_name || "Admin",
      user_email: body.user_email || "admin@rareeducation.com",
      action: body.action || "general",
      module: body.module || "general",
      record_id: body.record_id || "",
      description: body.description,
      ip_address: body.ip_address || "127.0.0.1",
    });

    return NextResponse.json({ success: true, log }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
