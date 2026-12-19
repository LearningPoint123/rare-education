import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAttendanceSnapshot {
  monthKey: string; // YYYY-MM
  daysInMonth: number;
  presentDays: number;
  lateDays: number;
  halfDays: number;
  leaveDays: number;
  absentDays: number;
  holidayDays: number;
  paidLeaveAllowance?: number;
  paidLeaveUsed?: number;
  payableDays: number;
  totalHours: number;
  calculationMode: "pro_rata" | "absence_deduction" | "manual";
}

export interface IStaffSalary extends Document {
  employeeId?: mongoose.Types.ObjectId;
  staffName: string;
  role: string;
  country: string;
  university: string;
  month: string; // e.g. "November"
  year: number; // e.g. 2026
  baseSalary: number;
  commission: number;
  deductions: number;
  netSalary: number;
  currency: "INR" | "USD";
  status: "Paid" | "Pending" | "Processing";
  paymentDate?: string; // YYYY-MM-DD
  paymentMode: "Bank Transfer (NEFT/IMPS)" | "UPI" | "Cash Voucher" | "Cheque";
  referenceNo?: string;
  phone?: string;
  email?: string;
  bankDetails: {
    bankName: string;
    accountNumber: string;
    ifscOrSwift: string;
    upiId?: string;
  };
  attendanceSummary?: IAttendanceSnapshot;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const StaffSalarySchema = new Schema<IStaffSalary>(
  {
    employeeId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    staffName: {
      type: String,
      required: [true, "Staff name is required"],
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
      default: "Local Coordinator",
    },
    country: {
      type: String,
      required: true,
      trim: true,
    },
    university: {
      type: String,
      required: true,
      trim: true,
    },
    month: {
      type: String,
      required: true,
      trim: true,
    },
    year: {
      type: Number,
      required: true,
      default: 2026,
    },
    baseSalary: {
      type: Number,
      required: true,
      min: 0,
    },
    commission: {
      type: Number,
      default: 0,
      min: 0,
    },
    deductions: {
      type: Number,
      default: 0,
      min: 0,
    },
    netSalary: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      enum: ["INR", "USD"],
      default: "INR",
    },
    status: {
      type: String,
      enum: ["Paid", "Pending", "Processing"],
      default: "Pending",
    },
    paymentDate: {
      type: String,
      default: "",
    },
    paymentMode: {
      type: String,
      enum: ["Bank Transfer (NEFT/IMPS)", "UPI", "Cash Voucher", "Cheque"],
      default: "Bank Transfer (NEFT/IMPS)",
    },
    referenceNo: {
      type: String,
      default: "",
      trim: true,
    },
    phone: {
      type: String,
      default: "",
      trim: true,
    },
    email: {
      type: String,
      default: "",
      trim: true,
    },
    bankDetails: {
      bankName: { type: String, default: "State Bank of India" },
      accountNumber: { type: String, default: "389201928374" },
      ifscOrSwift: { type: String, default: "SBIN0001234" },
      upiId: { type: String, default: "" },
    },
    attendanceSummary: {
      monthKey: { type: String, default: "" },
      daysInMonth: { type: Number, default: 0 },
      presentDays: { type: Number, default: 0 },
      lateDays: { type: Number, default: 0 },
      halfDays: { type: Number, default: 0 },
      leaveDays: { type: Number, default: 0 },
      absentDays: { type: Number, default: 0 },
      holidayDays: { type: Number, default: 0 },
      paidLeaveAllowance: { type: Number, default: 0 },
      paidLeaveUsed: { type: Number, default: 0 },
      payableDays: { type: Number, default: 0 },
      totalHours: { type: Number, default: 0 },
      calculationMode: {
        type: String,
        enum: ["pro_rata", "absence_deduction", "manual"],
        default: "manual",
      },
    },
    notes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.StaffSalary;
}

const StaffSalary: Model<IStaffSalary> =
  mongoose.models.StaffSalary ||
  mongoose.model<IStaffSalary>("StaffSalary", StaffSalarySchema);

export default StaffSalary;
