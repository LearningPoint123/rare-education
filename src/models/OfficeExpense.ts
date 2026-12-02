import mongoose, { Schema, Document, Model } from "mongoose";

export interface IOfficeExpense extends Document {
  voucherNumber: string;
  title: string;
  category: string;
  branch: string;
  vendorName: string;
  vendorPhone?: string;
  billNumber?: string;
  amount: number;
  gstAmount: number;
  totalAmount: number;
  currency: "INR" | "USD";
  expenseDate: string; // YYYY-MM-DD
  paymentMode:
    | "Cash"
    | "UPI"
    | "Bank Transfer (NEFT/IMPS)"
    | "Debit/Credit Card"
    | "Cheque"
    | "Petty Cash";
  paymentStatus: "Paid" | "Pending" | "Partially Paid" | "Reimbursement Due";
  paidAmount: number;
  dueDate?: string; // YYYY-MM-DD
  referenceNo?: string;
  approvalStatus: "Approved" | "Pending Approval" | "Rejected";
  approvedBy?: string;
  approvedAt?: Date | null;
  rejectionReason?: string;
  paidBy: string;
  paidByEmployeeId?: mongoose.Types.ObjectId | null;
  receiptUrl?: string;
  isRecurring: boolean;
  recurringFrequency: "" | "Monthly" | "Quarterly" | "Yearly";
  notes?: string;
  createdBy: string;
  createdById?: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const OfficeExpenseSchema = new Schema<IOfficeExpense>(
  {
    voucherNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Expense title is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Expense category is required"],
      trim: true,
      index: true,
    },
    branch: {
      type: String,
      default: "Head Office (Guwahati)",
      trim: true,
      index: true,
    },
    vendorName: {
      type: String,
      default: "",
      trim: true,
    },
    vendorPhone: {
      type: String,
      default: "",
      trim: true,
    },
    billNumber: {
      type: String,
      default: "",
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    gstAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      enum: ["INR", "USD"],
      default: "INR",
    },
    expenseDate: {
      type: String,
      required: true,
      index: true,
    },
    paymentMode: {
      type: String,
      enum: [
        "Cash",
        "UPI",
        "Bank Transfer (NEFT/IMPS)",
        "Debit/Credit Card",
        "Cheque",
        "Petty Cash",
      ],
      default: "UPI",
    },
    paymentStatus: {
      type: String,
      enum: ["Paid", "Pending", "Partially Paid", "Reimbursement Due"],
      default: "Paid",
      index: true,
    },
    paidAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    dueDate: {
      type: String,
      default: "",
    },
    referenceNo: {
      type: String,
      default: "",
      trim: true,
    },
    approvalStatus: {
      type: String,
      enum: ["Approved", "Pending Approval", "Rejected"],
      default: "Approved",
      index: true,
    },
    approvedBy: {
      type: String,
      default: "",
    },
    approvedAt: {
      type: Date,
      default: null,
    },
    rejectionReason: {
      type: String,
      default: "",
    },
    paidBy: {
      type: String,
      default: "Office Admin",
      trim: true,
    },
    paidByEmployeeId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    receiptUrl: {
      type: String,
      default: "",
    },
    isRecurring: {
      type: Boolean,
      default: false,
    },
    recurringFrequency: {
      type: String,
      enum: ["", "Monthly", "Quarterly", "Yearly"],
      default: "",
    },
    notes: {
      type: String,
      default: "",
    },
    createdBy: {
      type: String,
      default: "Super Admin",
    },
    createdById: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.OfficeExpense;
}

const OfficeExpense: Model<IOfficeExpense> =
  mongoose.models.OfficeExpense ||
  mongoose.model<IOfficeExpense>("OfficeExpense", OfficeExpenseSchema);

export default OfficeExpense;
