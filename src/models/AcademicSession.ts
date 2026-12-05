import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAcademicSession extends Document {
  sessionName: string; // e.g. 2027-2028
  admissionYear: string; // e.g. 2027
  intake: string; // e.g. September / February / Fall / Spring
  startDate?: string;
  endDate?: string;
  countryName?: string; // Optional scoping; empty means All Countries
  universityId?: mongoose.Types.ObjectId | null;
  universityName?: string;
  courseId?: mongoose.Types.ObjectId | null;
  courseName?: string;
  admissionStatus: "Active" | "Upcoming" | "Closed";
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AcademicSessionSchema = new Schema<IAcademicSession>(
  {
    sessionName: {
      type: String,
      required: [true, "Session name is required"],
      trim: true,
      index: true,
    },
    admissionYear: {
      type: String,
      required: true,
      trim: true,
    },
    intake: {
      type: String,
      default: "September",
      trim: true,
    },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
    countryName: { type: String, default: "", trim: true },
    universityId: {
      type: Schema.Types.ObjectId,
      ref: "University",
      default: null,
    },
    universityName: { type: String, default: "", trim: true },
    courseId: {
      type: Schema.Types.ObjectId,
      ref: "CourseProgram",
      default: null,
    },
    courseName: { type: String, default: "", trim: true },
    admissionStatus: {
      type: String,
      enum: ["Active", "Upcoming", "Closed"],
      default: "Active",
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.AcademicSession;
}

const AcademicSession: Model<IAcademicSession> =
  mongoose.models.AcademicSession ||
  mongoose.model<IAcademicSession>("AcademicSession", AcademicSessionSchema);

export default AcademicSession;
