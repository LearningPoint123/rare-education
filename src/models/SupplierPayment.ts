import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISupplierPayment extends Document {
  payment_number: string;
  supplier_id?: mongoose.Types.ObjectId;
  supplier_name: string;
  purchase_entry_id?: mongoose.Types.ObjectId;
  invoice_number?: string;
  invoice_amount: number;
  previous_paid_amount: number;
  current_payment: number;
  remaining_balance: number;
  payment_date: Date;
  payment_method: "bank_transfer" | "cash" | "cheque" | "upi";
  transaction_reference?: string;
  payment_notes?: string;
  created_by?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SupplierPaymentSchema = new Schema<ISupplierPayment>(
  {
    payment_number: { type: String, required: true, unique: true },
    supplier_id: { type: Schema.Types.ObjectId, ref: "Supplier" },
    supplier_name: { type: String, required: true },
    purchase_entry_id: { type: Schema.Types.ObjectId, ref: "PurchaseEntry" },
    invoice_number: { type: String, default: "" },
    invoice_amount: { type: Number, default: 0 },
    previous_paid_amount: { type: Number, default: 0 },
    current_payment: { type: Number, required: true },
    remaining_balance: { type: Number, default: 0 },
    payment_date: { type: Date, default: Date.now },
    payment_method: {
      type: String,
      enum: ["bank_transfer", "cash", "cheque", "upi"],
      default: "bank_transfer",
    },
    transaction_reference: { type: String, default: "" },
    payment_notes: { type: String, default: "" },
    created_by: { type: String, default: "Admin" },
  },
  {
    timestamps: true,
  }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.SupplierPayment;
}

const SupplierPayment: Model<ISupplierPayment> =
  mongoose.models.SupplierPayment ||
  mongoose.model<ISupplierPayment>("SupplierPayment", SupplierPaymentSchema);

export default SupplierPayment;
