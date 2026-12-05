import mongoose, { Schema, Document, Model } from "mongoose";
import type { PaymentFrequency } from "./FeeComponent";

export interface IYearFeeComponentItem {
  componentId?: string;
  componentName: string;
  amount: number;
  currency: string;
  isCompulsory: boolean;
  paymentFrequency: PaymentFrequency;
  dueDate?: string;
  instalmentsCount?: number;
  isActive: boolean;
}

export interface IAcademicYearFeeBlock {
  yearNumber: number; // 1..N
  yearLabel: string; // "Year 1", "Year 2"...
  components: IYearFeeComponentItem[];
  yearTotal: number;
  compulsoryTotal: number;
  optionalTotal: number;
}

export interface IFeeStructureVersion {
  versionNumber: number;
  years: IAcademicYearFeeBlock[];
  grandTotalAmount: number;
  changeSummary: string;
  updatedBy: string;
  updatedAt: Date;
}

export interface IUniversityFeeStructure extends Document {
  packageCode: string;
  title: string;
  countryName: string;
  universityId?: mongoose.Types.ObjectId | null;
  universityName: string;
  courseId?: mongoose.Types.ObjectId | null;
  courseName: string;
  durationYears: number;
  academicSessionId?: mongoose.Types.ObjectId | null;
  sessionName: string;
  currency: string; // USD, RUB, MNT, INR, PHP, EUR...
  effectiveFrom?: string;
  years: IAcademicYearFeeBlock[];
  totalCompulsoryAmount: number;
  totalOptionalAmount: number;
  grandTotalAmount: number;
  currentVersion: number;
  versions: IFeeStructureVersion[];
  isActive: boolean;
  createdBy?: string;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const YearFeeComponentSchema = new Schema<IYearFeeComponentItem>(
  {
    componentId: { type: String, default: "" },
    componentName: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "USD", uppercase: true, trim: true },
    isCompulsory: { type: Boolean, default: true },
    paymentFrequency: {
      type: String,
      enum: ["One Time", "Annual", "Semester Wise", "Instalment Wise"],
      default: "Annual",
    },
    dueDate: { type: String, default: "" },
    instalmentsCount: { type: Number, default: 1, min: 1 },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

const AcademicYearFeeBlockSchema = new Schema<IAcademicYearFeeBlock>(
  {
    yearNumber: { type: Number, required: true, min: 1, max: 10 },
    yearLabel: { type: String, required: true, trim: true },
    components: { type: [YearFeeComponentSchema], default: [] },
    yearTotal: { type: Number, default: 0 },
    compulsoryTotal: { type: Number, default: 0 },
    optionalTotal: { type: Number, default: 0 },
  },
  { _id: false }
);

const FeeStructureVersionSchema = new Schema<IFeeStructureVersion>(
  {
    versionNumber: { type: Number, required: true },
    years: { type: [AcademicYearFeeBlockSchema], default: [] },
    grandTotalAmount: { type: Number, default: 0 },
    changeSummary: { type: String, default: "Initial version" },
    updatedBy: { type: String, default: "Super Admin" },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const UniversityFeeStructureSchema = new Schema<IUniversityFeeStructure>(
  {
    packageCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    title: { type: String, required: true, trim: true },
    countryName: { type: String, required: true, trim: true, index: true },
    universityId: {
      type: Schema.Types.ObjectId,
      ref: "University",
      default: null,
      index: true,
    },
    universityName: { type: String, required: true, trim: true, index: true },
    courseId: {
      type: Schema.Types.ObjectId,
      ref: "CourseProgram",
      default: null,
    },
    courseName: { type: String, required: true, trim: true, index: true },
    durationYears: { type: Number, required: true, min: 1, max: 10, default: 6 },
    academicSessionId: {
      type: Schema.Types.ObjectId,
      ref: "AcademicSession",
      default: null,
      index: true,
    },
    sessionName: { type: String, required: true, trim: true, index: true },
    currency: { type: String, default: "USD", uppercase: true, trim: true },
    effectiveFrom: { type: String, default: "" },
    years: { type: [AcademicYearFeeBlockSchema], default: [] },
    totalCompulsoryAmount: { type: Number, default: 0 },
    totalOptionalAmount: { type: Number, default: 0 },
    grandTotalAmount: { type: Number, default: 0 },
    currentVersion: { type: Number, default: 1 },
    versions: { type: [FeeStructureVersionSchema], default: [] },
    isActive: { type: Boolean, default: true, index: true },
    createdBy: { type: String, default: "" },
    updatedBy: { type: String, default: "" },
  },
  { timestamps: true }
);

UniversityFeeStructureSchema.index({
  countryName: 1,
  universityName: 1,
  courseName: 1,
  sessionName: 1,
});

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.UniversityFeeStructure;
}

const UniversityFeeStructure: Model<IUniversityFeeStructure> =
  mongoose.models.UniversityFeeStructure ||
  mongoose.model<IUniversityFeeStructure>(
    "UniversityFeeStructure",
    UniversityFeeStructureSchema
  );

export default UniversityFeeStructure;
