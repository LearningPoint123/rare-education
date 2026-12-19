import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import InAppNotification from "@/models/InAppNotification";
import StudentLead from "@/models/StudentLead";
import { getStaffSession } from "@/lib/guards/authGuard";
import { hasPermission } from "@/lib/permissions";

const ACTIVE_NOTIFICATION_FILTER = { is_deleted: { $ne: true } };

interface NotificationScope {
  isSuperAdmin: boolean;
  scopedEmail: string | null;
  userEmail: string | null;
}

function buildUserScopeFilter(scope: NotificationScope) {
  if (scope.scopedEmail) {
    return {
      user_email: new RegExp(
        `^${scope.scopedEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        "i"
      ),
    };
  }
  const userMatch = scope.userEmail
    ? [
        {
          user_email: new RegExp(
            `^${scope.userEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
            "i"
          ),
        },
      ]
    : [];
  if (scope.isSuperAdmin) {
    return {
      $or: [
        { user_email: "all" },
        { user_email: "__super_admin__" },
        { user_email: { $exists: false } },
        { user_email: "" },
        ...userMatch,
      ],
    };
  }
  return {
    $or: [
      { user_email: "all" },
      { user_email: { $exists: false } },
      { user_email: "" },
      ...userMatch,
    ],
  };
}

async function getNotificationCounts(scope?: NotificationScope) {
  const baseFilter = {
    ...ACTIVE_NOTIFICATION_FILTER,
    ...(scope ? buildUserScopeFilter(scope) : {}),
  };
  const [totalCount, unreadCount, readCount, leadCount] = await Promise.all([
    InAppNotification.countDocuments(baseFilter),
    InAppNotification.countDocuments({ ...baseFilter, is_read: { $ne: true } }),
    InAppNotification.countDocuments({ ...baseFilter, is_read: true }),
    InAppNotification.countDocuments({
      ...baseFilter,
      $or: [
        { type: "lead" },
        { type: "inquiry" },
        { title: { $regex: "inquiry|lead", $options: "i" } },
      ],
    }),
  ]);
  return { totalCount, unreadCount, readCount, leadCount };
}

async function getNotificationScope(request: NextRequest): Promise<NotificationScope> {
  const session = await getStaffSession(request);
  if (!session) {
    return { isSuperAdmin: false, scopedEmail: null, userEmail: null };
  }
  if (session.isSuperAdmin) {
    return { isSuperAdmin: true, scopedEmail: null, userEmail: session.email || null };
  }
  const hasIndiaOrDash =
    hasPermission(session.role, session.permissions, "complaints_india") ||
    hasPermission(session.role, session.permissions, "dashboard");
  const hasCountrySupport = hasPermission(
    session.role,
    session.permissions,
    "complaints_mongolia"
  );
  if (!hasIndiaOrDash && hasCountrySupport && session.email) {
    return { isSuperAdmin: false, scopedEmail: session.email, userEmail: session.email };
  }
  return { isSuperAdmin: false, scopedEmail: null, userEmail: session.email || null };
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const scope = await getNotificationScope(request);

    // Auto-sync inquiries ONLY for Admin / India Desk (never leak website leads to Country-only staff)
    if (!scope.scopedEmail) {
    try {
      const recentLeads = await StudentLead.find()
        .sort({ createdAt: -1 })
        .limit(30)
        .lean();

      for (const lead of recentLeads) {
        const leadIdStr = String(lead._id);
        const cleanPhone = lead.phone ? lead.phone.replace(/[^0-9]/g, "") : "";
        const queryOr: Record<string, unknown>[] = [
          { lead_id: leadIdStr },
          { title: `New Admission Inquiry: ${lead.fullName}` },
        ];
        if (cleanPhone.length >= 6) {
          queryOr.push({ message: { $regex: cleanPhone } });
        }

        const existing = await InAppNotification.findOne({ $or: queryOr });

        if (!existing) {
          const isB2B = (lead.notes || "").toLowerCase().includes("b2b");
          await InAppNotification.create({
            user_email: "all",
            type: "lead",
            title: isB2B
              ? `New B2B Partner Inquiry: ${lead.fullName}`
              : `New Admission Inquiry: ${lead.fullName}`,
            message: `${lead.fullName} (${lead.phone}${lead.email ? ` • ${lead.email}` : ""}${lead.city ? ` • ${lead.city}` : ""}) submitted an inquiry for MBBS in ${lead.targetCountry}.${lead.neetScore ? ` NEET: ${lead.neetScore}.` : ""}${lead.notes ? ` Details: ${lead.notes}` : ""}`,
            link: `/admin`,
            lead_id: leadIdStr,
            is_read: false,
            createdAt: (lead as { createdAt?: Date }).createdAt || new Date(),
          });
        }
      }
    } catch (syncErr) {
      console.warn("Notice: Inquiries sync notice:", syncErr);
    }
    }

    const { searchParams } = new URL(request.url);
    const filterType = searchParams.get("type");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: Record<string, any> = {
      is_deleted: { $ne: true },
      ...buildUserScopeFilter(scope),
    };
    if (filterType === "unread") {
      query.is_read = { $ne: true };
    } else if (filterType === "read") {
      query.is_read = true;
    } else if (filterType === "lead" || filterType === "inquiry") {
      query.$or = [
        { type: "lead" },
        { type: "inquiry" },
        { title: { $regex: "inquiry|lead", $options: "i" } },
      ];
    }

    const [notifications, counts] = await Promise.all([
      InAppNotification.find(query).sort({ createdAt: -1 }).limit(100).lean(),
      getNotificationCounts(scope),
    ]);

    return NextResponse.json(
      {
        success: true,
        notifications,
        ...counts,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Notification operation failed";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const scope = await getNotificationScope(request);
    const body = await request.json();

    if (body.action === "mark_all_read") {
      const result = await InAppNotification.updateMany(
        { ...ACTIVE_NOTIFICATION_FILTER, ...buildUserScopeFilter(scope), is_read: { $ne: true } },
        { $set: { is_read: true, read_at: new Date() } }
      );
      const counts = await getNotificationCounts(scope);
      return NextResponse.json({
        success: true,
        message: "All notifications marked as read",
        modifiedCount: result.modifiedCount ?? 0,
        ...counts,
      });
    }

    if (body.action === "mark_read" && body.id) {
      if (!mongoose.Types.ObjectId.isValid(String(body.id))) {
        return NextResponse.json({ success: false, error: "Invalid notification ID" }, { status: 400 });
      }
      const updated = await InAppNotification.findByIdAndUpdate(
        body.id,
        { $set: { is_read: true, read_at: new Date() } },
        { new: true }
      ).lean();
      if (!updated) {
        return NextResponse.json({ success: false, error: "Notification not found" }, { status: 404 });
      }
      const counts = await getNotificationCounts(scope);
      return NextResponse.json({
        success: true,
        message: "Notification marked as read",
        notification: updated,
        ...counts,
      });
    }

    if (body.action === "mark_read_by_ref") {
      const orFilters: Record<string, unknown>[] = [];
      if (typeof body.ref === "string" && body.ref.trim()) {
        const escapedRef = body.ref.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        orFilters.push(
          { title: { $regex: escapedRef, $options: "i" } },
          { message: { $regex: escapedRef, $options: "i" } },
          { link: { $regex: escapedRef, $options: "i" } }
        );
      }
      if (body.path === "/admin/university-fees") {
        orFilters.push(
          { type: { $in: ["payment_approval", "payment_approved"] } },
          { link: { $regex: "^/admin/university-fees", $options: "i" } },
          { title: { $regex: "University Fee|Fee Proof Submitted", $options: "i" } }
        );
      }

      if (orFilters.length === 0) {
        const counts = await getNotificationCounts(scope);
        return NextResponse.json({ success: true, modifiedCount: 0, ...counts });
      }

      const result = await InAppNotification.updateMany(
        {
          ...ACTIVE_NOTIFICATION_FILTER,
          is_read: { $ne: true },
          $or: orFilters,
        },
        { $set: { is_read: true, read_at: new Date() } }
      );
      const counts = await getNotificationCounts(scope);
      return NextResponse.json({
        success: true,
        message: "Matching notifications marked as read",
        modifiedCount: result.modifiedCount ?? 0,
        ...counts,
      });
    }

    if (body.action === "mark_unread" && body.id) {
      if (!mongoose.Types.ObjectId.isValid(String(body.id))) {
        return NextResponse.json({ success: false, error: "Invalid notification ID" }, { status: 400 });
      }
      const updated = await InAppNotification.findByIdAndUpdate(
        body.id,
        { $set: { is_read: false }, $unset: { read_at: "" } },
        { new: true }
      ).lean();
      if (!updated) {
        return NextResponse.json({ success: false, error: "Notification not found" }, { status: 404 });
      }
      const counts = await getNotificationCounts(scope);
      return NextResponse.json({
        success: true,
        message: "Notification marked as unread",
        notification: updated,
        ...counts,
      });
    }

    if (body.action === "sync_leads") {
      const recentLeads = await StudentLead.find()
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();

      let syncedCount = 0;
      for (const lead of recentLeads) {
        const leadIdStr = String(lead._id);
        const cleanPhone = lead.phone ? lead.phone.replace(/[^0-9]/g, "") : "";
        const queryOr: Record<string, unknown>[] = [
          { lead_id: leadIdStr },
          { title: `New Admission Inquiry: ${lead.fullName}` },
        ];
        if (cleanPhone.length >= 6) {
          queryOr.push({ message: { $regex: cleanPhone } });
        }

        const existing = await InAppNotification.findOne({ $or: queryOr });

        if (!existing) {
          const isB2B = (lead.notes || "").toLowerCase().includes("b2b");
          await InAppNotification.create({
            user_email: "all",
            type: "lead",
            title: isB2B
              ? `New B2B Partner Inquiry: ${lead.fullName}`
              : `New Admission Inquiry: ${lead.fullName}`,
            message: `${lead.fullName} (${lead.phone}${lead.email ? ` • ${lead.email}` : ""}${lead.city ? ` • ${lead.city}` : ""}) submitted an inquiry for MBBS in ${lead.targetCountry}.${lead.neetScore ? ` NEET: ${lead.neetScore}.` : ""}${lead.notes ? ` Details: ${lead.notes}` : ""}`,
            link: `/admin`,
            lead_id: leadIdStr,
            is_read: false,
            createdAt: (lead as { createdAt?: Date }).createdAt || new Date(),
          });
          syncedCount++;
        }
      }
      return NextResponse.json({ success: true, message: `Synced ${syncedCount} new inquiry notifications`, syncedCount });
    }

    const notification = await InAppNotification.create({
      title: body.title,
      message: body.message,
      type: body.type || "info",
      link: body.link || "",
      lead_id: body.lead_id || "",
      is_read: false,
    });

    return NextResponse.json({ success: true, notification }, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Notification operation failed";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await connectDB();
    const scope = await getNotificationScope(request);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const clearRead = searchParams.get("clearRead");
    const deleteAll = searchParams.get("deleteAll");

    let body: { ids?: string[]; action?: string; id?: string } | null = null;
    try {
      const rawText = await request.text();
      if (rawText.trim()) {
        body = JSON.parse(rawText);
      }
    } catch {
      body = null;
    }

    const now = new Date();

    if (deleteAll === "true" || body?.action === "delete_all") {
      const result = await InAppNotification.updateMany(
        { ...ACTIVE_NOTIFICATION_FILTER, ...buildUserScopeFilter(scope) },
        { $set: { is_deleted: true, deleted_at: now } }
      );
      const counts = await getNotificationCounts(scope);
      return NextResponse.json({
        success: true,
        message: "All notifications deleted successfully",
        deletedCount: result.modifiedCount ?? 0,
        ...counts,
      });
    }

    if (clearRead === "true") {
      const result = await InAppNotification.updateMany(
        { ...ACTIVE_NOTIFICATION_FILTER, ...buildUserScopeFilter(scope), is_read: true },
        { $set: { is_deleted: true, deleted_at: now } }
      );
      const counts = await getNotificationCounts(scope);
      return NextResponse.json({
        success: true,
        message: "Cleared all read notifications",
        deletedCount: result.modifiedCount ?? 0,
        ...counts,
      });
    }

    const rawIds = Array.isArray(body?.ids) ? body.ids : [];
    if (rawIds.length > 0) {
      const validIds = rawIds.filter((itemId) => mongoose.Types.ObjectId.isValid(String(itemId)));
      if (validIds.length === 0) {
        return NextResponse.json({ success: false, error: "No valid notification IDs provided" }, { status: 400 });
      }
      const result = await InAppNotification.updateMany(
        { _id: { $in: validIds }, ...ACTIVE_NOTIFICATION_FILTER },
        { $set: { is_deleted: true, deleted_at: now } }
      );
      const counts = await getNotificationCounts(scope);
      return NextResponse.json({
        success: true,
        message: `${result.modifiedCount ?? validIds.length} selected notification(s) deleted`,
        deletedCount: result.modifiedCount ?? 0,
        ...counts,
      });
    }

    const targetId = id || body?.id;
    if (!targetId) {
      return NextResponse.json({ success: false, error: "Notification ID is required" }, { status: 400 });
    }
    if (!mongoose.Types.ObjectId.isValid(String(targetId))) {
      return NextResponse.json({ success: false, error: "Invalid Notification ID" }, { status: 400 });
    }

    const deleted = await InAppNotification.findOneAndUpdate(
      { _id: targetId, ...ACTIVE_NOTIFICATION_FILTER },
      { $set: { is_deleted: true, deleted_at: now } },
      { new: true }
    ).lean();
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Notification not found" }, { status: 404 });
    }
    const counts = await getNotificationCounts(scope);
    return NextResponse.json({
      success: true,
      message: "Notification deleted successfully",
      ...counts,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Notification operation failed";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
