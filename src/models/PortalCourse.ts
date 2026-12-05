import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPortalCourse extends Document {
  courseName: string;
  courseCode: string;
  countryName: string;
  universityId?: mongoose.Types.ObjectId | null;
  universityName: string;
  durationYears: number;
  teachingLanguage: string;
  description?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PortalCourseSchema = new Schema<IPortalCourse>(
  {
    courseName: { type: String, required: true, trim: true },
    courseCode: { type: String, required: true, uppercase: true, trim: true },
    countryName: { type: String, required: true, trim: true, index: true },
    universityId: {
      type: Schema.Types.ObjectId,
      ref: "PortalUniversity",
      default: null,
      index: true,
    },
    universityName: { type: String, required: true, trim: true, index: true },
    durationYears: { type: Number, required: true, min: 1, max: 10, default: 6 },
    teachingLanguage: { type: String, default: "English", trim: true },
    description: { type: String, default: "", trim: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.PortalCourse;
}

const PortalCourse: Model<IPortalCourse> =
  mongoose.models.PortalCourse ||
  mongoose.model<IPortalCourse>("PortalCourse", PortalCourseSchema);

export default PortalCourse;
