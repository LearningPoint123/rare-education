import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Attendance from "@/models/Attendance";
import ActivityLog from "@/models/ActivityLog";
import InAppNotification from "@/models/InAppNotification";
import {
  getAuthenticatedActor,
  calculateWorkHours,
  getClientIp,
  parseDateAndTime,
} from "@/lib/attendanceUtils";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await getAuthenticatedActor(request);
    if (!actor) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { id } = await context.params;
    const record = await Attendance.findById(id);
    if (!record) {
      return NextResponse.json({ success: false, error: "Attendance record not found" }, { status: 404 });
    }

    const body = await request.json();
    const clientIp = getClientIp(request);

    // Allow employee to cancel their own pending leave
    if (body.action === "cancel_leave") {
      if (String(record.userId) !== actor.id && !actor.isManager) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
      }
      if (record.leaveRequest?.approvalStatus !== "Pending" && !actor.isManager) {
        return NextResponse.json(
          { success: false, error: "Only pending leave requests can be cancelled." },
          { status: 400 }
        );
      }
      await Attendance.findByIdAndDelete(id);
      return NextResponse.json({ success: true, cancelled: true });
    }

    if (!actor.isManager) {
      return NextResponse.json(
        { success: false, error: "Manager permission required to modify attendance" },
        { status: 403 }
      );
    }

    // Approve / Reject Leave Request (Super Admin only)
    if (body.approvalDecision === "Approved" || body.approvalDecision === "Rejected") {
      if (!actor.isSuperAdmin) {
        return NextResponse.json(
          { success: false, error: "Only Super Admin can approve or reject leave requests." },
          { status: 403 }
        );
      }
      record.leaveRequest.approvalStatus = body.approvalDecision;
      record.leaveRequest.reviewedBy = actor.name;
      record.leaveRequest.reviewedAt = new Date();
      if (body.approvalDecision === "Approved") {
        if (record.leaveRequest.leaveType === "Work From Home") {
          record.status = "Present";
          record.workMode = "Remote / WFH";
        } else if (record.leaveRequest.leaveType === "Half-Day") {
          record.status = "Half-Day";
        } else {
          record.status = "On Leave";
          record.checkInTime = null;
          record.checkOutTime = null;
          record.workHours = 0;
        }
      } else {
        record.status = record.checkInTime ? "Present" : "Absent";
      }
      record.updatedByName = actor.name;
      await record.save();

      // Mark Super Admin's leave notification read and notify the employee
      try {
        await InAppNotification.updateMany(
          { type: "leave_request", lead_id: String(record._id), is_read: { $ne: true } },
          { $set: { is_read: true, read_at: new Date() } }
        );
        await InAppNotification.create({
          user_email: record.userEmail,
          type: body.approvalDecision === "Approved" ? "approved" : "rejected",
          title: `Leave Request ${body.approvalDecision} (${record.date})`,
          message: `Super Admin ${actor.name} has ${body.approvalDecision.toLowerCase()} your ${record.leaveRequest.leaveType || "Leave"} request for ${record.date}.`,
          link: "/admin/attendance",
          lead_id: String(record._id),
          is_read: false,
        });
      } catch {}

      try {
        await ActivityLog.create({
          user_name: actor.name,
          user_email: actor.email,
          action: `leave_${body.approvalDecision.toLowerCase()}`,
          module: "attendance",
          record_id: String(record._id),
          description: `${actor.name} ${body.approvalDecision.toLowerCase()} ${record.userName}'s leave request for ${record.date}`,
          ip_address: clientIp,
        });
      } catch {}

      return NextResponse.json({ success: true, record });
    }

    // General manager regularization / edit
    if (body.status) {
      record.status = body.status;
      record.isLate = body.status === "Late";
    }
    if (body.workMode) record.workMode = body.workMode;
    if (body.note !== undefined) record.note = String(body.note).trim();

    if (body.checkInTime !== undefined) {
      record.checkInTime = body.checkInTime ? parseDateAndTime(record.date, body.checkInTime) : null;
    }
    if (body.checkOutTime !== undefined) {
      record.checkOutTime = body.checkOutTime ? parseDateAndTime(record.date, body.checkOutTime) : null;
    }

    record.workHours =
      body.workHours !== undefined && body.workHours !== ""
        ? Number(body.workHours)
        : calculateWorkHours(record.checkInTime, record.checkOutTime);

    record.markedBy = "Admin";
    record.updatedByName = actor.name;
    await record.save();

    try {
      await ActivityLog.create({
        user_name: actor.name,
        user_email: actor.email,
        action: "attendance_updated",
        module: "attendance",
        record_id: String(record._id),
        description: `${actor.name} updated attendance for ${record.userName} (${record.date} -> ${record.status})`,
        ip_address: clientIp,
      });
    } catch {}

    return NextResponse.json({ success: true, record });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to update attendance";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await getAuthenticatedActor(request);
    if (!actor || !actor.isManager) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    await connectDB();
    const { id } = await context.params;
    const deleted = await Attendance.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Record not found" }, { status: 404 });
    }

    try {
      await ActivityLog.create({
        user_name: actor.name,
        user_email: actor.email,
        action: "attendance_deleted",
        module: "attendance",
        record_id: id,
        description: `${actor.name} removed attendance record for ${deleted.userName} (${deleted.date})`,
        ip_address: getClientIp(request),
      });
    } catch {}

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to delete attendance record";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
