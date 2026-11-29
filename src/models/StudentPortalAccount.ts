import mongoose, { Schema, Document, Model } from "mongoose";

export interface IFeeStructure {
  tuitionUSD: number;
  hostelUSD: number;
  messUSD: number;
  registrationUSD: number;
  tuitionINR: number;
  hostelINR: number;
  messINR: number;
  registrationINR: number;
}

export interface IStudentPortalAccount extends Document {
  fullName: string;
  passportNumber: string;
  dateOfBirth: string; // YYYY-MM-DD
  email: string;
  phone: string;
  password?: string;
  state: string;
  city: string;
  country: string; // e.g. Uzbekistan, Russia, Kazakhstan, etc.
  university: string; // e.g. Samarkand State Medical University
  course: string; // e.g. MD Physician / MBBS (English Medium)
  intakeYear: string; // e.g. 2026-2027
  admissionRefNo: string; // e.g. UG/MBBS/ADMN/2026/088
  admissionType?: "fresh" | "transfer";
  previousInstitution?: string;
  stage:
    | "Application Submitted"
    | "Docs Verified"
    | "Admission Letter Issued"
    | "Visa Approved"
    | "Enrolled & Studying";
  totalFeesUSD: number;
  totalFeesINR: number;
  paidFeesUSD: number;
  paidFeesINR: number;
  dueFeesUSD: number;
  dueFeesINR: number;
  feeStructure: IFeeStructure;
  avatar?: string;
  emergencyContact?: string;
  assignedCoordinator?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const FeeStructureSchema = new Schema<IFeeStructure>(
  {
    tuitionUSD: { type: Number, default: 3400 },
    hostelUSD: { type: Number, default: 600 },
    messUSD: { type: Number, default: 1200 },
    registrationUSD: { type: Number, default: 800 },
    tuitionINR: { type: Number, default: 285000 },
    hostelINR: { type: Number, default: 50000 },
    messINR: { type: Number, default: 100000 },
    registrationINR: { type: Number, default: 65000 },
  },
  { _id: false }
);

const StudentPortalAccountSchema = new Schema<IStudentPortalAccount>(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
    },
    passportNumber: {
      type: String,
      required: [true, "Passport number is required"],
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    dateOfBirth: {
      type: String,
      required: [true, "Date of birth is required"],
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    password: {
      type: String,
      default: "123456",
    },
    state: {
      type: String,
      default: "Uttar Pradesh",
      trim: true,
    },
    city: {
      type: String,
      default: "Lucknow",
      trim: true,
    },
    country: {
      type: String,
      required: true,
      default: "Uzbekistan",
      trim: true,
    },
    university: {
      type: String,
      required: true,
      default: "Samarkand State Medical University",
      trim: true,
    },
    course: {
      type: String,
      default: "General Medicine - MD Physician (MBBS Equivalent)",
      trim: true,
    },
    intakeYear: {
      type: String,
      default: "2026-2027",
      trim: true,
    },
    admissionRefNo: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    admissionType: {
      type: String,
      enum: ["fresh", "transfer"],
      default: "fresh",
    },
    previousInstitution: {
      type: String,
      default: "",
      trim: true,
    },
    stage: {
      type: String,
      enum: [
        "Application Submitted",
        "Docs Verified",
        "Admission Letter Issued",
        "Visa Approved",
        "Enrolled & Studying",
      ],
      default: "Admission Letter Issued",
    },
    totalFeesUSD: { type: Number, default: 6000 },
    totalFeesINR: { type: Number, default: 500000 },
    paidFeesUSD: { type: Number, default: 2000 },
    paidFeesINR: { type: Number, default: 165000 },
    dueFeesUSD: { type: Number, default: 4000 },
    dueFeesINR: { type: Number, default: 335000 },
    feeStructure: {
      type: FeeStructureSchema,
      default: () => ({
        tuitionUSD: 3400,
        hostelUSD: 600,
        messUSD: 1200,
        registrationUSD: 800,
        tuitionINR: 285000,
        hostelINR: 50000,
        messINR: 100000,
        registrationINR: 65000,
      }),
    },
    avatar: {
      type: String,
      default: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400",
    },
    emergencyContact: {
      type: String,
      default: "+91 98765 43210 (Father)",
    },
    assignedCoordinator: {
      type: String,
      default: "Dr. Farrukh (On-ground Tashkent & Samarkand Head)",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.StudentPortalAccount;
}

const StudentPortalAccount: Model<IStudentPortalAccount> =
  mongoose.models.StudentPortalAccount ||
  mongoose.model<IStudentPortalAccount>(
    "StudentPortalAccount",
    StudentPortalAccountSchema
  );

export default StudentPortalAccount;
