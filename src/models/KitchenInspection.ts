import mongoose, { Schema, Document, Model } from "mongoose";

export interface IKitchenInspectionItem {
  item_id?: mongoose.Types.ObjectId;
  item_name: string;
  category_name?: string;
  unit: string;
  base_ration_qty: number;
  required_qty: number;
  current_system_stock: number;
  actual_kitchen_stock: number;
  suggested_purchase_qty: number;
  approved_purchase_qty: number;
  estimated_rate: number;
  estimated_amount: number;
  actual_purchased_qty?: number;
  actual_unit_price?: number;
  actual_total_price?: number;
  supplier_name?: string;
  staff_remarks?: string;
  admin_item_remarks?: string;
  is_purchased?: boolean;
}

export interface IKitchenInspection extends Document {
  inspection_number: string;
  inspection_date: Date;
  student_count: number;
  base_student_count: number;
  inspector_id?: string;
  inspector_name: string;
  status: "draft" | "submitted" | "under_review" | "approved" | "rejected" | "purchase_in_progress" | "partially_purchased" | "completed";
  submitted_at?: Date;
  approver_id?: string;
  approver_name?: string;
  approved_at?: Date;
  admin_remarks?: string;
  rejection_reason?: string;
  estimated_subtotal: number;
  gas_amount: number;
  extra_amount: number;
  previous_balance_amount: number;
  grand_total_budget: number;
  items: IKitchenInspectionItem[];
  createdAt: Date;
  updatedAt: Date;
}

const KitchenInspectionItemSchema = new Schema<IKitchenInspectionItem>(
  {
    item_id: { type: Schema.Types.ObjectId, ref: "InventoryItem" },
    item_name: { type: String, required: true },
    category_name: { type: String, default: "General" },
    unit: { type: String, default: "Kg" },
    base_ration_qty: { type: Number, default: 0 },
    required_qty: { type: Number, default: 0 },
    current_system_stock: { type: Number, default: 0 },
    actual_kitchen_stock: { type: Number, default: 0 },
    suggested_purchase_qty: { type: Number, default: 0 },
    approved_purchase_qty: { type: Number, default: 0 },
    estimated_rate: { type: Number, default: 0 },
    estimated_amount: { type: Number, default: 0 },
    actual_purchased_qty: { type: Number, default: 0 },
    actual_unit_price: { type: Number, default: 0 },
    actual_total_price: { type: Number, default: 0 },
    supplier_name: { type: String, default: "" },
    staff_remarks: { type: String, default: "" },
    admin_item_remarks: { type: String, default: "" },
    is_purchased: { type: Boolean, default: false },
  },
  { _id: true }
);

const KitchenInspectionSchema = new Schema<IKitchenInspection>(
  {
    inspection_number: { type: String, required: true, unique: true },
    inspection_date: { type: Date, default: Date.now },
    student_count: { type: Number, default: 80 },
    base_student_count: { type: Number, default: 80 },
    inspector_id: { type: String, default: "" },
    inspector_name: { type: String, default: "Hostel Warden / Staff" },
    status: {
      type: String,
      enum: [
        "draft",
        "submitted",
        "under_review",
        "approved",
        "rejected",
        "purchase_in_progress",
        "partially_purchased",
        "completed",
      ],
      default: "submitted",
    },
    submitted_at: { type: Date, default: Date.now },
    approver_id: { type: String, default: "" },
    approver_name: { type: String, default: "" },
    approved_at: { type: Date },
    admin_remarks: { type: String, default: "" },
    rejection_reason: { type: String, default: "" },
    estimated_subtotal: { type: Number, default: 0 },
    gas_amount: { type: Number, default: 0 },
    extra_amount: { type: Number, default: 0 },
    previous_balance_amount: { type: Number, default: 0 },
    grand_total_budget: { type: Number, default: 0 },
    items: [KitchenInspectionItemSchema],
  },
  {
    timestamps: true,
  }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.KitchenInspection;
}

const KitchenInspection: Model<IKitchenInspection> =
  mongoose.models.KitchenInspection ||
  mongoose.model<IKitchenInspection>("KitchenInspection", KitchenInspectionSchema);

export default KitchenInspection;
