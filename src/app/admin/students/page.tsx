"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useDestinations } from "@/hooks/useDestinations";
import ProvisionalAdmissionLetterA4 from "@/components/letters/ProvisionalAdmissionLetterA4";
import {
  GraduationCap,
  Users,
  Search,
  Filter,
  Plus,
  CheckCircle2,
  AlertCircle,
  Clock,
  Printer,
  Download,
  Trash2,
  Edit2,
  Building2,
  QrCode,
  FileCheck2,
  ExternalLink,
  ShieldCheck,
  CreditCard,
  Phone,
  Mail,
  Loader2,
  X,
  Lock,
  ChevronDown,
  Sparkles,
  Upload,
} from "lucide-react";

const STUDENT_DOC_GROUPS = [
  {
    category: "1. Identity & Personal Documents",
    shortLabel: "Identity & Personal",
    items: [
      { key: "passport_front", label: "Passport Front" },
      { key: "passport_back", label: "Passport Back" },
      { key: "photo", label: "Passport Size Photo" },
      { key: "aadhaar_card", label: "Aadhaar Card" },
      { key: "pan_card", label: "PAN Card" },
    ],
  },
  {
    category: "2. Educational Documents",
    shortLabel: "Educational",
    items: [
      { key: "tenth_marksheet", label: "10th Marksheet" },
      { key: "twelfth_marksheet_front", label: "12th Marksheet Front" },
      { key: "twelfth_marksheet_back", label: "12th Marksheet Back" },
      { key: "neet_scorecard", label: "NEET Scorecard" },
    ],
  },
  {
    category: "3. Medical & Health Reports",
    shortLabel: "Medical & Health",
    items: [
      { key: "medical_certificate", label: "Medical Certificate" },
      { key: "hepatitis_b", label: "Hepatitis B Report" },
      { key: "hepatitis_c", label: "Hepatitis C Report" },
      { key: "hiv_aids", label: "HIV / AIDS Report" },
      { key: "syphilis", label: "Syphilis Report" },
    ],
  },
  {
    category: "4. Financial & Payment Documents",
    shortLabel: "Financial & Payment",
    items: [
      { key: "bank_statement", label: "Bank Statement (PDF)" },
      { key: "fee_payment_receipt", label: "Fee Payment Receipt (PDF)" },
    ],
  },
];

const TOTAL_DOC_SLOTS = STUDENT_DOC_GROUPS.reduce((sum, g) => sum + g.items.length, 0);

function getStudentProfileCompletion(s: {
  fullName?: string;
  passportNumber?: string;
  dateOfBirth?: string;
  gender?: string;
  aadhaarNumber?: string;
  panNumber?: string;
  email?: string;
  phone?: string;
  fatherName?: string;
  fatherPhone?: string;
  motherName?: string;
  motherPhone?: string;
  emergencyContactName?: string;
  emergencyContactRelation?: string;
  emergencyContact?: string;
  address?: string;
  state?: string;
  city?: string;
  pincode?: string;
  documents?: Array<{ key: string }>;
}) {
  const fieldChecks = [
    Boolean((s.fullName || "").trim()),
    Boolean((s.passportNumber || "").trim() && !(s.passportNumber || "").startsWith("PENDING-")),
    Boolean((s.dateOfBirth || "").trim()),
    Boolean((s.gender || "").trim()),
    Boolean((s.aadhaarNumber || "").trim()),
    Boolean((s.panNumber || "").trim()),
    Boolean((s.email || "").trim()),
    Boolean((s.phone || "").trim()),
    Boolean((s.fatherName || "").trim()),
    Boolean((s.fatherPhone || "").trim()),
    Boolean((s.motherName || "").trim()),
    Boolean((s.motherPhone || "").trim()),
    Boolean((s.emergencyContactName || "").trim()),
    Boolean((s.emergencyContactRelation || "").trim()),
    Boolean((s.emergencyContact || "").trim()),
    Boolean((s.address || "").trim()),
    Boolean((s.state || "").trim()),
    Boolean((s.city || "").trim()),
    Boolean((s.pincode || "").trim()),
  ];
  const fieldsDone = fieldChecks.filter(Boolean).length;
  const fieldsTotal = fieldChecks.length;
  const uploadedKeys = new Set((s.documents || []).map((d) => d.key));
  const docsDone = STUDENT_DOC_GROUPS.reduce(
    (sum, g) => sum + g.items.filter((it) => uploadedKeys.has(it.key)).length,
    0
  );
  const totalItems = fieldsTotal + TOTAL_DOC_SLOTS;
  const percent = totalItems > 0 ? Math.round(((fieldsDone + docsDone) / totalItems) * 100) : 0;
  return { fieldsDone, fieldsTotal, docsDone, docsTotal: TOTAL_DOC_SLOTS, percent };
}

interface StudentRecord {
  _id: string;
  studentCode?: string;
  createdAt?: string;
  universityLogo?: string;
  currencyCode?: string;
  liveFeeSummary?: {
    total: number;
    paid: number;
    due: number;
    currency: string;
  } | null;
  fullName: string;
  passportNumber: string;
  dateOfBirth: string;
  gender?: string;
  aadhaarNumber?: string;
  panNumber?: string;
  email: string;
  phone: string;
  password?: string;
  fatherName?: string;
  fatherPhone?: string;
  motherName?: string;
  motherPhone?: string;
  emergencyContactName?: string;
  emergencyContactRelation?: string;
  emergencyContactPhone?: string;
  address?: string;
  pincode?: string;
  state: string;
  city: string;
  country: string;
  university: string;
  course: string;
  intakeYear: string;
  admissionRefNo: string;
  stage: string;
  totalFeesINR: number;
  paidFeesINR: number;
  dueFeesINR: number;
  totalFeesUSD: number;
  paidFeesUSD: number;
  dueFeesUSD: number;
  feeStructure?: {
    tuitionUSD: number;
    hostelUSD: number;
    messUSD: number;
    registrationUSD: number;
    tuitionINR: number;
    hostelINR: number;
    messINR: number;
    registrationINR: number;
  };
  assignedCoordinator?: string;
  emergencyContact?: string;
  documents?: Array<{
    key: string;
    category: string;
    label: string;
    storageKey: string;
    fileName: string;
    uploadedAt?: string;
  }>;
  isActive: boolean;
}

export default function AdminStudentsPage() {
  const { countries: activeCountries, universitiesByCountry } = useDestinations();
  const filterCountries = ["All", ...activeCountries];
  const [selectedCountry, setSelectedCountry] = useState("All");
  const [selectedUniversity, setSelectedUniversity] = useState("All");
  const [selectedStage, setSelectedStage] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    total: 0,
    enrolled: 0,
    visaApproved: 0,
    letterIssued: 0,
    docsVerified: 0,
    applicationSubmitted: 0,
  });

  const [students, setStudents] = useState<StudentRecord[]>([]);

  // Modals
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);
  const [letterStudent, setLetterStudent] = useState<StudentRecord | null>(null);
  const [docsStudent, setDocsStudent] = useState<StudentRecord | null>(null);
  const [activeDocTab, setActiveDocTab] = useState(0);
  const [uploadingDocKey, setUploadingDocKey] = useState<string | null>(null);
  const [docAlert, setDocAlert] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [uniLogoMap, setUniLogoMap] = useState<Record<string, string>>({});
  const [portalCountries, setPortalCountries] = useState<
    Array<{ name: string; currencyCode?: string; flag?: string }>
  >([]);
  const [portalUnis, setPortalUnis] = useState<
    Array<{ name: string; countryName: string; logoUrl?: string }>
  >([]);

  // Form State for Student Registration & Editing
  const [formFullName, setFormFullName] = useState("");
  const [formPassport, setFormPassport] = useState("");
  const [formDOB, setFormDOB] = useState("2004-01-01");
  const [formGender, setFormGender] = useState("");
  const [formAadhaar, setFormAadhaar] = useState("");
  const [formPan, setFormPan] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formFatherName, setFormFatherName] = useState("");
  const [formFatherPhone, setFormFatherPhone] = useState("");
  const [formMotherName, setFormMotherName] = useState("");
  const [formMotherPhone, setFormMotherPhone] = useState("");
  const [formEmergencyName, setFormEmergencyName] = useState("");
  const [formEmergencyRelation, setFormEmergencyRelation] = useState("");
  const [formEmergencyPhone, setFormEmergencyPhone] = useState("");
  const [formAddress, setFormAddress] = useState("");
  const [formPincode, setFormPincode] = useState("");
  const [formState, setFormState] = useState("");
  const [formCity, setFormCity] = useState("");
  const [formCountry, setFormCountry] = useState("Mongolia");
  const [formUniversity, setFormUniversity] = useState("Mongolian National University");
  const [formCourse, setFormCourse] = useState("MBBS");
  const [formIntakeYear, setFormIntakeYear] = useState("2026-2027");
  const [formRefNo, setFormRefNo] = useState("");
  const [formStage, setFormStage] = useState("Admission Letter Issued");

  // Dynamic Currency Fee Structure State (stored in active country currency — e.g. USD or INR)
  const [formTuition, setFormTuition] = useState(3300);
  const [formHostel, setFormHostel] = useState(650);
  const [formMess, setFormMess] = useState(1200);
  const [formReg, setFormReg] = useState(600);
  const [formPaid, setFormPaid] = useState(0);

  // Welfare & Security
  const [formCoordinator, setFormCoordinator] = useState("Dr. Farrukh (On-ground Tashkent/Samarkand Head)");
  const [formIsActive, setFormIsActive] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const loadStudents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCountry !== "All") params.append("country", selectedCountry);
      if (selectedUniversity !== "All") params.append("university", selectedUniversity);
      if (selectedStage !== "All") params.append("stage", selectedStage);
      if (search) params.append("search", search);

      const res = await fetch(`/api/admin/students?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
        setStudents(data.students || []);
      }
    } catch {
      // Ignored
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadStudents();
    }, 180);
    return () => clearTimeout(timer);
  }, [selectedCountry, selectedUniversity, selectedStage, search]);

  useEffect(() => {
    fetch("/api/portal/master", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          if (Array.isArray(data.countries)) {
            setPortalCountries(data.countries);
          }
          if (Array.isArray(data.universities)) {
            setPortalUnis(data.universities);
            const map: Record<string, string> = {};
            for (const u of data.universities as Array<{ name?: string; logoUrl?: string }>) {
              if (u.name && u.logoUrl) {
                map[u.name.trim().toLowerCase()] = u.logoUrl;
              }
            }
            setUniLogoMap(map);
          }
        }
      })
      .catch(() => {});
  }, []);

  const getCurrencyForCountry = (countryName: string) => {
    const matched = portalCountries.find(
      (c) => c.name.trim().toLowerCase() === (countryName || "").trim().toLowerCase()
    );
    if (matched?.currencyCode) return matched.currencyCode.toUpperCase();
    if ((countryName || "").trim().toLowerCase() === "india") return "INR";
    return "USD";
  };

  const activeCurrency = getCurrencyForCountry(formCountry);

  const getUniversityLogo = (universityName?: string, serverLogo?: string) => {
    if (serverLogo && serverLogo.trim()) return serverLogo.trim();
    const key = (universityName || "").trim().toLowerCase();
    if (key && uniLogoMap[key]) return uniLogoMap[key];
    if (key) {
      const partial = Object.entries(uniLogoMap).find(
        ([k]) => k.includes(key) || key.includes(k)
      );
      if (partial) return partial[1];
    }
    return "";
  };

  const handleCountryFilter = (c: string) => {
    setSelectedCountry(c);
    setSelectedUniversity("All");
  };

  const handleStaffDocUpload = async (
    category: string,
    key: string,
    label: string,
    file: File
  ) => {
    if (!docsStudent) return;
    setUploadingDocKey(key);
    setDocAlert(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const upRes = await fetch("/api/portal/documents/upload", {
        method: "POST",
        body: fd,
      });
      const upData = await upRes.json();
      if (!upRes.ok || !upData.success) {
        setDocAlert({ type: "err", text: upData.error || `Failed to upload ${label}` });
        return;
      }

      const existingDocs = Array.isArray(docsStudent.documents) ? docsStudent.documents : [];
      const filtered = existingDocs.filter((d) => d.key !== key);
      const nextDocs = [
        ...filtered,
        {
          key,
          category,
          label,
          storageKey: upData.storageKey,
          fileName: upData.fileName,
          uploadedAt: new Date().toISOString(),
        },
      ];

      const saveRes = await fetch("/api/admin/students", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: docsStudent._id, documents: nextDocs }),
      });
      const saveData = await saveRes.json();
      if (!saveRes.ok || !saveData.success) {
        setDocAlert({ type: "err", text: saveData.error || "Failed to save document" });
        return;
      }

      setDocsStudent({ ...docsStudent, documents: nextDocs });
      setStudents((prev) =>
        prev.map((st) => (st._id === docsStudent._id ? { ...st, documents: nextDocs } : st))
      );
      setDocAlert({ type: "ok", text: `${label} uploaded & saved securely!` });
    } catch {
      setDocAlert({ type: "err", text: `Error uploading ${label}` });
    } finally {
      setUploadingDocKey(null);
    }
  };

  const handleStaffDocRemove = async (key: string, label: string) => {
    if (!docsStudent) return;
    if (!confirm(`Remove "${label}" for ${docsStudent.fullName}?`)) return;
    setDocAlert(null);
    const nextDocs = (docsStudent.documents || []).filter((d) => d.key !== key);
    try {
      const saveRes = await fetch("/api/admin/students", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: docsStudent._id, documents: nextDocs }),
      });
      const saveData = await saveRes.json();
      if (!saveRes.ok || !saveData.success) {
        setDocAlert({ type: "err", text: saveData.error || "Failed to remove document" });
        return;
      }
      setDocsStudent({ ...docsStudent, documents: nextDocs });
      setStudents((prev) =>
        prev.map((st) => (st._id === docsStudent._id ? { ...st, documents: nextDocs } : st))
      );
      setDocAlert({ type: "ok", text: `${label} removed.` });
    } catch {
      setDocAlert({ type: "err", text: "Error removing document" });
    }
  };

  // Open Add Modal
  const openAddModal = () => {
    setEditingStudent(null);
    setErrorMsg("");
    setSuccessMsg("");
    setFormFullName("");
    setFormPassport("");
    setFormDOB("2004-01-01");
    setFormGender("");
    setFormAadhaar("");
    setFormPan("");
    setFormEmail("");
    setFormPhone("");
    setFormPassword("");
    setFormFatherName("");
    setFormFatherPhone("");
    setFormMotherName("");
    setFormMotherPhone("");
    setFormEmergencyName("");
    setFormEmergencyRelation("");
    setFormEmergencyPhone("");
    setFormAddress("");
    setFormPincode("");
    setFormState("");
    setFormCity("");
    setFormCountry(portalCountries[0]?.name || "Mongolia");
    setFormUniversity(portalUnis[0]?.name || "Mongolian National University");
    setFormCourse("MBBS");
    setFormIntakeYear("2026-2027");
    setFormRefNo("");
    setFormStage("Admission Letter Issued");
    setFormTuition(3300);
    setFormHostel(650);
    setFormMess(1200);
    setFormReg(600);
    setFormPaid(0);
    setFormCoordinator("Dr. Farrukh (On-ground Tashkent/Samarkand Head)");
    setFormIsActive(true);
    setRegisterModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (s: StudentRecord) => {
    const curr = getCurrencyForCountry(s.country);
    const isINR = curr === "INR";
    setEditingStudent(s);
    setErrorMsg("");
    setSuccessMsg("");
    setFormFullName(s.fullName);
    setFormPassport(s.passportNumber);
    setFormDOB(s.dateOfBirth || "");
    setFormGender(s.gender || "");
    setFormAadhaar(s.aadhaarNumber || "");
    setFormPan(s.panNumber || "");
    setFormEmail(s.email || "");
    setFormPhone(s.phone || "");
    setFormPassword("");
    setFormFatherName(s.fatherName || "");
    setFormFatherPhone(s.fatherPhone || "");
    setFormMotherName(s.motherName || "");
    setFormMotherPhone(s.motherPhone || "");
    setFormEmergencyName(s.emergencyContactName || "");
    setFormEmergencyRelation(s.emergencyContactRelation || "");
    setFormEmergencyPhone(s.emergencyContactPhone || s.emergencyContact || "");
    setFormAddress(s.address || "");
    setFormPincode(s.pincode || "");
    setFormState(s.state || "");
    setFormCity(s.city || "");
    setFormCountry(s.country);
    setFormUniversity(s.university);
    setFormCourse(s.course);
    setFormIntakeYear(s.intakeYear);
    setFormRefNo(s.admissionRefNo);
    setFormStage(s.stage);
    if (isINR) {
      setFormTuition(s.feeStructure?.tuitionINR || 0);
      setFormHostel(s.feeStructure?.hostelINR || 0);
      setFormMess(s.feeStructure?.messINR || 0);
      setFormReg(s.feeStructure?.registrationINR || 0);
      setFormPaid(s.paidFeesINR || 0);
    } else {
      setFormTuition(
        s.feeStructure?.tuitionUSD ?? Math.round((s.feeStructure?.tuitionINR || 0) / 84)
      );
      setFormHostel(
        s.feeStructure?.hostelUSD ?? Math.round((s.feeStructure?.hostelINR || 0) / 84)
      );
      setFormMess(
        s.feeStructure?.messUSD ?? Math.round((s.feeStructure?.messINR || 0) / 84)
      );
      setFormReg(
        s.feeStructure?.registrationUSD ?? Math.round((s.feeStructure?.registrationINR || 0) / 84)
      );
      setFormPaid(s.paidFeesUSD ?? Math.round((s.paidFeesINR || 0) / 84));
    }
    setFormCoordinator(s.assignedCoordinator || "");
    setFormIsActive(s.isActive);
    setRegisterModalOpen(true);
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");

    const isINR = activeCurrency === "INR";
    const totalActive = formTuition + formHostel + formMess + formReg;
    const fx = 84;

    const tuitionUSD = isINR ? Math.round(formTuition / fx) : formTuition;
    const hostelUSD = isINR ? Math.round(formHostel / fx) : formHostel;
    const messUSD = isINR ? Math.round(formMess / fx) : formMess;
    const registrationUSD = isINR ? Math.round(formReg / fx) : formReg;
    const totalFeesUSD = isINR ? Math.round(totalActive / fx) : totalActive;
    const paidFeesUSD = isINR ? Math.round(formPaid / fx) : formPaid;

    const tuitionINR = isINR ? formTuition : Math.round(formTuition * fx);
    const hostelINR = isINR ? formHostel : Math.round(formHostel * fx);
    const messINR = isINR ? formMess : Math.round(formMess * fx);
    const registrationINR = isINR ? formReg : Math.round(formReg * fx);
    const totalFeesINR = isINR ? totalActive : Math.round(totalActive * fx);
    const paidFeesINR = isINR ? formPaid : Math.round(formPaid * fx);

    const payload = {
      fullName: formFullName,
      passportNumber: formPassport.toUpperCase().trim(),
      dateOfBirth: formDOB,
      gender: formGender,
      aadhaarNumber: formAadhaar.trim(),
      panNumber: formPan.trim().toUpperCase(),
      email: formEmail,
      phone: formPhone,
      password: formPassword,
      fatherName: formFatherName.trim(),
      fatherPhone: formFatherPhone.trim(),
      motherName: formMotherName.trim(),
      motherPhone: formMotherPhone.trim(),
      emergencyContactName: formEmergencyName.trim(),
      emergencyContactRelation: formEmergencyRelation.trim(),
      emergencyContactPhone: formEmergencyPhone.trim(),
      emergencyContact: [formEmergencyName, formEmergencyPhone, formEmergencyRelation]
        .filter(Boolean)
        .join(" • "),
      address: formAddress.trim(),
      pincode: formPincode.trim(),
      state: formState,
      city: formCity,
      country: formCountry,
      university: formUniversity,
      course: formCourse,
      intakeYear: formIntakeYear,
      admissionRefNo: formRefNo,
      stage: formStage,
      feeStructure: {
        tuitionINR,
        hostelINR,
        messINR,
        registrationINR,
        tuitionUSD,
        hostelUSD,
        messUSD,
        registrationUSD,
      },
      totalFeesINR,
      totalFeesUSD,
      paidFeesINR,
      paidFeesUSD,
      assignedCoordinator: formCoordinator,
      isActive: formIsActive,
    };

    try {
      const isEdit = Boolean(editingStudent);
      const url = "/api/admin/students";
      const method = isEdit ? "PUT" : "POST";
      const body = isEdit ? { ...payload, _id: editingStudent?._id } : payload;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Operation failed");
        setSubmitting(false);
        return;
      }

      setRegisterModalOpen(false);
      await loadStudents();
    } catch {
      setErrorMsg("Failed to communicate with server");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to remove student record for ${name}?`)) return;
    try {
      const res = await fetch(`/api/admin/students?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        await loadStudents();
      }
    } catch {
      alert("Error deleting student");
    }
  };

  const STAGES = [
    "All",
    "Application Submitted",
    "Docs Verified",
    "Admission Letter Issued",
    "Visa Approved",
    "Enrolled & Studying",
  ];

  const availableUnis =
    selectedCountry === "All"
      ? ["All", ...Object.values(universitiesByCountry).flat()]
      : ["All", ...(universitiesByCountry[selectedCountry] || [])];

  const modalCountryOptions = Array.from(
    new Set([
      ...portalCountries.map((c) => c.name),
      ...activeCountries,
      ...(formCountry ? [formCountry] : []),
    ])
  );

  const modalAvailableUnis = Array.from(
    new Set([
      ...portalUnis
        .filter((u) => u.countryName.toLowerCase() === (formCountry || "").toLowerCase())
        .map((u) => u.name),
      ...(universitiesByCountry[formCountry] || []),
      ...(formUniversity ? [formUniversity] : []),
    ])
  );

  return (
    <div className="space-y-6">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
            Super Admin Control Center
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-1 flex items-center space-x-2.5">
            <GraduationCap className="w-6 h-6 text-[#002147]" />
            <span>Student Registration &amp; Management Hub</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-normal mt-0.5">
            Register new MBBS candidates, configure full fee packages, assign coordinators, and generate verified admission letters.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <Link
            href="/student/login"
            target="_blank"
            className="inline-flex items-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
          >
            <span>Live Student Portal</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </Link>

          <Link
            href="/admin/students/register"
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#ffdf00]" />
            <span>Register New Student</span>
          </Link>
        </div>
      </div>

      {/* 2. Super Admin Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
            Total Registered
          </span>
          <div className="text-2xl font-black text-slate-900 mt-1">{stats.total}</div>
          <span className="text-[10px] text-slate-400">All countries</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-blue-200 bg-blue-50/20 shadow-xs">
          <span className="text-[10px] font-bold text-blue-900 uppercase tracking-wider block">
            Letters Issued
          </span>
          <div className="text-2xl font-black text-blue-700 mt-1">{stats.letterIssued}</div>
          <span className="text-[10px] text-blue-600">With verified QR</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-indigo-200 bg-indigo-50/20 shadow-xs">
          <span className="text-[10px] font-bold text-indigo-900 uppercase tracking-wider block">
            Visas Approved
          </span>
          <div className="text-2xl font-black text-indigo-700 mt-1">{stats.visaApproved}</div>
          <span className="text-[10px] text-indigo-600">Embassy cleared</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-200 bg-emerald-50/20 shadow-xs">
          <span className="text-[10px] font-bold text-emerald-900 uppercase tracking-wider block">
            Enrolled &amp; Settled
          </span>
          <div className="text-2xl font-black text-emerald-700 mt-1">{stats.enrolled}</div>
          <span className="text-[10px] text-emerald-600">In Indian Hostels</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-200 bg-amber-50/20 shadow-xs">
          <span className="text-[10px] font-bold text-amber-900 uppercase tracking-wider block">
            Docs &amp; Apostille
          </span>
          <div className="text-2xl font-black text-amber-700 mt-1">{stats.docsVerified}</div>
          <span className="text-[10px] text-amber-600">MEA verification</span>
        </div>
      </div>

      {/* 3. Multi-Tier Filters & Search Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        {/* Country Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0 mr-1">
            Country:
          </span>
          {filterCountries.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => handleCountryFilter(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                selectedCountry === c
                  ? "bg-[#002147] text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Dropdowns & Search Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="space-y-1">
            <label className="font-bold text-slate-600">University:</label>
            <select
              value={selectedUniversity}
              onChange={(e) => setSelectedUniversity(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
            >
              {availableUnis.map((u, i) => (
                <option key={`${u}-${i}`} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label className="font-bold text-slate-600">Search Students:</label>
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && loadStudents()}
                placeholder="Search name, passport, phone, ref no..."
                className="w-full pl-8 pr-16 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
              <button
                type="button"
                onClick={loadStudents}
                className="absolute right-1.5 top-1 px-2.5 py-1 bg-[#002147] text-white rounded-lg text-xs font-bold cursor-pointer"
              >
                Go
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Students Directory Table */}
      {loading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#002147] mb-2" />
          <span className="text-xs text-slate-500">Loading Registered Students...</span>
        </div>
      ) : students.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-2">
          <AlertCircle className="w-8 h-8 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">No Students Found</h3>
          <p className="text-xs text-slate-500">Click &ldquo;Register New Student&rdquo; above to enroll a candidate.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-wider bg-slate-50/60">
                  <th className="py-3 px-4">Student &amp; Passport</th>
                  <th className="py-3 px-4">Country &amp; University</th>
                  <th className="py-3 px-4">Profile &amp; Docs</th>
                  <th className="py-3 px-4">Fee Package</th>
                  <th className="py-3 px-4">Paid / Balance</th>
                  <th className="py-3 px-4">Coordinator</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((s) => (
                  <tr key={s._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{s.fullName}</div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        Passport: <span className="font-bold text-blue-700">{s.passportNumber}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">Ref: {s.admissionRefNo}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{s.university}</div>
                      <div className="text-[10px] text-slate-500">{s.country} • {s.intakeYear}</div>
                      <div className="text-[10px] text-slate-400 truncate max-w-[180px]">{s.course}</div>
                    </td>
                    <td className="py-3 px-4">
                      {(() => {
                        const c = getStudentProfileCompletion(s);
                        const barColor =
                          c.percent >= 80
                            ? "bg-emerald-500"
                            : c.percent >= 50
                            ? "bg-blue-600"
                            : "bg-amber-500";
                        const textColor =
                          c.percent >= 80
                            ? "text-emerald-700"
                            : c.percent >= 50
                            ? "text-blue-700"
                            : "text-amber-700";
                        return (
                          <button
                            type="button"
                            onClick={() => setDocsStudent(s)}
                            className="w-32 text-left group cursor-pointer"
                            title="Click to inspect & upload missing documents"
                          >
                            <div className="flex items-center justify-between text-[11px] font-extrabold mb-1">
                              <span className={textColor}>{c.percent}%</span>
                              <span className="text-[9.5px] font-semibold text-slate-400 group-hover:text-blue-700">
                                Inspect →
                              </span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${barColor}`}
                                style={{ width: `${c.percent}%` }}
                              />
                            </div>
                            <div className="text-[9.5px] text-slate-500 font-semibold mt-1">
                              Info {c.fieldsDone}/{c.fieldsTotal} • Docs {c.docsDone}/{c.docsTotal}
                            </div>
                          </button>
                        );
                      })()}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {(() => {
                        const curr = getCurrencyForCountry(s.country);
                        const isINR = curr === "INR";
                        const fsSum = s.feeStructure
                          ? isINR
                            ? (s.feeStructure.tuitionINR || 0) +
                              (s.feeStructure.hostelINR || 0) +
                              (s.feeStructure.messINR || 0) +
                              (s.feeStructure.registrationINR || 0)
                            : (s.feeStructure.tuitionUSD || 0) +
                              (s.feeStructure.hostelUSD || 0) +
                              (s.feeStructure.messUSD || 0) +
                              (s.feeStructure.registrationUSD || 0)
                          : 0;
                        const totalVal =
                          fsSum > 0 ? fsSum : isINR ? s.totalFeesINR || 0 : s.totalFeesUSD || 0;
                        return (
                          <div>
                            {isINR ? `₹${totalVal.toLocaleString()}` : `${curr} ${totalVal.toLocaleString()}`}
                          </div>
                        );
                      })()}
                    </td>
                    <td className="py-3 px-4">
                      {(() => {
                        const curr = getCurrencyForCountry(s.country);
                        const isINR = curr === "INR";
                        const fsSum = s.feeStructure
                          ? isINR
                            ? (s.feeStructure.tuitionINR || 0) +
                              (s.feeStructure.hostelINR || 0) +
                              (s.feeStructure.messINR || 0) +
                              (s.feeStructure.registrationINR || 0)
                            : (s.feeStructure.tuitionUSD || 0) +
                              (s.feeStructure.hostelUSD || 0) +
                              (s.feeStructure.messUSD || 0) +
                              (s.feeStructure.registrationUSD || 0)
                          : 0;
                        const totalVal =
                          fsSum > 0 ? fsSum : isINR ? s.totalFeesINR || 0 : s.totalFeesUSD || 0;
                        const paidVal = isINR ? s.paidFeesINR || 0 : s.paidFeesUSD || 0;
                        const dueVal = Math.max(0, totalVal - paidVal);
                        const fmt = (v: number) =>
                          isINR ? `₹${v.toLocaleString()}` : `${curr} ${v.toLocaleString()}`;
                        return (
                          <>
                            <div className="font-bold text-emerald-700">Paid: {fmt(paidVal)}</div>
                            <div className="text-[10px] font-bold text-amber-700">Due: {fmt(dueVal)}</div>
                          </>
                        );
                      })()}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800 text-[11px] truncate max-w-[140px]">
                        {s.assignedCoordinator || "Dr. Farrukh"}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate max-w-[140px]">
                        {s.phone}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                      {/* View Profile & Uploaded Documents Button */}
                      <button
                        type="button"
                        onClick={() => setDocsStudent(s)}
                        className="px-2 py-1 bg-emerald-50 hover:bg-emerald-700 hover:text-white text-emerald-800 rounded-lg text-xs font-bold transition-all cursor-pointer inline-flex items-center space-x-1"
                        title="View Complete Profile & Uploaded Documents"
                      >
                        <ShieldCheck className="w-3 h-3" />
                        <span>Docs ({s.documents?.length || 0})</span>
                      </button>

                      {/* Print Letter Button */}
                      <button
                        type="button"
                        onClick={() => setLetterStudent(s)}
                        className="px-2 py-1 bg-blue-50 hover:bg-[#002147] hover:text-white text-blue-800 rounded-lg text-xs font-bold transition-all cursor-pointer inline-flex items-center space-x-1"
                        title="Print Official Admission Letter"
                      >
                        <FileCheck2 className="w-3 h-3" />
                        <span>Letter</span>
                      </button>

                      {/* Edit Student Button */}
                      <button
                        type="button"
                        onClick={() => openEditModal(s)}
                        className="p-1 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        title="Edit Student Profile & Fees"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      {/* Delete Student Button */}
                      <button
                        type="button"
                        onClick={() => handleDelete(s._id, s.fullName)}
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Delete Student"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. Modal: Register New Student & Edit Student (Comprehensive Super Admin Form) */}
      {registerModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 max-h-[92vh] flex flex-col">
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <GraduationCap className="w-5 h-5 text-[#002147]" />
                <span>{editingStudent ? `Edit Student: ${editingStudent.fullName}` : "Super Admin: Register New Candidate"}</span>
              </h3>
              <button
                type="button"
                onClick={() => setRegisterModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStudent} className="p-6 space-y-5 text-xs font-sans overflow-y-auto flex-1">
              {errorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Section 1: Candidate Personal & Identification */}
              <div className="space-y-4">
                <div className="font-extrabold border-b border-slate-100 pb-1 flex items-center space-x-1.5 text-xs text-[#002147]">
                  <Users className="w-3.5 h-3.5" />
                  <span>1. Candidate Personal &amp; Identification</span>
                </div>

                {/* A. Personal Information */}
                <div className="space-y-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    A. Personal Information
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Full Name (as per Passport) *</label>
                      <input
                        type="text"
                        required
                        value={formFullName}
                        onChange={(e) => setFormFullName(e.target.value)}
                        placeholder="e.g. Shohrab"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Passport Number *</label>
                      <input
                        type="text"
                        required
                        value={formPassport}
                        onChange={(e) => setFormPassport(e.target.value.toUpperCase())}
                        placeholder="e.g. Z5829104"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono font-bold uppercase"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Date of Birth *</label>
                      <input
                        type="date"
                        required
                        value={formDOB}
                        onChange={(e) => setFormDOB(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Gender</label>
                      <select
                        value={formGender}
                        onChange={(e) => setFormGender(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                      >
                        <option value="">Select</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Aadhaar Number</label>
                      <input
                        type="text"
                        maxLength={14}
                        value={formAadhaar}
                        onChange={(e) => setFormAadhaar(e.target.value)}
                        placeholder="XXXX XXXX XXXX"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">PAN Number</label>
                      <input
                        type="text"
                        maxLength={10}
                        value={formPan}
                        onChange={(e) => setFormPan(e.target.value.toUpperCase())}
                        placeholder="ABCDE1234F"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono uppercase"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Student Phone / WhatsApp *</label>
                      <input
                        type="tel"
                        required
                        value={formPhone}
                        onChange={(e) => setFormPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Student Email</label>
                      <input
                        type="email"
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        placeholder="student@example.com"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                      />
                    </div>
                  </div>
                </div>

                {/* B. Parent Information */}
                <div className="space-y-2.5 pt-1 border-t border-slate-100">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    B. Parent Information
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Father&apos;s Name</label>
                      <input
                        type="text"
                        value={formFatherName}
                        onChange={(e) => setFormFatherName(e.target.value)}
                        placeholder="Father's full name"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Father&apos;s Phone</label>
                      <input
                        type="tel"
                        value={formFatherPhone}
                        onChange={(e) => setFormFatherPhone(e.target.value)}
                        placeholder="+91 ..."
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Mother&apos;s Name</label>
                      <input
                        type="text"
                        value={formMotherName}
                        onChange={(e) => setFormMotherName(e.target.value)}
                        placeholder="Mother's full name"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Mother&apos;s Phone</label>
                      <input
                        type="tel"
                        value={formMotherPhone}
                        onChange={(e) => setFormMotherPhone(e.target.value)}
                        placeholder="+91 ..."
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                      />
                    </div>
                  </div>
                </div>

                {/* C. Emergency Contact */}
                <div className="space-y-2.5 pt-1 border-t border-slate-100">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    C. Emergency Contact
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Contact Name</label>
                      <input
                        type="text"
                        value={formEmergencyName}
                        onChange={(e) => setFormEmergencyName(e.target.value)}
                        placeholder="Guardian / Relative"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Relationship</label>
                      <input
                        type="text"
                        value={formEmergencyRelation}
                        onChange={(e) => setFormEmergencyRelation(e.target.value)}
                        placeholder="e.g. Father / Uncle"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Emergency Phone</label>
                      <input
                        type="tel"
                        value={formEmergencyPhone}
                        onChange={(e) => setFormEmergencyPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                      />
                    </div>
                  </div>
                </div>

                {/* D. Address */}
                <div className="space-y-2.5 pt-1 border-t border-slate-100">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    D. Address
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Street / House No. / Landmark</label>
                    <input
                      type="text"
                      value={formAddress}
                      onChange={(e) => setFormAddress(e.target.value)}
                      placeholder="Complete residential address"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Home State</label>
                      <input
                        type="text"
                        value={formState}
                        onChange={(e) => setFormState(e.target.value)}
                        placeholder="e.g. New Delhi / Assam"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">City / District</label>
                      <input
                        type="text"
                        value={formCity}
                        onChange={(e) => setFormCity(e.target.value)}
                        placeholder="e.g. Delhi / Guwahati"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Pincode</label>
                      <input
                        type="text"
                        maxLength={10}
                        value={formPincode}
                        onChange={(e) => setFormPincode(e.target.value)}
                        placeholder="e.g. 110001"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 2: University & Admission Parameters */}
              <div className="space-y-3 pt-2">
                <div className="font-extrabold border-b border-slate-100 pb-1 flex items-center space-x-1.5 text-xs text-[#002147]">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>2. Admission &amp; University Setup</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Target Country:</label>
                    <select
                      value={formCountry}
                      onChange={(e) => {
                        const nextCountry = e.target.value;
                        setFormCountry(nextCountry);
                        const unisForCountry = portalUnis
                          .filter((u) => u.countryName.toLowerCase() === nextCountry.toLowerCase())
                          .map((u) => u.name);
                        const fallbackUnis = universitiesByCountry[nextCountry] || [];
                        const firstUni = unisForCountry[0] || fallbackUnis[0];
                        if (firstUni) setFormUniversity(firstUni);
                      }}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                    >
                      {modalCountryOptions.map((c) => (
                        <option key={c} value={c}>
                          {c} ({getCurrencyForCountry(c)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Target University:</label>
                    <select
                      value={formUniversity}
                      onChange={(e) => setFormUniversity(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                    >
                      {modalAvailableUnis.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Academic Course:</label>
                    <input
                      type="text"
                      required
                      value={formCourse}
                      onChange={(e) => setFormCourse(e.target.value)}
                      placeholder="MBBS"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Intake Session:</label>
                    <input
                      type="text"
                      required
                      value={formIntakeYear}
                      onChange={(e) => setFormIntakeYear(e.target.value)}
                      placeholder="2026-2027"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">
                      Official Reference Number (Leave blank to auto-generate):
                    </label>
                    <input
                      type="text"
                      value={formRefNo}
                      onChange={(e) => setFormRefNo(e.target.value)}
                      placeholder="e.g. MBBS/MNU/2026/029"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">
                      Admission Stage / Milestone:
                    </label>
                    <select
                      value={formStage}
                      onChange={(e) => setFormStage(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                    >
                      <option value="Application Submitted">1. Application Submitted</option>
                      <option value="Docs Verified">2. Docs Verified</option>
                      <option value="Admission Letter Issued">3. Admission Letter Issued</option>
                      <option value="Visa Approved">4. Visa Approved</option>
                      <option value="Enrolled & Studying">5. Enrolled &amp; Studying</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 3: Dynamic Currency Fee Structure Configuration */}
              <div className="space-y-3 pt-2">
                <div className="font-extrabold border-b border-slate-100 pb-1 flex flex-wrap items-center justify-between gap-2 text-xs text-[#002147]">
                  <span className="flex items-center space-x-1.5">
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>3. Direct-to-University Fee Structure ({activeCurrency})</span>
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-emerald-700 font-black">
                      Total: {activeCurrency} {(formTuition + formHostel + formMess + formReg).toLocaleString()}
                    </span>
                    <span className="text-amber-700 font-bold">
                      Due: {activeCurrency} {Math.max(0, formTuition + formHostel + formMess + formReg - formPaid).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 text-[11px]">
                      Tuition Fee ({activeCurrency}):
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={formTuition}
                      onChange={(e) => setFormTuition(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 text-[11px]">
                      Hostel Fee ({activeCurrency}):
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={formHostel}
                      onChange={(e) => setFormHostel(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 text-[11px]">
                      Mess Fee ({activeCurrency}):
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={formMess}
                      onChange={(e) => setFormMess(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 text-[11px]">
                      Visa &amp; Reg. ({activeCurrency}):
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={formReg}
                      onChange={(e) => setFormReg(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold"
                    />
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <label className="font-bold text-slate-800 text-[11px]">
                      Approved Paid Amount ({activeCurrency}):
                    </label>
                    <p className="text-[10px] text-slate-500">
                      Currency auto-synced with {formCountry} ({activeCurrency})
                    </p>
                  </div>
                  <input
                    type="number"
                    min={0}
                    value={formPaid}
                    onChange={(e) => setFormPaid(Number(e.target.value))}
                    className="w-36 px-3 py-1.5 border border-slate-300 rounded-xl bg-white text-slate-900 font-bold text-sm text-right"
                  />
                </div>
              </div>

              {/* Section 4: Coordinator & Portal Access */}
              <div className="space-y-3 pt-2">
                <div className="font-extrabold border-b border-slate-100 pb-1 flex items-center space-x-1.5 text-xs text-[#002147]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>4. On-Ground Coordinator &amp; Student Portal Access</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Assigned Local Coordinator:</label>
                    <input
                      type="text"
                      value={formCoordinator}
                      onChange={(e) => setFormCoordinator(e.target.value)}
                      placeholder="e.g. On-ground Campus Head"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Student Portal Login ID (Auto-Synced):</label>
                    <input
                      type="text"
                      readOnly
                      value={formPhone || "Enter Student Phone above"}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-100 text-slate-700 font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">
                      Student Portal Password:
                    </label>
                    <input
                      type="text"
                      value={formPassword}
                      onChange={(e) => setFormPassword(e.target.value)}
                      placeholder={editingStudent ? "Leave blank to keep unchanged" : "Set custom login password"}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Account Active Status:</label>
                    <select
                      value={formIsActive ? "true" : "false"}
                      onChange={(e) => setFormIsActive(e.target.value === "true")}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold"
                    >
                      <option value="true">Active Enrollment</option>
                      <option value="false">Inactive / Suspended</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end space-x-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRegisterModalOpen(false)}
                  className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-[#002147] hover:bg-[#0c396d] text-white rounded-xl font-black text-xs shadow-md transition-all cursor-pointer disabled:opacity-50"
                >
                  {submitting ? "Saving Student..." : editingStudent ? "Save Student Changes" : "Register Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Modal: Official Verified Admission Letter Print Preview (Dynamic Dual-Logo A4 Size) */}
      {letterStudent && (() => {
        const curr = letterStudent.liveFeeSummary?.currency || letterStudent.currencyCode || getCurrencyForCountry(letterStudent.country);
        const isINR = curr === "INR";
        const fsSum = letterStudent.feeStructure
          ? isINR
            ? (letterStudent.feeStructure.tuitionINR || 0) +
              (letterStudent.feeStructure.hostelINR || 0) +
              (letterStudent.feeStructure.messINR || 0) +
              (letterStudent.feeStructure.registrationINR || 0)
            : (letterStudent.feeStructure.tuitionUSD || 0) +
              (letterStudent.feeStructure.hostelUSD || 0) +
              (letterStudent.feeStructure.messUSD || 0) +
              (letterStudent.feeStructure.registrationUSD || 0)
          : 0;
        const totalPackageFee =
          letterStudent.liveFeeSummary?.total ??
          (fsSum > 0 ? fsSum : isINR ? letterStudent.totalFeesINR || 0 : letterStudent.totalFeesUSD || 0);
        const amountPaid =
          letterStudent.liveFeeSummary?.paid ??
          (isINR ? letterStudent.paidFeesINR || 0 : letterStudent.paidFeesUSD || 0);
        const balanceDue = Math.max(0, totalPackageFee - amountPaid);
        const enrollmentDate = letterStudent.createdAt
          ? new Date(letterStudent.createdAt).toLocaleDateString("en-GB")
          : new Date().toLocaleDateString("en-GB");

        return (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 print:static print:inset-auto print:bg-white print:p-0 print:block">
            <div className="bg-slate-200 rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden border border-slate-300 animate-in fade-in zoom-in-95 max-h-[94vh] flex flex-col print:bg-white print:border-none print:shadow-none print:max-h-none print:max-w-none print:rounded-none">
              <div className="p-3.5 sm:p-4 border-b border-slate-200 bg-white flex items-center justify-between shrink-0 print:hidden">
                <span className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
                  <FileCheck2 className="w-4 h-4 text-emerald-600" />
                  <span>Enrollment &amp; Provisional Admission Letter — A4 (210 × 297 mm)</span>
                </span>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3.5 py-1.5 bg-[#002147] hover:bg-[#0c396d] text-white rounded-lg font-bold text-xs flex items-center space-x-1.5 cursor-pointer shadow-xs"
                  >
                    <Printer className="w-3.5 h-3.5 text-[#ffdf00]" />
                    <span>Print / Save A4 PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLetterStudent(null)}
                    className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="overflow-y-auto flex-1 p-4 sm:p-6 flex justify-center print:p-0 print:overflow-visible">
                <ProvisionalAdmissionLetterA4
                  studentId={letterStudent.studentCode || letterStudent.admissionRefNo}
                  admissionRefNo={letterStudent.admissionRefNo}
                  enrollmentDate={enrollmentDate}
                  fullName={letterStudent.fullName}
                  passportNumber={letterStudent.passportNumber}
                  dateOfBirth={letterStudent.dateOfBirth}
                  nationality={`INDIAN${letterStudent.state ? ` (${letterStudent.state})` : ""}`}
                  universityName={letterStudent.university}
                  country={letterStudent.country}
                  universityLogoUrl={getUniversityLogo(
                    letterStudent.university,
                    letterStudent.universityLogo
                  )}
                  courseName={letterStudent.course}
                  academicSession={letterStudent.intakeYear || "2026-2027"}
                  enrollmentStatus={letterStudent.isActive ? "Active Enrollment" : "Inactive"}
                  currency={curr}
                  totalPackageFee={totalPackageFee}
                  amountPaid={amountPaid}
                  balanceDue={balanceDue}
                />
              </div>
            </div>
          </div>
        );
      })()}
      {/* 7. Modal: Student Complete Profile & Uploaded Documents Viewer (Super Admin & Employee) */}
      {docsStudent && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 max-h-[92vh] flex flex-col">
            <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-[#002147] flex flex-wrap items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>{docsStudent.fullName} — Complete Profile &amp; Documents</span>
                  {(() => {
                    const c = getStudentProfileCompletion(docsStudent);
                    return (
                      <span
                        className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                          c.percent >= 80
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : c.percent >= 50
                            ? "bg-blue-50 text-blue-800 border-blue-200"
                            : "bg-amber-50 text-amber-800 border-amber-200"
                        }`}
                      >
                        {c.percent}% Complete (Info {c.fieldsDone}/{c.fieldsTotal} • Docs {c.docsDone}/{c.docsTotal})
                      </span>
                    );
                  })()}
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5 font-mono">
                  Ref: {docsStudent.admissionRefNo} • {docsStudent.university} ({docsStudent.country})
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = docsStudent;
                    setDocsStudent(null);
                    openEditModal(target);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit Details</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDocsStudent(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5 text-xs">
              {/* Personal, Parent, Emergency & Address Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#002147] border-b border-slate-200 pb-1 mb-2">
                    A. Personal &amp; Identification
                  </div>
                  <div><span className="text-slate-500">Full Name:</span> <strong className="text-slate-900">{docsStudent.fullName}</strong></div>
                  <div><span className="text-slate-500">Passport No:</span> <strong className="font-mono text-blue-800">{docsStudent.passportNumber || "—"}</strong></div>
                  <div><span className="text-slate-500">DOB / Gender:</span> <strong>{docsStudent.dateOfBirth || "—"}</strong> {docsStudent.gender ? `• ${docsStudent.gender}` : ""}</div>
                  <div><span className="text-slate-500">Aadhaar No:</span> <strong className="font-mono">{docsStudent.aadhaarNumber || "—"}</strong></div>
                  <div><span className="text-slate-500">PAN No:</span> <strong className="font-mono uppercase">{docsStudent.panNumber || "—"}</strong></div>
                  <div><span className="text-slate-500">Phone / Email:</span> <strong>{docsStudent.phone || "—"}</strong> {docsStudent.email ? `• ${docsStudent.email}` : ""}</div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#002147] border-b border-slate-200 pb-1 mb-2">
                    B, C &amp; D. Parent, Emergency &amp; Address
                  </div>
                  <div><span className="text-slate-500">Father:</span> <strong>{docsStudent.fatherName || "—"}</strong> {docsStudent.fatherPhone ? `(${docsStudent.fatherPhone})` : ""}</div>
                  <div><span className="text-slate-500">Mother:</span> <strong>{docsStudent.motherName || "—"}</strong> {docsStudent.motherPhone ? `(${docsStudent.motherPhone})` : ""}</div>
                  <div>
                    <span className="text-slate-500">Emergency Contact:</span>{" "}
                    <strong>
                      {[docsStudent.emergencyContactName, docsStudent.emergencyContactRelation, docsStudent.emergencyContact]
                        .filter(Boolean)
                        .join(" • ") || "—"}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Address:</span>{" "}
                    <strong>
                      {[docsStudent.address, docsStudent.city, docsStudent.state, docsStudent.pincode]
                        .filter(Boolean)
                        .join(", ") || "—"}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Uploaded & Uploadable Documents Section (4 Category Tabs — Staff & Super Admin) */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                  <h4 className="text-sm font-extrabold text-[#002147]">
                    Student Documents ({docsStudent.documents?.length || 0}/16 Uploaded)
                  </h4>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                    Upload / Replace / Download (Private Storage)
                  </span>
                </div>

                {docAlert && (
                  <div
                    className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                      docAlert.type === "ok"
                        ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                        : "bg-rose-50 border-rose-200 text-rose-700"
                    }`}
                  >
                    {docAlert.type === "ok" ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{docAlert.text}</span>
                  </div>
                )}

                {/* Single-row 4 Category Tabs */}
                <div className="flex flex-wrap gap-2">
                  {STUDENT_DOC_GROUPS.map((grp, idx) => {
                    const countInGrp = grp.items.filter((it) =>
                      (docsStudent.documents || []).some((d) => d.key === it.key)
                    ).length;
                    return (
                      <button
                        key={grp.category}
                        type="button"
                        onClick={() => setActiveDocTab(idx)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                          activeDocTab === idx
                            ? "bg-[#002147] text-white shadow-xs"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        <span>{grp.shortLabel}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] ${
                            activeDocTab === idx
                              ? "bg-white/20 text-white"
                              : "bg-white text-slate-600"
                          }`}
                        >
                          {countInGrp}/{grp.items.length}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {(() => {
                  const activeGroup = STUDENT_DOC_GROUPS[activeDocTab] || STUDENT_DOC_GROUPS[0];
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {activeGroup.items.map((item) => {
                        const uploaded = (docsStudent.documents || []).find(
                          (d) => d.key === item.key
                        );
                        const fileUrl = uploaded ? `/api/portal/files/${uploaded.storageKey}` : "";
                        const isImage =
                          uploaded &&
                          /\.(jpg|jpeg|png|webp|gif)$/i.test(
                            uploaded.fileName || uploaded.storageKey
                          );
                        const isBusy = uploadingDocKey === item.key;

                        return (
                          <div
                            key={item.key}
                            className={`rounded-2xl border overflow-hidden shadow-2xs flex flex-col justify-between ${
                              uploaded
                                ? "border-emerald-200 bg-white"
                                : "border-dashed border-slate-300 bg-slate-50/70"
                            }`}
                          >
                            {uploaded ? (
                              isImage ? (
                                <a
                                  href={fileUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="block h-32 bg-slate-100 overflow-hidden border-b border-slate-100"
                                >
                                  <img
                                    src={fileUrl}
                                    alt={item.label}
                                    className="w-full h-full object-cover hover:scale-105 transition-transform"
                                  />
                                </a>
                              ) : (
                                <div className="h-24 bg-blue-50/70 border-b border-blue-100 flex flex-col items-center justify-center text-[#002147]">
                                  <FileCheck2 className="w-7 h-7 text-blue-700" />
                                  <span className="text-[10px] font-bold uppercase mt-1">
                                    PDF Document
                                  </span>
                                </div>
                              )
                            ) : (
                              <div className="h-20 bg-slate-100/60 border-b border-slate-200/70 flex flex-col items-center justify-center text-slate-400">
                                <Upload className="w-5 h-5" />
                                <span className="text-[10px] font-semibold mt-1">Not Uploaded</span>
                              </div>
                            )}

                            <div className="p-3 space-y-2">
                              <div>
                                <div className="font-bold text-slate-900 text-xs truncate">
                                  {item.label}
                                </div>
                                <div className="text-[10px] text-slate-500 truncate font-mono">
                                  {uploaded ? uploaded.fileName : "JPG, PNG, WebP or PDF"}
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                {uploaded && (
                                  <>
                                    <a
                                      href={fileUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#002147] hover:bg-[#0c396d] text-white text-[10.5px] font-bold"
                                    >
                                      <ExternalLink className="w-3 h-3" />
                                      <span>View</span>
                                    </a>
                                    <a
                                      href={fileUrl}
                                      download={uploaded.fileName || `${item.key}.pdf`}
                                      className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10.5px] font-bold"
                                      title="Download"
                                    >
                                      <Download className="w-3 h-3" />
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() => handleStaffDocRemove(item.key, item.label)}
                                      className="inline-flex items-center justify-center p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                                      title="Delete Document"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </>
                                )}

                                <label className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-bold cursor-pointer">
                                  {isBusy ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <Upload className="w-3 h-3" />
                                  )}
                                  <span>{uploaded ? "Replace" : "Upload"}</span>
                                  <input
                                    type="file"
                                    accept="image/*,application/pdf"
                                    className="hidden"
                                    disabled={isBusy}
                                    onChange={(e) => {
                                      const f = e.target.files?.[0];
                                      if (f) handleStaffDocUpload(activeGroup.category, item.key, item.label, f);
                                      e.target.value = "";
                                    }}
                                  />
                                </label>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
