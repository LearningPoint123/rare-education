import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUniversityFeeLedger extends Document {
  ledgerRef: string; // e.g. UFL-2027-0001
  requestObjectId?: mongoose.Types.ObjectId | null;
  requestId?: string; // UFR-2027-0001
  approvalRef: string;
  studentId: mongoose.Types.ObjectId;
  studentCode: string;
  studentName: string;
  universityName: string;
  feeAccountId: mongoose.Types.ObjectId;
  itemKey: string;
  yearNumber: number;
  componentName: string;
  entryType: "UNIVERSITY_PAYMENT" | "ADJUSTMENT" | "REVERSAL" | "CREDIT";
  amount: number;
  currency: string;
  exchangeRate: number;
  transactionRef: string;
  balanceAfter: number;
  approvedById: mongoose.Types.ObjectId;
  approvedByName: string;
  remarks: string;
  postedAt: Date;
  createdAt: Date;
}

const UniversityFeeLedgerSchema = new Schema<IUniversityFeeLedger>(
  {
    ledgerRef: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    requestObjectId: {
      type: Schema.Types.ObjectId,
      ref: "UniversityFeeRequest",
      default: null,
      index: true,
    },
    requestId: { type: String, default: "", index: true },
    approvalRef: { type: String, required: true, trim: true },
    studentId: {
      type: Schema.Types.ObjectId,
      ref: "StudentPortalAccount",
      required: true,
      index: true,
    },
    studentCode: { type: String, required: true, uppercase: true, index: true },
    studentName: { type: String, required: true },
    universityName: { type: String, required: true, index: true },
    feeAccountId: {
      type: Schema.Types.ObjectId,
      ref: "StudentFeeAccount",
      required: true,
      index: true,
    },
    itemKey: { type: String, required: true },
    yearNumber: { type: Number, required: true },
    componentName: { type: String, required: true },
    entryType: {
      type: String,
      enum: ["UNIVERSITY_PAYMENT", "ADJUSTMENT", "REVERSAL", "CREDIT"],
      default: "UNIVERSITY_PAYMENT",
    },
    amount: { type: Number, required: true },
    currency: { type: String, default: "USD", uppercase: true },
    exchangeRate: { type: Number, default: 1 },
    transactionRef: { type: String, default: "" },
    balanceAfter: { type: Number, required: true },
    approvedById: { type: Schema.Types.ObjectId, ref: "User", required: true },
    approvedByName: { type: String, required: true },
    remarks: { type: String, default: "" },
    postedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Idempotency lock: one UNIVERSITY_PAYMENT ledger entry per requestObjectId — prevents duplicate posting
UniversityFeeLedgerSchema.index(
  { requestObjectId: 1, entryType: 1 },
  {
    unique: true,
    partialFilterExpression: {
      entryType: "UNIVERSITY_PAYMENT",
      requestObjectId: { $type: "objectId" },
    },
  }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.UniversityFeeLedger;
}

const UniversityFeeLedger: Model<IUniversityFeeLedger> =
  mongoose.models.UniversityFeeLedger ||
  mongoose.model<IUniversityFeeLedger>(
    "UniversityFeeLedger",
    UniversityFeeLedgerSchema
  );

export default UniversityFeeLedger;
