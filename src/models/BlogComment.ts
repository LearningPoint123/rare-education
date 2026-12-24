import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBlogComment extends Document {
  blogSlug: string;
  blogTitle: string;
  authorName: string;
  authorEmail: string;
  message: string;
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BlogCommentSchema = new Schema<IBlogComment>(
  {
    blogSlug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    blogTitle: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300,
    },
    authorName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    authorEmail: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
      maxlength: 120,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 1500,
    },
    isApproved: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

BlogCommentSchema.index({ blogSlug: 1, isApproved: 1, createdAt: -1 });

const BlogComment: Model<IBlogComment> =
  mongoose.models.BlogComment ||
  mongoose.model<IBlogComment>("BlogComment", BlogCommentSchema);

export default BlogComment;
