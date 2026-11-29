import mongoose, { Schema, Document, Model } from "mongoose";

export type LetterType =
  | "fresh_admission"
  | "transfer_admission"
  | "valuable_partner"
  | "official_partner";

export interface IGeneratedLetter extends Document {
  refNumber: string;
  letterType: LetterType;
  studentId?: string;
  recipientName: string;
  passportOrReg: string;
  courseOrSubject: string;
  issueDate: string; // YYYY-MM-DD or DD.MM.YYYY
  letterData: Record<string, any>;
  status: "Issued" | "Draft" | "Revoked";
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const GeneratedLetterSchema = new Schema<IGeneratedLetter>(
  {
    refNumber: {
      type: String,
      required: [true, "Reference number is required"],
      unique: true,
      trim: true,
      index: true,
    },
    letterType: {
      type: String,
      required: true,
      enum: [
        "fresh_admission",
        "transfer_admission",
        "valuable_partner",
        "official_partner",
      ],
      index: true,
    },
    studentId: {
      type: String,
      default: null,
    },
    recipientName: {
      type: String,
      required: [true, "Recipient name is required"],
      trim: true,
    },
    passportOrReg: {
      type: String,
      default: "",
      trim: true,
    },
    courseOrSubject: {
      type: String,
      default: "",
      trim: true,
    },
    issueDate: {
      type: String,
      default: () => new Date().toISOString().split("T")[0],
    },
    letterData: {
      type: Schema.Types.Mixed,
      default: () => ({}),
    },
    status: {
      type: String,
      enum: ["Issued", "Draft", "Revoked"],
      default: "Issued",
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
  delete mongoose.models.GeneratedLetter;
}

const GeneratedLetter: Model<IGeneratedLetter> =
  mongoose.models.GeneratedLetter ||
  mongoose.model<IGeneratedLetter>("GeneratedLetter", GeneratedLetterSchema);

export default GeneratedLetter;
