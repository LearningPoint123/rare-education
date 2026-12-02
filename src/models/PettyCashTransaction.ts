import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPettyCashTransaction extends Document {
  date: string; // YYYY-MM-DD
  type: "Top-Up" | "Expense" | "Refund" | "Adjustment";
  amount: number;
  description: string;
  branch: string;
  handledBy: string;
  referenceNo?: string;
  expenseId?: mongoose.Types.ObjectId | null;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const PettyCashTransactionSchema = new Schema<IPettyCashTransaction>(
  {
    date: {
      type: String,
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["Top-Up", "Expense", "Refund", "Adjustment"],
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    branch: {
      type: String,
      default: "Head Office (Guwahati)",
      trim: true,
    },
    handledBy: {
      type: String,
      default: "Office Admin",
      trim: true,
    },
    referenceNo: {
      type: String,
      default: "",
      trim: true,
    },
    expenseId: {
      type: Schema.Types.ObjectId,
      ref: "OfficeExpense",
      default: null,
      index: true,
    },
    createdBy: {
      type: String,
      default: "Super Admin",
    },
  },
  {
    timestamps: true,
  }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.PettyCashTransaction;
}

const PettyCashTransaction: Model<IPettyCashTransaction> =
  mongoose.models.PettyCashTransaction ||
  mongoose.model<IPettyCashTransaction>(
    "PettyCashTransaction",
    PettyCashTransactionSchema
  );

export default PettyCashTransaction;
