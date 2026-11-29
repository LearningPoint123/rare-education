import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICountryDestination extends Document {
  country: string;
  slug: string;
  flag: string;
  tag: string;
  startingFee: string;
  duration?: string;
  medium?: string;
  recognition?: string;
  metaTitle?: string;
  metaDescription?: string;
  heroHeading?: string;
  heroSubheading?: string;
  heroHighlight?: string;
  heroBgImage?: string;
  isActive: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const CountryDestinationSchema = new Schema<ICountryDestination>(
  {
    country: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    flag: { type: String, default: "🌐" },
    tag: { type: String, default: "NMC & WHO Recognized" },
    startingFee: { type: String, default: "From ₹2.5 Lakh/yr" },
    duration: { type: String, default: "5+1 Years (NMC Compliant)" },
    medium: { type: String, default: "100% English Medium" },
    recognition: { type: String, default: "WHO, NMC, ECFMG" },
    metaTitle: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    heroHeading: { type: String, default: "" },
    heroSubheading: { type: String, default: "" },
    heroHighlight: { type: String, default: "" },
    heroBgImage: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.CountryDestination;
}

const CountryDestination: Model<ICountryDestination> =
  mongoose.models.CountryDestination ||
  mongoose.model<ICountryDestination>("CountryDestination", CountryDestinationSchema);

export default CountryDestination;
