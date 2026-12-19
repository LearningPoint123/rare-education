import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import ActivityLog from "@/models/ActivityLog";
import { requireSuperAdmin } from "@/lib/guards/authGuard";

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const moduleFilter = searchParams.get("module");

    const query: Record<string, unknown> = {};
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
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to load activity logs";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();

    if (body.action === "purge") {
      const auth = await requireSuperAdmin(request);
      if (auth.error) return auth.error;
      const result = await ActivityLog.deleteMany({});
      return NextResponse.json({
        success: true,
        deletedCount: result.deletedCount || 0,
        message: "All activity logs purged successfully",
      });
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
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to create activity log";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const auth = await requireSuperAdmin(request);
    if (auth.error) return auth.error;

    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const clearAllParam = searchParams.get("all") === "true";

    if (clearAllParam) {
      const result = await ActivityLog.deleteMany({});
      return NextResponse.json({
        success: true,
        deletedCount: result.deletedCount || 0,
        message: "All activity logs deleted successfully",
      });
    }

    if (id) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return NextResponse.json({ success: false, error: "Invalid activity log ID" }, { status: 400 });
      }
      const deleted = await ActivityLog.findByIdAndDelete(id);
      if (!deleted) {
        return NextResponse.json({ success: false, error: "Activity log not found" }, { status: 404 });
      }
      return NextResponse.json({
        success: true,
        deletedCount: 1,
        message: "Activity log deleted successfully",
      });
    }

    let body: { ids?: unknown; all?: boolean } = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    if (body.all === true) {
      const result = await ActivityLog.deleteMany({});
      return NextResponse.json({
        success: true,
        deletedCount: result.deletedCount || 0,
        message: "All activity logs deleted successfully",
      });
    }

    const rawIds = Array.isArray(body.ids) ? body.ids : [];
    const validIds = rawIds.filter(
      (item): item is string => typeof item === "string" && mongoose.Types.ObjectId.isValid(item)
    );

    if (validIds.length === 0) {
      return NextResponse.json(
        { success: false, error: "Provide an id, ids array, or all=true to delete" },
        { status: 400 }
      );
    }

    const result = await ActivityLog.deleteMany({ _id: { $in: validIds } });
    return NextResponse.json({
      success: true,
      deletedCount: result.deletedCount || 0,
      message: `${result.deletedCount || 0} activity log(s) deleted successfully`,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to delete activity log(s)";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
