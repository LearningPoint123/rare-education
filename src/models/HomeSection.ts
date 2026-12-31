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

export interface IHomeSectionPageMeta {
  heroBadge?: string;
  heroSubtitle?: string;
  stat2Value?: string;
  stat2Label?: string;
  stat3Value?: string;
  stat3Label?: string;
  bannerTitle?: string;
  bannerDescription?: string;
  directoryBadge?: string;
  directoryTitle?: string;
  directorySubtitle?: string;
  selectionBadge?: string;
  selectionTitle?: string;
  selectionSubtitle?: string;
  ctaBadge?: string;
  ctaTitle?: string;
  ctaDescription?: string;
}

export interface INewsUpdatesPageMeta {
  highlightsHeading?: string;
  backLinkLabel?: string;
  relatedHeading?: string;
  sidebarBadge?: string;
  sidebarTitle?: string;
  sidebarDescription?: string;
  sidebarCtaLabel?: string;
  sidebarCtaHref?: string;
}

export interface IHomeSection extends Document {
  sectionKey: string;
  sectionTitle: string;
  linkText?: string;
  linkHref?: string;
  pageMeta?: IHomeSectionPageMeta & INewsUpdatesPageMeta;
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
    image: { type: String, default: "" },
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
    pageMeta: {
      type: Schema.Types.Mixed,
      default: {},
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

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.HomeSection;
}

const HomeSection: Model<IHomeSection> =
  mongoose.models.HomeSection ||
  mongoose.model<IHomeSection>("HomeSection", HomeSectionSchema);

export default HomeSection;
