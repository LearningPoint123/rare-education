import mongoose, { Schema, Document, Model } from "mongoose";

export interface IActivityLog extends Document {
  user_name: string;
  user_email?: string;
  action: string;
  module: string;
  record_id?: string;
  description: string;
  ip_address: string;
  createdAt: Date;
  updatedAt: Date;
}

const ActivityLogSchema = new Schema<IActivityLog>(
  {
    user_name: { type: String, default: "Super Admin" },
    user_email: { type: String, default: "admin@rareeducation.com" },
    action: { type: String, required: true },
    module: { type: String, required: true },
    record_id: { type: String, default: "" },
    description: { type: String, required: true },
    ip_address: { type: String, default: "127.0.0.1" },
  },
  {
    timestamps: true,
  }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.ActivityLog;
}

const ActivityLog: Model<IActivityLog> =
  mongoose.models.ActivityLog ||
  mongoose.model<IActivityLog>("ActivityLog", ActivityLogSchema);

export default ActivityLog;
