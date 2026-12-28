import mongoose, { Schema, Document, Model } from "mongoose";
import { DEFAULT_CLINIC_CONFIG } from "@/lib/medicalCertificateDefaults";

export interface IMedicalCertificateSetting extends Document {
  settingKey: string;
  activeLabId?: string;
  templateStyle?: "classic" | "nova_vijaya" | "verdant_drlogy";
  logoMode: "cross" | "custom";
  logoUrl: string;
  clinicName: string;
  clinicAddressLine1: string;
  clinicAddressLine2: string;
  stampCircleTitle: string;
  stampCircleSubtitle: string;
  stampImageUrl: string;
  doctorName: string;
  doctorQualification: string;
  signatureImageUrl: string;
  footerCaption: string;
  updatedBy?: string;
}

const MedicalCertificateSettingSchema = new Schema<IMedicalCertificateSetting>(
  {
    settingKey: { type: String, required: true, unique: true, default: "primary" },
    activeLabId: { type: String, default: "" },
    templateStyle: { type: String, enum: ["classic", "nova_vijaya", "verdant_drlogy"], default: "classic" },
    logoMode: { type: String, enum: ["cross", "custom"], default: DEFAULT_CLINIC_CONFIG.logoMode },
    logoUrl: { type: String, default: DEFAULT_CLINIC_CONFIG.logoUrl },
    clinicName: { type: String, default: DEFAULT_CLINIC_CONFIG.clinicName },
    clinicAddressLine1: { type: String, default: DEFAULT_CLINIC_CONFIG.clinicAddressLine1 },
    clinicAddressLine2: { type: String, default: DEFAULT_CLINIC_CONFIG.clinicAddressLine2 },
    stampCircleTitle: { type: String, default: DEFAULT_CLINIC_CONFIG.stampCircleTitle },
    stampCircleSubtitle: { type: String, default: DEFAULT_CLINIC_CONFIG.stampCircleSubtitle },
    stampImageUrl: { type: String, default: DEFAULT_CLINIC_CONFIG.stampImageUrl },
    doctorName: { type: String, default: DEFAULT_CLINIC_CONFIG.doctorName },
    doctorQualification: { type: String, default: DEFAULT_CLINIC_CONFIG.doctorQualification },
    signatureImageUrl: { type: String, default: DEFAULT_CLINIC_CONFIG.signatureImageUrl },
    footerCaption: { type: String, default: DEFAULT_CLINIC_CONFIG.footerCaption },
    updatedBy: { type: String, default: "" },
  },
  { timestamps: true }
);

const MedicalCertificateSetting: Model<IMedicalCertificateSetting> =
  mongoose.models.MedicalCertificateSetting ||
  mongoose.model<IMedicalCertificateSetting>(
    "MedicalCertificateSetting",
    MedicalCertificateSettingSchema
  );

export default MedicalCertificateSetting;
