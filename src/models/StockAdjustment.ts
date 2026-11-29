import mongoose, { Schema, Document, Model } from "mongoose";

export interface IStockAdjustment extends Document {
  itemId: mongoose.Types.ObjectId;
  itemName: string;
  adjustmentType: "in" | "out" | "damage" | "kitchen_issue" | "audit_reconciliation";
  quantity: number;
  unit: string;
  unitCost: number;
  totalCost: number;
  reason: string;
  adjustedDate: string;
  createdAt: Date;
  updatedAt: Date;
}

const StockAdjustmentSchema: Schema = new Schema(
  {
    itemId: {
      type: Schema.Types.ObjectId,
      ref: "InventoryItem",
      required: true,
    },
    itemName: {
      type: String,
      required: true,
    },
    adjustmentType: {
      type: String,
      enum: ["in", "out", "damage", "kitchen_issue", "audit_reconciliation"],
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    unit: {
      type: String,
      default: "KG",
    },
    unitCost: {
      type: Number,
      default: 0,
    },
    totalCost: {
      type: Number,
      default: 0,
    },
    reason: {
      type: String,
      required: true,
    },
    adjustedDate: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const StockAdjustment: Model<IStockAdjustment> =
  mongoose.models.StockAdjustment ||
  mongoose.model<IStockAdjustment>("StockAdjustment", StockAdjustmentSchema);

export default StockAdjustment;
