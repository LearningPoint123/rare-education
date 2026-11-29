"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useDestinations } from "@/hooks/useDestinations";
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
} from "lucide-react";

interface StudentRecord {
  _id: string;
  fullName: string;
  passportNumber: string;
  dateOfBirth: string;
  email: string;
  phone: string;
  password?: string;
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

  // Form State for Student Registration & Editing
  const [formFullName, setFormFullName] = useState("");
  const [formPassport, setFormPassport] = useState("");
  const [formDOB, setFormDOB] = useState("2004-01-01");
  const [formEmail, setFormEmail] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formPassword, setFormPassword] = useState("123456");
  const [formState, setFormState] = useState("Uttar Pradesh");
  const [formCity, setFormCity] = useState("Lucknow");
  const [formCountry, setFormCountry] = useState("Uzbekistan");
  const [formUniversity, setFormUniversity] = useState("Samarkand State Medical University");
  const [formCourse, setFormCourse] = useState("General Medicine - MD Physician (NMC Compliant)");
  const [formIntakeYear, setFormIntakeYear] = useState("2026-2027");
  const [formRefNo, setFormRefNo] = useState("");
  const [formStage, setFormStage] = useState("Admission Letter Issued");

  // Fee Structure State
  const [formTuitionINR, setFormTuitionINR] = useState(285000);
  const [formHostelINR, setFormHostelINR] = useState(50000);
  const [formMessINR, setFormMessINR] = useState(100000);
  const [formRegINR, setFormRegINR] = useState(65000);
  const [formPaidINR, setFormPaidINR] = useState(0);

  // Welfare & Security
  const [formCoordinator, setFormCoordinator] = useState("Dr. Farrukh (On-ground Tashkent/Samarkand Head)");
  const [formEmergency, setFormEmergency] = useState("+91 98765 43210 (Parent)");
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
    loadStudents();
  }, [selectedCountry, selectedUniversity, selectedStage]);

  const handleCountryFilter = (c: string) => {
    setSelectedCountry(c);
    setSelectedUniversity("All");
  };

  // Open Add Modal
  const openAddModal = () => {
    setEditingStudent(null);
    setErrorMsg("");
    setSuccessMsg("");
    setFormFullName("");
    setFormPassport("");
    setFormDOB("2004-01-01");
    setFormEmail("");
    setFormPhone("");
    setFormPassword("123456");
    setFormState("Uttar Pradesh");
    setFormCity("Lucknow");
    setFormCountry("Uzbekistan");
    setFormUniversity("Samarkand State Medical University");
    setFormCourse("General Medicine - MD Physician (NMC Compliant)");
    setFormIntakeYear("2026-2027");
    setFormRefNo("");
    setFormStage("Admission Letter Issued");
    setFormTuitionINR(285000);
    setFormHostelINR(50000);
    setFormMessINR(100000);
    setFormRegINR(65000);
    setFormPaidINR(0);
    setFormCoordinator("Dr. Farrukh (On-ground Tashkent/Samarkand Head)");
    setFormEmergency("+91 98765 43210 (Parent)");
    setFormIsActive(true);
    setRegisterModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (s: StudentRecord) => {
    setEditingStudent(s);
    setErrorMsg("");
    setSuccessMsg("");
    setFormFullName(s.fullName);
    setFormPassport(s.passportNumber);
    setFormDOB(s.dateOfBirth);
    setFormEmail(s.email);
    setFormPhone(s.phone);
    setFormPassword("");
    setFormState(s.state || "India");
    setFormCity(s.city || "");
    setFormCountry(s.country);
    setFormUniversity(s.university);
    setFormCourse(s.course);
    setFormIntakeYear(s.intakeYear);
    setFormRefNo(s.admissionRefNo);
    setFormStage(s.stage);
    setFormTuitionINR(s.feeStructure?.tuitionINR || 285000);
    setFormHostelINR(s.feeStructure?.hostelINR || 50000);
    setFormMessINR(s.feeStructure?.messINR || 100000);
    setFormRegINR(s.feeStructure?.registrationINR || 65000);
    setFormPaidINR(s.paidFeesINR || 0);
    setFormCoordinator(s.assignedCoordinator || "Dr. Farrukh");
    setFormEmergency(s.emergencyContact || "");
    setFormIsActive(s.isActive);
    setRegisterModalOpen(true);
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");

    const totalCalculatedINR = formTuitionINR + formHostelINR + formMessINR + formRegINR;
    const totalCalculatedUSD = Math.round(totalCalculatedINR / 83.5);

    const payload = {
      fullName: formFullName,
      passportNumber: formPassport.toUpperCase().trim(),
      dateOfBirth: formDOB,
      email: formEmail,
      phone: formPhone,
      password: formPassword,
      state: formState,
      city: formCity,
      country: formCountry,
      university: formUniversity,
      course: formCourse,
      intakeYear: formIntakeYear,
      admissionRefNo: formRefNo,
      stage: formStage,
      feeStructure: {
        tuitionINR: formTuitionINR,
        hostelINR: formHostelINR,
        messINR: formMessINR,
        registrationINR: formRegINR,
        tuitionUSD: Math.round(formTuitionINR / 83.5),
        hostelUSD: Math.round(formHostelINR / 83.5),
        messUSD: Math.round(formMessINR / 83.5),
        registrationUSD: Math.round(formRegINR / 83.5),
      },
      totalFeesINR: totalCalculatedINR,
      totalFeesUSD: totalCalculatedUSD,
      paidFeesINR: formPaidINR,
      paidFeesUSD: Math.round(formPaidINR / 83.5),
      assignedCoordinator: formCoordinator,
      emergencyContact: formEmergency,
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

  const modalAvailableUnis = universitiesByCountry[formCountry] || [
    "Samarkand State Medical University",
    "Tashkent Medical Academy",
  ];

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

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#ffdf00]" />
            <span>Register New Student</span>
          </button>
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
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100 text-xs">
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

          <div className="space-y-1">
            <label className="font-bold text-slate-600">Admission Stage:</label>
            <select
              value={selectedStage}
              onChange={(e) => setSelectedStage(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
            >
              {STAGES.map((st) => (
                <option key={st} value={st}>
                  {st}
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
                  <th className="py-3 px-4">Admission Stage</th>
                  <th className="py-3 px-4">Fee Package</th>
                  <th className="py-3 px-4">Paid / Balance</th>
                  <th className="py-3 px-4">Coordinator</th>
                  <th className="py-3 px-4 text-right">Super Admin Actions</th>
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
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          s.stage === "Enrolled & Studying"
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : s.stage === "Visa Approved"
                            ? "bg-indigo-50 text-indigo-800 border border-indigo-200"
                            : s.stage === "Admission Letter Issued"
                            ? "bg-blue-50 text-blue-800 border border-blue-200"
                            : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {s.stage}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      <div>₹{s.totalFeesINR?.toLocaleString()}</div>
                      <span className="text-[10px] text-slate-500 font-normal font-mono">
                        ~${s.totalFeesUSD?.toLocaleString()} USD
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-emerald-700">
                        Paid: ₹{s.paidFeesINR?.toLocaleString()}
                      </div>
                      <div className="text-[10px] font-bold text-amber-700">
                        Due: ₹{s.dueFeesINR?.toLocaleString()}
                      </div>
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
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 max-h-[92vh] flex flex-col">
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

              {/* Section 1: Candidate Personal Details */}
              <div className="space-y-3">
                <div className="font-extrabold text-slate-900 border-b border-slate-100 pb-1 flex items-center space-x-1.5 text-xs text-[#002147]">
                  <Users className="w-3.5 h-3.5" />
                  <span>1. Candidate Personal &amp; Identification</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Full Name (as per Passport):</label>
                    <input
                      type="text"
                      required
                      value={formFullName}
                      onChange={(e) => setFormFullName(e.target.value)}
                      placeholder="e.g. Dr. Amanullah Khan"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Passport Number (Unique ID):</label>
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

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Date of Birth:</label>
                    <input
                      type="date"
                      required
                      value={formDOB}
                      onChange={(e) => setFormDOB(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Student Phone / WhatsApp:</label>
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
                    <label className="font-semibold text-slate-700">Student Email:</label>
                    <input
                      type="email"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="student@example.com"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Home State (India):</label>
                    <input
                      type="text"
                      value={formState}
                      onChange={(e) => setFormState(e.target.value)}
                      placeholder="e.g. Uttar Pradesh / Bihar / Assam"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">City / District:</label>
                    <input
                      type="text"
                      value={formCity}
                      onChange={(e) => setFormCity(e.target.value)}
                      placeholder="e.g. Lucknow / Patna"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: University & Admission Parameters */}
              <div className="space-y-3 pt-2">
                <div className="font-extrabold text-slate-900 border-b border-slate-100 pb-1 flex items-center space-x-1.5 text-xs text-[#002147]">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>2. Admission &amp; University Setup</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Target Country:</label>
                    <select
                      value={formCountry}
                      onChange={(e) => {
                        setFormCountry(e.target.value);
                        const unis = universitiesByCountry[e.target.value] || [];
                        if (unis.length > 0) setFormUniversity(unis[0]);
                      }}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                    >
                      {activeCountries.map((c) => (
                        <option key={c} value={c}>
                          {c}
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

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Academic Course:</label>
                    <input
                      type="text"
                      required
                      value={formCourse}
                      onChange={(e) => setFormCourse(e.target.value)}
                      placeholder="General Medicine - MD Physician"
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

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Admission Stage:</label>
                    <select
                      value={formStage}
                      onChange={(e) => setFormStage(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold"
                    >
                      {STAGES.filter((st) => st !== "All").map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Official Reference Number (Leave blank to auto-generate):
                  </label>
                  <input
                    type="text"
                    value={formRefNo}
                    onChange={(e) => setFormRefNo(e.target.value)}
                    placeholder="e.g. UG/MBBS/SSMU/2026/042"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono"
                  />
                </div>
              </div>

              {/* Section 3: Fee Structure Setup */}
              <div className="space-y-3 pt-2">
                <div className="font-extrabold text-slate-900 border-b border-slate-100 pb-1 flex items-center justify-between text-xs text-[#002147]">
                  <span className="flex items-center space-x-1.5">
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>3. Complete Fee Structure Configuration</span>
                  </span>
                  <span className="text-emerald-700 font-black">
                    Total: ₹{(formTuitionINR + formHostelINR + formMessINR + formRegINR).toLocaleString()} INR
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 text-[11px]">Tuition Fee (₹):</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={formTuitionINR}
                      onChange={(e) => setFormTuitionINR(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 text-[11px]">Hostel Fee (₹):</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={formHostelINR}
                      onChange={(e) => setFormHostelINR(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 text-[11px]">Daily Mess Fee (₹):</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={formMessINR}
                      onChange={(e) => setFormMessINR(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 text-[11px]">Visa &amp; Reg. (₹):</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={formRegINR}
                      onChange={(e) => setFormRegINR(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold"
                    />
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <label className="font-bold text-slate-800 text-[11px]">Initial Paid Fee Amount (₹):</label>
                    <p className="text-[10px] text-slate-500">Record amount already deposited by student</p>
                  </div>
                  <input
                    type="number"
                    min={0}
                    value={formPaidINR}
                    onChange={(e) => setFormPaidINR(Number(e.target.value))}
                    className="w-36 px-3 py-1.5 border border-slate-300 rounded-xl bg-white text-slate-900 font-bold text-sm text-right"
                  />
                </div>
              </div>

              {/* Section 4: Coordinator & Portal Access */}
              <div className="space-y-3 pt-2">
                <div className="font-extrabold text-slate-900 border-b border-slate-100 pb-1 flex items-center space-x-1.5 text-xs text-[#002147]">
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
                      placeholder="e.g. Dr. Farrukhbek Usmanov"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Next of Kin / Parent Phone:</label>
                    <input
                      type="text"
                      value={formEmergency}
                      onChange={(e) => setFormEmergency(e.target.value)}
                      placeholder="+91 98765 43210 (Father)"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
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
                      placeholder={editingStudent ? "Leave blank to keep unchanged" : "Default: 123456"}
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

      {/* 6. Modal: Official Verified Admission Letter Print Preview */}
      {letterStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 max-h-[92vh] flex flex-col">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <span className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
                <FileCheck2 className="w-4 h-4 text-emerald-600" />
                <span>Verified Admission Letter Preview</span>
              </span>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-[#002147] text-white rounded-lg font-bold text-xs flex items-center space-x-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Letter</span>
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

            {/* Printable Document Body */}
            <div className="p-8 space-y-5 text-slate-900 font-serif overflow-y-auto leading-relaxed flex-1 text-xs">
              <div className="text-center border-b-2 border-[#002147] pb-4">
                <h3 className="text-lg font-black tracking-tight text-[#002147] uppercase font-sans">
                  {letterStudent.university}
                </h3>
                <p className="text-[11px] text-slate-600 font-sans font-semibold">
                  Faculty of General Medicine (MD Physician) • Republic of {letterStudent.country}
                </p>
                <p className="text-[10px] text-slate-500 font-sans">
                  Authorized Central International Admission Desk • Rare Education Contractor
                </p>
              </div>

              <div className="flex items-center justify-between font-sans text-[11px] text-slate-700 border-b border-slate-100 pb-2">
                <div>
                  <span className="text-slate-400">Ref: </span>
                  <span className="font-mono font-bold text-[#002147]">{letterStudent.admissionRefNo}</span>
                </div>
                <div>
                  <span className="text-slate-400">Date: </span>
                  <span className="font-semibold">{new Date().toLocaleDateString("en-GB")}</span>
                </div>
              </div>

              <div className="text-center">
                <h4 className="text-sm font-black tracking-wide text-slate-900 uppercase font-sans inline-block border-b-2 border-slate-900 pb-0.5">
                  Provisional Letter of Admission &amp; Enrolment
                </h4>
                <p className="text-[10px] text-slate-500 font-sans mt-0.5">
                  Academic Session {letterStudent.intakeYear || "2026-2027"}
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 font-sans grid grid-cols-2 gap-2 text-[11px]">
                <div>Candidate: <strong className="text-slate-900">{letterStudent.fullName}</strong></div>
                <div>Passport: <strong className="font-mono text-blue-900">{letterStudent.passportNumber}</strong></div>
                <div>DOB: <strong>{letterStudent.dateOfBirth}</strong></div>
                <div>Nationality: <strong>INDIAN ({letterStudent.state || "India"})</strong></div>
              </div>

              <p className="text-justify leading-relaxed">
                This is to officially certify that <strong>{letterStudent.fullName}</strong> has been provisionally enrolled into the <strong>{letterStudent.course}</strong> program at <strong>{letterStudent.university}</strong>. The candidate has met all requisite eligibility benchmarks in compliance with the National Medical Commission (NMC) India guidelines.
              </p>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 font-sans space-y-1 text-[10px]">
                <div>• <strong>Degree Awarded:</strong> MD Physician (MBBS Equivalent in India, UK, and WHO)</div>
                <div>• <strong>Duration:</strong> 5.8 Academic Years (100% English Medium)</div>
                <div>• <strong>Hostel &amp; Mess:</strong> Dedicated Indian Student Accommodations with on-site Indian Chefs</div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-end justify-between font-sans">
                <div className="space-y-0.5 text-[10px] text-slate-500">
                  <div className="inline-block px-2 py-0.5 bg-emerald-50 text-emerald-800 font-bold rounded border border-emerald-200 text-[9px]">
                    OFFICIAL CONTRACTOR DESK
                  </div>
                  <div>Rare Education Overseas Admissions</div>
                </div>

                <div className="text-right space-y-0.5">
                  <div className="font-serif italic font-bold text-blue-900 text-sm">
                    Dr. Guyen Bayasgalan
                  </div>
                  <div className="text-[10px] font-black text-slate-900 uppercase">
                    Director of International Admissions
                  </div>
                  <div className="text-[9px] text-slate-500">
                    {letterStudent.university}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
