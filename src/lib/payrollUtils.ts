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
 * - `pro_rata`: Pays strictly for Present + Late + Holiday + Approved Leave + 0.5 * Half-Day out of daysInMonth.
 * - `absence_deduction`: Deducts only explicit Absent (1.0), Half-Day (0.5), and Rejected/Unapproved Leave (1.0) from full baseSalary.
 */
export function computeAttendancePayroll(params: {
  monthKey: string;
  baseSalary: number;
  records: AttendanceRecordForPayroll[];
  mode: PayrollCalculationMode;
}): ComputedAttendanceSalary {
  const { monthKey, baseSalary, records, mode } = params;
  const daysInMonth = getDaysInMonthFromKey(monthKey);
  const cleanBase = Math.max(0, Number(baseSalary) || 0);

  let presentDays = 0;
  let lateDays = 0;
  let halfDays = 0;
  let leaveDays = 0;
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
      if (r.leaveRequest?.approvalStatus === "Rejected") {
        unpaidLeaveDays += 1;
      } else {
        leaveDays += 1;
      }
    }
  }

  const trackedDays =
    presentDays + lateDays + halfDays + leaveDays + unpaidLeaveDays + absentDays + holidayDays;
  const perDayRate = daysInMonth > 0 ? cleanBase / daysInMonth : 0;

  if (mode === "absence_deduction") {
    const unpaidDays = Number((absentDays + unpaidLeaveDays + halfDays * 0.5).toFixed(2));
    const payableDays = Math.max(0, Number((daysInMonth - unpaidDays).toFixed(2)));
    const attendanceDeduction = Math.min(cleanBase, Math.round(perDayRate * unpaidDays));
    const earnedBaseSalary = Math.max(0, cleanBase - attendanceDeduction);
    return {
      monthKey,
      daysInMonth,
      presentDays,
      lateDays,
      halfDays,
      leaveDays,
      absentDays: absentDays + unpaidLeaveDays,
      holidayDays,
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
  const payableDays = Number(
    (presentDays + lateDays + holidayDays + leaveDays + halfDays * 0.5).toFixed(2)
  );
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
    leaveDays,
    absentDays: absentDays + unpaidLeaveDays,
    holidayDays,
    unpaidDays,
    payableDays,
    trackedDays,
    totalHours: Number(totalHours.toFixed(1)),
    attendanceDeduction,
    earnedBaseSalary,
    calculationMode: mode,
  };
}
