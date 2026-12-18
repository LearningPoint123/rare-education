import mongoose, { Schema, Document, Model } from "mongoose";

export type ComplaintNotificationEvent =
  | "registered"
  | "assigned"
  | "accepted"
  | "contacted"
  | "in_progress"
  | "resolved";

export interface IComplaintNotification extends Document {
  recipientEmail: string;
  recipientRole: "india_desk" | "overseas_staff";
  complaintMongoId: mongoose.Types.ObjectId;
  complaintId: string;
  studentName: string;
  studentUniversity: string;
  eventType: ComplaintNotificationEvent;
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  readAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ComplaintNotificationSchema = new Schema<IComplaintNotification>(
  {
    recipientEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    recipientRole: {
      type: String,
      enum: ["india_desk", "overseas_staff"],
      required: true,
      index: true,
    },
    complaintMongoId: {
      type: Schema.Types.ObjectId,
      ref: "StudentComplaint",
      required: true,
      index: true,
    },
    complaintId: {
      type: String,
      required: true,
      trim: true,
    },
    studentName: {
      type: String,
      default: "",
      trim: true,
    },
    studentUniversity: {
      type: String,
      default: "",
      trim: true,
    },
    eventType: {
      type: String,
      enum: [
        "registered",
        "assigned",
        "accepted",
        "contacted",
        "in_progress",
        "resolved",
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    link: {
      type: String,
      required: true,
      trim: true,
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    readAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "complaintnotifications",
  }
);

ComplaintNotificationSchema.index({ recipientRole: 1, recipientEmail: 1, isRead: 1, createdAt: -1 });

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.ComplaintNotification;
}

const ComplaintNotification: Model<IComplaintNotification> =
  mongoose.models.ComplaintNotification ||
  mongoose.model<IComplaintNotification>(
    "ComplaintNotification",
    ComplaintNotificationSchema
  );

export default ComplaintNotification;
