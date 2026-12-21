import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import StudentComplaint, {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
  ComplaintPriority,
  ComplaintStatus,
} from "@/models/StudentComplaint";
import ComplaintStaff from "@/models/ComplaintStaff";
import ComplaintNotification from "@/models/ComplaintNotification";
import { requireComplaintAccess, toEmailLogEntry } from "@/lib/complaints/access";
import {
  sendMongoliaEmployeeAssignedEmail,
  sendStudentComplaintAcceptedEmail,
  sendStudentComplaintStatusUpdatedEmail,
} from "@/lib/email/complaintMailer";
import { getPermittedUniversities } from "@/lib/complaints/universityScope";
import { recordAuditLog } from "@/lib/audit";

function isAssignedToUser(
  complaint: { assignedTo?: { userId?: unknown } | null },
  userId: string
): boolean {
  if (!complaint.assignedTo?.userId) return false;
  return String(complaint.assignedTo.userId) === userId;
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const access = await requireComplaintAccess(req);
  if (access.error) return access.error;

  const { session, caps } = access;
  const { id } = await context.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { success: false, error: "Invalid complaint ID." },
      { status: 400 }
    );
  }

  try {
    await dbConnect();
    const complaint = await StudentComplaint.findById(id).lean();
    if (!complaint) {
      return NextResponse.json(
        { success: false, error: "Complaint not found." },
        { status: 404 }
      );
    }

    if (!caps.canViewAll && !isAssignedToUser(complaint, session.userId)) {
      return NextResponse.json(
        {
          success: false,
          error: "Forbidden. This complaint is not assigned to you.",
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      viewerRole: caps.viewerRole,
      capabilities: caps,
      complaint,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load complaint";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const access = await requireComplaintAccess(req);
  if (access.error) return access.error;

  const { session, caps } = access;
  const { id } = await context.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { success: false, error: "Invalid complaint ID." },
      { status: 400 }
    );
  }

  try {
    await dbConnect();
    const complaint = await StudentComplaint.findById(id);
    if (!complaint) {
      return NextResponse.json(
        { success: false, error: "Complaint not found." },
        { status: 404 }
      );
    }

    if (!caps.canViewAll && !isAssignedToUser(complaint, session.userId)) {
      return NextResponse.json(
        {
          success: false,
          error: "Forbidden. You cannot update complaints not assigned to you.",
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const action = typeof body.action === "string" ? body.action.trim() : "";

    // ---------------------------------------------------------
    // ACTION 1: India Support assigns (or reassigns) to Mongolia Employee
    // ---------------------------------------------------------
    if (action === "assign") {
      if (!caps.canAssign) {
        return NextResponse.json(
          {
            success: false,
            error: "Forbidden. Only India Support Employees or Super Admin can assign complaints.",
          },
          { status: 403 }
        );
      }

      if (complaint.status === "Resolved") {
        return NextResponse.json(
          { success: false, error: "Resolved complaints cannot be reassigned." },
          { status: 400 }
        );
      }

      const employeeId = typeof body.employeeId === "string" ? body.employeeId.trim() : "";
      const note = typeof body.note === "string" ? body.note.trim() : "";

      if (!employeeId || !mongoose.Types.ObjectId.isValid(employeeId)) {
        return NextResponse.json(
          { success: false, error: "Please select a valid Mongolia Employee." },
          { status: 400 }
        );
      }

      const assignee = await ComplaintStaff.findOne({
        _id: employeeId,
        teamType: "overseas",
        isActive: { $ne: false },
      })
        .select("_id name email phone assignedCountry permittedUniversities")
        .lean();

      if (!assignee) {
        return NextResponse.json(
          { success: false, error: "Selected Country/University employee was not found or is inactive." },
          { status: 404 }
        );
      }

      const assigneeUnis = getPermittedUniversities(assignee);
      const now = new Date();
      complaint.assignedTo = {
        userId: new mongoose.Types.ObjectId(String(assignee._id)),
        name: assignee.name,
        email: assignee.email,
        phone: assignee.phone || "",
        assignedCountry: assignee.assignedCountry || "",
        assignedUniversity: assigneeUnis[0] || complaint.studentUniversity || "",
        assignedAt: now,
        assignedById: new mongoose.Types.ObjectId(session.userId),
        assignedByName: session.name,
      };
      complaint.status = "Assigned";
      complaint.acceptedAt = null;

      complaint.updates.push({
        status: "Assigned",
        note:
          note ||
          `Assigned complaint to Mongolia Employee: ${assignee.name} (${assignee.email}).`,
        actionType: "assigned",
        updatedById: new mongoose.Types.ObjectId(session.userId),
        updatedByName: session.name,
        updatedByEmail: session.email,
        updatedByRole: session.isSuperAdmin ? "Super Admin" : "India Support",
        createdAt: now,
      });

      // Automatic Email #2: Mongolia Employee - New Complaint Assigned
      const emailRes = await sendMongoliaEmployeeAssignedEmail({
        complaintId: complaint.complaintId,
        complaintMongoId: String(complaint._id),
        studentName: complaint.studentName,
        studentEmail: complaint.studentEmail,
        studentPhone: complaint.studentPhone,
        subject: complaint.subject,
        category: complaint.category,
        description: complaint.description,
        registeredAt: complaint.createdAt || now,
        employeeName: assignee.name,
        employeeEmail: assignee.email,
        assignedByName: session.name,
      });

      complaint.emailLogs.push(
        toEmailLogEntry("employee_assigned", assignee.email, emailRes)
      );
      await complaint.save();

      try {
        await ComplaintNotification.create({
          recipientEmail: assignee.email.toLowerCase(),
          recipientRole: "overseas_staff",
          complaintMongoId: complaint._id,
          complaintId: complaint.complaintId,
          studentName: complaint.studentName,
          studentUniversity: complaint.studentUniversity || "",
          eventType: "assigned",
          title: `New Complaint Assigned: ${complaint.complaintId}`,
          message: `${complaint.studentName} (${complaint.studentUniversity || "Student"}) — ${complaint.subject}`,
          link: `/admin/complaints/${complaint._id}`,
        });
      } catch {
        // Non-blocking
      }

      await recordAuditLog({
        req,
        actorName: session.name,
        actorEmail: session.email,
        action: "assigned",
        module: "student_complaints",
        recordId: String(complaint._id),
        description: `Assigned complaint ${complaint.complaintId} to ${assignee.name} (${assignee.email}).`,
      });

      return NextResponse.json({
        success: true,
        message: `Complaint assigned to ${assignee.name}.`,
        complaint,
        emailNotification: emailRes,
      });
    }

    // ---------------------------------------------------------
    // ACTION 2: Mongolia Employee accepts assigned complaint
    // ---------------------------------------------------------
    if (action === "accept") {
      const assignedMatch = isAssignedToUser(complaint, session.userId);
      if (!session.isSuperAdmin && !(caps.canHandleAssigned && assignedMatch)) {
        return NextResponse.json(
          {
            success: false,
            error: "Forbidden. Only the assigned Mongolia Employee can accept this complaint.",
          },
          { status: 403 }
        );
      }

      if (!complaint.assignedTo?.userId) {
        return NextResponse.json(
          { success: false, error: "Complaint must be assigned before acceptance." },
          { status: 400 }
        );
      }

      if (complaint.status !== "Assigned") {
        return NextResponse.json(
          {
            success: false,
            error: `Complaint cannot be accepted from current status "${complaint.status}".`,
          },
          { status: 400 }
        );
      }

      const now = new Date();
      const note = typeof body.note === "string" ? body.note.trim() : "";

      complaint.status = "Accepted";
      complaint.acceptedAt = now;
      complaint.updates.push({
        status: "Accepted",
        note:
          note ||
          `Complaint accepted by Mongolia Employee (${session.name}). Action initiated.`,
        actionType: "accepted",
        updatedById: new mongoose.Types.ObjectId(session.userId),
        updatedByName: session.name,
        updatedByEmail: session.email,
        updatedByRole: session.isSuperAdmin ? "Super Admin" : "Mongolia Team",
        createdAt: now,
      });

      // Automatic Email #3: Student - Complaint Received & Accepted by Mongolia Employee
      const emailRes = await sendStudentComplaintAcceptedEmail({
        complaintId: complaint.complaintId,
        studentName: complaint.studentName,
        studentEmail: complaint.studentEmail,
        studentPhone: complaint.studentPhone,
        subject: complaint.subject,
        category: complaint.category,
        description: complaint.description,
        registeredAt: complaint.createdAt || now,
        acceptedByName: complaint.assignedTo.name || session.name,
        acceptedByPhone: complaint.assignedTo.phone || "",
        acceptedAt: now,
      });

      complaint.emailLogs.push(
        toEmailLogEntry("student_accepted", complaint.studentEmail, emailRes)
      );
      await complaint.save();

      try {
        await ComplaintNotification.create({
          recipientEmail: (complaint.registeredBy?.email || "india_desk").toLowerCase(),
          recipientRole: "india_desk",
          complaintMongoId: complaint._id,
          complaintId: complaint.complaintId,
          studentName: complaint.studentName,
          studentUniversity: complaint.studentUniversity || "",
          eventType: "accepted",
          title: `${complaint.complaintId} Accepted by ${session.name}`,
          message: `${complaint.studentName} (${complaint.studentUniversity || "Student"}) — Action started by ${session.name}`,
          link: `/admin/complaints/${complaint._id}`,
        });
      } catch {
        // Non-blocking
      }

      await recordAuditLog({
        req,
        actorName: session.name,
        actorEmail: session.email,
        action: "accepted",
        module: "student_complaints",
        recordId: String(complaint._id),
        description: `Mongolia team accepted complaint ${complaint.complaintId}.`,
      });

      return NextResponse.json({
        success: true,
        message: "Complaint accepted and confirmation sent to student.",
        complaint,
        emailNotification: emailRes,
      });
    }

    // ---------------------------------------------------------
    // ACTION 3: Mongolia Employee updates contact / progress / resolution
    // ---------------------------------------------------------
    if (action === "update_status") {
      const assignedMatch = isAssignedToUser(complaint, session.userId);
      if (!session.isSuperAdmin && !(caps.canHandleAssigned && assignedMatch)) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Forbidden. Only the assigned Mongolia Employee can update progress or resolve this complaint.",
          },
          { status: 403 }
        );
      }

      if (complaint.status === "New" || complaint.status === "Assigned") {
        return NextResponse.json(
          {
            success: false,
            error: "Please accept the assigned complaint first before posting progress updates.",
          },
          { status: 400 }
        );
      }

      const nextStatus = typeof body.status === "string" ? body.status.trim() : "";
      const note = typeof body.note === "string" ? body.note.trim() : "";

      const allowedProgressStatuses: ComplaintStatus[] = [
        "Contacted",
        "In Progress",
        "Resolved",
      ];

      if (
        !(COMPLAINT_STATUSES as readonly string[]).includes(nextStatus) ||
        !allowedProgressStatuses.includes(nextStatus as ComplaintStatus)
      ) {
        return NextResponse.json(
          {
            success: false,
            error: "Status must be Contacted, In Progress, or Resolved.",
          },
          { status: 400 }
        );
      }

      if (!note || note.length < 4) {
        return NextResponse.json(
          {
            success: false,
            error: "Please provide a clear progress update note (at least 4 characters).",
          },
          { status: 400 }
        );
      }

      const now = new Date();
      const typedStatus = nextStatus as ComplaintStatus;
      complaint.status = typedStatus;

      if (typedStatus === "Contacted" && !complaint.contactedAt) {
        complaint.contactedAt = now;
      }
      if (typedStatus === "Resolved") {
        complaint.resolvedAt = now;
        complaint.resolutionSummary = note;
      }

      const actionType =
        typedStatus === "Contacted"
          ? "contacted"
          : typedStatus === "Resolved"
          ? "resolved"
          : "progress";

      complaint.updates.push({
        status: typedStatus,
        note,
        actionType,
        updatedById: new mongoose.Types.ObjectId(session.userId),
        updatedByName: session.name,
        updatedByEmail: session.email,
        updatedByRole: session.isSuperAdmin ? "Super Admin" : "Mongolia Team",
        createdAt: now,
      });

      // Automatic Email #4: Student - Status / Progress / Resolution Update (University Portal)
      const emailRes = await sendStudentComplaintStatusUpdatedEmail({
        complaintId: complaint.complaintId,
        studentName: complaint.studentName,
        studentEmail: complaint.studentEmail,
        studentPhone: complaint.studentPhone,
        subject: complaint.subject,
        category: complaint.category,
        description: complaint.description,
        registeredAt: complaint.createdAt || now,
        newStatus: typedStatus as "Contacted" | "In Progress" | "Resolved",
        updateNote: note,
        updatedByName: complaint.assignedTo?.name || session.name,
        updatedByPhone: complaint.assignedTo?.phone || session.phone || "",
        updatedAt: now,
        universityName:
          complaint.studentUniversity || complaint.assignedTo?.assignedUniversity || "",
      });

      complaint.emailLogs.push(
        toEmailLogEntry("student_status_updated", complaint.studentEmail, emailRes)
      );
      await complaint.save();

      try {
        const notifEventType =
          typedStatus === "Contacted"
            ? ("contacted" as const)
            : typedStatus === "Resolved"
            ? ("resolved" as const)
            : ("in_progress" as const);
        await ComplaintNotification.create({
          recipientEmail: (complaint.registeredBy?.email || "india_desk").toLowerCase(),
          recipientRole: "india_desk",
          complaintMongoId: complaint._id,
          complaintId: complaint.complaintId,
          studentName: complaint.studentName,
          studentUniversity: complaint.studentUniversity || "",
          eventType: notifEventType,
          title: `${complaint.complaintId} Marked ${typedStatus}`,
          message: `${session.name}: ${note.slice(0, 140)}`,
          link: `/admin/complaints/${complaint._id}`,
        });
      } catch {
        // Non-blocking
      }

      await recordAuditLog({
        req,
        actorName: session.name,
        actorEmail: session.email,
        action: typedStatus === "Resolved" ? "resolved" : "updated",
        module: "student_complaints",
        recordId: String(complaint._id),
        description: `Updated complaint ${complaint.complaintId} to "${typedStatus}": ${note.slice(0, 120)}`,
      });

      return NextResponse.json({
        success: true,
        message: `Complaint updated to "${typedStatus}".`,
        complaint,
        emailNotification: emailRes,
      });
    }

    // ---------------------------------------------------------
    // ACTION 4: India Support edits complaint details
    // ---------------------------------------------------------
    if (action === "edit") {
      if (!caps.canRegister) {
        return NextResponse.json(
          {
            success: false,
            error: "Forbidden. Only India Support Employees or Super Admin can edit complaint details.",
          },
          { status: 403 }
        );
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const nextName = typeof body.studentName === "string" ? body.studentName.trim() : "";
      const nextEmail =
        typeof body.studentEmail === "string" ? body.studentEmail.trim().toLowerCase() : "";
      const nextPhone = typeof body.studentPhone === "string" ? body.studentPhone.trim() : "";
      const nextUniversity =
        typeof body.studentUniversity === "string" ? body.studentUniversity.trim() : "";
      const nextCountry =
        typeof body.studentCountry === "string" ? body.studentCountry.trim() : "";
      const rawCategory =
        typeof body.category === "string" ? body.category.trim() : complaint.category;
      const nextCategory = (COMPLAINT_CATEGORIES as readonly string[]).includes(rawCategory)
        ? rawCategory
        : rawCategory || complaint.category;
      const rawPriority =
        typeof body.priority === "string" ? body.priority.trim() : complaint.priority;
      const nextPriority: ComplaintPriority = (
        COMPLAINT_PRIORITIES as readonly string[]
      ).includes(rawPriority)
        ? (rawPriority as ComplaintPriority)
        : complaint.priority;
      const nextSubject = typeof body.subject === "string" ? body.subject.trim() : "";
      const nextDescription =
        typeof body.description === "string" ? body.description.trim() : "";
      const editReason = typeof body.editNote === "string" ? body.editNote.trim() : "";

      if (!nextName || nextName.length < 2) {
        return NextResponse.json(
          { success: false, error: "Student Name is required." },
          { status: 400 }
        );
      }
      if (!nextEmail || !emailRegex.test(nextEmail)) {
        return NextResponse.json(
          { success: false, error: "A valid Student Email is required." },
          { status: 400 }
        );
      }
      if (!nextPhone || nextPhone.length < 6) {
        return NextResponse.json(
          { success: false, error: "Student Contact Number is required." },
          { status: 400 }
        );
      }
      if (!nextSubject || nextSubject.length < 3) {
        return NextResponse.json(
          { success: false, error: "Complaint Subject must be at least 3 characters." },
          { status: 400 }
        );
      }
      if (!nextDescription || nextDescription.length < 10) {
        return NextResponse.json(
          { success: false, error: "Complaint Description must be at least 10 characters." },
          { status: 400 }
        );
      }

      const changedFields: string[] = [];
      if (complaint.studentName !== nextName) changedFields.push("Student Name");
      if (complaint.studentEmail !== nextEmail) changedFields.push("Student Email");
      if (complaint.studentPhone !== nextPhone) changedFields.push("Contact Number");
      if ((complaint.studentUniversity || "") !== nextUniversity) changedFields.push("University");
      if ((complaint.studentCountry || "") !== nextCountry && nextCountry) {
        changedFields.push("Country");
      }
      if (complaint.category !== nextCategory) changedFields.push("Category");
      if (complaint.priority !== nextPriority) changedFields.push("Priority");
      if (complaint.subject !== nextSubject) changedFields.push("Subject");
      if (complaint.description !== nextDescription) changedFields.push("Description");

      if (changedFields.length === 0) {
        return NextResponse.json({
          success: true,
          message: "No changes detected.",
          complaint,
        });
      }

      complaint.studentName = nextName;
      complaint.studentEmail = nextEmail;
      complaint.studentPhone = nextPhone;
      complaint.studentUniversity = nextUniversity;
      if (nextCountry) complaint.studentCountry = nextCountry;
      complaint.category = nextCategory;
      complaint.priority = nextPriority;
      complaint.subject = nextSubject;
      complaint.description = nextDescription;

      const now = new Date();
      complaint.updates.push({
        status: complaint.status,
        note: `Complaint details edited (${changedFields.join(", ")})${
          editReason ? ` — ${editReason}` : ""
        }.`,
        actionType: "progress",
        updatedById: new mongoose.Types.ObjectId(session.userId),
        updatedByName: session.name,
        updatedByEmail: session.email,
        updatedByRole: session.isSuperAdmin ? "Super Admin" : "India Support",
        createdAt: now,
      });

      await complaint.save();

      await recordAuditLog({
        req,
        actorName: session.name,
        actorEmail: session.email,
        action: "edited",
        module: "student_complaints",
        recordId: String(complaint._id),
        description: `Edited complaint ${complaint.complaintId} fields: ${changedFields.join(", ")}`,
      });

      return NextResponse.json({
        success: true,
        message: `Complaint ${complaint.complaintId} updated successfully.`,
        complaint,
      });
    }

    return NextResponse.json(
      { success: false, error: "Unsupported complaint action." },
      { status: 400 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update complaint";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const access = await requireComplaintAccess(req);
    if (access.error) return access.error;

    const { session } = access;
    if (!session.isSuperAdmin) {
      return NextResponse.json(
        { success: false, error: "Only Super Admin can delete complaints." },
        { status: 403 }
      );
    }

    await dbConnect();
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid complaint ID." },
        { status: 400 }
      );
    }

    const deleted = await StudentComplaint.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Complaint not found." },
        { status: 404 }
      );
    }

    await ComplaintNotification.deleteMany({ complaintMongoId: deleted._id });

    await recordAuditLog({
      req,
      actorName: session.name,
      actorEmail: session.email,
      action: "deleted",
      module: "student_complaints",
      recordId: String(deleted._id),
      description: `Deleted complaint ${deleted.complaintId} (${deleted.studentName})`,
    });

    return NextResponse.json({
      success: true,
      message: `Complaint ${deleted.complaintId} deleted successfully.`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete complaint";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
