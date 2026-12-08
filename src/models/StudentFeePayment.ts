import mongoose, { Schema, Document, Model } from "mongoose";

export interface IStudentFeePayment extends Document {
  studentId: mongoose.Types.ObjectId;
  studentName: string;
  passportNumber: string;
  country: string;
  university: string;
  receiptNumber: string;
  amount: number;
  currency: string;
  feeType:
    | "Tuition Fee"
    | "Hostel & Mess Fee"
    | "Visa & Registration"
    | "Installment 1"
    | "Installment 2"
    | "Full Annual Package";
  paymentMethod: "UPI / QR" | "Bank Transfer (NEFT/RTGS)" | "Card" | "Cash / Desk";
  transactionId: string;
  slipUrl?: string;
  status: "Verified" | "Pending Approval" | "Rejected";
  paymentDate: string; // YYYY-MM-DD
  verifiedBy?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const StudentFeePaymentSchema = new Schema<IStudentFeePayment>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: "StudentPortalAccount",
      required: true,
      index: true,
    },
    studentName: {
      type: String,
      required: true,
      trim: true,
    },
    passportNumber: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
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
    receiptNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      trim: true,
      uppercase: true,
      default: "USD",
    },
    feeType: {
      type: String,
      enum: [
        "Tuition Fee",
        "Hostel & Mess Fee",
        "Visa & Registration",
        "Installment 1",
        "Installment 2",
        "Full Annual Package",
      ],
      default: "Installment 1",
    },
    paymentMethod: {
      type: String,
      enum: [
        "UPI / QR",
        "Bank Transfer (NEFT/RTGS)",
        "Card",
        "Cash / Desk",
      ],
      default: "UPI / QR",
    },
    transactionId: {
      type: String,
      required: true,
      trim: true,
    },
    slipUrl: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["Verified", "Pending Approval", "Rejected"],
      default: "Verified",
    },
    paymentDate: {
      type: String,
      required: true,
    },
    verifiedBy: {
      type: String,
      default: "Central Accounts Desk",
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
  delete mongoose.models.StudentFeePayment;
}

const StudentFeePayment: Model<IStudentFeePayment> =
  mongoose.models.StudentFeePayment ||
  mongoose.model<IStudentFeePayment>(
    "StudentFeePayment",
    StudentFeePaymentSchema
  );

export default StudentFeePayment;
