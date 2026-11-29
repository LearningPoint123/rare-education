import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBlogPost extends Document {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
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
  featured: boolean;
  tags: string[];
  views: number;
  createdAt: Date;
  updatedAt: Date;
}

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
  },
  {
    timestamps: true,
  }
);

// Prevent re-compilation of model in Next.js hot reload
const BlogPost: Model<IBlogPost> =
  mongoose.models.BlogPost ||
  mongoose.model<IBlogPost>("BlogPost", BlogPostSchema);

export default BlogPost;
