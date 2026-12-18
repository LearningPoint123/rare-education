import mongoose, { Schema, Document, Model } from "mongoose";

export type ComplaintTeamType = "india" | "overseas";

export interface IComplaintStaff extends Document {
  name: string;
  email: string;
  phone: string;
  password?: string;
  teamType: ComplaintTeamType;
  assignedCountry: string;
  permittedUniversities: string[];
  designation: string;
  isActive: boolean;
  createdByName?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ComplaintStaffSchema = new Schema<IComplaintStaff>(
  {
    name: {
      type: String,
      required: [true, "Full name is required"],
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
    phone: {
      type: String,
      required: [true, "Mobile / WhatsApp number is required"],
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
    },
    teamType: {
      type: String,
      enum: ["india", "overseas"],
      required: true,
      index: true,
    },
    assignedCountry: {
      type: String,
      default: "India",
      trim: true,
    },
    permittedUniversities: {
      type: [String],
      default: [],
    },
    designation: {
      type: String,
      default: "Support Executive",
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    createdByName: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
    collection: "complaintstaffs",
  }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.ComplaintStaff;
}

const ComplaintStaff: Model<IComplaintStaff> =
  mongoose.models.ComplaintStaff ||
  mongoose.model<IComplaintStaff>("ComplaintStaff", ComplaintStaffSchema);

export default ComplaintStaff;
