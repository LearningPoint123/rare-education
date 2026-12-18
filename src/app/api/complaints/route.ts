import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import StudentComplaint, {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
  ComplaintPriority,
} from "@/models/StudentComplaint";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import ComplaintStaff from "@/models/ComplaintStaff";
import ComplaintNotification from "@/models/ComplaintNotification";
import { requireComplaintAccess, toEmailLogEntry } from "@/lib/complaints/access";
import {
  sendMongoliaEmployeeAssignedEmail,
  sendStudentComplaintRegisteredEmail,
} from "@/lib/email/complaintMailer";
import { getPermittedUniversities } from "@/lib/complaints/universityScope";
import { recordAuditLog } from "@/lib/audit";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function generateNextComplaintId(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `CMP-${year}-`;
  const latest = await StudentComplaint.findOne({
    complaintId: { $regex: `^${prefix}\\d+$` },
  })
    .sort({ complaintId: -1 })
    .select("complaintId")
    .lean();

  let nextNum = 1;
  if (latest?.complaintId) {
    const parts = latest.complaintId.split("-");
    const parsed = Number(parts[parts.length - 1]);
    if (Number.isFinite(parsed) && parsed >= 1) {
      nextNum = parsed + 1;
    }
  }
  return `${prefix}${String(nextNum).padStart(4, "0")}`;
}

export async function GET(req: NextRequest) {
  const access = await requireComplaintAccess(req);
  if (access.error) return access.error;

  const { session, caps } = access;

  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const statusParam = (searchParams.get("status") || "All").trim();
    const search = (searchParams.get("search") || "").trim();
    const assignedToParam = (searchParams.get("assignedTo") || "").trim();
    const viewParam = (searchParams.get("view") || "").trim();

    const scopeQuery: Record<string, unknown> = {};

    // Strict isolation: Outside Country/University-only employees can ONLY see complaints assigned to them
    if (!caps.canViewAll || viewParam === "my_assigned") {
      scopeQuery["assignedTo.userId"] = new mongoose.Types.ObjectId(session.userId);
    } else if (assignedToParam && assignedToParam !== "All") {
      if (assignedToParam === "Unassigned") {
        scopeQuery.assignedTo = null;
      } else if (mongoose.Types.ObjectId.isValid(assignedToParam)) {
        scopeQuery["assignedTo.userId"] = new mongoose.Types.ObjectId(assignedToParam);
      }
    }

    const listQuery: Record<string, unknown> = { ...scopeQuery };
    if (
      statusParam !== "All" &&
      (COMPLAINT_STATUSES as readonly string[]).includes(statusParam)
    ) {
      listQuery.status = statusParam;
    }

    const searchOrClause = search
      ? [
          { complaintId: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
          { studentName: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
          { studentEmail: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
          { studentPhone: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
          { subject: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
          { "assignedTo.name": { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
        ]
      : null;

    if (searchOrClause) {
      if (listQuery.$or) {
        listQuery.$and = [{ $or: listQuery.$or }, { $or: searchOrClause }];
        delete listQuery.$or;
      } else {
        listQuery.$or = searchOrClause;
      }
    }

    const [complaints, groupedCounts] = await Promise.all([
      StudentComplaint.find(listQuery).sort({ updatedAt: -1, createdAt: -1 }).lean(),
      StudentComplaint.aggregate([
        { $match: scopeQuery },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
    ]);

    const countByStatus = new Map<string, number>();
    let total = 0;
    for (const row of groupedCounts) {
      const cnt = Number(row.count || 0);
      countByStatus.set(String(row._id), cnt);
      total += cnt;
    }

    const newCount = countByStatus.get("New") || 0;
    const assignedCount = countByStatus.get("Assigned") || 0;
    const acceptedCount = countByStatus.get("Accepted") || 0;
    const contactedCount = countByStatus.get("Contacted") || 0;
    const inProgressOnlyCount = countByStatus.get("In Progress") || 0;
    const resolvedCount = countByStatus.get("Resolved") || 0;

    return NextResponse.json({
      success: true,
      currentUserId: session.userId,
      viewerRole: caps.viewerRole,
      capabilities: caps,
      metrics: {
        total,
        newCount,
        assignedCount,
        acceptedCount,
        contactedCount,
        inProgressCount: contactedCount + inProgressOnlyCount,
        inProgressOnlyCount,
        resolvedCount,
      },
      complaints,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch complaints";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const access = await requireComplaintAccess(req);
  if (access.error) return access.error;

  const { session, caps } = access;

  if (!caps.canRegister) {
    return NextResponse.json(
      {
        success: false,
        error: "Forbidden. Only India Support Employees or Super Admin can register complaints.",
      },
      { status: 403 }
    );
  }

  try {
    await dbConnect();
    const body = await req.json();

    const studentIdInput = typeof body.studentId === "string" ? body.studentId.trim() : "";
    let studentName = typeof body.studentName === "string" ? body.studentName.trim() : "";
    let studentEmail = typeof body.studentEmail === "string" ? body.studentEmail.trim().toLowerCase() : "";
    let studentPhone = typeof body.studentPhone === "string" ? body.studentPhone.trim() : "";
    let studentCountry = typeof body.studentCountry === "string" ? body.studentCountry.trim() : "Mongolia";
    let studentUniversity = typeof body.studentUniversity === "string" ? body.studentUniversity.trim() : "";
    let studentCode = typeof body.studentCode === "string" ? body.studentCode.trim() : "";

    let linkedStudentObjectId: mongoose.Types.ObjectId | null = null;
    if (studentIdInput && mongoose.Types.ObjectId.isValid(studentIdInput)) {
      const studentDoc = await StudentPortalAccount.findById(studentIdInput)
        .select("_id studentCode admissionRefNo fullName email phone whatsapp country university")
        .lean();
      if (studentDoc) {
        linkedStudentObjectId = new mongoose.Types.ObjectId(String(studentDoc._id));
        if (!studentName) studentName = studentDoc.fullName || "";
        if (!studentEmail) studentEmail = (studentDoc.email || "").toLowerCase();
        if (!studentPhone) studentPhone = studentDoc.phone || studentDoc.whatsapp || "";
        if (!studentCountry) studentCountry = studentDoc.country || "Mongolia";
        if (!studentUniversity) studentUniversity = studentDoc.university || "";
        if (!studentCode) studentCode = studentDoc.studentCode || studentDoc.admissionRefNo || "";
      }
    }

    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const rawCategory = typeof body.category === "string" ? body.category.trim() : "General Support";
    const category = (COMPLAINT_CATEGORIES as readonly string[]).includes(rawCategory)
      ? rawCategory
      : rawCategory || "General Support";
    const rawPriority = typeof body.priority === "string" ? body.priority.trim() : "Medium";
    const priority: ComplaintPriority = (COMPLAINT_PRIORITIES as readonly string[]).includes(rawPriority)
      ? (rawPriority as ComplaintPriority)
      : "Medium";

    const assignToEmployeeId =
      typeof body.assignToEmployeeId === "string" ? body.assignToEmployeeId.trim() : "";

    if (!studentName || studentName.length < 2) {
      return NextResponse.json(
        { success: false, error: "Student Name is required." },
        { status: 400 }
      );
    }
    if (!studentEmail || !EMAIL_REGEX.test(studentEmail)) {
      return NextResponse.json(
        { success: false, error: "A valid Student Email address is required for notification." },
        { status: 400 }
      );
    }
    if (!studentPhone || studentPhone.length < 6) {
      return NextResponse.json(
        { success: false, error: "Student Contact Number is required." },
        { status: 400 }
      );
    }
    if (!subject || subject.length < 3) {
      return NextResponse.json(
        { success: false, error: "Complaint Subject is required (at least 3 characters)." },
        { status: 400 }
      );
    }
    if (!description || description.length < 10) {
      return NextResponse.json(
        { success: false, error: "Complaint Description is required (at least 10 characters)." },
        { status: 400 }
      );
    }

    let assigneeDoc: {
      _id: mongoose.Types.ObjectId;
      name: string;
      email: string;
      phone?: string;
      assignedCountry?: string;
      assignedUniversity?: string;
    } | null = null;

    const registererPhone = session.phone || "";

    if (assignToEmployeeId) {
      if (!mongoose.Types.ObjectId.isValid(assignToEmployeeId)) {
        return NextResponse.json(
          { success: false, error: "Invalid Country/University Employee ID." },
          { status: 400 }
        );
      }
      const foundEmp = await ComplaintStaff.findOne({
        _id: assignToEmployeeId,
        teamType: "overseas",
        isActive: { $ne: false },
      })
        .select("_id name email phone assignedCountry permittedUniversities")
        .lean();

      if (!foundEmp) {
        return NextResponse.json(
          { success: false, error: "Selected Country/University Employee was not found or is inactive." },
          { status: 404 }
        );
      }

      const empUnis = getPermittedUniversities(foundEmp);
      assigneeDoc = {
        _id: new mongoose.Types.ObjectId(String(foundEmp._id)),
        name: foundEmp.name,
        email: foundEmp.email,
        phone: foundEmp.phone || "",
        assignedCountry: foundEmp.assignedCountry || studentCountry || "",
        assignedUniversity: empUnis[0] || studentUniversity || "",
      };
    }

    const now = new Date();
    const actorRoleLabel = session.isSuperAdmin ? "Super Admin" : "India Support";
    const initialUpdates: Array<Record<string, unknown>> = [
      {
        status: "New",
        note: `Complaint registered via India Support Desk (WhatsApp call intake). Subject: ${subject}`,
        actionType: "registered",
        updatedById: new mongoose.Types.ObjectId(session.userId),
        updatedByName: session.name,
        updatedByEmail: session.email,
        updatedByRole: actorRoleLabel,
        createdAt: now,
      },
    ];

    if (assigneeDoc) {
      initialUpdates.push({
        status: "Assigned",
        note: `Complaint assigned to Mongolia Support Employee: ${assigneeDoc.name} (${assigneeDoc.email}).`,
        actionType: "assigned",
        updatedById: new mongoose.Types.ObjectId(session.userId),
        updatedByName: session.name,
        updatedByEmail: session.email,
        updatedByRole: actorRoleLabel,
        createdAt: new Date(now.getTime() + 100),
      });
    }

    let createdComplaint = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const complaintId = await generateNextComplaintId();
      try {
        createdComplaint = await StudentComplaint.create({
          complaintId,
          studentId: linkedStudentObjectId,
          studentCode,
          studentName,
          studentEmail,
          studentPhone,
          studentCountry: studentCountry || "Mongolia",
          studentUniversity,
          category,
          priority,
          subject,
          description,
          status: assigneeDoc ? "Assigned" : "New",
          registeredBy: {
            userId: new mongoose.Types.ObjectId(session.userId),
            name: session.name,
            email: session.email,
            phone: registererPhone,
          },
          assignedTo: assigneeDoc
            ? {
                userId: assigneeDoc._id,
                name: assigneeDoc.name,
                email: assigneeDoc.email,
                phone: assigneeDoc.phone || "",
                assignedCountry: assigneeDoc.assignedCountry || "Mongolia",
                assignedUniversity: assigneeDoc.assignedUniversity || "",
                assignedAt: now,
                assignedById: new mongoose.Types.ObjectId(session.userId),
                assignedByName: session.name,
              }
            : null,
          updates: initialUpdates,
          emailLogs: [],
        });
        break;
      } catch (err: unknown) {
        const mongoErr = err as { code?: number };
        if (mongoErr?.code === 11000 && attempt < 4) {
          continue;
        }
        throw err;
      }
    }

    if (!createdComplaint) {
      throw new Error("Could not generate a unique Complaint ID. Please try again.");
    }

    // Automatic Email #1: Student - Complaint Successfully Registered
    const studentEmailResult = await sendStudentComplaintRegisteredEmail({
      complaintId: createdComplaint.complaintId,
      studentName,
      studentEmail,
      studentPhone,
      subject,
      category,
      description,
      registeredAt: createdComplaint.createdAt || now,
    });

    const emailLogs = [
      toEmailLogEntry("student_registered", studentEmail, studentEmailResult),
    ];

    // Automatic Email #2 (if assigned right at registration): Mongolia Employee - Assigned
    let employeeEmailResult = null;
    if (assigneeDoc) {
      employeeEmailResult = await sendMongoliaEmployeeAssignedEmail({
        complaintId: createdComplaint.complaintId,
        complaintMongoId: String(createdComplaint._id),
        studentName,
        studentEmail,
        studentPhone,
        subject,
        category,
        description,
        registeredAt: createdComplaint.createdAt || now,
        employeeName: assigneeDoc.name,
        employeeEmail: assigneeDoc.email,
        assignedByName: session.name,
      });
      emailLogs.push(
        toEmailLogEntry("employee_assigned", assigneeDoc.email, employeeEmailResult)
      );
    }

    createdComplaint.emailLogs.push(...emailLogs);
    await createdComplaint.save();

    try {
      await ComplaintNotification.create({
        recipientEmail: assigneeDoc ? assigneeDoc.email.toLowerCase() : "india_desk",
        recipientRole: assigneeDoc ? "overseas_staff" : "india_desk",
        complaintMongoId: createdComplaint._id,
        complaintId: createdComplaint.complaintId,
        studentName,
        studentUniversity: studentUniversity || "",
        eventType: assigneeDoc ? "assigned" : "registered",
        title: assigneeDoc
          ? `Complaint ${createdComplaint.complaintId} Assigned (${studentUniversity || "Student"})`
          : `New Student Complaint ${createdComplaint.complaintId}`,
        message: `${studentName} (${studentPhone}) — ${subject}`,
        link: `/admin/complaints/${createdComplaint._id}`,
      });
    } catch {
      // Non-blocking notification
    }

    await recordAuditLog({
      req,
      actorName: session.name,
      actorEmail: session.email,
      action: "created",
      module: "student_complaints",
      recordId: String(createdComplaint._id),
      description: `Registered complaint ${createdComplaint.complaintId} for ${studentName}${
        assigneeDoc ? ` and assigned to ${assigneeDoc.name}` : ""
      }.`,
    });

    return NextResponse.json(
      {
        success: true,
        message: `Complaint ${createdComplaint.complaintId} registered successfully.`,
        complaint: createdComplaint,
        emailNotifications: {
          studentRegistered: studentEmailResult,
          employeeAssigned: employeeEmailResult,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to register complaint";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
