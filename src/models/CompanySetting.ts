import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICompanySetting extends Document {
  companyName: string;
  gstin: string;
  address: string;
  city: string;
  state: string;
  stateCode: string;
  pincode: string;
  phone: string;
  email: string;
  website: string;
  bankName: string;
  bankAccountName: string;
  bankAccountNo: string;
  bankIfsc: string;
  bankBranch: string;
  bankUpiId: string;
  termsAndConditions: string;
  signatoryTitle: string;
  signatoryName: string;
  logoPath: string;
  signaturePath: string;
  qrCodePath?: string;
  taxInvoicePrefix: string;
  nonTaxInvoicePrefix: string;
  estimatePrefix: string;
  voucherPrefix?: string;
  moneyReceiptPrefix?: string;
  feeReceiptPrefix: string;
  financialYear: string;
  hostelActiveStudents?: number;
  updatedAt: Date;
}

const CompanySettingSchema: Schema = new Schema(
  {
    companyName: {
      type: String,
      default: "Rare Education Consultancy Pvt Ltd",
    },
    gstin: {
      type: String,
      default: "18AAKCR9508Q1ZV",
    },
    address: {
      type: String,
      default: "H.No.35, Near Canara Bank, PO: Khanapara, PS: Dispur",
    },
    city: {
      type: String,
      default: "Kamrup Metro",
    },
    state: {
      type: String,
      default: "Assam",
    },
    stateCode: {
      type: String,
      default: "18",
    },
    pincode: {
      type: String,
      default: "781022",
    },
    phone: {
      type: String,
      default: "8707525025",
    },
    email: {
      type: String,
      default: "info@rareeducation.in",
    },
    website: {
      type: String,
      default: "https://rareeducation.in",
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
      default:
        "1. Payment must be made on or before the due date.\n2. All fees paid are subject to Rare Education consultancy terms & agreements.\n3. Cheques/Transfers are subject to realization.",
    },
    signatoryTitle: {
      type: String,
      default: "Authorized Signatory",
    },
    signatoryName: {
      type: String,
      default: "Rahul / Director",
    },
    logoPath: {
      type: String,
      default: "/images/logo/main-logo.webp",
    },
    signaturePath: {
      type: String,
      default: "",
    },
    qrCodePath: {
      type: String,
      default: "",
    },
    taxInvoicePrefix: {
      type: String,
      default: "INV-",
    },
    nonTaxInvoicePrefix: {
      type: String,
      default: "BOS-",
    },
    estimatePrefix: {
      type: String,
      default: "EST-",
    },
    voucherPrefix: {
      type: String,
      default: "VCH-",
    },
    moneyReceiptPrefix: {
      type: String,
      default: "MR-",
    },
    feeReceiptPrefix: {
      type: String,
      default: "FEE-",
    },
    financialYear: {
      type: String,
      default: "2026-27",
    },
    hostelActiveStudents: {
      type: Number,
      default: 80,
    },
  },
  { timestamps: true }
);

const CompanySetting: Model<ICompanySetting> =
  mongoose.models.CompanySetting ||
  mongoose.model<ICompanySetting>("CompanySetting", CompanySettingSchema);

export default CompanySetting;
