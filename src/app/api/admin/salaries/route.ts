import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import StaffSalary from "@/models/StaffSalary";
import User from "@/models/User";
import Attendance from "@/models/Attendance";
import ActivityLog from "@/models/ActivityLog";
import {
  AttendanceRecordForPayroll,
  computeAttendancePayroll,
  getMonthKeyFromNameYear,
  PayrollCalculationMode,
} from "@/lib/payrollUtils";

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const previewAttendance = searchParams.get("previewAttendance") === "1";
    const country = searchParams.get("country");
    const university = searchParams.get("university");
    const month = searchParams.get("month");
    const yearParam = searchParams.get("year");
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const employeeId = searchParams.get("employeeId");

    if (previewAttendance) {
      const targetMonth = month && month !== "All" ? month : "December";
      const targetYear = Number(yearParam) || new Date().getFullYear();
      const mode: PayrollCalculationMode =
        searchParams.get("mode") === "absence_deduction" ? "absence_deduction" : "pro_rata";
      const monthKey = getMonthKeyFromNameYear(targetMonth, targetYear);

      const [employees, monthAttendance, existingSalaries] = await Promise.all([
        User.find({
          isActive: { $ne: false },
          accountType: { $ne: "partner" as const },
        })
          .select("-password")
          .sort({ name: 1 })
          .lean(),
        Attendance.find({ month: monthKey }).lean(),
        StaffSalary.find({ month: targetMonth, year: targetYear }).lean(),
      ]);

      const attByUser = new Map<string, AttendanceRecordForPayroll[]>();
      for (const rec of monthAttendance) {
        const uid = String(rec.userId);
        const list = attByUser.get(uid) || [];
        list.push(rec);
        attByUser.set(uid, list);
      }

      const existingByEmp = new Map<string, { _id: unknown; status: string; netSalary: number }>();
      for (const sal of existingSalaries) {
        if (sal.employeeId) {
          existingByEmp.set(String(sal.employeeId), {
            _id: sal._id,
            status: sal.status,
            netSalary: sal.netSalary,
          });
        }
      }

      const preview = employees.map((emp) => {
        const uid = String(emp._id);
        const base = Number(emp.baseSalary || 0);
        const paidLeaveAllowance = Number(emp.paidLeavePerMonth || 0);
        const calc = computeAttendancePayroll({
          monthKey,
          baseSalary: base,
          records: attByUser.get(uid) || [],
          mode,
          paidLeaveAllowance,
        });
        const netSalary = Math.max(0, calc.earnedBaseSalary);
        const existing = existingByEmp.get(uid);
        return {
          employeeId: uid,
          staffName: emp.name,
          role: emp.designation || "Local Coordinator",
          country: emp.assignedCountry || "India",
          university: emp.assignedUniversity || "All Campuses",
          email: emp.email || "",
          phone: emp.phone || "",
          bankDetails: emp.bankDetails || {
            bankName: "",
            accountNumber: "",
            ifscOrSwift: "",
            upiId: "",
          },
          baseSalary: base,
          deductions: calc.attendanceDeduction,
          netSalary,
          attendanceSummary: {
            monthKey: calc.monthKey,
            daysInMonth: calc.daysInMonth,
            presentDays: calc.presentDays,
            lateDays: calc.lateDays,
            halfDays: calc.halfDays,
            leaveDays: calc.leaveDays,
            absentDays: calc.absentDays,
            holidayDays: calc.holidayDays,
            paidLeaveAllowance: calc.paidLeaveAllowance,
            paidLeaveUsed: calc.paidLeaveUsed,
            payableDays: calc.payableDays,
            totalHours: calc.totalHours,
            calculationMode: calc.calculationMode,
          },
          existingSalaryId: existing ? String(existing._id) : null,
          existingStatus: existing?.status || null,
        };
      });

      return NextResponse.json({
        success: true,
        month: targetMonth,
        year: targetYear,
        monthKey,
        mode,
        preview,
      });
    }

    const query: Record<string, unknown> = {};
    if (employeeId) query.employeeId = employeeId;
    if (country && country !== "All") query.country = country;
    if (university && university !== "All") query.university = university;
    if (month && month !== "All") query.month = month;
    if (yearParam && yearParam !== "All") query.year = Number(yearParam);
    if (status && status !== "All") query.status = status;
    if (search) {
      query.$or = [
        { staffName: { $regex: search, $options: "i" } },
        { role: { $regex: search, $options: "i" } },
        { referenceNo: { $regex: search, $options: "i" } },
      ];
    }

    const salaries = await StaffSalary.find(query).sort({ createdAt: -1 });

    // Aggregate statistics efficiently using MongoDB aggregation matching current filters
    const [statsResult] = await StaffSalary.aggregate([
      ...(Object.keys(query).length > 0 ? [{ $match: query }] : []),
      {
        $group: {
          _id: null,
          totalStaff: { $sum: 1 },
          totalPayroll: { $sum: { $ifNull: ["$netSalary", 0] } },
          totalPaid: {
            $sum: {
              $cond: [{ $eq: ["$status", "Paid"] }, { $ifNull: ["$netSalary", 0] }, 0],
            },
          },
          totalPending: {
            $sum: {
              $cond: [{ $ne: ["$status", "Paid"] }, { $ifNull: ["$netSalary", 0] }, 0],
            },
          },
        },
      },
    ]);

    const metrics = statsResult || {
      totalStaff: 0,
      totalPayroll: 0,
      totalPaid: 0,
      totalPending: 0,
    };

    return NextResponse.json({
      success: true,
      metrics,
      salaries,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error loading salaries";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    // Batch generate / sync salary records from employee Attendance
    if (body.action === "generate_from_attendance") {
      const targetMonth = String(body.month || "December").trim();
      const targetYear = Number(body.year) || new Date().getFullYear();
      const mode: PayrollCalculationMode =
        body.mode === "absence_deduction" ? "absence_deduction" : "pro_rata";
      const overwritePending = body.overwritePending !== false;
      const monthKey = getMonthKeyFromNameYear(targetMonth, targetYear);

      interface SyncItemInput {
        employeeId: string;
        staffName: string;
        role?: string;
        country?: string;
        university?: string;
        email?: string;
        phone?: string;
        baseSalary: number;
        commission?: number;
        deductions?: number;
        netSalary?: number;
        bankDetails?: {
          bankName?: string;
          accountNumber?: string;
          ifscOrSwift?: string;
          upiId?: string;
        };
        attendanceSummary?: Record<string, unknown>;
        notes?: string;
      }

      let itemsToProcess: SyncItemInput[] = Array.isArray(body.items) ? body.items : [];

      if (itemsToProcess.length === 0) {
        const [employees, monthAttendance] = await Promise.all([
          User.find({
            isActive: { $ne: false },
            accountType: { $ne: "partner" as const },
          })
            .select("-password")
            .sort({ name: 1 })
            .lean(),
          Attendance.find({ month: monthKey }).lean(),
        ]);

        const attByUser = new Map<string, AttendanceRecordForPayroll[]>();
        for (const rec of monthAttendance) {
          const uid = String(rec.userId);
          const list = attByUser.get(uid) || [];
          list.push(rec);
          attByUser.set(uid, list);
        }

        itemsToProcess = employees.map((emp) => {
          const uid = String(emp._id);
          const base = Number(emp.baseSalary || 0);
          const paidLeaveAllowance = Number(emp.paidLeavePerMonth || 0);
          const calc = computeAttendancePayroll({
            monthKey,
            baseSalary: base,
            records: attByUser.get(uid) || [],
            mode,
            paidLeaveAllowance,
          });
          return {
            employeeId: uid,
            staffName: emp.name,
            role: emp.designation || "Local Coordinator",
            country: emp.assignedCountry || "India",
            university: emp.assignedUniversity || "All Campuses",
            email: emp.email || "",
            phone: emp.phone || "",
            baseSalary: base,
            deductions: calc.attendanceDeduction,
            netSalary: Math.max(0, calc.earnedBaseSalary),
            bankDetails: emp.bankDetails,
            attendanceSummary: {
              monthKey: calc.monthKey,
              daysInMonth: calc.daysInMonth,
              presentDays: calc.presentDays,
              lateDays: calc.lateDays,
              halfDays: calc.halfDays,
              leaveDays: calc.leaveDays,
              absentDays: calc.absentDays,
              holidayDays: calc.holidayDays,
              paidLeaveAllowance: calc.paidLeaveAllowance,
              paidLeaveUsed: calc.paidLeaveUsed,
              payableDays: calc.payableDays,
              totalHours: calc.totalHours,
              calculationMode: calc.calculationMode,
            },
          };
        });
      }

      let createdCount = 0;
      let updatedCount = 0;
      let skippedPaidCount = 0;

      for (const item of itemsToProcess) {
        if (!item.employeeId || !item.staffName) continue;
        const base = Math.max(0, Number(item.baseSalary) || 0);
        const deductions = Math.max(0, Number(item.deductions) || 0);
        const netSalary =
          item.netSalary !== undefined
            ? Math.max(0, Number(item.netSalary) || 0)
            : Math.max(0, base - deductions);

        const existing = await StaffSalary.findOne({
          employeeId: item.employeeId,
          month: targetMonth,
          year: targetYear,
        });

        if (existing) {
          if (existing.status === "Paid") {
            skippedPaidCount += 1;
            continue;
          }
          if (!overwritePending) continue;
          existing.staffName = item.staffName;
          existing.role = item.role || existing.role;
          existing.country = item.country || existing.country;
          existing.university = item.university || existing.university;
          existing.baseSalary = base;
          existing.commission = 0;
          existing.deductions = deductions;
          existing.netSalary = netSalary;
          if (item.attendanceSummary) {
            existing.set("attendanceSummary", item.attendanceSummary);
          }
          if (item.notes !== undefined) existing.notes = item.notes;
          await existing.save();
          updatedCount += 1;
        } else {
          await StaffSalary.create({
            employeeId: item.employeeId,
            staffName: item.staffName,
            role: item.role || "Local Coordinator",
            country: item.country || "India",
            university: item.university || "All Campuses",
            month: targetMonth,
            year: targetYear,
            baseSalary: base,
            commission: 0,
            deductions,
            netSalary,
            currency: "INR",
            status: "Pending",
            paymentMode: "Bank Transfer (NEFT/IMPS)",
            phone: item.phone || "",
            email: item.email || "",
            bankDetails: {
              bankName: item.bankDetails?.bankName || "State Bank of India",
              accountNumber: item.bankDetails?.accountNumber || "",
              ifscOrSwift: item.bankDetails?.ifscOrSwift || "",
              upiId: item.bankDetails?.upiId || "",
            },
            attendanceSummary: item.attendanceSummary || {
              monthKey,
              daysInMonth: 0,
              presentDays: 0,
              lateDays: 0,
              halfDays: 0,
              leaveDays: 0,
              absentDays: 0,
              holidayDays: 0,
              payableDays: 0,
              totalHours: 0,
              calculationMode: mode,
            },
            notes:
              item.notes ||
              `Auto-calculated from ${targetMonth} ${targetYear} attendance (${mode === "pro_rata" ? "Payable Days" : "Absence Deduction"})`,
          });
          createdCount += 1;
        }
      }

      try {
        await ActivityLog.create({
          user_name: "Super Admin",
          action: "attendance_payroll_synced",
          module: "salaries",
          description: `Generated attendance-based payroll for ${targetMonth} ${targetYear}: ${createdCount} created, ${updatedCount} updated, ${skippedPaidCount} paid skipped`,
        });
      } catch {}

      return NextResponse.json({
        success: true,
        createdCount,
        updatedCount,
        skippedPaidCount,
        message: `Payroll synced for ${targetMonth} ${targetYear}: ${createdCount} created, ${updatedCount} updated${skippedPaidCount > 0 ? `, ${skippedPaidCount} already paid skipped` : ""}.`,
      });
    }

    const baseSalary = Number(body.baseSalary) || 0;
    const deductions = Number(body.deductions) || 0;
    const netSalary =
      body.netSalary !== undefined
        ? Math.max(0, Number(body.netSalary) || 0)
        : Math.max(0, baseSalary - deductions);

    let attendanceSummary = body.attendanceSummary;
    if (!attendanceSummary && body.employeeId && body.month && body.year) {
      const monthKey = getMonthKeyFromNameYear(body.month, Number(body.year));
      const [recs, empDoc] = await Promise.all([
        Attendance.find({ userId: body.employeeId, month: monthKey }).lean(),
        User.findById(body.employeeId).select("paidLeavePerMonth").lean(),
      ]);
      if (recs.length > 0) {
        const calc = computeAttendancePayroll({
          monthKey,
          baseSalary,
          records: recs,
          mode: "pro_rata",
          paidLeaveAllowance: Number(empDoc?.paidLeavePerMonth || 0),
        });
        attendanceSummary = {
          monthKey: calc.monthKey,
          daysInMonth: calc.daysInMonth,
          presentDays: calc.presentDays,
          lateDays: calc.lateDays,
          halfDays: calc.halfDays,
          leaveDays: calc.leaveDays,
          absentDays: calc.absentDays,
          holidayDays: calc.holidayDays,
          paidLeaveAllowance: calc.paidLeaveAllowance,
          paidLeaveUsed: calc.paidLeaveUsed,
          payableDays: calc.payableDays,
          totalHours: calc.totalHours,
          calculationMode: "manual",
        };
      }
    }

    const newSalary = await StaffSalary.create({
      employeeId: body.employeeId || null,
      staffName: body.staffName,
      role: body.role || "Local Coordinator",
      country: body.country || "Uzbekistan",
      university: body.university || "Samarkand State Medical University",
      month: body.month || "November",
      year: Number(body.year) || 2026,
      baseSalary,
      commission: 0,
      deductions,
      netSalary,
      currency: body.currency || "INR",
      status: body.status || "Pending",
      paymentDate: body.status === "Paid" ? body.paymentDate || new Date().toISOString().split("T")[0] : "",
      paymentMode: body.paymentMode || "Bank Transfer (NEFT/IMPS)",
      referenceNo: body.referenceNo || "",
      phone: body.phone || "",
      email: body.email || "",
      bankDetails: body.bankDetails || {
        bankName: "State Bank of India",
        accountNumber: "389201928374",
        ifscOrSwift: "SBIN0001234",
        upiId: "",
      },
      ...(attendanceSummary ? { attendanceSummary } : {}),
      notes: body.notes || "",
    });

    try {
      await ActivityLog.create({
        user_name: "Super Admin",
        action: "created",
        module: "salaries",
        record_id: newSalary._id.toString(),
        description: `Disbursed fee/salary of ₹${newSalary.netSalary} for ${newSalary.staffName} (${newSalary.month} ${newSalary.year}) - Status: ${newSalary.status}`,
      });
    } catch {}

    return NextResponse.json({
      success: true,
      message: `Salary record for ${newSalary.staffName} created successfully!`,
      salary: newSalary,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error creating salary";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    const salary = await StaffSalary.findById(body.id);
    if (!salary) {
      return NextResponse.json({ success: false, error: "Salary record not found" }, { status: 404 });
    }

    if (body.staffName !== undefined) salary.staffName = String(body.staffName).trim();
    if (body.role !== undefined) salary.role = String(body.role).trim();
    if (body.country !== undefined) salary.country = String(body.country).trim();
    if (body.university !== undefined) salary.university = String(body.university).trim();
    if (body.month !== undefined) salary.month = String(body.month).trim();
    if (body.year !== undefined) salary.year = Number(body.year) || salary.year;
    if (body.phone !== undefined) salary.phone = String(body.phone || "").trim();
    if (body.email !== undefined) salary.email = String(body.email || "").trim();

    if (body.status !== undefined) {
      salary.status = body.status;
      if (body.status === "Paid" && !salary.paymentDate) {
        salary.paymentDate = new Date().toISOString().split("T")[0];
      }
    }
    if (body.paymentDate !== undefined) salary.paymentDate = body.paymentDate;
    if (body.paymentMode !== undefined) salary.paymentMode = body.paymentMode;
    if (body.referenceNo !== undefined) salary.referenceNo = body.referenceNo;
    if (body.baseSalary !== undefined) salary.baseSalary = Number(body.baseSalary);
    salary.commission = 0;
    if (body.deductions !== undefined) salary.deductions = Number(body.deductions);
    if (body.notes !== undefined) salary.notes = body.notes;
    if (body.bankDetails) {
      salary.bankDetails = {
        bankName: body.bankDetails.bankName ?? salary.bankDetails?.bankName ?? "",
        accountNumber: body.bankDetails.accountNumber ?? salary.bankDetails?.accountNumber ?? "",
        ifscOrSwift: body.bankDetails.ifscOrSwift ?? salary.bankDetails?.ifscOrSwift ?? "",
        upiId: body.bankDetails.upiId ?? salary.bankDetails?.upiId ?? "",
      };
    }

    salary.netSalary =
      body.netSalary !== undefined && body.netSalary !== ""
        ? Math.max(0, Number(body.netSalary) || 0)
        : Math.max(0, (salary.baseSalary || 0) - (salary.deductions || 0));

    await salary.save();

    try {
      await ActivityLog.create({
        user_name: "Super Admin",
        action: "updated",
        module: "salaries",
        record_id: salary._id.toString(),
        description: `Updated salary/fee record for ${salary.staffName} (Status: ${salary.status}, Net: ₹${salary.netSalary})`,
      });
    } catch {}

    return NextResponse.json({
      success: true,
      message: `Salary record for ${salary.staffName} updated successfully!`,
      salary,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error updating salary";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "Salary ID required" }, { status: 400 });
    }

    const deleted = await StaffSalary.findByIdAndDelete(id);
    if (deleted) {
      try {
        await ActivityLog.create({
          user_name: "Super Admin",
          action: "deleted",
          module: "salaries",
          record_id: id,
          description: `Deleted salary record for ${deleted.staffName} (${deleted.month} ${deleted.year})`,
        });
      } catch {}
    }
    return NextResponse.json({ success: true, message: "Salary record deleted successfully" });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error deleting salary";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
