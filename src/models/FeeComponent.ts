import mongoose, { Schema, Document, Model } from "mongoose";

export type PaymentFrequency =
  | "One Time"
  | "Annual"
  | "Semester Wise"
  | "Instalment Wise";

export interface IFeeComponent extends Document {
  name: string;
  code: string;
  description?: string;
  isCompulsory: boolean;
  defaultFrequency: PaymentFrequency;
  defaultDueDay?: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const DEFAULT_FEE_COMPONENTS: Array<{
  name: string;
  code: string;
  isCompulsory: boolean;
  defaultFrequency: PaymentFrequency;
  sortOrder: number;
}> = [
  { name: "Tuition Fee", code: "TUITION", isCompulsory: true, defaultFrequency: "Annual", sortOrder: 1 },
  { name: "Hostel Fee", code: "HOSTEL", isCompulsory: true, defaultFrequency: "Annual", sortOrder: 2 },
  { name: "Mess Fee", code: "MESS", isCompulsory: false, defaultFrequency: "Annual", sortOrder: 3 },
  { name: "Medical Fee", code: "MEDICAL", isCompulsory: true, defaultFrequency: "Annual", sortOrder: 4 },
  { name: "Insurance Fee", code: "INSURANCE", isCompulsory: true, defaultFrequency: "Annual", sortOrder: 5 },
  { name: "Visa Fee", code: "VISA", isCompulsory: true, defaultFrequency: "Annual", sortOrder: 6 },
  { name: "Residence Permit Fee", code: "RES_PERMIT", isCompulsory: true, defaultFrequency: "Annual", sortOrder: 7 },
  { name: "Registration Fee", code: "REGISTRATION", isCompulsory: true, defaultFrequency: "One Time", sortOrder: 8 },
  { name: "Airport Pickup Fee", code: "AIRPORT_PICKUP", isCompulsory: false, defaultFrequency: "One Time", sortOrder: 9 },
  { name: "Other Charges", code: "OTHER", isCompulsory: false, defaultFrequency: "One Time", sortOrder: 10 },
];

const FeeComponentSchema = new Schema<IFeeComponent>(
  {
    name: {
      type: String,
      required: [true, "Fee component name is required"],
      trim: true,
      unique: true,
    },
    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      unique: true,
    },
    description: { type: String, default: "", trim: true },
    isCompulsory: { type: Boolean, default: true },
    defaultFrequency: {
      type: String,
      enum: ["One Time", "Annual", "Semester Wise", "Instalment Wise"],
      default: "Annual",
    },
    defaultDueDay: { type: String, default: "" },
    sortOrder: { type: Number, default: 10 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.FeeComponent;
}

const FeeComponent: Model<IFeeComponent> =
  mongoose.models.FeeComponent ||
  mongoose.model<IFeeComponent>("FeeComponent", FeeComponentSchema);

export default FeeComponent;
