import mongoose, { Schema, Document, Model } from "mongoose";

export const COMPLAINT_STATUSES = [
  "New",
  "Assigned",
  "Accepted",
  "Contacted",
  "In Progress",
  "Resolved",
] as const;

export type ComplaintStatus = (typeof COMPLAINT_STATUSES)[number];

export const COMPLAINT_CATEGORIES = [
  "Hostel & Mess",
  "University & Academics",
  "Visa & Documentation",
  "Fees & Billing",
  "Health & Safety",
  "General Support",
] as const;

export const COMPLAINT_PRIORITIES = ["Low", "Medium", "High", "Urgent"] as const;
export type ComplaintPriority = (typeof COMPLAINT_PRIORITIES)[number];

export interface IComplaintUpdate {
  status: ComplaintStatus;
  note: string;
  actionType:
    | "registered"
    | "assigned"
    | "accepted"
    | "contacted"
    | "progress"
    | "resolved";
  updatedById?: mongoose.Types.ObjectId | null;
  updatedByName: string;
  updatedByEmail: string;
  updatedByRole: string;
  createdAt: Date;
}

export interface IComplaintEmailLog {
  event:
    | "student_registered"
    | "employee_assigned"
    | "student_accepted"
    | "student_status_updated";
  to: string;
  status: "sent" | "failed" | "skipped";
  messageId?: string;
  error?: string;
  timestamp: Date;
}

export interface IStudentComplaint extends Document {
  complaintId: string;
  studentId?: mongoose.Types.ObjectId | null;
  studentCode?: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  studentCountry?: string;
  studentUniversity?: string;
  category: string;
  priority: ComplaintPriority;
  subject: string;
  description: string;
  status: ComplaintStatus;
  registeredBy: {
    userId: mongoose.Types.ObjectId;
    name: string;
    email: string;
    phone?: string;
  };
  assignedTo?: {
    userId: mongoose.Types.ObjectId;
    name: string;
    email: string;
    phone?: string;
    assignedCountry?: string;
    assignedUniversity?: string;
    assignedAt?: Date;
    assignedById?: mongoose.Types.ObjectId;
    assignedByName?: string;
  } | null;
  acceptedAt?: Date | null;
  contactedAt?: Date | null;
  resolvedAt?: Date | null;
  resolutionSummary?: string;
  updates: IComplaintUpdate[];
  emailLogs: IComplaintEmailLog[];
  createdAt: Date;
  updatedAt: Date;
}

const ComplaintUpdateSchema = new Schema<IComplaintUpdate>(
  {
    status: {
      type: String,
      enum: COMPLAINT_STATUSES,
      required: true,
    },
    note: {
      type: String,
      required: true,
      trim: true,
    },
    actionType: {
      type: String,
      enum: [
        "registered",
        "assigned",
        "accepted",
        "contacted",
        "progress",
        "resolved",
      ],
      required: true,
    },
    updatedById: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    updatedByName: {
      type: String,
      required: true,
      trim: true,
    },
    updatedByEmail: {
      type: String,
      default: "",
      trim: true,
    },
    updatedByRole: {
      type: String,
      default: "Staff",
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const ComplaintEmailLogSchema = new Schema<IComplaintEmailLog>(
  {
    event: {
      type: String,
      enum: [
        "student_registered",
        "employee_assigned",
        "student_accepted",
        "student_status_updated",
      ],
      required: true,
    },
    to: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["sent", "failed", "skipped"],
      required: true,
    },
    messageId: {
      type: String,
      default: "",
    },
    error: {
      type: String,
      default: "",
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const StudentComplaintSchema = new Schema<IStudentComplaint>(
  {
    complaintId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    studentId: {
      type: Schema.Types.ObjectId,
      ref: "StudentPortalAccount",
      default: null,
      index: true,
    },
    studentCode: {
      type: String,
      default: "",
      trim: true,
    },
    studentName: {
      type: String,
      required: [true, "Student name is required"],
      trim: true,
    },
    studentEmail: {
      type: String,
      required: [true, "Student email is required"],
      lowercase: true,
      trim: true,
      index: true,
    },
    studentPhone: {
      type: String,
      required: [true, "Student contact number is required"],
      trim: true,
    },
    studentCountry: {
      type: String,
      default: "Mongolia",
      trim: true,
    },
    studentUniversity: {
      type: String,
      default: "",
      trim: true,
    },
    category: {
      type: String,
      default: "General Support",
      trim: true,
    },
    priority: {
      type: String,
      enum: COMPLAINT_PRIORITIES,
      default: "Medium",
    },
    subject: {
      type: String,
      required: [true, "Complaint subject is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Complaint description is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: COMPLAINT_STATUSES,
      default: "New",
      index: true,
    },
    registeredBy: {
      userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      name: { type: String, required: true, trim: true },
      email: { type: String, default: "", trim: true },
      phone: { type: String, default: "", trim: true },
    },
    assignedTo: {
      type: {
        userId: {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: true,
          index: true,
        },
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, trim: true },
        phone: { type: String, default: "" },
        assignedCountry: { type: String, default: "Mongolia" },
        assignedUniversity: { type: String, default: "" },
        assignedAt: { type: Date, default: Date.now },
        assignedById: { type: Schema.Types.ObjectId, ref: "User" },
        assignedByName: { type: String, default: "" },
      },
      default: null,
    },
    acceptedAt: {
      type: Date,
      default: null,
    },
    contactedAt: {
      type: Date,
      default: null,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    resolutionSummary: {
      type: String,
      default: "",
      trim: true,
    },
    updates: {
      type: [ComplaintUpdateSchema],
      default: [],
    },
    emailLogs: {
      type: [ComplaintEmailLogSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

StudentComplaintSchema.index({ "assignedTo.userId": 1, status: 1, createdAt: -1 });
StudentComplaintSchema.index({ createdAt: -1 });

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.StudentComplaint;
}

const StudentComplaint: Model<IStudentComplaint> =
  mongoose.models.StudentComplaint ||
  mongoose.model<IStudentComplaint>("StudentComplaint", StudentComplaintSchema);

export default StudentComplaint;
