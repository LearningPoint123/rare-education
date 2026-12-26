import mongoose, { Schema, Document, Model } from "mongoose";

export interface IHomeSectionItem {
  title?: string;
  name?: string;
  description: string;
  image: string;
  tag?: string;
  badge?: string;
  badgeBg?: string;
  date?: string;
  category?: string;
  categoryColor?: string;
  step?: string;
  link?: string;
  slug?: string;
  detailSummary?: string;
  detailBody?: string;
  detailHighlights?: string[];
  detailStats?: { value: string; label: string }[];
  videoUrl?: string;
  testimonialType?: "student" | "agent" | string;
  order?: number;
  isActive?: boolean;
}

export interface IHomeSection extends Document {
  sectionKey: string;
  sectionTitle: string;
  linkText?: string;
  linkHref?: string;
  items: IHomeSectionItem[];
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const HomeSectionItemSchema = new Schema<IHomeSectionItem>(
  {
    title: { type: String, default: "" },
    name: { type: String, default: "" },
    description: { type: String, required: true },
    image: { type: String, required: true },
    tag: { type: String, default: "" },
    badge: { type: String, default: "" },
    badgeBg: { type: String, default: "bg-[#ffdf00] text-slate-950" },
    date: { type: String, default: "" },
    category: { type: String, default: "" },
    categoryColor: { type: String, default: "text-blue-700" },
    step: { type: String, default: "" },
    link: { type: String, default: "" },
    slug: { type: String, default: "" },
    detailSummary: { type: String, default: "" },
    detailBody: { type: String, default: "" },
    detailHighlights: { type: [String], default: [] },
    detailStats: {
      type: [
        {
          value: { type: String, default: "" },
          label: { type: String, default: "" },
        },
      ],
      default: [],
    },
    videoUrl: { type: String, default: "" },
    testimonialType: { type: String, default: "student" },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { _id: true }
);

const HomeSectionSchema = new Schema<IHomeSection>(
  {
    sectionKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    sectionTitle: {
      type: String,
      required: true,
      trim: true,
    },
    linkText: {
      type: String,
      default: "",
    },
    linkHref: {
      type: String,
      default: "",
    },
    items: [HomeSectionItemSchema],
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const HomeSection: Model<IHomeSection> =
  mongoose.models.HomeSection ||
  mongoose.model<IHomeSection>("HomeSection", HomeSectionSchema);

export default HomeSection;
