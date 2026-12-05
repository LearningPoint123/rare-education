import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPortalCountry extends Document {
  name: string;
  countryCode: string; // e.g. +998
  isoCode: string; // e.g. UZ
  currency: string; // e.g. US Dollar
  currencyCode: string; // e.g. USD
  flag: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PortalCountrySchema = new Schema<IPortalCountry>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    countryCode: { type: String, default: "", trim: true },
    isoCode: { type: String, default: "", uppercase: true, trim: true },
    currency: { type: String, default: "US Dollar", trim: true },
    currencyCode: { type: String, default: "USD", uppercase: true, trim: true },
    flag: { type: String, default: "🌐", trim: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.PortalCountry;
}

const PortalCountry: Model<IPortalCountry> =
  mongoose.models.PortalCountry ||
  mongoose.model<IPortalCountry>("PortalCountry", PortalCountrySchema);

export default PortalCountry;
