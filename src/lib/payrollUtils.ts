export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export type PayrollCalculationMode = "pro_rata" | "absence_deduction";

export interface AttendanceRecordForPayroll {
  status?: string;
  workHours?: number;
  leaveRequest?: {
    requested?: boolean;
    leaveType?: string;
    approvalStatus?: string;
  };
}

export interface ComputedAttendanceSalary {
  monthKey: string;
  daysInMonth: number;
  presentDays: number;
  lateDays: number;
  halfDays: number;
  leaveDays: number;
  absentDays: number;
  holidayDays: number;
  paidLeaveAllowance: number;
  paidLeaveUsed: number;
  unpaidDays: number;
  payableDays: number;
  trackedDays: number;
  totalHours: number;
  attendanceDeduction: number;
  earnedBaseSalary: number;
  calculationMode: PayrollCalculationMode;
}

export function getMonthKeyFromNameYear(monthName: string, year: number): string {
  const idx = MONTH_NAMES.findIndex(
    (m) => m.toLowerCase() === String(monthName || "").trim().toLowerCase()
  );
  const monthNum = idx >= 0 ? idx + 1 : new Date().getMonth() + 1;
  return `${year}-${String(monthNum).padStart(2, "0")}`;
}

export function getDaysInMonthFromKey(monthKey: string): number {
  const [yStr, mStr] = monthKey.split("-");
  const y = Number(yStr);
  const m = Number(mStr);
  if (!y || !m || m < 1 || m > 12) return 30;
  return new Date(y, m, 0).getDate();
}

/**
 * Computes attendance-adjusted base salary & deduction for one employee in a given YYYY-MM month.
 * - `paidLeaveAllowance`: Monthly Paid Leave quota configured by Super Admin (e.g., 1 day/mo).
 *   When > 0, up to `paidLeaveAllowance` days of Approved Leaves + Absent days are covered as Paid Leave (0 deduction),
 *   and any days beyond the quota are deducted.
 * - `pro_rata`: Pays for Present + Late + Holiday + Paid Leave + 0.5 * Half-Day out of daysInMonth.
 * - `absence_deduction`: Deducts unpaid absences/excess leave/half-days from full baseSalary.
 */
export function computeAttendancePayroll(params: {
  monthKey: string;
  baseSalary: number;
  records: AttendanceRecordForPayroll[];
  mode: PayrollCalculationMode;
  paidLeaveAllowance?: number;
}): ComputedAttendanceSalary {
  const { monthKey, baseSalary, records, mode, paidLeaveAllowance = 0 } = params;
  const daysInMonth = getDaysInMonthFromKey(monthKey);
  const cleanBase = Math.max(0, Number(baseSalary) || 0);
  const quota = Math.max(0, Math.min(daysInMonth, Number(paidLeaveAllowance) || 0));

  let presentDays = 0;
  let lateDays = 0;
  let halfDays = 0;
  let explicitPaidLeaveDays = 0;
  let approvedRegularLeaveDays = 0;
  let unpaidLeaveDays = 0;
  let absentDays = 0;
  let holidayDays = 0;
  let totalHours = 0;

  for (const r of records) {
    totalHours += Number(r.workHours || 0);
    if (r.status === "Present") {
      presentDays += 1;
    } else if (r.status === "Late") {
      lateDays += 1;
    } else if (r.status === "Half-Day") {
      halfDays += 1;
    } else if (r.status === "Holiday") {
      holidayDays += 1;
    } else if (r.status === "Absent") {
      absentDays += 1;
    } else if (r.status === "On Leave") {
      if (r.leaveRequest?.approvalStatus === "Approved" || !r.leaveRequest?.requested) {
        if (r.leaveRequest?.leaveType === "Paid Leave") {
          explicitPaidLeaveDays += 1;
        } else {
          approvedRegularLeaveDays += 1;
        }
      } else if (r.leaveRequest?.approvalStatus === "Rejected") {
        unpaidLeaveDays += 1;
      }
      // Pending leave requests do not count as paid leave until Super Admin approves them
    }
  }

  const totalLeaveDays = explicitPaidLeaveDays + approvedRegularLeaveDays;
  const trackedDays =
    presentDays + lateDays + halfDays + totalLeaveDays + unpaidLeaveDays + absentDays + holidayDays;
  const perDayRate = daysInMonth > 0 ? cleanBase / daysInMonth : 0;

  let paidLeaveUsed = 0;
  let effectiveUnpaidDays = 0;

  if (quota > 0) {
    const eligibleChhutti = approvedRegularLeaveDays + absentDays;
    const quotaCovered = Math.min(quota, eligibleChhutti);
    paidLeaveUsed = Number((explicitPaidLeaveDays + quotaCovered).toFixed(2));
    const excessChhutti = Math.max(0, eligibleChhutti - quotaCovered);
    effectiveUnpaidDays = excessChhutti + unpaidLeaveDays + halfDays * 0.5;
  } else {
    paidLeaveUsed = Number(totalLeaveDays.toFixed(2));
    effectiveUnpaidDays = absentDays + unpaidLeaveDays + halfDays * 0.5;
  }

  if (mode === "absence_deduction") {
    const unpaidDays = Number(effectiveUnpaidDays.toFixed(2));
    const payableDays = Math.max(0, Number((daysInMonth - unpaidDays).toFixed(2)));
    const attendanceDeduction = Math.min(cleanBase, Math.round(perDayRate * unpaidDays));
    const earnedBaseSalary = Math.max(0, cleanBase - attendanceDeduction);
    return {
      monthKey,
      daysInMonth,
      presentDays,
      lateDays,
      halfDays,
      leaveDays: totalLeaveDays,
      absentDays: absentDays + unpaidLeaveDays,
      holidayDays,
      paidLeaveAllowance: quota,
      paidLeaveUsed,
      unpaidDays,
      payableDays,
      trackedDays,
      totalHours: Number(totalHours.toFixed(1)),
      attendanceDeduction,
      earnedBaseSalary,
      calculationMode: mode,
    };
  }

  // pro_rata mode
  const rawPayable = presentDays + lateDays + holidayDays + paidLeaveUsed + halfDays * 0.5;
  const payableDays = Math.min(daysInMonth, Number(rawPayable.toFixed(2)));
  const unpaidDays = Math.max(0, Number((daysInMonth - payableDays).toFixed(2)));
  const earnedBaseSalary =
    payableDays >= daysInMonth
      ? cleanBase
      : Math.min(cleanBase, Math.round(perDayRate * payableDays));
  const attendanceDeduction = Math.max(0, cleanBase - earnedBaseSalary);

  return {
    monthKey,
    daysInMonth,
    presentDays,
    lateDays,
    halfDays,
    leaveDays: totalLeaveDays,
    absentDays: absentDays + unpaidLeaveDays,
    holidayDays,
    paidLeaveAllowance: quota,
    paidLeaveUsed,
    unpaidDays,
    payableDays,
    trackedDays,
    totalHours: Number(totalHours.toFixed(1)),
    attendanceDeduction,
    earnedBaseSalary,
    calculationMode: mode,
  };
}
