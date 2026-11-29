import mongoose, { Schema, Document, Model } from "mongoose";

export interface IInventoryItem extends Document {
  name: string;
  itemCode: string;
  categoryName: string;
  subcategory?: string;
  description?: string;
  unit: "KG" | "LTR" | "PACK" | "BAG" | "TIN" | "NOS" | "BOX" | "GRAM" | "CAN" | "BOTTLE" | "PIECE" | "JAR" | "BUNDLE" | "ROLL";
  openingQuantity: number;
  openingStockRate: number;
  openingStockValue: number;
  minStockAlert: number;
  currentQuantity: number;
  avgPurchaseRate: number;
  currentStockValue: number;
  storageLocation: string;
  baseRationQty?: number;
  status: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const InventoryItemSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    itemCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    categoryName: {
      type: String,
      required: true,
      trim: true,
      default: "Grocery & Grains",
    },
    subcategory: {
      type: String,
      default: "",
    },
    description: {
      type: String,
      default: "",
    },
    unit: {
      type: String,
      enum: ["KG", "LTR", "PACK", "BAG", "TIN", "NOS", "BOX", "GRAM", "CAN", "BOTTLE", "PIECE", "JAR", "BUNDLE", "ROLL"],
      default: "KG",
    },
    openingQuantity: {
      type: Number,
      default: 0,
    },
    openingStockRate: {
      type: Number,
      default: 0,
    },
    openingStockValue: {
      type: Number,
      default: 0,
    },
    minStockAlert: {
      type: Number,
      default: 10,
    },
    currentQuantity: {
      type: Number,
      default: 0,
    },
    avgPurchaseRate: {
      type: Number,
      default: 0,
    },
    currentStockValue: {
      type: Number,
      default: 0,
    },
    storageLocation: {
      type: String,
      default: "Main Hostel Kitchen Store",
    },
    baseRationQty: {
      type: Number,
      default: 0,
    },
    status: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

if (mongoose.models && mongoose.models.InventoryItem) {
  delete (mongoose.models as any).InventoryItem;
}

const InventoryItem: Model<IInventoryItem> =
  mongoose.models.InventoryItem ||
  mongoose.model<IInventoryItem>("InventoryItem", InventoryItemSchema);

export default InventoryItem;
