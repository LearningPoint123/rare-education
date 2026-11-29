import mongoose, { Schema, Document, Model } from "mongoose";

export interface IInventoryCategory extends Document {
  name: string;
  code: string;
  description?: string;
  status: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const InventoryCategorySchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    status: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const InventoryCategory: Model<IInventoryCategory> =
  mongoose.models.InventoryCategory ||
  mongoose.model<IInventoryCategory>(
    "InventoryCategory",
    InventoryCategorySchema
  );

export default InventoryCategory;
