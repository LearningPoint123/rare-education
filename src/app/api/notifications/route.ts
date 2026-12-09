import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import InAppNotification from "@/models/InAppNotification";
import StudentLead from "@/models/StudentLead";

export const dynamic = "force-dynamic";

async function getNotificationCounts() {
  const [totalCount, unreadCount, readCount, leadCount] = await Promise.all([
    InAppNotification.countDocuments(),
    InAppNotification.countDocuments({ is_read: { $ne: true } }),
    InAppNotification.countDocuments({ is_read: true }),
    InAppNotification.countDocuments({
      $or: [
        { type: "lead" },
        { type: "inquiry" },
        { title: { $regex: "inquiry|lead", $options: "i" } },
      ],
    }),
  ]);
  return { totalCount, unreadCount, readCount, leadCount };
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    // Auto-sync inquiries: Ensure recent student leads have an in-app notification
    try {
      const recentLeads = await StudentLead.find()
        .sort({ createdAt: -1 })
        .limit(30)
        .lean();

      for (const lead of recentLeads) {
        const leadIdStr = String(lead._id);
        const cleanPhone = lead.phone ? lead.phone.replace(/[^0-9]/g, "") : "";
        const queryOr: any[] = [{ lead_id: leadIdStr }, { title: `New Admission Inquiry: ${lead.fullName}` }];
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
            createdAt: (lead as any).createdAt || new Date(),
          });
        }
      }
    } catch (syncErr) {
      console.warn("Notice: Inquiries sync notice:", syncErr);
    }

    const { searchParams } = new URL(request.url);
    const filterType = searchParams.get("type");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: Record<string, any> = {};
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
      getNotificationCounts(),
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
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();

    if (body.action === "mark_all_read") {
      const result = await InAppNotification.updateMany(
        { is_read: { $ne: true } },
        { $set: { is_read: true, read_at: new Date() } }
      );
      const counts = await getNotificationCounts();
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
      const counts = await getNotificationCounts();
      return NextResponse.json({
        success: true,
        message: "Notification marked as read",
        notification: updated,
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
      const counts = await getNotificationCounts();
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
        const queryOr: any[] = [{ lead_id: leadIdStr }, { title: `New Admission Inquiry: ${lead.fullName}` }];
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
            createdAt: (lead as any).createdAt || new Date(),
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
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const clearRead = searchParams.get("clearRead");

    if (clearRead === "true") {
      await InAppNotification.deleteMany({ is_read: true });
      const counts = await getNotificationCounts();
      return NextResponse.json({
        success: true,
        message: "Cleared all read notifications",
        ...counts,
      });
    }

    if (!id) {
      return NextResponse.json({ success: false, error: "Notification ID is required" }, { status: 400 });
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: "Invalid Notification ID" }, { status: 400 });
    }

    await InAppNotification.findByIdAndDelete(id);
    const counts = await getNotificationCounts();
    return NextResponse.json({
      success: true,
      message: "Notification deleted successfully",
      ...counts,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
