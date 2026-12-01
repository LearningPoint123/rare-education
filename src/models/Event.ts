import mongoose, { Schema, Document, Model } from "mongoose";

export interface IEvent extends Document {
  title: string;
  category: string;
  date: string;
  time: string;
  location: string;
  mode: "In-Person" | "Online Webinar" | "Hybrid";
  countryFocus: string;
  description: string;
  imageUrl: string;
  registrationLink?: string;
  status: "Upcoming" | "Completed";
  isActive: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new Schema<IEvent>(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, default: "Admission Seminar", trim: true },
    date: { type: String, required: true, trim: true },
    time: { type: String, default: "11:00 AM – 4:00 PM IST", trim: true },
    location: { type: String, required: true, trim: true },
    mode: {
      type: String,
      enum: ["In-Person", "Online Webinar", "Hybrid"],
      default: "In-Person",
    },
    countryFocus: { type: String, default: "Uzbekistan, Mongolia & Philippines", trim: true },
    description: { type: String, default: "" },
    imageUrl: { type: String, default: "/images/campus.webp" },
    registrationLink: { type: String, default: "/contact" },
    status: { type: String, enum: ["Upcoming", "Completed"], default: "Upcoming" },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.Event;
}

const Event: Model<IEvent> =
  mongoose.models.Event || mongoose.model<IEvent>("Event", EventSchema);

export default Event;
