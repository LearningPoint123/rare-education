import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Attendance from "@/models/Attendance";
import User from "@/models/User";
import ActivityLog from "@/models/ActivityLog";
import {
  getAuthenticatedActor,
  getISTDateString,
  getISTMinutesOfDay,
  getMonthFromDate,
  calculateWorkHours,
  getClientIp,
  parseDateAndTime,
} from "@/lib/attendanceUtils";

function summarizeRecords(records: any[]) {
  let present = 0;
  let late = 0;
  let halfDay = 0;
  let onLeave = 0;
  let absent = 0;
  let holiday = 0;
  let totalHours = 0;

  for (const r of records) {
    if (r.status === "Present") present += 1;
    else if (r.status === "Late") late += 1;
    else if (r.status === "Half-Day") halfDay += 1;
    else if (r.status === "On Leave") onLeave += 1;
    else if (r.status === "Absent") absent += 1;
    else if (r.status === "Holiday") holiday += 1;
    totalHours += Number(r.workHours || 0);
  }

  const effectivePresent = present + late + halfDay * 0.5;
  const trackedDays = present + late + halfDay + onLeave + absent;
  const attendancePercent =
    trackedDays > 0 ? Math.round((effectivePresent / trackedDays) * 100) : 0;

  return {
    present,
    late,
    halfDay,
    onLeave,
    absent,
    holiday,
    totalHours: Number(totalHours.toFixed(1)),
    trackedDays,
    attendancePercent,
  };
}

export async function GET(request: NextRequest) {
  try {
    const actor = await getAuthenticatedActor(request);
    if (!actor) {
      return NextResponse.json({ success: false, error: "Unauthorized. Please log in." }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const todayDate = getISTDateString();
    const selectedDate = searchParams.get("date") || todayDate;
    const selectedMonth = searchParams.get("month") || getMonthFromDate(selectedDate);
    const scope = searchParams.get("scope") || "self";
    const countryFilter = searchParams.get("country") || "All";
    const statusFilter = searchParams.get("status") || "All";
    const search = (searchParams.get("search") || "").trim().toLowerCase();

    // Always include logged-in user's own today punch & monthly logs
    const [myTodayRecord, myMonthlyRecords] = await Promise.all([
      Attendance.findOne({ userId: actor.id, date: todayDate }).lean(),
      Attendance.find({ userId: actor.id, month: selectedMonth }).sort({ date: -1 }).lean(),
    ]);

    const mySummary = summarizeRecords(myMonthlyRecords);

    if (scope !== "team" || !actor.isManager) {
      return NextResponse.json({
        success: true,
        todayDate,
        selectedMonth,
        actor: {
          id: actor.id,
          name: actor.name,
          email: actor.email,
          role: actor.role,
          designation: actor.designation,
          assignedCountry: actor.assignedCountry,
          isManager: actor.isManager,
        },
        myTodayRecord,
        myMonthlyRecords,
        mySummary,
      });
    }

    // Manager / Team Attendance View
    const [activeStaff, dayRecords, monthRecords, pendingLeaves] = await Promise.all([
      User.find({ isActive: { $ne: false } }).select("-password").sort({ name: 1 }).lean(),
      Attendance.find({ date: selectedDate }).lean(),
      Attendance.find({ month: selectedMonth }).lean(),
      Attendance.find({
        "leaveRequest.requested": true,
        "leaveRequest.approvalStatus": "Pending",
      })
        .sort({ date: -1, createdAt: -1 })
        .lean(),
    ]);

    const dayRecordByUser = new Map<string, any>();
    for (const rec of dayRecords) {
      dayRecordByUser.set(String(rec.userId), rec);
    }

    // Merge all active staff with selectedDate attendance
    let teamDailyRoster = activeStaff.map((emp: any) => {
      const uid = String(emp._id);
      const rec = dayRecordByUser.get(uid);
      return {
        userId: uid,
        name: emp.name,
        email: emp.email,
        role: emp.role,
        designation: emp.designation || "Staff",
        assignedCountry: emp.assignedCountry || "India",
        assignedUniversity: emp.assignedUniversity || "",
        attendanceId: rec ? String(rec._id) : null,
        date: selectedDate,
        status: rec ? rec.status : "Not Marked",
        workMode: rec ? rec.workMode : "Office",
        checkInTime: rec?.checkInTime || null,
        checkOutTime: rec?.checkOutTime || null,
        workHours: rec?.workHours || 0,
        isLate: Boolean(rec?.isLate),
        note: rec?.note || "",
        markedBy: rec?.markedBy || "",
        leaveRequest: rec?.leaveRequest || null,
      };
    });

    // Apply filters to daily roster
    if (countryFilter && countryFilter !== "All") {
      teamDailyRoster = teamDailyRoster.filter(
        (row) => (row.assignedCountry || "").toLowerCase() === countryFilter.toLowerCase()
      );
    }
    if (statusFilter && statusFilter !== "All") {
      teamDailyRoster = teamDailyRoster.filter((row) => row.status === statusFilter);
    }
    if (search) {
      teamDailyRoster = teamDailyRoster.filter(
        (row) =>
          row.name.toLowerCase().includes(search) ||
          row.email.toLowerCase().includes(search) ||
          row.designation.toLowerCase().includes(search) ||
          row.assignedCountry.toLowerCase().includes(search)
      );
    }

    // Daily team metrics across full active roster
    const fullDayMetrics = activeStaff.reduce(
      (acc, emp: any) => {
        const rec = dayRecordByUser.get(String(emp._id));
        if (!rec) {
          acc.notMarked += 1;
        } else if (rec.status === "Present") {
          acc.present += 1;
          if (rec.checkOutTime) acc.checkedOut += 1;
        } else if (rec.status === "Late") {
          acc.late += 1;
          if (rec.checkOutTime) acc.checkedOut += 1;
        } else if (rec.status === "Half-Day") {
          acc.halfDay += 1;
        } else if (rec.status === "On Leave") {
          acc.onLeave += 1;
        } else if (rec.status === "Absent") {
          acc.absent += 1;
        }
        return acc;
      },
      {
        totalStaff: activeStaff.length,
        present: 0,
        late: 0,
        halfDay: 0,
        onLeave: 0,
        absent: 0,
        notMarked: 0,
        checkedOut: 0,
        pendingLeaves: pendingLeaves.length,
      }
    );

    // Monthly payroll/attendance summary matrix per active employee
    const monthByUser = new Map<string, any[]>();
    for (const rec of monthRecords) {
      const uid = String(rec.userId);
      const list = monthByUser.get(uid) || [];
      list.push(rec);
      monthByUser.set(uid, list);
    }

    const monthlyMatrix = activeStaff.map((emp: any) => {
      const uid = String(emp._id);
      const summary = summarizeRecords(monthByUser.get(uid) || []);
      return {
        userId: uid,
        name: emp.name,
        email: emp.email,
        designation: emp.designation || "Staff",
        assignedCountry: emp.assignedCountry || "India",
        baseSalary: Number(emp.baseSalary || 0),
        ...summary,
      };
    });

    return NextResponse.json({
      success: true,
      todayDate,
      selectedDate,
      selectedMonth,
      actor: {
        id: actor.id,
        name: actor.name,
        email: actor.email,
        role: actor.role,
        designation: actor.designation,
        assignedCountry: actor.assignedCountry,
        isManager: actor.isManager,
      },
      myTodayRecord,
      myMonthlyRecords,
      mySummary,
      teamMetrics: fullDayMetrics,
      teamDailyRoster,
      monthlyMatrix,
      pendingLeaves,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load attendance" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const actor = await getAuthenticatedActor(request);
    if (!actor) {
      return NextResponse.json({ success: false, error: "Unauthorized. Please log in." }, { status: 401 });
    }

    await connectDB();
    const body = await request.json();
    const action = body.action as string;
    const todayDate = getISTDateString();
    const clientIp = getClientIp(request);

    // 1. SELF CHECK-IN
    if (action === "check_in") {
      const existing = await Attendance.findOne({ userId: actor.id, date: todayDate });
      if (existing && existing.checkInTime) {
        return NextResponse.json(
          { success: false, error: "You have already checked in today." },
          { status: 400 }
        );
      }

      const now = new Date();
      // Grace threshold: 10:15 AM IST (615 minutes)
      const istMinutes = getISTMinutesOfDay(now);
      const isLate = istMinutes > 10 * 60 + 15;
      const status = isLate ? "Late" : "Present";
      const workMode = body.workMode || "Office";
      const note = typeof body.note === "string" ? body.note.trim() : "";

      const record = await Attendance.findOneAndUpdate(
        { userId: actor.id, date: todayDate },
        {
          $set: {
            userName: actor.name,
            userEmail: actor.email,
            designation: actor.designation,
            assignedCountry: actor.assignedCountry,
            date: todayDate,
            month: getMonthFromDate(todayDate),
            checkInTime: now,
            status,
            workMode,
            isLate,
            note,
            markedBy: "Self",
            updatedByName: actor.name,
            checkInIp: clientIp,
          },
        },
        { upsert: true, new: true }
      );

      try {
        await ActivityLog.create({
          user_name: actor.name,
          user_email: actor.email,
          action: "checked_in",
          module: "attendance",
          record_id: String(record._id),
          description: `${actor.name} checked in (${status}, ${workMode}) for ${todayDate}`,
          ip_address: clientIp,
        });
      } catch {}

      return NextResponse.json({ success: true, record }, { status: 201 });
    }

    // 2. SELF CHECK-OUT
    if (action === "check_out") {
      const existing = await Attendance.findOne({ userId: actor.id, date: todayDate });
      if (!existing || !existing.checkInTime) {
        return NextResponse.json(
          { success: false, error: "Check-In first before checking out." },
          { status: 400 }
        );
      }
      if (existing.checkOutTime) {
        return NextResponse.json(
          { success: false, error: "You have already checked out today." },
          { status: 400 }
        );
      }

      const now = new Date();
      const workHours = calculateWorkHours(existing.checkInTime, now);
      const checkoutNote = typeof body.note === "string" ? body.note.trim() : "";

      existing.checkOutTime = now;
      existing.workHours = workHours;
      if (checkoutNote) {
        existing.note = existing.note ? `${existing.note} | Out: ${checkoutNote}` : checkoutNote;
      }
      // If worked under 4 hours and was Present/Late, keep logged status or flag note
      if (workHours > 0 && workHours < 4 && existing.status === "Present") {
        existing.status = "Half-Day";
      }
      existing.updatedByName = actor.name;
      await existing.save();

      try {
        await ActivityLog.create({
          user_name: actor.name,
          user_email: actor.email,
          action: "checked_out",
          module: "attendance",
          record_id: String(existing._id),
          description: `${actor.name} checked out (${workHours} hrs) for ${todayDate}`,
          ip_address: clientIp,
        });
      } catch {}

      return NextResponse.json({ success: true, record: existing });
    }

    // 3. SELF APPLY FOR LEAVE / HALF-DAY / WFH
    if (action === "request_leave") {
      const targetDate = typeof body.date === "string" && body.date ? body.date : todayDate;
      const leaveType = body.leaveType || "Casual";
      const reason = typeof body.reason === "string" ? body.reason.trim() : "";

      if (!reason) {
        return NextResponse.json(
          { success: false, error: "Please enter a brief reason for your leave/request." },
          { status: 400 }
        );
      }

      const status = leaveType === "Half-Day" ? "Half-Day" : "On Leave";
      const workMode = leaveType === "Work From Home" ? "Remote / WFH" : "Office";

      const record = await Attendance.findOneAndUpdate(
        { userId: actor.id, date: targetDate },
        {
          $set: {
            userName: actor.name,
            userEmail: actor.email,
            designation: actor.designation,
            assignedCountry: actor.assignedCountry,
            date: targetDate,
            month: getMonthFromDate(targetDate),
            status,
            workMode,
            note: reason,
            markedBy: "Self",
            updatedByName: actor.name,
            checkInIp: clientIp,
            leaveRequest: {
              requested: true,
              leaveType,
              reason,
              approvalStatus: "Pending",
              reviewedBy: "",
              reviewedAt: null,
            },
          },
        },
        { upsert: true, new: true }
      );

      try {
        await ActivityLog.create({
          user_name: actor.name,
          user_email: actor.email,
          action: "leave_requested",
          module: "attendance",
          record_id: String(record._id),
          description: `${actor.name} applied for ${leaveType} leave on ${targetDate}`,
          ip_address: clientIp,
        });
      } catch {}

      return NextResponse.json({ success: true, record }, { status: 201 });
    }

    // Manager-only actions
    if (!actor.isManager) {
      return NextResponse.json(
        { success: false, error: "Manager permission required to mark team attendance." },
        { status: 403 }
      );
    }

    // 4. MANAGER MARK OR UPDATE SPECIFIC EMPLOYEE ATTENDANCE
    if (action === "manager_mark") {
      const targetUserId = body.userId;
      const targetDate = typeof body.date === "string" && body.date ? body.date : todayDate;
      if (!targetUserId) {
        return NextResponse.json({ success: false, error: "Employee ID is required" }, { status: 400 });
      }

      const targetUser = await User.findById(targetUserId).select("-password").lean();
      if (!targetUser) {
        return NextResponse.json({ success: false, error: "Employee not found" }, { status: 404 });
      }

      const status = body.status || "Present";
      const workMode = body.workMode || "Office";
      const note = typeof body.note === "string" ? body.note.trim() : "";

      const parsedIn = parseDateAndTime(targetDate, body.checkInTime);
      const parsedOut = parseDateAndTime(targetDate, body.checkOutTime);

      const defaultIn =
        (status === "Present" || status === "Late" || status === "Half-Day") && !parsedIn
          ? new Date(`${targetDate}T09:30:00+05:30`)
          : parsedIn;

      const workHours =
        body.workHours !== undefined && body.workHours !== ""
          ? Number(body.workHours)
          : calculateWorkHours(defaultIn, parsedOut);

      const record = await Attendance.findOneAndUpdate(
        { userId: targetUser._id, date: targetDate },
        {
          $set: {
            userName: targetUser.name,
            userEmail: targetUser.email,
            designation: targetUser.designation || "Staff",
            assignedCountry: targetUser.assignedCountry || "Uzbekistan",
            date: targetDate,
            month: getMonthFromDate(targetDate),
            status,
            workMode,
            isLate: status === "Late",
            checkInTime: defaultIn,
            checkOutTime: parsedOut,
            workHours: Number.isFinite(workHours) ? workHours : 0,
            note,
            markedBy: "Admin",
            updatedByName: actor.name,
          },
        },
        { upsert: true, new: true }
      );

      try {
        await ActivityLog.create({
          user_name: actor.name,
          user_email: actor.email,
          action: "attendance_marked",
          module: "attendance",
          record_id: String(record._id),
          description: `${actor.name} marked ${targetUser.name} as ${status} on ${targetDate}`,
          ip_address: clientIp,
        });
      } catch {}

      return NextResponse.json({ success: true, record });
    }

    // 5. MANAGER BULK MARK ALL UNMARKED STAFF PRESENT
    if (action === "manager_bulk_present") {
      const targetDate = typeof body.date === "string" && body.date ? body.date : todayDate;
      const activeStaff = await User.find({ isActive: { $ne: false } }).select("-password").lean();
      const existingForDay = await Attendance.find({ date: targetDate }).select("userId").lean();
      const markedSet = new Set(existingForDay.map((r: any) => String(r.userId)));

      const unmarked = activeStaff.filter((emp: any) => !markedSet.has(String(emp._id)));
      if (unmarked.length === 0) {
        return NextResponse.json({
          success: true,
          markedCount: 0,
          message: "All active staff already have attendance logged for this date.",
        });
      }

      const defaultIn = new Date(`${targetDate}T09:30:00+05:30`);
      const ops = unmarked.map((emp: any) => ({
        userId: emp._id,
        userName: emp.name,
        userEmail: emp.email,
        designation: emp.designation || "Staff",
        assignedCountry: emp.assignedCountry || "Uzbekistan",
        date: targetDate,
        month: getMonthFromDate(targetDate),
        status: "Present" as const,
        workMode: "Office" as const,
        isLate: false,
        checkInTime: defaultIn,
        checkOutTime: null,
        workHours: 0,
        note: "Bulk marked present by Admin",
        markedBy: "Admin" as const,
        updatedByName: actor.name,
      }));

      await Attendance.insertMany(ops, { ordered: false });

      try {
        await ActivityLog.create({
          user_name: actor.name,
          user_email: actor.email,
          action: "bulk_attendance",
          module: "attendance",
          description: `${actor.name} bulk-marked ${ops.length} unmarked staff as Present for ${targetDate}`,
          ip_address: clientIp,
        });
      } catch {}

      return NextResponse.json({
        success: true,
        markedCount: ops.length,
        message: `Marked ${ops.length} staff present for ${targetDate}.`,
      });
    }

    return NextResponse.json({ success: false, error: "Unknown attendance action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to save attendance" },
      { status: 500 }
    );
  }
}
