import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICareerJob extends Document {
  title: string;
  department: string;
  location: string;
  employmentType: string;
  experience: string;
  salaryRange?: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  isActive: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const CareerJobSchema = new Schema<ICareerJob>(
  {
    title: { type: String, required: true, trim: true },
    department: { type: String, default: "Admissions & Counselling", trim: true },
    location: { type: String, default: "Guwahati, Assam / Remote", trim: true },
    employmentType: { type: String, default: "Full-Time", trim: true },
    experience: { type: String, default: "1 – 4 Years", trim: true },
    salaryRange: { type: String, default: "Competitive + Incentives", trim: true },
    summary: { type: String, default: "" },
    responsibilities: { type: [String], default: [] },
    requirements: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.CareerJob;
}

const CareerJob: Model<ICareerJob> =
  mongoose.models.CareerJob || mongoose.model<ICareerJob>("CareerJob", CareerJobSchema);

export default CareerJob;
