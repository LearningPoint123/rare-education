import mongoose, { Schema, Document, Model } from "mongoose";

export interface IFeeStructure {
  tuitionUSD: number;
  hostelUSD: number;
  messUSD: number;
  registrationUSD: number;
  tuitionINR: number;
  hostelINR: number;
  messINR: number;
  registrationINR: number;
}

export interface IStudentEducation {
  tenthBoard?: string;
  tenthYear?: string;
  tenthMarks?: string;
  twelfthBoard?: string;
  twelfthYear?: string;
  twelfthMarks?: string;
  physicsMarks?: string;
  chemistryMarks?: string;
  biologyMarks?: string;
  neetYear?: string;
  neetScore?: string;
}

export interface IStudentPortalAccount extends Document {
  studentCode?: string; // e.g. RARE-2027-0001
  username?: string;
  mustChangePassword?: boolean;
  fullName: string;
  fatherName?: string;
  fatherPhone?: string;
  motherName?: string;
  motherPhone?: string;
  gender?: string;
  nationality?: string;
  aadhaarNumber?: string;
  panNumber?: string;
  passportNumber: string;
  passportIssueDate?: string;
  passportExpiryDate?: string;
  passportPlaceOfIssue?: string;
  dateOfBirth: string; // YYYY-MM-DD
  email: string;
  phone: string;
  whatsapp?: string;
  address?: string;
  pincode?: string;
  emergencyContactName?: string;
  emergencyContactRelation?: string;
  documents?: Array<{
    key: string;
    category: string;
    label: string;
    storageKey: string;
    fileName: string;
    uploadedAt?: Date;
  }>;
  password?: string;
  state: string;
  city: string;
  country: string; // e.g. Uzbekistan, Mongolia, Philippines
  university: string; // e.g. Samarkand State Medical University
  course: string; // e.g. MD Physician / MBBS (English Medium)
  intakeYear: string; // e.g. 2026-2027
  academicSession?: string;
  currentAcademicYear?: number;
  admissionRefNo: string; // e.g. UG/MBBS/ADMN/2026/088
  admissionType?: "fresh" | "transfer";
  previousInstitution?: string;
  stage:
    | "Application Submitted"
    | "Docs Verified"
    | "Admission Letter Issued"
    | "Visa Approved"
    | "Enrolled & Studying";
  education?: IStudentEducation;
  assignedEmployeeId?: mongoose.Types.ObjectId | null;
  registeredBy?: string;
  totalFeesUSD: number;
  totalFeesINR: number;
  paidFeesUSD: number;
  paidFeesINR: number;
  dueFeesUSD: number;
  dueFeesINR: number;
  feeStructure: IFeeStructure;
  avatar?: string;
  emergencyContact?: string;
  assignedCoordinator?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const FeeStructureSchema = new Schema<IFeeStructure>(
  {
    tuitionUSD: { type: Number, default: 3400 },
    hostelUSD: { type: Number, default: 600 },
    messUSD: { type: Number, default: 1200 },
    registrationUSD: { type: Number, default: 800 },
    tuitionINR: { type: Number, default: 285000 },
    hostelINR: { type: Number, default: 50000 },
    messINR: { type: Number, default: 100000 },
    registrationINR: { type: Number, default: 65000 },
  },
  { _id: false }
);

const StudentPortalAccountSchema = new Schema<IStudentPortalAccount>(
  {
    studentCode: {
      type: String,
      unique: true,
      sparse: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    username: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    mustChangePassword: {
      type: Boolean,
      default: false,
    },
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
    },
    fatherName: { type: String, default: "", trim: true },
    fatherPhone: { type: String, default: "", trim: true },
    motherName: { type: String, default: "", trim: true },
    motherPhone: { type: String, default: "", trim: true },
    gender: { type: String, default: "", trim: true },
    nationality: { type: String, default: "Indian", trim: true },
    aadhaarNumber: { type: String, default: "", trim: true },
    panNumber: { type: String, default: "", uppercase: true, trim: true },
    passportNumber: {
      type: String,
      required: [true, "Passport number is required"],
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    passportIssueDate: { type: String, default: "" },
    passportExpiryDate: { type: String, default: "" },
    passportPlaceOfIssue: { type: String, default: "" },
    dateOfBirth: {
      type: String,
      required: [true, "Date of birth is required"],
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    whatsapp: { type: String, default: "", trim: true },
    address: { type: String, default: "", trim: true },
    pincode: { type: String, default: "", trim: true },
    emergencyContactName: { type: String, default: "", trim: true },
    emergencyContactRelation: { type: String, default: "", trim: true },
    documents: {
      type: [
        {
          key: { type: String, required: true },
          category: { type: String, required: true },
          label: { type: String, required: true },
          storageKey: { type: String, required: true },
          fileName: { type: String, required: true },
          uploadedAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    password: {
      type: String,
      default: "",
    },
    academicSession: { type: String, default: "2026-2027", trim: true },
    currentAcademicYear: { type: Number, default: 1, min: 1, max: 10 },
    education: {
      type: {
        tenthBoard: { type: String, default: "" },
        tenthYear: { type: String, default: "" },
        tenthMarks: { type: String, default: "" },
        twelfthBoard: { type: String, default: "" },
        twelfthYear: { type: String, default: "" },
        twelfthMarks: { type: String, default: "" },
        physicsMarks: { type: String, default: "" },
        chemistryMarks: { type: String, default: "" },
        biologyMarks: { type: String, default: "" },
        neetYear: { type: String, default: "" },
        neetScore: { type: String, default: "" },
      },
      default: () => ({}),
    },
    assignedEmployeeId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    registeredBy: { type: String, default: "" },
    state: {
      type: String,
      default: "Uttar Pradesh",
      trim: true,
    },
    city: {
      type: String,
      default: "Lucknow",
      trim: true,
    },
    country: {
      type: String,
      required: true,
      default: "Uzbekistan",
      trim: true,
    },
    university: {
      type: String,
      required: true,
      default: "Samarkand State Medical University",
      trim: true,
    },
    course: {
      type: String,
      default: "General Medicine - MD Physician (MBBS Equivalent)",
      trim: true,
    },
    intakeYear: {
      type: String,
      default: "2026-2027",
      trim: true,
    },
    admissionRefNo: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    admissionType: {
      type: String,
      enum: ["fresh", "transfer"],
      default: "fresh",
    },
    previousInstitution: {
      type: String,
      default: "",
      trim: true,
    },
    stage: {
      type: String,
      enum: [
        "Application Submitted",
        "Docs Verified",
        "Admission Letter Issued",
        "Visa Approved",
        "Enrolled & Studying",
      ],
      default: "Admission Letter Issued",
    },
    totalFeesUSD: { type: Number, default: 6000 },
    totalFeesINR: { type: Number, default: 500000 },
    paidFeesUSD: { type: Number, default: 2000 },
    paidFeesINR: { type: Number, default: 165000 },
    dueFeesUSD: { type: Number, default: 4000 },
    dueFeesINR: { type: Number, default: 335000 },
    feeStructure: {
      type: FeeStructureSchema,
      default: () => ({
        tuitionUSD: 3400,
        hostelUSD: 600,
        messUSD: 1200,
        registrationUSD: 800,
        tuitionINR: 285000,
        hostelINR: 50000,
        messINR: 100000,
        registrationINR: 65000,
      }),
    },
    avatar: {
      type: String,
      default: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400",
    },
    emergencyContact: {
      type: String,
      default: "+91 98765 43210 (Father)",
    },
    assignedCoordinator: {
      type: String,
      default: "Dr. Farrukh (On-ground Tashkent & Samarkand Head)",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.StudentPortalAccount;
}

const StudentPortalAccount: Model<IStudentPortalAccount> =
  mongoose.models.StudentPortalAccount ||
  mongoose.model<IStudentPortalAccount>(
    "StudentPortalAccount",
    StudentPortalAccountSchema
  );

export default StudentPortalAccount;
