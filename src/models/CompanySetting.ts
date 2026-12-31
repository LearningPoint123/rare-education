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
  staffDesignations?: string[];
  smtpConfig?: {
    enabled: boolean;
    mode: "gmail_app_password" | "custom_smtp" | "https_api";
    apiProvider?: "google_apps_script" | "brevo_api" | "resend_api";
    host: string;
    port: number;
    secure: boolean;
    user: string;
    passEncrypted: string;
    fromName: string;
    fromEmail: string;
    replyTo?: string;
    lastTestedAt?: Date | null;
    lastTestStatus?: "success" | "failed" | "";
    lastTestMessage?: string;
    autoReply?: {
      enabled: boolean;
      notifyAdmin?: boolean;
      adminEmail?: string;
      badgeText?: string;
      subject: string;
      heading: string;
      body: string;
      footerNote?: string;
    };
  };
  runtimeEnvConfig?: {
    siteUrl?: string;
    googleSiteVerification?: string;
    cloudinaryEnabled?: boolean;
    cloudinaryCloudName?: string;
    cloudinaryApiKey?: string;
    cloudinaryApiSecretEncrypted?: string;
    masterAdminSecretEncrypted?: string;
    lastCloudinaryTestAt?: Date | null;
    lastCloudinaryTestStatus?: "success" | "failed" | "";
    lastCloudinaryTestMessage?: string;
  };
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
      default: "+919667644116",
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
    smtpConfig: {
      enabled: { type: Boolean, default: false },
      mode: {
        type: String,
        enum: ["gmail_app_password", "custom_smtp", "https_api"],
        default: "gmail_app_password",
      },
      apiProvider: {
        type: String,
        enum: ["google_apps_script", "brevo_api", "resend_api"],
        default: "google_apps_script",
      },
      host: { type: String, default: "smtp.gmail.com" },
      port: { type: Number, default: 587 },
      secure: { type: Boolean, default: false },
      user: { type: String, default: "" },
      passEncrypted: { type: String, default: "" },
      fromName: { type: String, default: "Rare Global Support" },
      fromEmail: { type: String, default: "" },
      replyTo: { type: String, default: "" },
      lastTestedAt: { type: Date, default: null },
      lastTestStatus: { type: String, enum: ["success", "failed", ""], default: "" },
      lastTestMessage: { type: String, default: "" },
      autoReply: {
        enabled: { type: Boolean, default: true },
        notifyAdmin: { type: Boolean, default: false },
        adminEmail: { type: String, default: "" },
        badgeText: { type: String, default: "RARE EDUCATION • ADMISSIONS DESK" },
        subject: {
          type: String,
          default:
            "Thank You for Your MBBS Abroad Inquiry, {{name}} – Rare Education",
        },
        heading: {
          type: String,
          default: "We Have Received Your Admission Inquiry",
        },
        body: { type: String, default: "" },
        footerNote: { type: String, default: "" },
      },
    },
    runtimeEnvConfig: {
      siteUrl: { type: String, default: "" },
      googleSiteVerification: { type: String, default: "" },
      cloudinaryEnabled: { type: Boolean, default: false },
      cloudinaryCloudName: { type: String, default: "" },
      cloudinaryApiKey: { type: String, default: "" },
      cloudinaryApiSecretEncrypted: { type: String, default: "" },
      masterAdminSecretEncrypted: { type: String, default: "" },
      lastCloudinaryTestAt: { type: Date, default: null },
      lastCloudinaryTestStatus: {
        type: String,
        enum: ["success", "failed", ""],
        default: "",
      },
      lastCloudinaryTestMessage: { type: String, default: "" },
    },
    staffDesignations: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

if (
  mongoose.models.CompanySetting &&
  (!mongoose.models.CompanySetting.schema.path("smtpConfig.apiProvider") ||
    !mongoose.models.CompanySetting.schema.path("smtpConfig.autoReply.subject") ||
    !mongoose.models.CompanySetting.schema.path("runtimeEnvConfig.siteUrl") ||
    !mongoose.models.CompanySetting.schema.path("staffDesignations"))
) {
  delete mongoose.models.CompanySetting;
}

const CompanySetting: Model<ICompanySetting> =
  mongoose.models.CompanySetting ||
  mongoose.model<ICompanySetting>("CompanySetting", CompanySettingSchema);

export default CompanySetting;
