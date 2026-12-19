import mongoose, { Schema, Document, Model } from "mongoose";

export type AttendanceStatus =
  | "Present"
  | "Late"
  | "Half-Day"
  | "On Leave"
  | "Absent"
  | "Holiday";

export type WorkMode =
  | "Office"
  | "Remote / WFH"
  | "University Campus"
  | "Field Visit";

export type LeaveType =
  | "Paid Leave"
  | "Casual"
  | "Sick"
  | "Earned"
  | "Half-Day"
  | "Work From Home"
  | "";

export interface PunchLocation {
  address: string;
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  source: "GPS" | "Manual" | "IP" | "";
}

export interface IAttendance extends Document {
  userId: mongoose.Types.ObjectId;
  userName: string;
  userEmail: string;
  designation: string;
  assignedCountry: string;
  date: string; // YYYY-MM-DD (Asia/Kolkata)
  month: string; // YYYY-MM
  checkInTime: Date | null;
  checkOutTime: Date | null;
  workHours: number;
  status: AttendanceStatus;
  workMode: WorkMode;
  isLate: boolean;
  note: string;
  markedBy: "Self" | "Admin" | "System";
  updatedByName: string;
  checkInIp: string;
  checkOutIp: string;
  checkInLocation?: PunchLocation;
  checkOutLocation?: PunchLocation;
  leaveRequest: {
    requested: boolean;
    leaveType: LeaveType;
    reason: string;
    approvalStatus: "None" | "Pending" | "Approved" | "Rejected";
    reviewedBy?: string;
    reviewedAt?: Date | null;
  };
  createdAt: Date;
  updatedAt: Date;
}

const AttendanceSchema = new Schema<IAttendance>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    userName: {
      type: String,
      required: true,
      trim: true,
    },
    userEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    designation: {
      type: String,
      default: "Staff",
    },
    assignedCountry: {
      type: String,
      default: "India",
    },
    date: {
      type: String,
      required: true,
      index: true,
    },
    month: {
      type: String,
      required: true,
      index: true,
    },
    checkInTime: {
      type: Date,
      default: null,
    },
    checkOutTime: {
      type: Date,
      default: null,
    },
    workHours: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ["Present", "Late", "Half-Day", "On Leave", "Absent", "Holiday"],
      default: "Present",
    },
    workMode: {
      type: String,
      enum: ["Office", "Remote / WFH", "University Campus", "Field Visit"],
      default: "Office",
    },
    isLate: {
      type: Boolean,
      default: false,
    },
    note: {
      type: String,
      default: "",
      trim: true,
    },
    markedBy: {
      type: String,
      enum: ["Self", "Admin", "System"],
      default: "Self",
    },
    updatedByName: {
      type: String,
      default: "",
    },
    checkInIp: {
      type: String,
      default: "",
    },
    checkOutIp: {
      type: String,
      default: "",
    },
    checkInLocation: {
      address: { type: String, default: "" },
      latitude: { type: Number, default: null },
      longitude: { type: Number, default: null },
      accuracy: { type: Number, default: null },
      source: { type: String, enum: ["GPS", "Manual", "IP", ""], default: "" },
    },
    checkOutLocation: {
      address: { type: String, default: "" },
      latitude: { type: Number, default: null },
      longitude: { type: Number, default: null },
      accuracy: { type: Number, default: null },
      source: { type: String, enum: ["GPS", "Manual", "IP", ""], default: "" },
    },
    leaveRequest: {
      requested: { type: Boolean, default: false },
      leaveType: {
        type: String,
        enum: ["Paid Leave", "Casual", "Sick", "Earned", "Half-Day", "Work From Home", ""],
        default: "",
      },
      reason: { type: String, default: "" },
      approvalStatus: {
        type: String,
        enum: ["None", "Pending", "Approved", "Rejected"],
        default: "None",
      },
      reviewedBy: { type: String, default: "" },
      reviewedAt: { type: Date, default: null },
    },
  },
  {
    timestamps: true,
  }
);

AttendanceSchema.index({ userId: 1, date: 1 }, { unique: true });

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.Attendance;
}

const Attendance: Model<IAttendance> =
  mongoose.models.Attendance || mongoose.model<IAttendance>("Attendance", AttendanceSchema);

export default Attendance;
