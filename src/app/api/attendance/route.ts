import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Attendance from "@/models/Attendance";
import User from "@/models/User";
import ActivityLog from "@/models/ActivityLog";
import InAppNotification from "@/models/InAppNotification";
import {
  getAuthenticatedActor,
  getISTDateString,
  getISTDateRange,
  getISTMinutesOfDay,
  getMonthFromDate,
  calculateWorkHours,
  getClientIp,
  parseDateAndTime,
} from "@/lib/attendanceUtils";
import { computeAttendancePayroll } from "@/lib/payrollUtils";

interface PunchLocationData {
  address: string;
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  source: "GPS" | "Manual" | "IP" | "";
}

interface AttendanceRecordLean {
  status?: string;
  workHours?: number;
  userId?: unknown;
  checkInTime?: Date | null;
  checkOutTime?: Date | null;
  isLate?: boolean;
  workMode?: string;
  note?: string;
  markedBy?: string;
  checkInIp?: string;
  checkOutIp?: string;
  checkInLocation?: PunchLocationData;
  checkOutLocation?: PunchLocationData;
  leaveRequest?: {
    requested?: boolean;
    leaveType?: string;
    reason?: string;
    approvalStatus?: string;
    reviewedBy?: string;
  };
}

async function reverseGeocodeCoords(lat: number, lng: number): Promise<string> {
  try {
    const geoRes = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=16`,
      {
        headers: { "User-Agent": "RareEducationERP/1.0" },
        signal: AbortSignal.timeout(2500),
      }
    );
    if (geoRes.ok) {
      const geoJson = (await geoRes.json()) as {
        display_name?: string;
        address?: Record<string, string>;
      };
      const a = geoJson.address || {};
      const parts = [
        a.suburb || a.neighbourhood || a.road || a.town || a.village,
        a.city || a.state_district || a.county,
        a.state,
        a.country,
      ].filter(Boolean);
      const formatted =
        parts.length > 0
          ? parts.slice(0, 3).join(", ")
          : (geoJson.display_name || "").split(",").slice(0, 3).join(", ").trim();
      if (formatted) return formatted;
    }
  } catch {
    // Fallback to coordinates
  }
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

async function resolveLocationData(
  rawLoc: unknown,
  clientIp: string
): Promise<PunchLocationData> {
  const input =
    rawLoc && typeof rawLoc === "object" ? (rawLoc as Record<string, unknown>) : {};
  const manualAddress =
    typeof input.address === "string" ? input.address.trim() : "";
  const lat =
    typeof input.latitude === "number" && Number.isFinite(input.latitude)
      ? input.latitude
      : null;
  const lng =
    typeof input.longitude === "number" && Number.isFinite(input.longitude)
      ? input.longitude
      : null;
  const accuracy =
    typeof input.accuracy === "number" && Number.isFinite(input.accuracy)
      ? Math.round(input.accuracy)
      : null;

  if (lat !== null && lng !== null) {
    const resolvedAddress = manualAddress || (await reverseGeocodeCoords(lat, lng));
    return {
      address: resolvedAddress,
      latitude: lat,
      longitude: lng,
      accuracy,
      source: "GPS",
    };
  }

  if (manualAddress) {
    return {
      address: manualAddress,
      latitude: null,
      longitude: null,
      accuracy: null,
      source: "Manual",
    };
  }

  const isLocal = clientIp === "::1" || clientIp === "127.0.0.1";
  return {
    address: isLocal
      ? "Localhost (GPS not shared)"
      : clientIp
      ? `IP ${clientIp}`
      : "Location not shared",
    latitude: null,
    longitude: null,
    accuracy: null,
    source: "IP",
  };
}

function isPendingUnpunchedLeave(rec?: AttendanceRecordLean | null): boolean {
  return Boolean(
    rec &&
      !rec.checkInTime &&
      rec.leaveRequest?.requested &&
      rec.leaveRequest?.approvalStatus === "Pending"
  );
}

function summarizeRecords(records: AttendanceRecordLean[]) {
  let present = 0;
  let late = 0;
  let halfDay = 0;
  let onLeave = 0;
  let absent = 0;
  let holiday = 0;
  let totalHours = 0;

  for (const r of records) {
    if (isPendingUnpunchedLeave(r)) continue;
    if (r.status === "Present") present += 1;
    else if (r.status === "Late") late += 1;
    else if (r.status === "Half-Day") halfDay += 1;
    else if (r.status === "On Leave") {
      if (r.leaveRequest?.approvalStatus !== "Rejected") onLeave += 1;
      else absent += 1;
    } else if (r.status === "Absent") absent += 1;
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
    const geocodeLat = searchParams.get("geocodeLat");
    const geocodeLng = searchParams.get("geocodeLng");
    if (geocodeLat && geocodeLng) {
      const latNum = Number(geocodeLat);
      const lngNum = Number(geocodeLng);
      if (Number.isFinite(latNum) && Number.isFinite(lngNum)) {
        const address = await reverseGeocodeCoords(latNum, lngNum);
        return NextResponse.json({ success: true, address, latitude: latNum, longitude: lngNum });
      }
    }

    const todayDate = getISTDateString();
    const selectedDate = searchParams.get("date") || todayDate;
    const selectedMonth = searchParams.get("month") || getMonthFromDate(selectedDate);
    const scope = searchParams.get("scope") || "self";
    const countryFilter = searchParams.get("country") || "All";
    const statusFilter = searchParams.get("status") || "All";
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const targetUserId = searchParams.get("userId") || "";

    // Optional manager request for one specific employee's monthly logs
    if (targetUserId && actor.isManager) {
      const [targetUser, userMonthRecords] = await Promise.all([
        User.findById(targetUserId).select("name email designation assignedCountry").lean(),
        Attendance.find({ userId: targetUserId, month: selectedMonth })
          .sort({ date: -1 })
          .lean(),
      ]);
      if (!targetUser) {
        return NextResponse.json({ success: false, error: "Employee not found" }, { status: 404 });
      }
      const filteredUserRecords = userMonthRecords.filter((r) => !isPendingUnpunchedLeave(r));
      return NextResponse.json({
        success: true,
        employee: targetUser,
        selectedMonth,
        records: filteredUserRecords,
        summary: summarizeRecords(filteredUserRecords),
      });
    }

    // Always include logged-in user's own today punch, monthly logs & upcoming/pending leaves
    const [rawTodayRecord, rawMonthlyRecords, myLeaveHistory] = await Promise.all([
      Attendance.findOne({ userId: actor.id, date: todayDate }).lean(),
      Attendance.find({ userId: actor.id, month: selectedMonth }).sort({ date: -1 }).lean(),
      Attendance.find({
        userId: actor.id,
        "leaveRequest.requested": true,
      })
        .sort({ date: -1 })
        .limit(20)
        .lean(),
    ]);

    const myTodayRecord = isPendingUnpunchedLeave(rawTodayRecord) ? null : rawTodayRecord;
    const myMonthlyRecords = rawMonthlyRecords.filter((r) => !isPendingUnpunchedLeave(r));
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
          isSuperAdmin: actor.isSuperAdmin,
        },
        myTodayRecord,
        myMonthlyRecords,
        myLeaveHistory,
        mySummary,
      });
    }

    // Manager / Team Attendance View (exclude external Official Partners from salaried staff roster)
    const staffFilter = {
      isActive: { $ne: false },
      accountType: { $ne: "partner" as const },
    };
    const [activeStaff, dayRecords, monthRecords, pendingLeaves, recentLeaves] = await Promise.all([
      User.find(staffFilter).select("-password").sort({ name: 1 }).lean(),
      Attendance.find({ date: selectedDate }).lean(),
      Attendance.find({ month: selectedMonth }).lean(),
      Attendance.find({
        "leaveRequest.requested": true,
        "leaveRequest.approvalStatus": "Pending",
      })
        .sort({ date: -1, createdAt: -1 })
        .lean(),
      Attendance.find({
        "leaveRequest.requested": true,
        "leaveRequest.approvalStatus": { $in: ["Approved", "Rejected"] },
      })
        .sort({ "leaveRequest.reviewedAt": -1, date: -1 })
        .limit(20)
        .lean(),
    ]);

    const dayRecordByUser = new Map<string, AttendanceRecordLean & { _id?: unknown }>();
    for (const rec of dayRecords) {
      dayRecordByUser.set(String(rec.userId), rec);
    }

    // Merge all active staff with selectedDate attendance
    let teamDailyRoster = activeStaff.map((emp) => {
      const uid = String(emp._id);
      const rec = dayRecordByUser.get(uid);
      const pendingOnly = isPendingUnpunchedLeave(rec);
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
        status: !rec || pendingOnly ? "Not Marked" : rec.status,
        workMode: !rec || pendingOnly ? "Office" : rec.workMode,
        checkInTime: pendingOnly ? null : rec?.checkInTime || null,
        checkOutTime: pendingOnly ? null : rec?.checkOutTime || null,
        workHours: pendingOnly ? 0 : rec?.workHours || 0,
        isLate: pendingOnly ? false : Boolean(rec?.isLate),
        note: rec?.note || "",
        markedBy: pendingOnly ? "" : rec?.markedBy || "",
        checkInIp: rec?.checkInIp || "",
        checkOutIp: rec?.checkOutIp || "",
        checkInLocation: rec?.checkInLocation || null,
        checkOutLocation: rec?.checkOutLocation || null,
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
      (acc, emp) => {
        const rec = dayRecordByUser.get(String(emp._id));
        if (!rec || isPendingUnpunchedLeave(rec)) {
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
        } else if (rec.status === "Holiday") {
          acc.holiday += 1;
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
        holiday: 0,
        notMarked: 0,
        checkedOut: 0,
        pendingLeaves: pendingLeaves.length,
      }
    );

    // Monthly payroll/attendance summary matrix per active employee
    const monthByUser = new Map<string, AttendanceRecordLean[]>();
    for (const rec of monthRecords) {
      const uid = String(rec.userId);
      const list = monthByUser.get(uid) || [];
      list.push(rec);
      monthByUser.set(uid, list);
    }

    const monthlyMatrix = activeStaff.map((emp) => {
      const uid = String(emp._id);
      const userRecs = monthByUser.get(uid) || [];
      const summary = summarizeRecords(userRecs);
      const baseSalary = Number(emp.baseSalary || 0);
      const paidLeavePerMonth = Number(emp.paidLeavePerMonth || 0);
      const payrollCalc = computeAttendancePayroll({
        monthKey: selectedMonth,
        baseSalary,
        records: userRecs,
        mode: "pro_rata",
        paidLeaveAllowance: paidLeavePerMonth,
      });
      return {
        userId: uid,
        name: emp.name,
        email: emp.email,
        designation: emp.designation || "Staff",
        assignedCountry: emp.assignedCountry || "India",
        baseSalary,
        paidLeavePerMonth,
        paidLeaveAllowance: payrollCalc.paidLeaveAllowance,
        paidLeaveUsed: payrollCalc.paidLeaveUsed,
        daysInMonth: payrollCalc.daysInMonth,
        payableDays: payrollCalc.payableDays,
        attendanceDeduction: payrollCalc.attendanceDeduction,
        estimatedNetSalary: payrollCalc.earnedBaseSalary,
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
        isSuperAdmin: actor.isSuperAdmin,
      },
      myTodayRecord,
      myMonthlyRecords,
      myLeaveHistory,
      mySummary,
      teamMetrics: fullDayMetrics,
      teamDailyRoster,
      monthlyMatrix,
      pendingLeaves,
      recentLeaves,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to load attendance";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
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
      if (
        existing &&
        existing.status === "On Leave" &&
        existing.leaveRequest?.leaveType !== "Work From Home" &&
        existing.leaveRequest?.approvalStatus === "Approved"
      ) {
        return NextResponse.json(
          { success: false, error: "You are on approved leave today. Contact HR to regularize." },
          { status: 400 }
        );
      }

      const now = new Date();
      // Grace threshold: 10:15 AM IST (615 minutes)
      const istMinutes = getISTMinutesOfDay(now);
      const isLate = istMinutes > 10 * 60 + 15;
      const status = isLate ? "Late" : "Present";
      const workMode =
        body.workMode ||
        (existing?.leaveRequest?.leaveType === "Work From Home" ? "Remote / WFH" : "Office");
      const note = typeof body.note === "string" ? body.note.trim() : "";
      const checkInLocation = await resolveLocationData(body.location, clientIp);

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
            checkInLocation,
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
          description: `${actor.name} checked in (${status}, ${workMode} • ${checkInLocation.address}) for ${todayDate}`,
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
      const checkOutLocation = await resolveLocationData(body.location, clientIp);

      existing.checkOutTime = now;
      existing.workHours = workHours;
      existing.checkOutIp = clientIp;
      existing.set("checkOutLocation", checkOutLocation);
      if (checkoutNote) {
        existing.note = existing.note ? `${existing.note} | Out: ${checkoutNote}` : checkoutNote;
      }
      // If worked under 4 hours, flag Half-Day (unless already Half-Day)
      if (workHours > 0 && workHours < 4 && (existing.status === "Present" || existing.status === "Late")) {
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
          description: `${actor.name} checked out (${workHours} hrs • ${checkOutLocation.address}) for ${todayDate}`,
          ip_address: clientIp,
        });
      } catch {}

      return NextResponse.json({ success: true, record: existing });
    }

    // 2B. SELF UPDATE TODAY NOTE
    if (action === "update_note") {
      const existing = await Attendance.findOne({ userId: actor.id, date: todayDate });
      if (!existing) {
        return NextResponse.json(
          { success: false, error: "Please check in first before adding a daily note." },
          { status: 400 }
        );
      }
      existing.note = typeof body.note === "string" ? body.note.trim() : "";
      existing.updatedByName = actor.name;
      await existing.save();
      return NextResponse.json({ success: true, record: existing });
    }

    // 3. SELF APPLY FOR LEAVE / HALF-DAY / WFH (supports single date or date range)
    if (action === "request_leave") {
      const startDate = typeof body.date === "string" && body.date ? body.date : todayDate;
      const endDate = typeof body.endDate === "string" && body.endDate ? body.endDate : startDate;
      const leaveType = body.leaveType || "Casual";
      const reason = typeof body.reason === "string" ? body.reason.trim() : "";

      if (!reason) {
        return NextResponse.json(
          { success: false, error: "Please enter a brief reason for your leave/request." },
          { status: 400 }
        );
      }

      const dateList = getISTDateRange(startDate, endDate);
      if (dateList.length === 0) {
        return NextResponse.json(
          { success: false, error: "End date must be on or after start date." },
          { status: 400 }
        );
      }

      const createdRecords = [];
      for (const targetDate of dateList) {
        const existingRec = await Attendance.findOne({ userId: actor.id, date: targetDate }).lean();
        const leavePayload = {
          requested: true,
          leaveType,
          reason,
          approvalStatus: "Pending" as const,
          reviewedBy: "",
          reviewedAt: null,
        };
        const record = existingRec?.checkInTime
          ? await Attendance.findOneAndUpdate(
              { userId: actor.id, date: targetDate },
              {
                $set: {
                  updatedByName: actor.name,
                  leaveRequest: leavePayload,
                },
              },
              { new: true }
            )
          : await Attendance.findOneAndUpdate(
              { userId: actor.id, date: targetDate },
              {
                $set: {
                  userName: actor.name,
                  userEmail: actor.email,
                  designation: actor.designation,
                  assignedCountry: actor.assignedCountry,
                  date: targetDate,
                  month: getMonthFromDate(targetDate),
                  status: "On Leave",
                  workMode: leaveType === "Work From Home" ? "Remote / WFH" : "Office",
                  note: reason,
                  markedBy: "Self",
                  updatedByName: actor.name,
                  checkInIp: clientIp,
                  leaveRequest: leavePayload,
                },
              },
              { upsert: true, new: true }
            );
        if (record) createdRecords.push(record);
      }

      const dateRangeLabel = `${startDate}${endDate !== startDate ? ` to ${endDate}` : ""}`;
      try {
        await InAppNotification.create({
          user_email: "__super_admin__",
          type: "leave_request",
          title: `Leave Request: ${actor.name} (${leaveType})`,
          message: `${actor.name} (${actor.designation} • ${actor.assignedCountry}) requested ${leaveType} for ${dateList.length} day${dateList.length > 1 ? "s" : ""} (${dateRangeLabel}). Reason: ${reason}`,
          link: "/admin/attendance?tab=leaves",
          lead_id: String(createdRecords[0]?._id || ""),
          is_read: false,
        });
      } catch {}

      try {
        await ActivityLog.create({
          user_name: actor.name,
          user_email: actor.email,
          action: "leave_requested",
          module: "attendance",
          record_id: String(createdRecords[0]?._id || ""),
          description: `${actor.name} applied for ${leaveType} (${dateList.length} day${dateList.length > 1 ? "s" : ""}: ${dateRangeLabel})`,
          ip_address: clientIp,
        });
      } catch {}

      return NextResponse.json(
        {
          success: true,
          record: createdRecords[0],
          count: createdRecords.length,
        },
        { status: 201 }
      );
    }

    // 3B. SUPER ADMIN GRANT PAID LEAVE DIRECTLY (Single or Multi-day)
    if (action === "admin_grant_paid_leave") {
      if (!actor.isSuperAdmin) {
        return NextResponse.json(
          { success: false, error: "Super Admin permission required to grant Paid Leave." },
          { status: 403 }
        );
      }
      const targetUserId = body.userId;
      const startDate = typeof body.date === "string" && body.date ? body.date : todayDate;
      const endDate = typeof body.endDate === "string" && body.endDate ? body.endDate : startDate;
      const leaveType = body.leaveType || "Paid Leave";
      const reason =
        typeof body.reason === "string" && body.reason.trim()
          ? body.reason.trim()
          : `${leaveType} granted by ${actor.name}`;

      if (!targetUserId) {
        return NextResponse.json({ success: false, error: "Employee is required." }, { status: 400 });
      }
      const targetUser = await User.findById(targetUserId).select("-password").lean();
      if (!targetUser) {
        return NextResponse.json({ success: false, error: "Employee not found." }, { status: 404 });
      }

      const dateList = getISTDateRange(startDate, endDate);
      if (dateList.length === 0) {
        return NextResponse.json(
          { success: false, error: "End date must be on or after start date." },
          { status: 400 }
        );
      }

      const now = new Date();
      const targetStatus =
        leaveType === "Half-Day"
          ? "Half-Day"
          : leaveType === "Work From Home"
          ? "Present"
          : "On Leave";
      const targetWorkMode = leaveType === "Work From Home" ? "Remote / WFH" : "Office";

      const grantedRecords = [];
      for (const targetDate of dateList) {
        const record = await Attendance.findOneAndUpdate(
          { userId: targetUser._id, date: targetDate },
          {
            $set: {
              userName: targetUser.name,
              userEmail: targetUser.email,
              designation: targetUser.designation || "Staff",
              assignedCountry: targetUser.assignedCountry || "India",
              date: targetDate,
              month: getMonthFromDate(targetDate),
              status: targetStatus,
              workMode: targetWorkMode,
              isLate: false,
              checkInTime: null,
              checkOutTime: null,
              workHours: 0,
              note: reason,
              markedBy: "Admin",
              updatedByName: actor.name,
              leaveRequest: {
                requested: true,
                leaveType,
                reason,
                approvalStatus: "Approved",
                reviewedBy: actor.name,
                reviewedAt: now,
              },
            },
          },
          { upsert: true, new: true }
        );
        grantedRecords.push(record);
      }

      const dateRangeLabel = `${startDate}${endDate !== startDate ? ` to ${endDate}` : ""}`;
      try {
        await InAppNotification.create({
          user_email: targetUser.email,
          type: "approved",
          title: `${leaveType} Granted (${dateRangeLabel})`,
          message: `Super Admin ${actor.name} granted you ${dateList.length} day${dateList.length > 1 ? "s" : ""} of ${leaveType} (${dateRangeLabel}). Note: ${reason}`,
          link: "/admin/attendance",
          lead_id: String(grantedRecords[0]?._id || ""),
          is_read: false,
        });
      } catch {}

      try {
        await ActivityLog.create({
          user_name: actor.name,
          user_email: actor.email,
          action: "paid_leave_granted",
          module: "attendance",
          record_id: String(grantedRecords[0]?._id || ""),
          description: `${actor.name} granted ${leaveType} to ${targetUser.name} (${dateRangeLabel})`,
          ip_address: clientIp,
        });
      } catch {}

      return NextResponse.json(
        {
          success: true,
          count: grantedRecords.length,
          message: `Granted ${dateList.length} day(s) of ${leaveType} to ${targetUser.name}.`,
        },
        { status: 201 }
      );
    }

    // 3C. SUPER ADMIN SET MONTHLY PAID LEAVE ALLOWANCE (Single employee or All active staff)
    if (action === "admin_set_paid_leave_quota") {
      if (!actor.isSuperAdmin) {
        return NextResponse.json(
          { success: false, error: "Super Admin permission required to configure Paid Leave quota." },
          { status: 403 }
        );
      }
      const paidLeaves = Math.max(0, Math.min(31, Number(body.paidLeavePerMonth) || 0));
      const applyToAll = Boolean(body.applyToAll);

      if (applyToAll) {
        const res = await User.updateMany(
          { isActive: { $ne: false }, accountType: { $ne: "partner" } },
          { $set: { paidLeavePerMonth: paidLeaves } }
        );
        try {
          await ActivityLog.create({
            user_name: actor.name,
            user_email: actor.email,
            action: "paid_leave_quota_updated",
            module: "attendance",
            description: `${actor.name} set monthly Paid Leave allowance to ${paidLeaves} day(s)/month for all active staff`,
            ip_address: clientIp,
          });
        } catch {}
        return NextResponse.json({
          success: true,
          updatedCount: res.modifiedCount ?? 0,
          message: `Monthly Paid Leave allowance set to ${paidLeaves} day(s)/month for all active staff.`,
        });
      }

      const targetUserId = body.userId;
      if (!targetUserId) {
        return NextResponse.json({ success: false, error: "Employee is required." }, { status: 400 });
      }
      const updatedUser = await User.findByIdAndUpdate(
        targetUserId,
        { $set: { paidLeavePerMonth: paidLeaves } },
        { new: true }
      ).lean();
      if (!updatedUser) {
        return NextResponse.json({ success: false, error: "Employee not found." }, { status: 404 });
      }
      try {
        await ActivityLog.create({
          user_name: actor.name,
          user_email: actor.email,
          action: "paid_leave_quota_updated",
          module: "attendance",
          record_id: String(updatedUser._id),
          description: `${actor.name} set monthly Paid Leave allowance to ${paidLeaves} day(s)/month for ${updatedUser.name}`,
          ip_address: clientIp,
        });
      } catch {}
      return NextResponse.json({
        success: true,
        message: `${updatedUser.name}'s monthly Paid Leave allowance updated to ${paidLeaves} day(s)/month.`,
      });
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
      const isNonWorkingStatus =
        status === "Absent" || status === "On Leave" || status === "Holiday";

      const parsedIn = isNonWorkingStatus ? null : parseDateAndTime(targetDate, body.checkInTime);
      const parsedOut = isNonWorkingStatus ? null : parseDateAndTime(targetDate, body.checkOutTime);

      if (parsedIn && parsedOut && parsedOut.getTime() <= parsedIn.getTime()) {
        return NextResponse.json(
          { success: false, error: "Check-Out time must be after Check-In time." },
          { status: 400 }
        );
      }

      const defaultIn =
        !isNonWorkingStatus && !parsedIn
          ? new Date(`${targetDate}T${status === "Late" ? "10:30" : "09:30"}:00+05:30`)
          : parsedIn;

      const workHours = isNonWorkingStatus
        ? 0
        : body.workHours !== undefined && body.workHours !== ""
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

    // 5. MANAGER BULK MARK ALL UNMARKED STAFF (Present OR Holiday)
    if (action === "manager_bulk_present" || action === "manager_bulk_holiday") {
      const targetDate = typeof body.date === "string" && body.date ? body.date : todayDate;
      const isHoliday = action === "manager_bulk_holiday";
      const targetStatus = isHoliday ? ("Holiday" as const) : ("Present" as const);
      const countryFilterBulk =
        typeof body.country === "string" && body.country !== "All" ? body.country.trim() : "";

      const staffQuery: Record<string, unknown> = {
        isActive: { $ne: false },
        accountType: { $ne: "partner" },
      };
      if (countryFilterBulk) {
        staffQuery.assignedCountry = new RegExp(`^${countryFilterBulk}$`, "i");
      }

      const activeStaff = await User.find(staffQuery).select("-password").lean();
      const existingForDay = await Attendance.find({ date: targetDate }).select("userId").lean();
      const markedSet = new Set(existingForDay.map((r) => String(r.userId)));

      const unmarked = activeStaff.filter((emp) => !markedSet.has(String(emp._id)));
      if (unmarked.length === 0) {
        return NextResponse.json({
          success: true,
          markedCount: 0,
          message: "All matching active staff already have attendance logged for this date.",
        });
      }

      const defaultIn = isHoliday ? null : new Date(`${targetDate}T09:30:00+05:30`);
      const ops = unmarked.map((emp) => ({
        userId: emp._id,
        userName: emp.name,
        userEmail: emp.email,
        designation: emp.designation || "Staff",
        assignedCountry: emp.assignedCountry || "India",
        date: targetDate,
        month: getMonthFromDate(targetDate),
        status: targetStatus,
        workMode: "Office" as const,
        isLate: false,
        checkInTime: defaultIn,
        checkOutTime: null,
        workHours: 0,
        note: isHoliday ? "Official Holiday marked by Admin" : "Bulk marked present by Admin",
        markedBy: "Admin" as const,
        updatedByName: actor.name,
      }));

      await Attendance.insertMany(ops, { ordered: false });

      try {
        await ActivityLog.create({
          user_name: actor.name,
          user_email: actor.email,
          action: isHoliday ? "bulk_holiday" : "bulk_attendance",
          module: "attendance",
          description: `${actor.name} bulk-marked ${ops.length} unmarked staff as ${targetStatus} for ${targetDate}`,
          ip_address: clientIp,
        });
      } catch {}

      return NextResponse.json({
        success: true,
        markedCount: ops.length,
        message: `Marked ${ops.length} staff as ${targetStatus} for ${targetDate}.`,
      });
    }

    return NextResponse.json({ success: false, error: "Unknown attendance action" }, { status: 400 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to save attendance";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
