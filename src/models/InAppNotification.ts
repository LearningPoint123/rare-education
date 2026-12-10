import mongoose, { Schema, Document, Model } from "mongoose";

export interface IInAppNotification extends Document {
  user_email?: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  lead_id?: string;
  is_read: boolean;
  read_at?: Date;
  is_deleted?: boolean;
  deleted_at?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const InAppNotificationSchema = new Schema<IInAppNotification>(
  {
    user_email: { type: String, default: "all" },
    type: {
      type: String,
      default: "info",
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: { type: String, default: "" },
    lead_id: { type: String, default: "" },
    is_read: { type: Boolean, default: false },
    read_at: { type: Date },
    is_deleted: { type: Boolean, default: false },
    deleted_at: { type: Date },
  },
  {
    timestamps: true,
  }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.InAppNotification;
}

const InAppNotification: Model<IInAppNotification> =
  mongoose.models.InAppNotification ||
  mongoose.model<IInAppNotification>("InAppNotification", InAppNotificationSchema);

export default InAppNotification;
