import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPopupModal extends Document {
  isActive: boolean;
  title: string;
  subtitle: string;
  bannerBadge: string;
  bannerHeading: string;
  bannerText: string;
  bannerImageUrl: string;
  buttonText: string;
  targetAudience: "All" | "B2B Partners" | "Students & Parents";
  delaySeconds: number;
  showOncePerSession: boolean;
  fieldsConfig: {
    showCountrySelect: boolean;
    showInquiryType: boolean;
    showCity: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

const PopupModalSchema = new Schema<IPopupModal>(
  {
    isActive: { type: Boolean, default: true },
    title: { type: String, default: "Admission Enquiry" },
    subtitle: { type: String, default: "Fill in your details and we'll get back to you" },
    bannerBadge: { type: String, default: "Rare Education" },
    bannerHeading: { type: String, default: "MBBS Admission Experts" },
    bannerText: {
      type: String,
      default: "Empowering medical aspirants with structured & transparent admission guidance in India and abroad.",
    },
    bannerImageUrl: {
      type: String,
      default: "https://images.unsplash.com/photo-1594824813665-983050965e6d?q=80&w=800&auto=format&fit=crop",
    },
    buttonText: { type: String, default: "Submit Enquiry" },
    targetAudience: { type: String, default: "All" },
    delaySeconds: { type: Number, default: 3 },
    showOncePerSession: { type: Boolean, default: true },
    fieldsConfig: {
      showCountrySelect: { type: Boolean, default: true },
      showInquiryType: { type: Boolean, default: true },
      showCity: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.PopupModal;
}

const PopupModal: Model<IPopupModal> =
  mongoose.models.PopupModal ||
  mongoose.model<IPopupModal>("PopupModal", PopupModalSchema);

export default PopupModal;
