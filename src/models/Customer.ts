import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICustomer extends Document {
  name: string;
  companyName?: string;
  gstin?: string;
  email?: string;
  phone: string;
  billingAddress: string;
  city: string;
  state: string;
  stateCode: string;
  pincode?: string;
  gstType: "Regular" | "Unregistered" | "Composite" | "Overseas Student";
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    companyName: {
      type: String,
      trim: true,
      default: "",
    },
    gstin: {
      type: String,
      trim: true,
      default: "",
    },
    email: {
      type: String,
      trim: true,
      default: "",
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    billingAddress: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
      default: "Delhi",
    },
    stateCode: {
      type: String,
      required: true,
      trim: true,
      default: "07",
    },
    pincode: {
      type: String,
      trim: true,
      default: "",
    },
    gstType: {
      type: String,
      enum: ["Regular", "Unregistered", "Composite", "Overseas Student"],
      default: "Unregistered",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Customer: Model<ICustomer> =
  mongoose.models.Customer ||
  mongoose.model<ICustomer>("Customer", CustomerSchema);

export default Customer;
