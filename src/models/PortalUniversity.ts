import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPortalUniversity extends Document {
  name: string;
  countryId?: mongoose.Types.ObjectId | null;
  countryName: string;
  city: string;
  address?: string;
  logoUrl?: string;
  website?: string;
  contactDetails?: string;
  description?: string;
  partnershipStatus: "Official Contractor" | "Exclusive" | "Direct Partner" | "Active" | "Paused" | "Other";
  internalNotes?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PortalUniversitySchema = new Schema<IPortalUniversity>(
  {
    name: { type: String, required: true, trim: true },
    countryId: {
      type: Schema.Types.ObjectId,
      ref: "PortalCountry",
      default: null,
      index: true,
    },
    countryName: { type: String, required: true, trim: true, index: true },
    city: { type: String, default: "", trim: true },
    address: { type: String, default: "", trim: true },
    logoUrl: { type: String, default: "", trim: true },
    website: { type: String, default: "", trim: true },
    contactDetails: { type: String, default: "", trim: true },
    description: { type: String, default: "", trim: true },
    partnershipStatus: {
      type: String,
      enum: ["Official Contractor", "Exclusive", "Direct Partner", "Active", "Paused", "Other"],
      default: "Official Contractor",
    },
    internalNotes: { type: String, default: "", trim: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

PortalUniversitySchema.index({ countryName: 1, name: 1 }, { unique: true });

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.PortalUniversity;
}

const PortalUniversity: Model<IPortalUniversity> =
  mongoose.models.PortalUniversity ||
  mongoose.model<IPortalUniversity>("PortalUniversity", PortalUniversitySchema);

export default PortalUniversity;
