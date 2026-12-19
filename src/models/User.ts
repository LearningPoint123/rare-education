import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  adminViewPasswordEnc?: string;
  role: "admin" | "user";
  accountType?: "staff" | "partner";
  agencyName?: string;
  permissions?: string[];
  phone?: string;
  designation?: string;
  isActive?: boolean;
  avatar?: string;
  // Employee Fee & Compensation Setup
  baseSalary?: number;
  paidLeavePerMonth?: number;
  feeType?: "Monthly Fixed" | "Commission / Per Admission" | "Hybrid (Fixed + Commission)" | "Per Student Support Fee";
  commissionRate?: number;
  assignedCountry?: string;
  assignedUniversity?: string;
  assignedUniversities?: string[];
  bankDetails?: {
    bankName: string;
    accountNumber: string;
    ifscOrSwift: string;
    upiId?: string;
  };
  panNumber?: string;
  joiningDate?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false, // Don't return password in normal queries
    },
    adminViewPasswordEnc: {
      type: String,
      default: "",
      select: false, // Encrypted copy decryptable only for Super Admin recovery view
    },
    role: {
      type: String,
      enum: ["admin", "user"],
      default: "admin",
    },
    accountType: {
      type: String,
      enum: ["staff", "partner"],
      default: "staff",
      index: true,
    },
    agencyName: {
      type: String,
      default: "",
      trim: true,
    },
    permissions: {
      type: [String],
      default: [],
    },
    phone: {
      type: String,
      default: "",
    },
    designation: {
      type: String,
      default: "Consultant / Staff",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    avatar: {
      type: String,
      default: "",
    },
    baseSalary: {
      type: Number,
      default: 0,
      min: 0,
    },
    paidLeavePerMonth: {
      type: Number,
      default: 0,
      min: 0,
      max: 31,
    },
    feeType: {
      type: String,
      enum: [
        "Monthly Fixed",
        "Commission / Per Admission",
        "Hybrid (Fixed + Commission)",
        "Per Student Support Fee",
      ],
      default: "Monthly Fixed",
    },
    commissionRate: {
      type: Number,
      default: 0,
      min: 0,
    },
    assignedCountry: {
      type: String,
      default: "Uzbekistan",
      trim: true,
    },
    assignedUniversity: {
      type: String,
      default: "Samarkand State Medical University",
      trim: true,
    },
    assignedUniversities: {
      type: [String],
      default: [],
    },
    bankDetails: {
      bankName: { type: String, default: "" },
      accountNumber: { type: String, default: "" },
      ifscOrSwift: { type: String, default: "" },
      upiId: { type: String, default: "" },
    },
    panNumber: {
      type: String,
      default: "",
      trim: true,
    },
    joiningDate: {
      type: String,
      default: "",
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

// Prevent stale schema in Next.js development HMR
if (process.env.NODE_ENV === "development") {
  delete mongoose.models.User;
}

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
