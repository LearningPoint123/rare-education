import mongoose, { Schema, Document, Model } from "mongoose";

export type BlogSchemaType = "Article" | "BlogPosting" | "NewsArticle" | "WebPage" | "Course";

export interface IBlogSeo {
  focusKeyword?: string;
  additionalKeywords?: string;
  seoTitle?: string;
  metaDescription?: string;
  seoSlug?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogImageAlt?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  twitterCardType?: "summary_large_image" | "summary";
  schemaType?: BlogSchemaType;
  schemaJson?: string;
  robotsIndex?: "index" | "noindex";
  robotsFollow?: "follow" | "nofollow";
  robotsNoarchive?: boolean;
  robotsNosnippet?: boolean;
  robotsNoimageindex?: boolean;
  maxSnippet?: number;
  maxImagePreview?: "none" | "standard" | "large";
  maxVideoPreview?: number;
  breadcrumbVisible?: boolean;
  sitemapEnabled?: boolean;
  seoScore?: number;
}

export interface IBlogPost extends Document {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  bannerImage?: string;
  category:
    | "Country Guide"
    | "NMC Guidelines"
    | "Medical Licensing"
    | "Campus Life"
    | "Admissions"
    | "University Review";
  author: {
    name: string;
    role: string;
    avatar: string;
  };
  readTime: string;
  publishedAt: Date;
  status: "published" | "draft";
  isPublished: boolean;
  showFaq: boolean;
  featured: boolean;
  tags: string[];
  views: number;
  seo?: IBlogSeo;
  createdAt: Date;
  updatedAt: Date;
}

const BlogSeoSchema = new Schema<IBlogSeo>(
  {
    focusKeyword: { type: String, default: "", trim: true },
    additionalKeywords: { type: String, default: "", trim: true },
    seoTitle: { type: String, default: "", trim: true },
    metaDescription: { type: String, default: "", trim: true },
    seoSlug: { type: String, default: "", trim: true, lowercase: true },
    canonicalUrl: { type: String, default: "", trim: true },
    ogTitle: { type: String, default: "", trim: true },
    ogDescription: { type: String, default: "", trim: true },
    ogImage: { type: String, default: "", trim: true },
    ogImageAlt: { type: String, default: "", trim: true },
    twitterTitle: { type: String, default: "", trim: true },
    twitterDescription: { type: String, default: "", trim: true },
    twitterImage: { type: String, default: "", trim: true },
    twitterCardType: {
      type: String,
      enum: ["summary_large_image", "summary"],
      default: "summary_large_image",
    },
    schemaType: {
      type: String,
      enum: ["Article", "BlogPosting", "NewsArticle", "WebPage", "Course"],
      default: "Article",
    },
    schemaJson: { type: String, default: "" },
    robotsIndex: {
      type: String,
      enum: ["index", "noindex"],
      default: "index",
    },
    robotsFollow: {
      type: String,
      enum: ["follow", "nofollow"],
      default: "follow",
    },
    robotsNoarchive: { type: Boolean, default: false },
    robotsNosnippet: { type: Boolean, default: false },
    robotsNoimageindex: { type: Boolean, default: false },
    maxSnippet: { type: Number, default: -1 },
    maxImagePreview: {
      type: String,
      enum: ["none", "standard", "large"],
      default: "large",
    },
    maxVideoPreview: { type: Number, default: -1 },
    breadcrumbVisible: { type: Boolean, default: true },
    sitemapEnabled: { type: Boolean, default: true },
    seoScore: { type: Number, default: 0 },
  },
  { _id: false }
);

const BlogPostSchema = new Schema<IBlogPost>(
  {
    title: {
      type: String,
      required: [true, "Blog title is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "Slug is required"],
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    excerpt: {
      type: String,
      required: [true, "Excerpt is required"],
      trim: true,
    },
    content: {
      type: String,
      required: [true, "Content is required"],
    },
    coverImage: {
      type: String,
      required: [true, "Cover image URL is required"],
      default: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=1200&auto=format&fit=crop",
    },
    bannerImage: {
      type: String,
      default: "",
    },
    category: {
      type: String,
      required: true,
      default: "Country Guide",
      enum: [
        "Country Guide",
        "NMC Guidelines",
        "Medical Licensing",
        "Campus Life",
        "Admissions",
        "University Review",
      ],
    },
    author: {
      name: { type: String, default: "Dr. Rajesh Sharma" },
      role: { type: String, default: "Senior Overseas Medical Advisor" },
      avatar: {
        type: String,
        default: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=200&auto=format&fit=crop",
      },
    },
    readTime: {
      type: String,
      default: "5 min read",
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["published", "draft"],
      default: "published",
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    showFaq: {
      type: Boolean,
      default: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    tags: {
      type: [String],
      default: ["MBBS Abroad", "Medical Admissions"],
    },
    views: {
      type: Number,
      default: 0,
    },
    seo: {
      type: BlogSeoSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  }
);

// Prevent re-compilation of model in Next.js hot reload unless schema fields updated
if (mongoose.models.BlogPost && !mongoose.models.BlogPost.schema.path("seo")) {
  delete mongoose.models.BlogPost;
}

const BlogPost: Model<IBlogPost> =
  mongoose.models.BlogPost ||
  mongoose.model<IBlogPost>("BlogPost", BlogPostSchema);

export default BlogPost;
