import mongoose, { Schema, Document, Model } from "mongoose";

export type FeeItemStatus =
  | "Unpaid"
  | "Partially Paid"
  | "Fully Paid"
  | "Overdue"
  | "Pending Approval";

export interface IStudentFeeItem {
  itemKey: string; // e.g. Y1-TUITION
  yearNumber: number;
  yearLabel: string;
  componentName: string;
  currency: string;
  isCompulsory: boolean;
  paymentFrequency: string;
  dueDate?: string;
  payableAmount: number;
  approvedAdjustments: number;
  approvedPaid: number;
  pendingApprovalAmount: number;
  applicableCredits: number;
  remainingBalance: number;
  status: FeeItemStatus;
  adjustmentHistory?: Array<{
    deltaAmount: number;
    reason: string;
    authorizedBy: string;
    authorizedAt: Date;
  }>;
}

export interface IStudentFeeAccount extends Document {
  studentId: mongoose.Types.ObjectId;
  studentCode: string;
  studentName: string;
  countryName: string;
  universityName: string;
  courseName: string;
  sessionName: string;
  durationYears: number;
  sourceFeeStructureId?: mongoose.Types.ObjectId | null;
  sourcePackageCode?: string;
  sourcePackageVersion: number;
  currency: string;
  items: IStudentFeeItem[];
  totalPayable: number;
  totalAdjustments: number;
  totalApprovedPaid: number;
  totalPendingApproval: number;
  totalCredits: number;
  remainingBalance: number;
  status: FeeItemStatus;
  snapshotCreatedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const StudentFeeItemSchema = new Schema<IStudentFeeItem>(
  {
    itemKey: { type: String, required: true },
    yearNumber: { type: Number, required: true },
    yearLabel: { type: String, required: true },
    componentName: { type: String, required: true },
    currency: { type: String, default: "USD", uppercase: true },
    isCompulsory: { type: Boolean, default: true },
    paymentFrequency: { type: String, default: "Annual" },
    dueDate: { type: String, default: "" },
    payableAmount: { type: Number, required: true, min: 0 },
    approvedAdjustments: { type: Number, default: 0 },
    approvedPaid: { type: Number, default: 0, min: 0 },
    pendingApprovalAmount: { type: Number, default: 0, min: 0 },
    applicableCredits: { type: Number, default: 0, min: 0 },
    remainingBalance: { type: Number, required: true },
    status: {
      type: String,
      enum: ["Unpaid", "Partially Paid", "Fully Paid", "Overdue", "Pending Approval"],
      default: "Unpaid",
    },
    adjustmentHistory: {
      type: [
        {
          deltaAmount: Number,
          reason: String,
          authorizedBy: String,
          authorizedAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  { _id: false }
);

const StudentFeeAccountSchema = new Schema<IStudentFeeAccount>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: "StudentPortalAccount",
      required: true,
      unique: true,
      index: true,
    },
    studentCode: { type: String, required: true, uppercase: true, trim: true, index: true },
    studentName: { type: String, required: true, trim: true },
    countryName: { type: String, required: true, trim: true, index: true },
    universityName: { type: String, required: true, trim: true, index: true },
    courseName: { type: String, required: true, trim: true },
    sessionName: { type: String, required: true, trim: true, index: true },
    durationYears: { type: Number, default: 6 },
    sourceFeeStructureId: {
      type: Schema.Types.ObjectId,
      ref: "UniversityFeeStructure",
      default: null,
    },
    sourcePackageCode: { type: String, default: "" },
    sourcePackageVersion: { type: Number, default: 1 },
    currency: { type: String, default: "USD", uppercase: true },
    items: { type: [StudentFeeItemSchema], default: [] },
    totalPayable: { type: Number, default: 0 },
    totalAdjustments: { type: Number, default: 0 },
    totalApprovedPaid: { type: Number, default: 0 },
    totalPendingApproval: { type: Number, default: 0 },
    totalCredits: { type: Number, default: 0 },
    remainingBalance: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["Unpaid", "Partially Paid", "Fully Paid", "Overdue", "Pending Approval"],
      default: "Unpaid",
    },
    snapshotCreatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

/**
 * Pure deterministic balance calculator following SRS Section 10:
 * Remaining Balance = Total Payable + Approved Adjustments - Approved Payments - Applicable Credits
 */
export function recalculateFeeAccountBalances(account: IStudentFeeAccount): void {
  let totalPayable = 0;
  let totalAdjustments = 0;
  let totalApprovedPaid = 0;
  let totalPendingApproval = 0;
  let totalCredits = 0;

  for (const item of account.items) {
    const netPayable = item.payableAmount + (item.approvedAdjustments || 0);
    const remaining = Math.max(
      0,
      netPayable - (item.approvedPaid || 0) - (item.applicableCredits || 0)
    );
    item.remainingBalance = remaining;

    if (remaining <= 0 && netPayable > 0) {
      item.status = "Fully Paid";
    } else if ((item.approvedPaid || 0) > 0) {
      item.status = "Partially Paid";
    } else if ((item.pendingApprovalAmount || 0) > 0) {
      item.status = "Pending Approval";
    } else {
      item.status = "Unpaid";
    }

    totalPayable += item.payableAmount;
    totalAdjustments += item.approvedAdjustments || 0;
    totalApprovedPaid += item.approvedPaid || 0;
    totalPendingApproval += item.pendingApprovalAmount || 0;
    totalCredits += item.applicableCredits || 0;
  }

  account.totalPayable = totalPayable;
  account.totalAdjustments = totalAdjustments;
  account.totalApprovedPaid = totalApprovedPaid;
  account.totalPendingApproval = totalPendingApproval;
  account.totalCredits = totalCredits;
  account.remainingBalance = Math.max(
    0,
    totalPayable + totalAdjustments - totalApprovedPaid - totalCredits
  );

  if (account.remainingBalance <= 0 && totalPayable > 0) {
    account.status = "Fully Paid";
  } else if (totalApprovedPaid > 0) {
    account.status = "Partially Paid";
  } else if (totalPendingApproval > 0) {
    account.status = "Pending Approval";
  } else {
    account.status = "Unpaid";
  }
}

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.StudentFeeAccount;
}

const StudentFeeAccount: Model<IStudentFeeAccount> =
  mongoose.models.StudentFeeAccount ||
  mongoose.model<IStudentFeeAccount>("StudentFeeAccount", StudentFeeAccountSchema);

export default StudentFeeAccount;
