import mongoose, { Schema, Document, Model } from "mongoose";

export type FunnelStage =
  | "New Inquiry"
  | "Counseling"
  | "Docs Verified"
  | "Admission Letter"
  | "Visa Issued"
  | "Enrolled"
  | "Closed/Lost";

export interface IStudentLead extends Document {
  fullName: string;
  phone: string;
  email?: string;
  state: string;
  city: string;
  neetScore: number;
  pcbPercentage: number;
  targetCountry: string;
  targetUniversity: string;
  intakeYear: string;
  stage: FunnelStage;
  counselor: string;
  passportStatus: "Available" | "Applied" | "Not Applied";
  budget?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const StudentLeadSchema = new Schema<IStudentLead>(
  {
    fullName: {
      type: String,
      required: [true, "Student full name is required"],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      default: "",
    },
    state: {
      type: String,
      default: "Delhi NCR",
      trim: true,
    },
    city: {
      type: String,
      default: "",
      trim: true,
    },
    neetScore: {
      type: Number,
      default: 0,
    },
    pcbPercentage: {
      type: Number,
      default: 0,
    },
    targetCountry: {
      type: String,
      required: true,
      default: "Uzbekistan",
      trim: true,
    },
    targetUniversity: {
      type: String,
      default: "Samarkand State Medical University",
      trim: true,
    },
    intakeYear: {
      type: String,
      default: "2026-2027",
    },
    stage: {
      type: String,
      required: true,
      default: "New Inquiry",
      enum: [
        "New Inquiry",
        "Counseling",
        "Docs Verified",
        "Admission Letter",
        "Visa Issued",
        "Enrolled",
        "Closed/Lost",
      ],
    },
    counselor: {
      type: String,
      default: "Senior Abroad Advisor",
      trim: true,
    },
    passportStatus: {
      type: String,
      default: "Available",
      enum: ["Available", "Applied", "Not Applied"],
    },
    budget: {
      type: String,
      default: "₹20 - ₹25 Lakhs",
      trim: true,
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
  delete mongoose.models.StudentLead;
}

const StudentLead: Model<IStudentLead> =
  mongoose.models.StudentLead ||
  mongoose.model<IStudentLead>("StudentLead", StudentLeadSchema);

export default StudentLead;
