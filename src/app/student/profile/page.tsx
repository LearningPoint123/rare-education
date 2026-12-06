"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  User,
  Users,
  Phone,
  MapPin,
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
  Trash2,
  Save,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

const DOCUMENT_GROUPS = [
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

interface UploadedDocRecord {
  key: string;
  category: string;
  label: string;
  storageKey: string;
  fileName: string;
}

export default function StudentProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [activeDocTab, setActiveDocTab] = useState(0);
  const [alert, setAlert] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Read-only Admission Summary
  const [university, setUniversity] = useState("");
  const [country, setCountry] = useState("");
  const [course, setCourse] = useState("");
  const [admissionRefNo, setAdmissionRefNo] = useState("");
  const [phone, setPhone] = useState("");

  // Editable Student Details
  const [fullName, setFullName] = useState("");
  const [passportNumber, setPassportNumber] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState("");
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [panNumber, setPanNumber] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");

  // Parent Details
  const [fatherName, setFatherName] = useState("");
  const [fatherPhone, setFatherPhone] = useState("");
  const [motherName, setMotherName] = useState("");
  const [motherPhone, setMotherPhone] = useState("");

  // Emergency Contact
  const [emergencyContactName, setEmergencyContactName] = useState("");
  const [emergencyContactRelation, setEmergencyContactRelation] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");

  // Complete Address
  const [address, setAddress] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");

  // Private Documents
  const [documents, setDocuments] = useState<Record<string, UploadedDocRecord>>({});

  useEffect(() => {
    fetch("/api/student/profile", { cache: "no-store" })
      .then((res) => {
        if (res.status === 401) {
          window.location.href = "/student/login";
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!data?.success || !data.student) return;
        const s = data.student;
        setUniversity(s.university || "");
        setCountry(s.country || "");
        setCourse(s.course || "");
        setAdmissionRefNo(s.admissionRefNo || "");
        setPhone(s.phone || "");

        setFullName(s.fullName || "");
        setPassportNumber(s.passportNumber || "");
        setDateOfBirth(s.dateOfBirth || "");
        setGender(s.gender || "");
        setAadhaarNumber(s.aadhaarNumber || "");
        setPanNumber(s.panNumber || "");
        setEmail(s.email || "");
        setWhatsapp(s.whatsapp || s.phone || "");

        setFatherName(s.fatherName || "");
        setFatherPhone(s.fatherPhone || "");
        setMotherName(s.motherName || "");
        setMotherPhone(s.motherPhone || "");

        setEmergencyContactName(s.emergencyContactName || "");
        setEmergencyContactRelation(s.emergencyContactRelation || "");
        setEmergencyContact(s.emergencyContact || "");

        setAddress(s.address || "");
        setState(s.state || "");
        setCity(s.city || "");
        setPincode(s.pincode || "");

        if (Array.isArray(s.documents)) {
          const map: Record<string, UploadedDocRecord> = {};
          for (const d of s.documents) {
            if (d?.key && d?.storageKey) {
              map[d.key] = {
                key: d.key,
                category: d.category || "",
                label: d.label || "",
                storageKey: d.storageKey,
                fileName: d.fileName || "",
              };
            }
          }
          setDocuments(map);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const totalDocSlots = useMemo(
    () => DOCUMENT_GROUPS.reduce((sum, g) => sum + g.items.length, 0),
    []
  );

  const completionStats = useMemo(() => {
    const fieldChecks = [
      Boolean(fullName.trim()),
      Boolean(passportNumber.trim() && !passportNumber.startsWith("PENDING-")),
      Boolean(dateOfBirth.trim()),
      Boolean(gender.trim()),
      Boolean(aadhaarNumber.trim()),
      Boolean(panNumber.trim()),
      Boolean(email.trim()),
      Boolean(whatsapp.trim()),
      Boolean(fatherName.trim()),
      Boolean(fatherPhone.trim()),
      Boolean(motherName.trim()),
      Boolean(motherPhone.trim()),
      Boolean(emergencyContactName.trim()),
      Boolean(emergencyContactRelation.trim()),
      Boolean(emergencyContact.trim()),
      Boolean(address.trim()),
      Boolean(state.trim()),
      Boolean(city.trim()),
      Boolean(pincode.trim()),
    ];
    const fieldsDone = fieldChecks.filter(Boolean).length;
    const fieldsTotal = fieldChecks.length;
    const docsDone = DOCUMENT_GROUPS.reduce(
      (sum, g) => sum + g.items.filter((it) => Boolean(documents[it.key])).length,
      0
    );
    const totalItems = fieldsTotal + totalDocSlots;
    const completedItems = fieldsDone + docsDone;
    const percent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
    return { fieldsDone, fieldsTotal, docsDone, docsTotal: totalDocSlots, percent };
  }, [
    fullName,
    passportNumber,
    dateOfBirth,
    gender,
    aadhaarNumber,
    panNumber,
    email,
    whatsapp,
    fatherName,
    fatherPhone,
    motherName,
    motherPhone,
    emergencyContactName,
    emergencyContactRelation,
    emergencyContact,
    address,
    state,
    city,
    pincode,
    documents,
    totalDocSlots,
  ]);

  const completionPercent = completionStats.percent;

  const handleUploadDoc = async (
    category: string,
    key: string,
    label: string,
    file: File
  ) => {
    setUploadingKey(key);
    setAlert(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/student/documents/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setAlert({ type: "err", text: data.error || `Failed to upload ${label}` });
        return;
      }
      const nextDocs: Record<string, UploadedDocRecord> = {
        ...documents,
        [key]: {
          key,
          category,
          label,
          storageKey: data.storageKey,
          fileName: data.fileName,
        },
      };
      setDocuments(nextDocs);
      // Persist uploaded doc immediately so student doesn't lose it
      await fetch("/api/student/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documents: Object.values(nextDocs) }),
      });
      setAlert({ type: "ok", text: `${label} uploaded & saved securely!` });
    } catch {
      setAlert({ type: "err", text: `Error uploading ${label}` });
    } finally {
      setUploadingKey(null);
    }
  };

  const handleRemoveDoc = async (key: string) => {
    const nextDocs = { ...documents };
    delete nextDocs[key];
    setDocuments(nextDocs);
    await fetch("/api/student/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ documents: Object.values(nextDocs) }),
    });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setAlert(null);
    try {
      const res = await fetch("/api/student/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          passportNumber,
          dateOfBirth,
          gender,
          aadhaarNumber,
          panNumber,
          email,
          whatsapp,
          fatherName,
          fatherPhone,
          motherName,
          motherPhone,
          emergencyContactName,
          emergencyContactRelation,
          emergencyContact,
          address,
          state,
          city,
          pincode,
          documents: Object.values(documents),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setAlert({ type: "err", text: data.error || "Failed to update profile." });
        return;
      }
      setAlert({
        type: "ok",
        text: data.message || "Profile & documents saved successfully!",
      });
    } catch {
      setAlert({ type: "err", text: "Network error saving profile." });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#002147]" />
      </div>
    );
  }

  const activeGroup = DOCUMENT_GROUPS[activeDocTab] || DOCUMENT_GROUPS[0];

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/student"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#002147] mb-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#002147]">
            My Profile &amp; Documents
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Complete your remaining personal details &amp; upload pending documents securely.
          </p>
          <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px] font-semibold text-slate-600">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
              {university} ({country})
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono">
              Ref: {admissionRefNo}
            </span>
          </div>
        </div>

        {/* Profile Completion Meter */}
        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3.5 min-w-[200px]">
          <div className="flex items-center justify-between text-xs font-bold mb-1.5">
            <span className="text-slate-600">Profile Completion</span>
            <span className={completionPercent >= 80 ? "text-emerald-700" : "text-amber-700"}>
              {completionPercent}%
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                completionPercent >= 80 ? "bg-emerald-500" : "bg-[#002147]"
              }`}
              style={{ width: `${completionPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 mt-1.5 gap-2">
            <span>
              Details: <strong className="text-slate-800">{completionStats.fieldsDone}/{completionStats.fieldsTotal}</strong>
            </span>
            <span>
              Docs: <strong className="text-slate-800">{completionStats.docsDone}/{completionStats.docsTotal}</strong>
            </span>
          </div>
        </div>
      </div>

      {alert && (
        <div
          className={`p-4 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
            alert.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-700"
          }`}
        >
          {alert.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{alert.text}</span>
        </div>
      )}

      <form onSubmit={handleSaveProfile} className="space-y-6 text-xs">
        {/* A. Personal Information */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs">
          <h2 className="text-sm font-extrabold text-[#002147] border-b border-slate-100 pb-2 flex items-center gap-2">
            <User className="w-4 h-4 text-blue-600" />
            <span>A. Personal Information</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="sm:col-span-2 space-y-1">
              <label className="font-semibold text-slate-700 block">Full Name (as per Passport) *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-900"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">
                Passport Number{" "}
                {passportNumber.startsWith("PENDING-") && (
                  <span className="text-amber-600 text-[10px]">(Update required)</span>
                )}
              </label>
              <input
                type="text"
                value={passportNumber}
                onChange={(e) => setPassportNumber(e.target.value.toUpperCase())}
                placeholder="e.g. Z5829104"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono font-bold uppercase text-slate-900"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Date of Birth</label>
              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
              >
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Aadhaar Number</label>
              <input
                type="text"
                maxLength={14}
                value={aadhaarNumber}
                onChange={(e) => setAadhaarNumber(e.target.value)}
                placeholder="XXXX XXXX XXXX"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono text-slate-900"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">PAN Number</label>
              <input
                type="text"
                maxLength={10}
                value={panNumber}
                onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                placeholder="ABCDE1234F"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono uppercase text-slate-900"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Registered Login Phone</label>
              <input
                type="text"
                readOnly
                value={phone}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-100 font-mono text-slate-600"
              />
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="font-semibold text-slate-700 block">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
              />
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="font-semibold text-slate-700 block">WhatsApp Number</label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+91 ..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
              />
            </div>
          </div>
        </div>

        {/* B. Parent Information */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs">
          <h2 className="text-sm font-extrabold text-[#002147] border-b border-slate-100 pb-2 flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-600" />
            <span>B. Parent Information</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Father&apos;s Name</label>
              <input
                type="text"
                value={fatherName}
                onChange={(e) => setFatherName(e.target.value)}
                placeholder="Father's full name"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Father&apos;s Phone</label>
              <input
                type="tel"
                value={fatherPhone}
                onChange={(e) => setFatherPhone(e.target.value)}
                placeholder="+91 ..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Mother&apos;s Name</label>
              <input
                type="text"
                value={motherName}
                onChange={(e) => setMotherName(e.target.value)}
                placeholder="Mother's full name"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Mother&apos;s Phone</label>
              <input
                type="tel"
                value={motherPhone}
                onChange={(e) => setMotherPhone(e.target.value)}
                placeholder="+91 ..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
              />
            </div>
          </div>
        </div>

        {/* C. Emergency Contact */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs">
          <h2 className="text-sm font-extrabold text-[#002147] border-b border-slate-100 pb-2 flex items-center gap-2">
            <Phone className="w-4 h-4 text-rose-600" />
            <span>C. Emergency Contact</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Contact Name</label>
              <input
                type="text"
                value={emergencyContactName}
                onChange={(e) => setEmergencyContactName(e.target.value)}
                placeholder="Guardian / Relative Name"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Relationship</label>
              <input
                type="text"
                value={emergencyContactRelation}
                onChange={(e) => setEmergencyContactRelation(e.target.value)}
                placeholder="e.g. Father / Uncle / Brother"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Emergency Phone</label>
              <input
                type="tel"
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                placeholder="+91 ..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
              />
            </div>
          </div>
        </div>

        {/* D. Complete Address */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs">
          <h2 className="text-sm font-extrabold text-[#002147] border-b border-slate-100 pb-2 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-amber-600" />
            <span>D. Complete Address</span>
          </h2>
          <div className="space-y-3.5">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Street / House No. / Landmark</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Full residential address"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">Home State</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="e.g. New Delhi / Assam"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">City / District</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Delhi / Guwahati"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">Pincode</label>
                <input
                  type="text"
                  maxLength={10}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="e.g. 110001"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono text-slate-900"
                />
              </div>
            </div>
          </div>
        </div>

        {/* E. Student Documents (Single-Row 4 Category Tabs — Private Storage) */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
            <h2 className="text-sm font-extrabold text-[#002147] flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              <span>Student Documents (Secure Private Storage)</span>
            </h2>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
              <ShieldCheck className="w-3 h-3" />
              <span>{Object.keys(documents).length} Uploaded</span>
            </span>
          </div>

          {/* Single-row 4 category tabs */}
          <div className="flex flex-wrap gap-2">
            {DOCUMENT_GROUPS.map((grp, idx) => {
              const countInGrp = grp.items.filter((it) => Boolean(documents[it.key])).length;
              return (
                <button
                  key={grp.category}
                  type="button"
                  onClick={() => setActiveDocTab(idx)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {activeGroup.items.map((item) => {
              const uploaded = documents[item.key];
              const isBusy = uploadingKey === item.key;
              return (
                <div
                  key={item.key}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                    uploaded
                      ? "bg-emerald-50/60 border-emerald-200"
                      : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 text-xs">{item.label}</div>
                    {uploaded ? (
                      <div className="text-[10px] text-emerald-700 font-semibold truncate mt-0.5">
                        ✓ {uploaded.fileName}
                      </div>
                    ) : (
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Not uploaded yet (JPG / PNG / PDF)
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {uploaded && (
                      <>
                        <a
                          href={`/api/portal/files/${uploaded.storageKey}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg bg-white border border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                          title="View Document"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleRemoveDoc(item.key)}
                          className="p-1.5 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Remove Document"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    <label className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-[11px] font-bold cursor-pointer">
                      {isBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>{uploaded ? "Replace" : "Upload"}</span>
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        className="hidden"
                        disabled={isBusy}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUploadDoc(activeGroup.category, item.key, item.label, f);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#002147] hover:bg-[#0c396d] text-white font-extrabold text-xs shadow-md cursor-pointer disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4 text-[#ffdf00]" />
            )}
            <span>{saving ? "Saving..." : "Save My Profile & Documents"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
