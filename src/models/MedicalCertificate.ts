import mongoose, { Schema, Document, Model } from "mongoose";
import {
  MedicalClinicConfig,
  MedicalFormsData,
  MedicalPatientData,
} from "@/lib/medicalCertificateDefaults";

export interface IMedicalCertificate extends Document {
  packetCode: string;
  studentId?: string;
  patientName: string;
  regNo: string;
  patient: MedicalPatientData;
  formsData: MedicalFormsData;
  clinicSnapshot?: Partial<MedicalClinicConfig>;
  createdBy: string;
  updatedBy?: string;
}

const MedicalCertificateSchema = new Schema<IMedicalCertificate>(
  {
    packetCode: { type: String, required: true, unique: true, trim: true },
    studentId: { type: String, default: "", index: true },
    patientName: { type: String, required: true, trim: true, index: true },
    regNo: { type: String, default: "", trim: true, index: true },
    patient: { type: Schema.Types.Mixed, required: true },
    formsData: { type: Schema.Types.Mixed, required: true },
    clinicSnapshot: { type: Schema.Types.Mixed, default: {} },
    createdBy: { type: String, default: "Super Admin" },
    updatedBy: { type: String, default: "" },
  },
  { timestamps: true }
);

const MedicalCertificate: Model<IMedicalCertificate> =
  mongoose.models.MedicalCertificate ||
  mongoose.model<IMedicalCertificate>("MedicalCertificate", MedicalCertificateSchema);

export default MedicalCertificate;
