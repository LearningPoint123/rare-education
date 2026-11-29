import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import InAppNotification from "@/models/InAppNotification";
import StudentLead from "@/models/StudentLead";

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
      query.is_read = false;
    } else if (filterType === "lead" || filterType === "inquiry") {
      query.$or = [
        { type: "lead" },
        { type: "inquiry" },
        { title: { $regex: "inquiry|lead", $options: "i" } },
      ];
    }

    const notifications = await InAppNotification.find(query)
      .sort({ createdAt: -1 })
      .limit(100);

    const totalCount = await InAppNotification.countDocuments();
    const unreadCount = await InAppNotification.countDocuments({ is_read: false });
    const leadCount = await InAppNotification.countDocuments({
      $or: [
        { type: "lead" },
        { type: "inquiry" },
        { title: { $regex: "inquiry|lead", $options: "i" } },
      ],
    });

    return NextResponse.json({
      success: true,
      notifications,
      unreadCount,
      totalCount,
      leadCount,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();

    if (body.action === "mark_all_read") {
      await InAppNotification.updateMany({ is_read: false }, { is_read: true, read_at: new Date() });
      return NextResponse.json({ success: true, message: "All notifications marked as read" });
    }

    if (body.action === "mark_read" && body.id) {
      await InAppNotification.findByIdAndUpdate(body.id, { is_read: true, read_at: new Date() });
      return NextResponse.json({ success: true, message: "Notification marked as read" });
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
      return NextResponse.json({ success: true, message: "Cleared all read notifications" });
    }

    if (!id) {
      return NextResponse.json({ error: "Notification ID is required" }, { status: 400 });
    }

    await InAppNotification.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Notification deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
