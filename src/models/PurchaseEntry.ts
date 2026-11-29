import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPurchaseItem {
  itemId: mongoose.Types.ObjectId;
  itemName: string;
  unit: string;
  quantity: number;
  rate: number;
  total: number;
}

export interface IPurchaseEntry extends Document {
  purchaseNumber: string;
  supplierId?: mongoose.Types.ObjectId;
  supplierName: string;
  invoiceNumber: string;
  purchaseDate: string;
  items: IPurchaseItem[];
  subtotal: number;
  taxAmount: number;
  grandTotal: number;
  paymentStatus: "Paid" | "Unpaid" | "Partial";
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PurchaseItemSchema = new Schema(
  {
    itemId: { type: Schema.Types.ObjectId, ref: "InventoryItem" },
    itemName: { type: String, required: true },
    unit: { type: String, default: "KG" },
    quantity: { type: Number, required: true },
    rate: { type: Number, required: true },
    total: { type: Number, required: true },
  },
  { _id: false }
);

const PurchaseEntrySchema: Schema = new Schema(
  {
    purchaseNumber: {
      type: String,
      required: true,
      unique: true,
    },
    supplierId: {
      type: Schema.Types.ObjectId,
      ref: "Supplier",
    },
    supplierName: {
      type: String,
      required: true,
    },
    invoiceNumber: {
      type: String,
      required: true,
    },
    purchaseDate: {
      type: String,
      required: true,
    },
    items: [PurchaseItemSchema],
    subtotal: {
      type: Number,
      required: true,
      default: 0,
    },
    taxAmount: {
      type: Number,
      default: 0,
    },
    grandTotal: {
      type: Number,
      required: true,
      default: 0,
    },
    paymentStatus: {
      type: String,
      enum: ["Paid", "Unpaid", "Partial"],
      default: "Paid",
    },
    notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const PurchaseEntry: Model<IPurchaseEntry> =
  mongoose.models.PurchaseEntry ||
  mongoose.model<IPurchaseEntry>("PurchaseEntry", PurchaseEntrySchema);

export default PurchaseEntry;
