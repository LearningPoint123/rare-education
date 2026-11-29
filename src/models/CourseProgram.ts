import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICourseProgram extends Document {
  courseName: string;
  courseCode: string;
  degreeLevel: "Undergraduate" | "Postgraduate" | "Doctorate" | "Diploma";
  duration: string;
  studyMode: string;
  status: number; // 1 = Active, 0 = Inactive
  tuitionFeeUSD?: number;
  tuitionFeeINR?: number;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CourseProgramSchema = new Schema<ICourseProgram>(
  {
    courseName: {
      type: String,
      required: [true, "Course name is required"],
      trim: true,
    },
    courseCode: {
      type: String,
      required: [true, "Unique course code is required"],
      trim: true,
      uppercase: true,
      unique: true,
    },
    degreeLevel: {
      type: String,
      enum: ["Undergraduate", "Postgraduate", "Doctorate", "Diploma"],
      default: "Undergraduate",
    },
    duration: {
      type: String,
      default: "5.8 Years (NMC Compliant)",
      trim: true,
    },
    studyMode: {
      type: String,
      default: "Full-Time (English Medium)",
      trim: true,
    },
    status: {
      type: Number,
      default: 1, // 1 = Active, 0 = Inactive
    },
    tuitionFeeUSD: {
      type: Number,
      default: 3400,
    },
    tuitionFeeINR: {
      type: Number,
      default: 285000,
    },
    description: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.CourseProgram;
}

const CourseProgram: Model<ICourseProgram> =
  mongoose.models.CourseProgram ||
  mongoose.model<ICourseProgram>("CourseProgram", CourseProgramSchema);

export default CourseProgram;
