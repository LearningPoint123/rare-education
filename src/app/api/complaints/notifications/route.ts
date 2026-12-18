import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import ComplaintNotification from "@/models/ComplaintNotification";
import { requireComplaintAccess, ComplaintCapabilities } from "@/lib/complaints/access";
import { StaffSession } from "@/lib/guards/authGuard";

async function buildScopeFilter(
  session: StaffSession,
  caps: ComplaintCapabilities
): Promise<Record<string, unknown>> {
  if (caps.viewerRole === "super_admin" || caps.viewerRole === "india_support") {
    return {
      $or: [
        { recipientRole: "india_desk" },
        ...(session.email ? [{ recipientEmail: session.email.toLowerCase() }] : []),
      ],
    };
  }

  // Overseas Country/University employee: strictly only notifications addressed to their email
  return {
    recipientRole: "overseas_staff",
    recipientEmail: (session.email || "").toLowerCase(),
  };
}

export async function GET(req: NextRequest) {
  const access = await requireComplaintAccess(req);
  if (access.error) return access.error;

  try {
    await dbConnect();
    const scopeFilter = await buildScopeFilter(access.session, access.caps);

    const { searchParams } = new URL(req.url);
    const filterParam = (searchParams.get("filter") || "all").trim();

    const listQuery: Record<string, unknown> = { ...scopeFilter };
    if (filterParam === "unread") {
      listQuery.isRead = { $ne: true };
    } else if (filterParam === "read") {
      listQuery.isRead = true;
    }

    const [notifications, totalCount, unreadCount] = await Promise.all([
      ComplaintNotification.find(listQuery).sort({ createdAt: -1 }).limit(100).lean(),
      ComplaintNotification.countDocuments(scopeFilter),
      ComplaintNotification.countDocuments({
        ...scopeFilter,
        isRead: { $ne: true },
      }),
    ]);

    return NextResponse.json(
      {
        success: true,
        viewerRole: access.caps.viewerRole,
        totalCount,
        unreadCount,
        readCount: Math.max(0, totalCount - unreadCount),
        notifications,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load complaint notifications";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const access = await requireComplaintAccess(req);
  if (access.error) return access.error;

  try {
    await dbConnect();
    const scopeFilter = await buildScopeFilter(access.session, access.caps);
    const body = await req.json();

    if (body.action === "mark_all_read") {
      await ComplaintNotification.updateMany(
        { ...scopeFilter, isRead: { $ne: true } },
        { $set: { isRead: true, readAt: new Date() } }
      );
    } else if (body.action === "mark_read" && typeof body.id === "string") {
      if (!mongoose.Types.ObjectId.isValid(body.id)) {
        return NextResponse.json(
          { success: false, error: "Invalid notification ID." },
          { status: 400 }
        );
      }
      await ComplaintNotification.updateOne(
        { _id: new mongoose.Types.ObjectId(body.id), ...scopeFilter },
        { $set: { isRead: true, readAt: new Date() } }
      );
    } else if (body.action === "mark_unread" && typeof body.id === "string") {
      if (!mongoose.Types.ObjectId.isValid(body.id)) {
        return NextResponse.json(
          { success: false, error: "Invalid notification ID." },
          { status: 400 }
        );
      }
      await ComplaintNotification.updateOne(
        { _id: new mongoose.Types.ObjectId(body.id), ...scopeFilter },
        { $set: { isRead: false, readAt: null } }
      );
    } else {
      return NextResponse.json(
        { success: false, error: "Unsupported notification action." },
        { status: 400 }
      );
    }

    const [totalCount, unreadCount] = await Promise.all([
      ComplaintNotification.countDocuments(scopeFilter),
      ComplaintNotification.countDocuments({
        ...scopeFilter,
        isRead: { $ne: true },
      }),
    ]);

    return NextResponse.json({
      success: true,
      totalCount,
      unreadCount,
      readCount: Math.max(0, totalCount - unreadCount),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update complaint notifications";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
