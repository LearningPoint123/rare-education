import mongoose, { Schema, Document, Model } from "mongoose";

export type UniversityFeeRequestStatus =
  | "Draft"
  | "Pending Approval"
  | "Under Review"
  | "Clarification Required"
  | "Approved"
  | "Rejected"
  | "Reversed";

export interface IDecisionHistoryItem {
  action: "SUBMITTED" | "RESUBMITTED" | "UNDER_REVIEW" | "CLARIFY" | "APPROVED" | "REJECTED" | "REVERSED";
  actorId: string;
  actorName: string;
  actorRole: string;
  remarks: string;
  timestamp: Date;
}

export interface IUniversityFeeRequest extends Document {
  requestId: string; // e.g. UFR-2027-0001
  studentId: mongoose.Types.ObjectId;
  studentCode: string;
  studentName: string;
  countryName: string;
  universityName: string;
  courseName: string;
  sessionName: string;
  feeAccountId: mongoose.Types.ObjectId;
  itemKey: string;
  yearNumber: number;
  yearLabel: string;
  componentName: string;
  totalComponentFee: number;
  previouslyApprovedAmount: number;
  amount: number;
  currency: string;
  paymentCurrency: string;
  exchangeRate: number;
  exchangeRateDate?: string;
  exchangeRateSource?: string;
  paymentDate: string; // YYYY-MM-DD
  paymentMethod: "University Online Payment" | "Bank Transfer" | "Other";
  transactionRef: string; // UTR / Bank Ref (unique across non-rejected requests)
  proofStorageKey: string;
  proofFileName: string;
  employeeRemarks: string;
  submittedById: mongoose.Types.ObjectId;
  submittedByName: string;
  submittedByEmail: string;
  status: UniversityFeeRequestStatus;
  approvalRef?: string;
  approvedById?: mongoose.Types.ObjectId | null;
  approvedByName?: string;
  approvedAt?: Date | null;
  rejectionReason?: string;
  clarificationRemarks?: string;
  decisionHistory: IDecisionHistoryItem[];
  createdAt: Date;
  updatedAt: Date;
}

const UniversityFeeRequestSchema = new Schema<IUniversityFeeRequest>(
  {
    requestId: {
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
      required: true,
      index: true,
    },
    studentCode: { type: String, required: true, uppercase: true, trim: true, index: true },
    studentName: { type: String, required: true, trim: true },
    countryName: { type: String, required: true, trim: true },
    universityName: { type: String, required: true, trim: true, index: true },
    courseName: { type: String, required: true, trim: true },
    sessionName: { type: String, required: true, trim: true },
    feeAccountId: {
      type: Schema.Types.ObjectId,
      ref: "StudentFeeAccount",
      required: true,
      index: true,
    },
    itemKey: { type: String, required: true },
    yearNumber: { type: Number, required: true },
    yearLabel: { type: String, required: true },
    componentName: { type: String, required: true },
    totalComponentFee: { type: Number, required: true, min: 0 },
    previouslyApprovedAmount: { type: Number, default: 0, min: 0 },
    amount: { type: Number, required: true, min: 0.01 },
    currency: { type: String, default: "USD", uppercase: true },
    paymentCurrency: { type: String, default: "USD", uppercase: true },
    exchangeRate: { type: Number, default: 1, min: 0.0001 },
    exchangeRateDate: { type: String, default: "" },
    exchangeRateSource: { type: String, default: "University Official Receipt" },
    paymentDate: { type: String, required: true },
    paymentMethod: {
      type: String,
      enum: ["University Online Payment", "Bank Transfer", "Other"],
      default: "University Online Payment",
    },
    transactionRef: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    proofStorageKey: { type: String, default: "" },
    proofFileName: { type: String, default: "" },
    employeeRemarks: { type: String, default: "", trim: true },
    submittedById: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    submittedByName: { type: String, required: true },
    submittedByEmail: { type: String, default: "" },
    status: {
      type: String,
      enum: [
        "Draft",
        "Pending Approval",
        "Under Review",
        "Clarification Required",
        "Approved",
        "Rejected",
        "Reversed",
      ],
      default: "Pending Approval",
      index: true,
    },
    approvalRef: { type: String, default: "" },
    approvedById: { type: Schema.Types.ObjectId, ref: "User", default: null },
    approvedByName: { type: String, default: "" },
    approvedAt: { type: Date, default: null },
    rejectionReason: { type: String, default: "" },
    clarificationRemarks: { type: String, default: "" },
    decisionHistory: {
      type: [
        {
          action: String,
          actorId: String,
          actorName: String,
          actorRole: String,
          remarks: String,
          timestamp: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.UniversityFeeRequest;
}

const UniversityFeeRequest: Model<IUniversityFeeRequest> =
  mongoose.models.UniversityFeeRequest ||
  mongoose.model<IUniversityFeeRequest>(
    "UniversityFeeRequest",
    UniversityFeeRequestSchema
  );

export default UniversityFeeRequest;
