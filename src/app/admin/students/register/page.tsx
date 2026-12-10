"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useDestinations } from "@/hooks/useDestinations";
import {
  GraduationCap,
  Users,
  Building2,
  CreditCard,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  Loader2,
  UserPlus,
  Plus,
  Trash2,
  Layers,
  Upload,
  FileText,
  ExternalLink,
} from "lucide-react";

const DOCUMENT_GROUPS = [
  {
    category: "1. Identity & Personal Documents",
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
    items: [
      { key: "tenth_marksheet", label: "10th Marksheet" },
      { key: "twelfth_marksheet_front", label: "12th Marksheet Front" },
      { key: "twelfth_marksheet_back", label: "12th Marksheet Back" },
      { key: "neet_scorecard", label: "NEET Scorecard" },
    ],
  },
  {
    category: "3. Medical & Health Reports",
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
    items: [
      { key: "bank_statement", label: "Bank Statement (PDF)" },
      { key: "fee_payment_receipt", label: "Fee Payment Receipt (PDF)" },
    ],
  },
];

interface UploadedDocRecord {
  key: string;
  category: string;
  label: string;
  storageKey: string;
  fileName: string;
}

interface EditableFeeComponent {
  componentName: string;
  amount: number;
  currency: string;
  isCompulsory: boolean;
  paymentFrequency: string;
  dueDate?: string;
}

interface EditableYearBlock {
  yearNumber: number;
  yearLabel: string;
  components: EditableFeeComponent[];
}

interface PortalCountryItem {
  _id: string;
  name: string;
  flag?: string;
  currencyCode?: string;
}

interface PortalUniItem {
  _id: string;
  name: string;
  countryName: string;
}

interface PortalCourseItem {
  _id: string;
  courseName: string;
  courseCode?: string;
  countryName?: string;
  universityId?: string;
  universityName: string;
  durationYears?: number;
  isActive?: boolean;
}

interface SessionItem {
  _id: string;
  sessionName: string;
  intake: string;
}

const STAGES = [
  "Application Submitted",
  "Docs Verified",
  "Admission Letter Issued",
  "Visa Approved",
  "Enrolled & Studying",
];

interface RegisteredSummary {
  fullName: string;
  passportNumber: string;
  admissionRefNo: string;
  university: string;
  country: string;
  password: string;
}

export default function RegisterNewCandidatePage() {
  const { countries: activeCountries, universitiesByCountry } = useDestinations();

  // 1. Candidate Personal & Identification
  const [formFullName, setFormFullName] = useState("");
  const [formPassport, setFormPassport] = useState("");
  const [formDOB, setFormDOB] = useState("2004-01-01");
  const [formGender, setFormGender] = useState("");
  const [formAadhaar, setFormAadhaar] = useState("");
  const [formPan, setFormPan] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formEmail, setFormEmail] = useState("");
  // B. Parent Information
  const [formFatherName, setFormFatherName] = useState("");
  const [formFatherPhone, setFormFatherPhone] = useState("");
  const [formMotherName, setFormMotherName] = useState("");
  const [formMotherPhone, setFormMotherPhone] = useState("");
  // C. Emergency Contact
  const [formEmergencyName, setFormEmergencyName] = useState("");
  const [formEmergencyRelation, setFormEmergencyRelation] = useState("Father");
  // D. Address
  const [formAddress, setFormAddress] = useState("");
  const [formState, setFormState] = useState("Uttar Pradesh");
  const [formCity, setFormCity] = useState("Lucknow");
  const [formPincode, setFormPincode] = useState("");

  // 2. Admission & University Setup
  const [portalCountries, setPortalCountries] = useState<PortalCountryItem[]>([]);
  const [portalUnis, setPortalUnis] = useState<PortalUniItem[]>([]);
  const [portalCourses, setPortalCourses] = useState<PortalCourseItem[]>([]);
  const [portalSessions, setPortalSessions] = useState<SessionItem[]>([]);

  const [formCountry, setFormCountry] = useState("Mongolia");
  const [formUniversity, setFormUniversity] = useState("Mongolian National University");
  const [formCourse, setFormCourse] = useState("MBBS (General Medicine - MD Physician)");
  const [formIntakeYear, setFormIntakeYear] = useState("2027-2028");
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<number>(1);
  const [formStage, setFormStage] = useState("Admission Letter Issued");
  const [formRefNo, setFormRefNo] = useState("");

  // 3. Auto-Fetched & Inline-Editable Year-Wise Fee Structure
  const [resolvingStructure, setResolvingStructure] = useState(false);
  const [matchedPackageMeta, setMatchedPackageMeta] = useState<{
    id: string;
    code: string;
    version: number;
    currency: string;
  } | null>(null);
  const [feeCurrency, setFeeCurrency] = useState("USD");
  const [editableYears, setEditableYears] = useState<EditableYearBlock[]>([]);
  const [activeFeeYearIdx, setActiveFeeYearIdx] = useState(0);

  const [formTuitionINR, setFormTuitionINR] = useState(285000);
  const [formHostelINR, setFormHostelINR] = useState(50000);
  const [formMessINR, setFormMessINR] = useState(100000);
  const [formRegINR, setFormRegINR] = useState(65000);
  const [formPaidINR, setFormPaidINR] = useState(0);

  // 4. On-Ground Coordinator & Student Portal Access
  const [formCoordinator, setFormCoordinator] = useState(
    "Dr. Farrukh (On-ground Tashkent/Samarkand Head)"
  );
  const [formEmergency, setFormEmergency] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formIsActive, setFormIsActive] = useState(true);

  // 5. Optional Student Documents (Private Storage)
  const [activeDocTabIdx, setActiveDocTabIdx] = useState(0);
  const [uploadedDocs, setUploadedDocs] = useState<Record<string, UploadedDocRecord>>({});
  const [uploadingDocKey, setUploadingDocKey] = useState<string | null>(null);

  const handleDocumentUpload = async (
    key: string,
    category: string,
    label: string,
    file: File
  ) => {
    setUploadingDocKey(key);
    setErrorMsg("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/portal/documents/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!data.success) {
        setErrorMsg(data.error || `Failed to upload ${label}`);
        return;
      }
      setUploadedDocs((prev) => ({
        ...prev,
        [key]: {
          key,
          category,
          label,
          storageKey: data.storageKey,
          fileName: data.fileName,
        },
      }));
    } catch {
      setErrorMsg(`Network error uploading ${label}`);
    } finally {
      setUploadingDocKey(null);
    }
  };

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [registered, setRegistered] = useState<RegisteredSummary | null>(null);

  // Load Portal Countries, Universities, Courses & Sessions
  useEffect(() => {
    Promise.all([
      fetch("/api/portal/master", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/portal/sessions", { cache: "no-store" }).then((r) => r.json()),
    ])
      .then(([m, s]) => {
        if (m.success) {
          setPortalCountries(m.countries || []);
          setPortalUnis(m.universities || []);
          setPortalCourses(m.courses || []);
        }
        if (s.success && Array.isArray(s.sessions)) {
          setPortalSessions(s.sessions);
        }
      })
      .catch(() => {});
  }, []);

  // Auto-filter courses belonging to the selected university and auto-select first course
  const filteredCourses = useMemo(() => {
    if (!formUniversity || portalCourses.length === 0) return [];
    const targetUniObj = portalUnis.find(
      (u) => u.name.trim().toLowerCase() === formUniversity.trim().toLowerCase()
    );
    return portalCourses.filter((c) => {
      if (c.isActive === false) return false;
      const byName =
        (c.universityName || "").trim().toLowerCase() === formUniversity.trim().toLowerCase();
      const byId = targetUniObj && c.universityId && String(c.universityId) === String(targetUniObj._id);
      return Boolean(byName || byId);
    });
  }, [portalCourses, portalUnis, formUniversity]);

  useEffect(() => {
    if (filteredCourses.length > 0) {
      const stillValid = filteredCourses.some(
        (c) => c.courseName.trim().toLowerCase() === formCourse.trim().toLowerCase()
      );
      if (!stillValid) {
        setFormCourse(filteredCourses[0].courseName);
      }
    }
  }, [filteredCourses, formCourse]);

  // Auto-fetch Year-Wise Fee Structure when Country, University, Course or Session changes
  useEffect(() => {
    if (!formCountry || !formUniversity) return;
    let cancelled = false;
    setResolvingStructure(true);

    const countryDoc = portalCountries.find(
      (c) => c.name.trim().toLowerCase() === formCountry.trim().toLowerCase()
    );
    const defaultCountryCurr = (countryDoc?.currencyCode || "USD").toUpperCase();

    const resolveStructure = async () => {
      try {
        const qsExact = new URLSearchParams({
          resolve: "true",
          country: formCountry,
          university: formUniversity,
          ...(formCourse ? { course: formCourse } : {}),
          session: formIntakeYear,
        });
        let res = await fetch(`/api/portal/fee-structures?${qsExact.toString()}`, {
          cache: "no-store",
        });
        let data = await res.json();

        // Fallback 1: match by Country + University + Course across sessions
        if (!data?.structure && formCourse) {
          const qsCourseFallback = new URLSearchParams({
            resolve: "true",
            country: formCountry,
            university: formUniversity,
            course: formCourse,
          });
          res = await fetch(`/api/portal/fee-structures?${qsCourseFallback.toString()}`, {
            cache: "no-store",
          });
          data = await res.json();
        }

        // Fallback 2: match by Country + University if exact course/session not yet built
        if (!data?.structure) {
          const qsFallback = new URLSearchParams({
            resolve: "true",
            country: formCountry,
            university: formUniversity,
          });
          res = await fetch(`/api/portal/fee-structures?${qsFallback.toString()}`, {
            cache: "no-store",
          });
          data = await res.json();
        }

        if (cancelled) return;
        const st = data?.structure;
        if (st && Array.isArray(st.years) && st.years.length > 0) {
          const cur = st.currency || defaultCountryCurr;
          setFeeCurrency(cur);
          setMatchedPackageMeta({
            id: st._id,
            code: st.packageCode,
            version: st.currentVersion || 1,
            currency: cur,
          });
          const mappedYears: EditableYearBlock[] = st.years.map(
            (y: { yearNumber: number; yearLabel: string; components: EditableFeeComponent[] }) => ({
              yearNumber: y.yearNumber,
              yearLabel: y.yearLabel || `Year ${y.yearNumber}`,
              components: (y.components || []).map((c) => ({
                componentName: c.componentName,
                amount: Number(c.amount || 0),
                currency: c.currency || cur,
                isCompulsory: c.isCompulsory !== false,
                paymentFrequency: c.paymentFrequency || "Annual",
                dueDate: c.dueDate || "",
              })),
            })
          );
          setEditableYears(mappedYears);
          const idx = Math.min(
            Math.max(0, selectedAcademicYear - 1),
            Math.max(0, mappedYears.length - 1)
          );
          setActiveFeeYearIdx(idx);
        } else {
          setFeeCurrency(defaultCountryCurr);
          setMatchedPackageMeta(null);
          setEditableYears([]);
        }
      } catch {
        if (!cancelled) {
          setMatchedPackageMeta(null);
          setEditableYears([]);
        }
      } finally {
        if (!cancelled) setResolvingStructure(false);
      }
    };

    resolveStructure();
    return () => {
      cancelled = true;
    };
  }, [formCountry, formUniversity, formCourse, formIntakeYear, portalCountries]);

  // Sync active year tab when user changes Starting Academic Year dropdown
  useEffect(() => {
    if (editableYears.length > 0) {
      const idx = Math.min(Math.max(0, selectedAcademicYear - 1), editableYears.length - 1);
      setActiveFeeYearIdx(idx);
    }
  }, [selectedAcademicYear, editableYears.length]);

  const yearWiseSummary = useMemo(() => {
    const perYear = editableYears.map((yr) => {
      const yTotal = yr.components.reduce((sum, c) => sum + Number(c.amount || 0), 0);
      return yTotal;
    });
    const grandTotal = perYear.reduce((a, b) => a + b, 0);
    return { perYear, grandTotal };
  }, [editableYears]);

  // Keep legacy INR summary synced with active selected year
  useEffect(() => {
    const activeYr = editableYears[activeFeeYearIdx];
    if (!activeYr) return;
    const rate = feeCurrency === "INR" ? 1 : 84;
    let tuition = 0;
    let hostel = 0;
    let mess = 0;
    let reg = 0;
    for (const c of activeYr.components) {
      const name = c.componentName.toLowerCase();
      const valINR = Math.round(Number(c.amount || 0) * rate);
      if (name.includes("tuition")) tuition += valINR;
      else if (name.includes("hostel")) hostel += valINR;
      else if (name.includes("mess")) mess += valINR;
      else reg += valINR;
    }
    setFormTuitionINR(tuition);
    setFormHostelINR(hostel);
    setFormMessINR(mess);
    setFormRegINR(reg);
  }, [editableYears, activeFeeYearIdx, feeCurrency]);

  const updateEditableComp = (
    yearIdx: number,
    compIdx: number,
    patch: Partial<EditableFeeComponent>
  ) => {
    setEditableYears((prev) =>
      prev.map((yr, yI) =>
        yI !== yearIdx
          ? yr
          : {
              ...yr,
              components: yr.components.map((c, cI) => (cI === compIdx ? { ...c, ...patch } : c)),
            }
      )
    );
  };

  const addEditableComp = (yearIdx: number) => {
    setEditableYears((prev) =>
      prev.map((yr, yI) =>
        yI !== yearIdx
          ? yr
          : {
              ...yr,
              components: [
                ...yr.components,
                {
                  componentName: "Other Charges",
                  amount: 0,
                  currency: feeCurrency,
                  isCompulsory: true,
                  paymentFrequency: "Annual",
                  dueDate: "",
                },
              ],
            }
      )
    );
  };

  const removeEditableComp = (yearIdx: number, compIdx: number) => {
    setEditableYears((prev) =>
      prev.map((yr, yI) =>
        yI !== yearIdx
          ? yr
          : {
              ...yr,
              components: yr.components.filter((_, cI) => cI !== compIdx),
            }
      )
    );
  };

  const countryList =
    portalCountries.length > 0 ? portalCountries.map((c) => c.name) : activeCountries;

  const availableUnis = useMemo(() => {
    if (portalUnis.length > 0) {
      const filtered = portalUnis
        .filter((u) => u.countryName.toLowerCase() === formCountry.toLowerCase())
        .map((u) => u.name);
      if (filtered.length > 0) return filtered;
    }
    return (
      universitiesByCountry[formCountry] || [
        "Samarkand State Medical University",
        "Tashkent State Medical University",
      ]
    );
  }, [portalUnis, formCountry, universitiesByCountry]);

  const totalFeesINR =
    (Number(formTuitionINR) || 0) +
    (Number(formHostelINR) || 0) +
    (Number(formMessINR) || 0) +
    (Number(formRegINR) || 0);
  const dueFeesINR = Math.max(0, totalFeesINR - (Number(formPaidINR) || 0));

  const resetForm = () => {
    setFormFullName("");
    setFormPassport("");
    setFormDOB("2004-01-01");
    setFormPhone("");
    setFormEmail("");
    setFormState("Uttar Pradesh");
    setFormCity("Lucknow");
    setFormCountry("Uzbekistan");
    setFormUniversity("Samarkand State Medical University");
    setFormCourse("General Medicine - MD Physician (NMC Compliant)");
    setFormIntakeYear("2026-2027");
    setFormStage("Admission Letter Issued");
    setFormRefNo("");
    setFormTuitionINR(285000);
    setFormHostelINR(50000);
    setFormMessINR(100000);
    setFormRegINR(65000);
    setFormPaidINR(0);
    setFormCoordinator("Dr. Farrukh (On-ground Tashkent/Samarkand Head)");
    setFormEmergency("");
    setFormPassword("");
    setFormIsActive(true);
    setErrorMsg("");
    setRegistered(null);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");

    const totalCalculatedUSD = Math.round(totalFeesINR / 83.5);

    const payload = {
      fullName: formFullName.trim(),
      passportNumber: formPassport.toUpperCase().trim(),
      dateOfBirth: formDOB,
      gender: formGender,
      aadhaarNumber: formAadhaar.trim(),
      panNumber: formPan.toUpperCase().trim(),
      email: formEmail.trim(),
      phone: formPhone.trim(),
      fatherName: formFatherName.trim(),
      fatherPhone: formFatherPhone.trim(),
      motherName: formMotherName.trim(),
      motherPhone: formMotherPhone.trim(),
      emergencyContactName: formEmergencyName.trim(),
      emergencyContactRelation: formEmergencyRelation.trim(),
      documents: Object.values(uploadedDocs),
      address: formAddress.trim(),
      pincode: formPincode.trim(),
      password: formPassword || "123456",
      state: formState.trim(),
      city: formCity.trim(),
      country: formCountry,
      university: formUniversity,
      course: formCourse.trim(),
      intakeYear: formIntakeYear.trim(),
      admissionRefNo: formRefNo.trim(),
      stage: formStage,
      feeStructure: {
        tuitionINR: Number(formTuitionINR) || 0,
        hostelINR: Number(formHostelINR) || 0,
        messINR: Number(formMessINR) || 0,
        registrationINR: Number(formRegINR) || 0,
        tuitionUSD: Math.round((Number(formTuitionINR) || 0) / 83.5),
        hostelUSD: Math.round((Number(formHostelINR) || 0) / 83.5),
        messUSD: Math.round((Number(formMessINR) || 0) / 83.5),
        registrationUSD: Math.round((Number(formRegINR) || 0) / 83.5),
      },
      totalFeesINR,
      totalFeesUSD:
        editableYears.length > 0 && feeCurrency !== "INR"
          ? yearWiseSummary.perYear[activeFeeYearIdx] || 0
          : totalCalculatedUSD,
      paidFeesINR: Number(formPaidINR) || 0,
      paidFeesUSD: Math.round((Number(formPaidINR) || 0) / 83.5),
      currentAcademicYear: selectedAcademicYear,
      yearWiseFeeYears: editableYears,
      feeCurrency,
      sourceFeeStructureId: matchedPackageMeta?.id || null,
      sourcePackageCode: matchedPackageMeta?.code || "CUSTOM",
      sourcePackageVersion: matchedPackageMeta?.version || 1,
      assignedCoordinator: formCoordinator.trim(),
      emergencyContact: formEmergency.trim(),
      isActive: formIsActive,
    };

    try {
      const res = await fetch("/api/admin/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Failed to register student");
        setSubmitting(false);
        return;
      }

      setRegistered({
        fullName: data.student?.fullName || payload.fullName,
        passportNumber: data.student?.passportNumber || payload.passportNumber,
        admissionRefNo: data.student?.admissionRefNo || payload.admissionRefNo || "Auto-Generated",
        university: data.student?.university || payload.university,
        country: data.student?.country || payload.country,
        password: payload.password,
      });
    } catch {
      setErrorMsg("Failed to communicate with server");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
            Super Admin Control Center
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-1.5 flex items-center gap-2.5">
            <GraduationCap className="w-6 h-6 text-[#002147]" />
            <span>Super Admin: Register New Candidate</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Complete candidate personal profile, university admission setup, fee structure, and student portal access.
          </p>
        </div>

        <Link
          href="/admin/students"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold border border-slate-200 transition-colors shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Students Directory</span>
        </Link>
      </div>

      {/* Success Banner after registration */}
      {registered && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 space-y-4 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-emerald-950">
                Candidate Registered Successfully!
              </h2>
              <p className="text-xs text-emerald-800">
                <strong>{registered.fullName}</strong> has been enrolled for{" "}
                <strong>{registered.university}</strong> ({registered.country}).
              </p>
              <div className="flex flex-wrap gap-3 pt-2 text-xs">
                <span className="px-3 py-1 rounded-lg bg-white border border-emerald-200 font-mono text-slate-800">
                  Passport ID: <strong>{registered.passportNumber}</strong>
                </span>
                <span className="px-3 py-1 rounded-lg bg-white border border-emerald-200 font-mono text-slate-800">
                  Portal Password: <strong>{registered.password}</strong>
                </span>
                <span className="px-3 py-1 rounded-lg bg-white border border-emerald-200 font-mono text-slate-800">
                  Ref No: <strong>{registered.admissionRefNo}</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-emerald-200/70">
            <Link
              href="/admin/students"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-bold transition-colors"
            >
              <span>View in Students Directory</span>
            </Link>
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-bold transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Register Another Student</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Registration Form */}
      {!registered && (
        <form onSubmit={handleRegister} className="space-y-6 text-xs font-sans">
          {errorMsg && (
            <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs font-semibold flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Candidate Personal & Identification */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
            <div className="font-extrabold border-b border-slate-100 pb-2.5 flex items-center gap-2 text-sm text-[#002147]">
              <Users className="w-4 h-4" />
              <span>1. Candidate Personal &amp; Identification</span>
            </div>

            {/* A. Personal Information */}
            <div className="space-y-3.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-blue-800">
                A. Personal Information
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="font-semibold text-slate-700 block">
                    Full Name (as per Passport): <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formFullName}
                    onChange={(e) => setFormFullName(e.target.value)}
                    placeholder="e.g. Amanullah Khan"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">
                    Passport Number <span className="text-[10px] text-slate-400 font-normal">(Optional — student can fill later)</span>:
                  </label>
                  <input
                    type="text"
                    value={formPassport}
                    onChange={(e) => setFormPassport(e.target.value.toUpperCase())}
                    placeholder="e.g. Z5829104 (optional)"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono font-bold uppercase text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">
                    Date of Birth <span className="text-[10px] text-slate-400 font-normal">(Optional)</span>:
                  </label>
                  <input
                    type="date"
                    value={formDOB}
                    onChange={(e) => setFormDOB(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">Gender:</label>
                  <select
                    value={formGender}
                    onChange={(e) => setFormGender(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">Aadhaar Number:</label>
                  <input
                    type="text"
                    maxLength={14}
                    value={formAadhaar}
                    onChange={(e) => setFormAadhaar(e.target.value)}
                    placeholder="e.g. 1234 5678 9012"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">PAN Number:</label>
                  <input
                    type="text"
                    maxLength={10}
                    value={formPan}
                    onChange={(e) => setFormPan(e.target.value.toUpperCase())}
                    placeholder="e.g. ABCDE1234F"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono uppercase text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">
                    Student Phone / WhatsApp: <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="font-semibold text-slate-700 block">Student Email:</label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* B. Parent Information */}
            <div className="pt-4 border-t border-slate-100 space-y-3.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-blue-800">
                B. Parent Information
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">Father&apos;s Name:</label>
                  <input
                    type="text"
                    value={formFatherName}
                    onChange={(e) => setFormFatherName(e.target.value)}
                    placeholder="Father's full name"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">Father&apos;s Phone:</label>
                  <input
                    type="tel"
                    value={formFatherPhone}
                    onChange={(e) => setFormFatherPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">Mother&apos;s Name:</label>
                  <input
                    type="text"
                    value={formMotherName}
                    onChange={(e) => setFormMotherName(e.target.value)}
                    placeholder="Mother's full name"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">Mother&apos;s Phone:</label>
                  <input
                    type="tel"
                    value={formMotherPhone}
                    onChange={(e) => setFormMotherPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* C. Emergency Contact */}
            <div className="pt-4 border-t border-slate-100 space-y-3.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-blue-800">
                C. Emergency Contact
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">Contact Person Name:</label>
                  <input
                    type="text"
                    value={formEmergencyName}
                    onChange={(e) => setFormEmergencyName(e.target.value)}
                    placeholder="Guardian / Relative Name"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">Relation:</label>
                  <select
                    value={formEmergencyRelation}
                    onChange={(e) => setFormEmergencyRelation(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Father">Father</option>
                    <option value="Mother">Mother</option>
                    <option value="Guardian">Guardian</option>
                    <option value="Sibling">Sibling</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">Emergency Phone:</label>
                  <input
                    type="tel"
                    name="student_emergency_phone_no_autofill"
                    autoComplete="off"
                    value={formEmergency}
                    onChange={(e) => setFormEmergency(e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* D. Address */}
            <div className="pt-4 border-t border-slate-100 space-y-3.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-blue-800">
                D. Address
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1.5 sm:col-span-2 lg:col-span-4">
                  <label className="font-semibold text-slate-700 block">Full Street / House Address:</label>
                  <input
                    type="text"
                    value={formAddress}
                    onChange={(e) => setFormAddress(e.target.value)}
                    placeholder="House No., Street, Locality, Landmark"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">City / District:</label>
                  <input
                    type="text"
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    placeholder="e.g. Lucknow / Guwahati"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="font-semibold text-slate-700 block">Home State (India):</label>
                  <input
                    type="text"
                    value={formState}
                    onChange={(e) => setFormState(e.target.value)}
                    placeholder="e.g. Uttar Pradesh / Assam / Bihar"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">Pincode:</label>
                  <input
                    type="text"
                    maxLength={10}
                    value={formPincode}
                    onChange={(e) => setFormPincode(e.target.value)}
                    placeholder="e.g. 781001"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Student Documents (Single-Row Tabs right below D. Address — All Optional) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="font-extrabold border-b border-slate-100 pb-2.5 flex flex-wrap items-center justify-between gap-2 text-sm text-[#002147]">
              <span className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                <span>Student Documents (All Optional — Secure Private Storage)</span>
              </span>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                {Object.keys(uploadedDocs).length} Uploaded
              </span>
            </div>

            {/* Single-Row Document Category Tabs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {DOCUMENT_GROUPS.map((group, idx) => {
                const countInGroup = group.items.filter((it) => Boolean(uploadedDocs[it.key])).length;
                const isActive = activeDocTabIdx === idx;
                return (
                  <button
                    key={group.category}
                    type="button"
                    onClick={() => setActiveDocTabIdx(idx)}
                    className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isActive
                        ? "bg-[#002147] text-white border-[#002147] shadow-xs"
                        : "bg-slate-50 hover:bg-blue-50/70 text-slate-700 border-slate-200"
                    }`}
                  >
                    <span className="text-[11px] font-bold leading-tight truncate">
                      {group.category}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                        isActive
                          ? "bg-white/20 text-[#ffdf00]"
                          : countInGroup > 0
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {countInGroup}/{group.items.length}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Document Tab Upload Cards */}
            {DOCUMENT_GROUPS[activeDocTabIdx] && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                {DOCUMENT_GROUPS[activeDocTabIdx].items.map((item) => {
                  const group = DOCUMENT_GROUPS[activeDocTabIdx];
                  const uploaded = uploadedDocs[item.key];
                  const isUploading = uploadingDocKey === item.key;
                  return (
                    <div
                      key={item.key}
                      className={`rounded-xl border p-3 flex flex-col justify-between gap-2 transition-colors ${
                        uploaded
                          ? "border-emerald-300 bg-emerald-50/40"
                          : "border-slate-200 bg-slate-50/60"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900">{item.label}</p>
                        {uploaded ? (
                          <p
                            className="text-[11px] text-emerald-700 font-medium truncate mt-0.5"
                            title={uploaded.fileName}
                          >
                            ✓ {uploaded.fileName}
                          </p>
                        ) : (
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            Optional • JPG, PNG, WEBP, PDF
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 pt-1">
                        <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-slate-700 hover:text-blue-700 text-[11px] font-semibold cursor-pointer">
                          {isUploading ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>{uploaded ? "Replace" : "Upload"}</span>
                          <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png,.webp"
                            className="hidden"
                            disabled={isUploading}
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleDocumentUpload(item.key, group.category, item.label, f);
                              e.target.value = "";
                            }}
                          />
                        </label>

                        {uploaded && (
                          <>
                            <a
                              href={`/api/portal/files/${uploaded.storageKey}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800"
                              title="Preview Document"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                setUploadedDocs((prev) => {
                                  const next = { ...prev };
                                  delete next[item.key];
                                  return next;
                                })
                              }
                              className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                              title="Remove"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section 2: Admission & University Setup */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="font-extrabold border-b border-slate-100 pb-2.5 flex items-center gap-2 text-sm text-[#002147]">
              <Building2 className="w-4 h-4" />
              <span>2. Admission &amp; University Setup</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 block">Target Country:</label>
                  <select
                    value={formCountry}
                    onChange={(e) => {
                      const nextC = e.target.value;
                      setFormCountry(nextC);
                      const fromPortal = portalUnis
                        .filter((u) => u.countryName.toLowerCase() === nextC.toLowerCase())
                        .map((u) => u.name);
                      const unis =
                        fromPortal.length > 0 ? fromPortal : universitiesByCountry[nextC] || [];
                      if (unis.length > 0) setFormUniversity(unis[0]);
                    }}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {countryList.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 block">Target University:</label>
                <select
                  value={formUniversity}
                  onChange={(e) => setFormUniversity(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {availableUnis.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 block">Academic Course:</label>
                {filteredCourses.length > 0 ? (
                  <select
                    required
                    value={formCourse}
                    onChange={(e) => setFormCourse(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {filteredCourses.map((c) => (
                      <option key={c._id} value={c.courseName}>
                        {c.courseName} {c.durationYears ? `(${c.durationYears} Yrs)` : ""}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    required
                    value={formCourse}
                    onChange={(e) => setFormCourse(e.target.value)}
                    placeholder="No course added for university — type course name"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                )}
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 block">Intake Session:</label>
                <select
                  value={formIntakeYear}
                  onChange={(e) => setFormIntakeYear(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {portalSessions.length > 0 ? (
                    portalSessions.map((s) => (
                      <option key={s._id} value={s.sessionName}>
                        {s.sessionName} ({s.intake})
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="2027-2028">2027-2028 (September)</option>
                      <option value="2026-2027">2026-2027 (September)</option>
                    </>
                  )}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 block">
                  Select Academic Year (Auto-Loads Fees):
                </label>
                <select
                  value={selectedAcademicYear}
                  onChange={(e) => setSelectedAcademicYear(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 border border-blue-300 rounded-xl bg-blue-50/70 text-[#002147] font-bold text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {(editableYears.length > 0 ? editableYears : [1, 2, 3, 4, 5, 6].map((n) => ({ yearNumber: n, yearLabel: `Year ${n}` }))).map(
                    (y) => (
                      <option key={y.yearNumber} value={y.yearNumber}>
                        {y.yearLabel}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Official Reference Number (Leave blank to auto-generate):
              </label>
              <input
                type="text"
                value={formRefNo}
                onChange={(e) => setFormRefNo(e.target.value)}
                placeholder="e.g. MBBS/MNU/2026/029"
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Section 3: Auto-Loaded & Inline-Editable Year-Wise Fee Structure */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="font-extrabold border-b border-slate-100 pb-2.5 flex flex-wrap items-center justify-between gap-2 text-sm text-[#002147]">
              <span className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-600" />
                <span>3. Year-Wise Fee Structure (Auto-Loaded &amp; Editable)</span>
              </span>
              {editableYears.length > 0 ? (
                <span className="text-emerald-700 font-black font-mono">
                  {editableYears[activeFeeYearIdx]?.yearLabel || `Year ${selectedAcademicYear}`} Total:{" "}
                  {feeCurrency}{" "}
                  {(yearWiseSummary.perYear[activeFeeYearIdx] || 0).toLocaleString()}
                </span>
              ) : (
                <span className="text-emerald-700 font-black font-mono">
                  Total: ₹{totalFeesINR.toLocaleString("en-IN")} INR
                </span>
              )}
            </div>

            {resolvingStructure ? (
              <div className="py-6 flex items-center justify-center gap-2 text-xs text-blue-700">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Auto-fetching fee structure for {formUniversity}...</span>
              </div>
            ) : editableYears.length > 0 ? (
              <div className="space-y-4">
                {matchedPackageMeta && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-blue-50 border border-blue-200 text-xs">
                    <span className="font-bold text-[#002147]">
                      Auto-Loaded: {matchedPackageMeta.code} (v{matchedPackageMeta.version}) — You can edit any amount below for this student
                    </span>
                    <span className="text-blue-700 font-semibold">
                      Editing here only customizes this student&apos;s snapshot
                    </span>
                  </div>
                )}

                {/* Year Selector Tabs */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {editableYears.map((yr, idx) => (
                    <button
                      key={yr.yearNumber}
                      type="button"
                      onClick={() => {
                        setActiveFeeYearIdx(idx);
                        setSelectedAcademicYear(yr.yearNumber);
                      }}
                      className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                        activeFeeYearIdx === idx
                          ? "bg-[#002147] text-white border-[#002147] shadow-xs"
                          : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-blue-50"
                      }`}
                    >
                      <p
                        className={`text-[10px] font-bold ${
                          activeFeeYearIdx === idx ? "text-[#ffdf00]" : "text-slate-500"
                        }`}
                      >
                        {yr.yearLabel}
                      </p>
                      <p className="text-xs font-extrabold mt-0.5">
                        {feeCurrency} {(yearWiseSummary.perYear[idx] || 0).toLocaleString()}
                      </p>
                    </button>
                  ))}
                </div>

                {/* Inline Editable Components for Selected Year */}
                {editableYears[activeFeeYearIdx] && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-extrabold text-[#002147]">
                        {editableYears[activeFeeYearIdx].yearLabel} Fee Breakdown (Editable for this Student) — Total:{" "}
                        {feeCurrency}{" "}
                        {(yearWiseSummary.perYear[activeFeeYearIdx] || 0).toLocaleString()}
                      </p>
                      <button
                        type="button"
                        onClick={() => addEditableComp(activeFeeYearIdx)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Fee Row</span>
                      </button>
                    </div>

                    {/* Column Headers for Clarity */}
                    <div className="hidden sm:grid grid-cols-12 gap-2 px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <div className="col-span-4">Fee Component (Editable)</div>
                      <div className="col-span-2">Amount ({feeCurrency})</div>
                      <div className="col-span-3">Frequency</div>
                      <div className="col-span-2">Type</div>
                      <div className="col-span-1 text-right">Del</div>
                    </div>

                    {editableYears[activeFeeYearIdx].components.map((comp, cIdx) => (
                      <div
                        key={cIdx}
                        className="grid grid-cols-12 gap-2 items-center bg-white p-2.5 rounded-xl border border-slate-200"
                      >
                        <div className="col-span-12 sm:col-span-4">
                          <input
                            type="text"
                            value={comp.componentName}
                            onChange={(e) =>
                              updateEditableComp(activeFeeYearIdx, cIdx, {
                                componentName: e.target.value,
                              })
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-900"
                          />
                        </div>
                        <div className="col-span-6 sm:col-span-2">
                          <input
                            type="number"
                            min={0}
                            step="any"
                            value={comp.amount}
                            onChange={(e) =>
                              updateEditableComp(activeFeeYearIdx, cIdx, {
                                amount: Number(e.target.value || 0),
                              })
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-extrabold text-[#002147]"
                          />
                        </div>
                        <div className="col-span-6 sm:col-span-3">
                          <select
                            value={comp.paymentFrequency}
                            onChange={(e) =>
                              updateEditableComp(activeFeeYearIdx, cIdx, {
                                paymentFrequency: e.target.value,
                              })
                            }
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-700"
                          >
                            <option value="Annual">Annual</option>
                            <option value="One Time">One Time</option>
                            <option value="Semester Wise">Semester Wise</option>
                            <option value="Instalment Wise">Instalment Wise</option>
                          </select>
                        </div>
                        <div className="col-span-8 sm:col-span-2">
                          <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={comp.isCompulsory}
                              onChange={(e) =>
                                updateEditableComp(activeFeeYearIdx, cIdx, {
                                  isCompulsory: e.target.checked,
                                })
                              }
                              className="w-3.5 h-3.5 accent-[#002147]"
                            />
                            <span>{comp.isCompulsory ? "Compulsory" : "Optional"}</span>
                          </label>
                        </div>
                        <div className="col-span-4 sm:col-span-1 text-right">
                          <button
                            type="button"
                            onClick={() => removeEditableComp(activeFeeYearIdx, cIdx)}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                            title="Remove"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">Tuition Fee (₹):</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formTuitionINR}
                    onChange={(e) => setFormTuitionINR(Number(e.target.value))}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">Hostel Fee (₹):</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formHostelINR}
                    onChange={(e) => setFormHostelINR(Number(e.target.value))}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">Daily Mess Fee (₹):</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formMessINR}
                    onChange={(e) => setFormMessINR(Number(e.target.value))}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">Visa &amp; Reg. (₹):</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formRegINR}
                    onChange={(e) => setFormRegINR(Number(e.target.value))}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}

            {editableYears.length > 0 ? (
              <div className="p-4 bg-emerald-50/70 rounded-xl border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="font-bold text-emerald-900 text-xs">
                    Direct-to-University Fee Account ({feeCurrency})
                  </p>
                  <p className="text-[11px] text-emerald-800/80">
                    Student pays university directly. Record university payment receipts via{" "}
                    <strong>University Fee Approvals</strong> after registration (Super Admin approval updates paid balance).
                  </p>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <p className="text-[10px] font-bold uppercase text-emerald-700">
                    {editableYears[activeFeeYearIdx]?.yearLabel || `Year ${selectedAcademicYear}`} Balance Due
                  </p>
                  <p className="text-base font-extrabold text-[#002147] font-mono">
                    {feeCurrency} {(yearWiseSummary.perYear[activeFeeYearIdx] || 0).toLocaleString()}
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <label className="font-bold text-slate-800 text-xs block">
                    Initial Paid Fee Amount (₹):
                  </label>
                  <p className="text-[11px] text-slate-500">
                    Record amount already deposited by student • Balance Due:{" "}
                    <strong className="text-amber-700 font-mono">
                      ₹{dueFeesINR.toLocaleString("en-IN")}
                    </strong>
                  </p>
                </div>
                <input
                  type="number"
                  min={0}
                  value={formPaidINR}
                  onChange={(e) => setFormPaidINR(Number(e.target.value))}
                  className="w-full sm:w-44 px-3.5 py-2 border border-slate-300 rounded-xl bg-white text-slate-900 font-bold text-sm text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          </div>

          {/* Section 4: On-Ground Coordinator & Student Portal Access */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="font-extrabold border-b border-slate-100 pb-2.5 flex items-center gap-2 text-sm text-[#002147]">
              <ShieldCheck className="w-4 h-4" />
              <span>4. On-Ground Coordinator &amp; Student Portal Access</span>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Assigned Local Coordinator:
              </label>
              <input
                type="text"
                value={formCoordinator}
                onChange={(e) => setFormCoordinator(e.target.value)}
                placeholder="e.g. Dr. Farrukhbek Usmanov"
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 block">
                  Student Portal Login Phone (Auto from above):
                </label>
                <input
                  type="text"
                  readOnly
                  value={formPhone || "Enter Student Phone in Section 1"}
                  className="w-full px-3.5 py-2.5 border border-blue-200 rounded-xl bg-blue-50/70 text-[#002147] font-mono font-bold text-sm focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 block">
                  Student Portal Password: <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  minLength={4}
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  placeholder="Enter password for student"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 block">
                  Account Active Status:
                </label>
                <select
                  value={formIsActive ? "true" : "false"}
                  onChange={(e) => setFormIsActive(e.target.value === "true")}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="true">Active Enrollment</option>
                  <option value="false">Inactive / Suspended</option>
                </select>
              </div>
            </div>
          </div>

          {/* Submit Footer */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              href="/admin/students"
              className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 text-xs font-bold transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-bold shadow-sm disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Registering...</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 text-[#ffdf00]" />
                  <span>Register Student</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
