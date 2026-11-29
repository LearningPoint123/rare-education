import mongoose, { Schema, Document, Model } from "mongoose";

export interface IInvoiceItem {
  itemName: string;
  description?: string;
  hsnSac: string;
  quantity: number;
  unit: string;
  rate: number;
  discountPercent: number;
  discountAmount: number;
  taxableValue: number;
  gstRate: number;
  cgstRate: number;
  cgstAmount: number;
  sgstRate: number;
  sgstAmount: number;
  igstRate: number;
  igstAmount: number;
  totalAmount: number;
}

export interface IInvoice extends Document {
  documentType: string;
  invoiceNumber: string;
  financialYear: string;
  invoiceDate: string;
  dueDate: string;
  referenceNo?: string;
  courseName?: string;
  targetCountry?: string;

  // Customer snapshot
  customerId?: mongoose.Types.ObjectId;
  customerName: string;
  customerCompany?: string;
  customerGstin?: string;
  customerAddress: string;
  customerCity: string;
  customerState: string;
  customerStateCode: string;
  customerPincode?: string;
  customerPhone: string;
  customerEmail?: string;

  // Line items
  items: IInvoiceItem[];

  // Totals
  subtotal: number;
  discountTotal: number;
  taxableAmount: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  taxTotal: number;
  grandTotal: number;
  amountInWords: string;

  // Banking & Terms snapshot
  bankName: string;
  bankAccountName: string;
  bankAccountNo: string;
  bankIfsc: string;
  bankBranch: string;
  bankUpiId: string;
  termsAndConditions: string;
  signatoryName: string;
  notes?: string;

  // Status & Payment
  status: string;
  paymentMode: string;
  paymentReference?: string;
  paidAt?: Date;

  // QR Code & Laravel Tracking
  qrPayload?: string;
  qrCodePath?: string;
  pdfPath?: string;
  approverName?: string;
  approverSignaturePath?: string;
  approverDesignation?: string;
  rejectionReason?: string;
  deliveryStatus?: string;
  deliveryNotes?: string;
  placeOfSupply?: string;
  supplyType?: string;

  createdAt: Date;
  updatedAt: Date;
}

const InvoiceItemSchema = new Schema(
  {
    itemName: { type: String, required: true },
    description: { type: String, default: "" },
    hsnSac: { type: String, default: "9992" },
    quantity: { type: Number, default: 1 },
    unit: { type: String, default: "Service" },
    rate: { type: Number, required: true },
    discountPercent: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    taxableValue: { type: Number, required: true },
    gstRate: { type: Number, default: 18 },
    cgstRate: { type: Number, default: 9 },
    cgstAmount: { type: Number, default: 0 },
    sgstRate: { type: Number, default: 9 },
    sgstAmount: { type: Number, default: 0 },
    igstRate: { type: Number, default: 0 },
    igstAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
  },
  { _id: false }
);

const InvoiceSchema: Schema = new Schema(
  {
    documentType: {
      type: String,
      default: "tax_invoice",
    },
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    financialYear: {
      type: String,
      default: "2026-27",
    },
    invoiceDate: {
      type: String,
      required: true,
    },
    dueDate: {
      type: String,
      required: true,
    },
    referenceNo: {
      type: String,
      default: "",
    },
    courseName: {
      type: String,
      default: "MBBS Admission Package",
    },
    targetCountry: {
      type: String,
      default: "Uzbekistan",
    },

    customerId: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    customerCompany: {
      type: String,
      default: "",
    },
    customerGstin: {
      type: String,
      default: "",
    },
    customerAddress: {
      type: String,
      required: true,
    },
    customerCity: {
      type: String,
      required: true,
    },
    customerState: {
      type: String,
      required: true,
    },
    customerStateCode: {
      type: String,
      required: true,
    },
    customerPincode: {
      type: String,
      default: "",
    },
    customerPhone: {
      type: String,
      required: true,
    },
    customerEmail: {
      type: String,
      default: "",
    },

    items: [InvoiceItemSchema],

    subtotal: {
      type: Number,
      required: true,
      default: 0,
    },
    discountTotal: {
      type: Number,
      default: 0,
    },
    taxableAmount: {
      type: Number,
      required: true,
      default: 0,
    },
    cgstTotal: {
      type: Number,
      default: 0,
    },
    sgstTotal: {
      type: Number,
      default: 0,
    },
    igstTotal: {
      type: Number,
      default: 0,
    },
    taxTotal: {
      type: Number,
      default: 0,
    },
    grandTotal: {
      type: Number,
      required: true,
      default: 0,
    },
    amountInWords: {
      type: String,
      default: "",
    },

    bankName: {
      type: String,
      default: "ICICI Bank",
    },
    bankAccountName: {
      type: String,
      default: "Rare Education Consultancy Pvt Ltd",
    },
    bankAccountNo: {
      type: String,
      default: "070705002637",
    },
    bankIfsc: {
      type: String,
      default: "ICIC0000707",
    },
    bankBranch: {
      type: String,
      default: "Nagaon",
    },
    bankUpiId: {
      type: String,
      default: "070705002637@icici",
    },
    termsAndConditions: {
      type: String,
      default: "Payment must be made on or before due date.",
    },
    signatoryName: {
      type: String,
      default: "Authorized Signatory",
    },
    notes: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      default: "issued",
    },
    paymentMode: {
      type: String,
      default: "bank_transfer",
    },
    paymentReference: {
      type: String,
      default: "",
    },
    paidAt: {
      type: Date,
    },

    qrPayload: {
      type: String,
      default: "",
    },
    qrCodePath: {
      type: String,
      default: "",
    },
    pdfPath: {
      type: String,
      default: "",
    },
    approverName: {
      type: String,
      default: "",
    },
    approverSignaturePath: {
      type: String,
      default: "",
    },
    approverDesignation: {
      type: String,
      default: "",
    },
    rejectionReason: {
      type: String,
      default: "",
    },
    deliveryStatus: {
      type: String,
      default: "",
    },
    deliveryNotes: {
      type: String,
      default: "",
    },
    placeOfSupply: {
      type: String,
      default: "",
    },
    supplyType: {
      type: String,
      default: "inter_state",
    },
  },
  { timestamps: true }
);

const Invoice: Model<IInvoice> =
  mongoose.models.Invoice || mongoose.model<IInvoice>("Invoice", InvoiceSchema);

export default Invoice;
