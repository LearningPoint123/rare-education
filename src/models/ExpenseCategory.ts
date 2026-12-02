import mongoose, { Schema, Document, Model } from "mongoose";

export interface IExpenseCategory extends Document {
  name: string;
  description: string;
  color:
    | "blue"
    | "emerald"
    | "amber"
    | "rose"
    | "purple"
    | "cyan"
    | "orange"
    | "indigo"
    | "teal"
    | "slate";
  monthlyBudget: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ExpenseCategorySchema = new Schema<IExpenseCategory>(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    color: {
      type: String,
      enum: [
        "blue",
        "emerald",
        "amber",
        "rose",
        "purple",
        "cyan",
        "orange",
        "indigo",
        "teal",
        "slate",
      ],
      default: "blue",
    },
    monthlyBudget: {
      type: Number,
      default: 0,
      min: 0,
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
  delete mongoose.models.ExpenseCategory;
}

const ExpenseCategory: Model<IExpenseCategory> =
  mongoose.models.ExpenseCategory ||
  mongoose.model<IExpenseCategory>("ExpenseCategory", ExpenseCategorySchema);

export default ExpenseCategory;
