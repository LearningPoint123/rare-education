import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICourse {
  _id?: string;
  name: string; // e.g. "General Medicine (MBBS / MD)"
  code?: string; // e.g. "MBBS"
  degree?: string; // e.g. "MD Physician (MBBS Equivalent)"
  duration: string; // e.g. "5.8 Years (NMC Compliant)"
  tuitionFeePerYear: string; // e.g. "$3,400 / yr (~₹2.8 Lakhs)"
  hostelFeePerYear?: string; // e.g. "$1,200 / yr (~₹1.0 Lakh)"
  oneTimeFee?: string; // e.g. "$1,200 (Visa & Registration)"
  medium?: string; // e.g. "100% English Medium"
  eligibility?: string; // e.g. "50% in 12th (PCB) + NEET Qualified"
  seats?: number; // e.g. 150
  intake?: string; // e.g. "September - October 2026"
  description?: string;
  imageUrl?: string;
  level?: "MBBS/MD" | "Postgraduate";
  isActive: boolean;
  displayOrder?: number;
}

export const CourseSchema = new Schema<ICourse>(
  {
    name: {
      type: String,
      required: [true, "Course name is required"],
      trim: true,
    },
    code: {
      type: String,
      trim: true,
      default: "MBBS",
    },
    degree: {
      type: String,
      trim: true,
      default: "MD Physician (MBBS Equivalent)",
    },
    duration: {
      type: String,
      trim: true,
      default: "5.8 Years (NMC Compliant)",
    },
    tuitionFeePerYear: {
      type: String,
      required: [true, "Tuition fee is required"],
      trim: true,
      default: "$3,400 / yr (~₹2.8 Lakhs)",
    },
    hostelFeePerYear: {
      type: String,
      trim: true,
      default: "$1,200 / yr (~₹1.0 Lakh)",
    },
    oneTimeFee: {
      type: String,
      trim: true,
      default: "$1,200 (Registration, Visa & Transfer)",
    },
    medium: {
      type: String,
      trim: true,
      default: "100% English Medium",
    },
    eligibility: {
      type: String,
      trim: true,
      default: "50% in 12th (PCB) + NEET Qualified",
    },
    seats: {
      type: Number,
      default: 100,
    },
    intake: {
      type: String,
      trim: true,
      default: "September - October 2026",
    },
    description: {
      type: String,
      default: "",
    },
    imageUrl: {
      type: String,
      default: "",
    },
    level: {
      type: String,
      default: "MBBS/MD",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  { _id: true, timestamps: true }
);

export interface IUniversity extends Document {
  name: string;
  slug?: string;
  country: string;
  countrySlug?: string;
  city: string;
  tuitionFeePerYear: string;
  hostelFeePerYear: string;
  courseDuration: string;
  establishedYear: number;
  totalQuotaSeats: number;
  filledSeats: number;
  nmcApproved: boolean;
  whoRecognized: boolean;
  mediumOfInstruction: string;
  indianMessAvailable: boolean;
  imageUrl: string;
  logoUrl?: string;
  description: string;
  ranking?: string;
  universityType?: string;
  hospitalBeds?: string;
  accreditations?: string[];
  features?: string[];
  websiteUrl?: string;
  courses: ICourse[];
  isActive?: boolean;
  displayOrder?: number;
  createdAt: Date;
  updatedAt: Date;
}

const UniversitySchema = new Schema<IUniversity>(
  {
    name: {
      type: String,
      required: [true, "University name is required"],
      trim: true,
    },
    slug: {
      type: String,
      trim: true,
      default: "",
    },
    country: {
      type: String,
      required: [true, "Country is required"],
      trim: true,
      default: "Uzbekistan",
    },
    countrySlug: {
      type: String,
      trim: true,
      default: "",
    },
    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
      default: "Samarkand",
    },
    tuitionFeePerYear: {
      type: String,
      required: [true, "Tuition fee is required"],
      default: "$3,400 / yr (₹2.8 Lakhs)",
      trim: true,
    },
    hostelFeePerYear: {
      type: String,
      default: "$1,200 / yr (₹1.0 Lakh)",
      trim: true,
    },
    courseDuration: {
      type: String,
      default: "5.8 Years (NMC 2021 Compliant)",
    },
    establishedYear: {
      type: Number,
      default: 1930,
    },
    totalQuotaSeats: {
      type: Number,
      default: 150,
    },
    filledSeats: {
      type: Number,
      default: 0,
    },
    nmcApproved: {
      type: Boolean,
      default: true,
    },
    whoRecognized: {
      type: Boolean,
      default: true,
    },
    mediumOfInstruction: {
      type: String,
      default: "100% English Medium",
    },
    indianMessAvailable: {
      type: Boolean,
      default: true,
    },
    imageUrl: {
      type: String,
      default:
        "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop",
    },
    logoUrl: {
      type: String,
      trim: true,
      default: "",
    },
    description: {
      type: String,
      default:
        "Top government medical university with affiliated multidisciplinary clinical teaching hospitals, modern simulation labs, and separate Indian student hostels.",
    },
    ranking: {
      type: String,
      default: "Top 5 National Medical University",
    },
    universityType: {
      type: String,
      trim: true,
      default: "",
    },
    hospitalBeds: {
      type: String,
      trim: true,
      default: "",
    },
    accreditations: {
      type: [String],
      default: [],
    },
    features: {
      type: [String],
      default: [],
    },
    websiteUrl: {
      type: String,
      trim: true,
      default: "",
    },
    courses: {
      type: [CourseSchema],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.University;
}

const University: Model<IUniversity> =
  mongoose.models.University ||
  mongoose.model<IUniversity>("University", UniversitySchema);

export default University;
