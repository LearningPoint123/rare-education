export type MedicalTemplateStyle = "classic" | "nova_vijaya" | "verdant_drlogy";

export interface MedicalClinicConfig {
  templateStyle?: MedicalTemplateStyle;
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
}

export interface MedicalPatientData {
  studentId?: string;
  patientName: string;
  fatherName: string;
  residentialAddress: string;
  age: string;
  sex: string;
  dateOfBirth: string;
  ageAndDobOverride?: string;
  uhid: string;
  regDate: string;
  regNo: string;
  refBy: string;
  sampleType: string;
  sampleCollectionDate: string;
  printDate: string;
  regCentre: string;
}

export interface MedicalFormsData {
  medicalCertificate: {
    reportTitle: string;
    vaccinationAdministered: string;
    vitals: string;
    clauses: string[];
  };
  hepatitisB: {
    reportTitle: string;
    departmentTitle: string;
    testName: string;
    value: string;
    unit: string;
    reference: string;
  };
  hepatitisC: {
    reportTitle: string;
    departmentTitle: string;
    testName: string;
    value: string;
    unit: string;
    reference: string;
  };
  hivAids: {
    reportTitle: string;
    rows: Array<{
      test: string;
      value: string;
      unit: string;
      reference: string;
    }>;
  };
  syphilis: {
    reportTitle: string;
    testName: string;
    value: string;
    unit: string;
    reference: string;
  };
  tuberculosis: {
    reportTitle: string;
    subHeading: string;
    rows: Array<{
      test: string;
      value: string;
      unit: string;
    }>;
  };
}

export const DEFAULT_CLINIC_CONFIG: MedicalClinicConfig = {
  templateStyle: "classic",
  logoMode: "cross",
  logoUrl: "",
  clinicName: "DIGI DIAGNOSTICS CENTRE",
  clinicAddressLine1:
    "Omkar Building, Plot No. 95 & 96, Lakshmi Dhan Street, Rajiv Nagar,",
  clinicAddressLine2: "Thyagaraya Nagar, Virudhunagar, Tamil Nadu 600017",
  stampCircleTitle: "DIGI\nDIAGNOSTICS\nCENTRE",
  stampCircleSubtitle: "AUTHORIZE LAB USE ONLY",
  stampImageUrl: "",
  doctorName: "Dr. Shivas Reddy",
  doctorQualification: "MD, Pathology",
  signatureImageUrl: "",
  footerCaption: "AUTHORIZED SIGNATURE AND LABORATORY STAMP",
};

export const DEFAULT_PATIENT_DATA: MedicalPatientData = {
  studentId: "",
  patientName: "AJITHA RADHAKRISHNAN",
  fatherName: "RADHAKRISHNAN",
  residentialAddress:
    "NO.461, EAST STREET, THIRUTHURAIYUR\nPANRUTI TK, CUDDALORE PIN:607205, TAMIL NADU, INDIA",
  age: "18 Years",
  sex: "Female",
  dateOfBirth: "18/08/2008",
  ageAndDobOverride: "18, 18/08/2008",
  uhid: "2025/0161",
  regDate: "25-9-2026",
  regNo: "1013176963",
  refBy: "SELF",
  sampleType: "Serum",
  sampleCollectionDate: "25-9-2026",
  printDate: "10-10-2026 4:00",
  regCentre: "Thyagaraya Nagar",
};

export const DEFAULT_FORMS_DATA: MedicalFormsData = {
  medicalCertificate: {
    reportTitle: "MEDICAL CERTIFICATE",
    vaccinationAdministered: "MMR\nCOVID 19\nCHICKEN POX",
    vitals: "BP-100/70mmHg\nPULSE RATE - 80/mt\nSPO2-98%",
    clauses: [
      "1. On the basis of examination and investigations, this is to certify that the candidate is medically fit to travel abroad.",
      "2. It is certified that the person is not suffering from any communicable /infectious /contagious diseases.",
      "3. No past history of psychiatric illness or ongoing mental disorders.",
      "4. Physical and mental state of the person is found satisfactory.",
      "5. It is certified that the person is non-alcoholic.",
      "6. It is certified that the person does not have chronic lung disease and infectious skin disease.",
    ],
  },
  hepatitisB: {
    reportTitle: "LABORATORY TEST REPORT",
    departmentTitle: "SEROLOGY & IMMUNOLOGY",
    testName: "HBSAG (Hepatitis B)",
    value: "NEGATIVE",
    unit: "",
    reference: "",
  },
  hepatitisC: {
    reportTitle: "LABORATORY TEST REPORT",
    departmentTitle: "SEROLOGY & IMMUNOLOGY",
    testName: "HEPATITIS C VIRUS, HCV",
    value: "NEGATIVE",
    unit: "",
    reference: "",
  },
  hivAids: {
    reportTitle: "LABORATORY TEST REPORT",
    rows: [
      {
        test: "HIV 1 & 2 (Quali)",
        value: "Immunochromatography",
        unit: "",
        reference: "",
      },
      {
        test: "HIV 1&2 DTL",
        value: "SD HIV-1/2",
        unit: "",
        reference: "",
      },
      {
        test: "Method",
        value: "Nonreactive to anti-HIV1",
        unit: "",
        reference: "",
      },
      {
        test: "HIV Result",
        value: "Nonreactive to anti-HIV2",
        unit: "",
        reference: "",
      },
    ],
  },
  syphilis: {
    reportTitle: "LABORATORY TEST REPORT",
    testName: "VDRL (RPR) for Syphilis",
    value: "NON-REACTIVE",
    unit: "",
    reference: "",
  },
  tuberculosis: {
    reportTitle: "LABORATORY TEST REPORT",
    subHeading: "Quantiferon TB Gold(QFT)",
    rows: [
      { test: "TB Nil", value: "0.18", unit: "IU/ml" },
      { test: "TB Antigen", value: "0.18", unit: "IU/ml" },
      { test: "TB Antigen - Nil", value: "0.18", unit: "IU/ml" },
      { test: "Results", value: "Negative", unit: "" },
    ],
  },
};

export function resolveLabTemplateStyle(clinic?: Partial<MedicalClinicConfig> | null): MedicalTemplateStyle {
  if (clinic?.templateStyle === "verdant_drlogy") return "verdant_drlogy";
  if (clinic?.templateStyle === "nova_vijaya") return "nova_vijaya";
  const upperName = (clinic?.clinicName || "").toUpperCase();
  if (upperName.includes("VERDANT")) return "verdant_drlogy";
  if (upperName.includes("NOVA PULSE")) return "nova_vijaya";
  return "classic";
}

export function formatAgeAndDobDisplay(patient: MedicalPatientData): string {
  if (patient.ageAndDobOverride && patient.ageAndDobOverride.trim()) {
    return patient.ageAndDobOverride.trim();
  }
  const parts = [patient.age?.trim(), patient.dateOfBirth?.trim()].filter(Boolean);
  return parts.join(" / ") || "—";
}

export function formatAgeSexDisplay(patient: MedicalPatientData): string {
  const parts = [patient.age?.trim(), patient.sex?.trim()].filter(Boolean);
  return parts.join(" / ") || "—";
}

export type MedicalFormKey =
  | "all"
  | "medical_certificate"
  | "hepatitis_b"
  | "hepatitis_c"
  | "hiv_aids"
  | "syphilis"
  | "tuberculosis";

export const MEDICAL_FORM_TABS: Array<{
  key: MedicalFormKey;
  shortLabel: string;
  fullTitle: string;
}> = [
  { key: "all", shortLabel: "All 6 Forms", fullTitle: "Medical Report" },
  { key: "hiv_aids", shortLabel: "1. HIV / AIDS", fullTitle: "HIV / AIDS" },
  { key: "hepatitis_b", shortLabel: "2. Hepatitis B", fullTitle: "Hepatitis B" },
  { key: "hepatitis_c", shortLabel: "3. Hepatitis C", fullTitle: "Hepatitis C" },
  { key: "syphilis", shortLabel: "4. Syphilis", fullTitle: "Syphilis" },
  { key: "tuberculosis", shortLabel: "5. Tuberculosis", fullTitle: "Tuberculosis" },
  { key: "medical_certificate", shortLabel: "6. Medical Certificate", fullTitle: "Medical Certificate" },
];
