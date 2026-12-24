"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDestinations } from "@/hooks/useDestinations";
import { MONTH_NAMES, PayrollCalculationMode } from "@/lib/payrollUtils";
import {
  Users,
  DollarSign,
  Building2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  Search,
  Printer,
  Trash2,
  Edit2,
  Download,
  Loader2,
  X,
  CalendarCheck,
  RefreshCw,
} from "lucide-react";

interface AttendanceSummary {
  monthKey?: string;
  daysInMonth?: number;
  presentDays?: number;
  lateDays?: number;
  halfDays?: number;
  leaveDays?: number;
  absentDays?: number;
  holidayDays?: number;
  paidLeaveAllowance?: number;
  paidLeaveUsed?: number;
  payableDays?: number;
  totalHours?: number;
  calculationMode?: string;
}

interface BankDetails {
  bankName: string;
  accountNumber: string;
  ifscOrSwift: string;
  upiId?: string;
}

interface SalaryRecord {
  _id: string;
  employeeId?: string | null;
  staffName: string;
  role: string;
  country: string;
  university: string;
  month: string;
  year: number;
  baseSalary: number;
  deductions: number;
  netSalary: number;
  currency: string;
  status: "Paid" | "Pending" | "Processing";
  paymentDate?: string;
  paymentMode: string;
  referenceNo?: string;
  phone?: string;
  email?: string;
  bankDetails?: BankDetails;
  attendanceSummary?: AttendanceSummary;
  notes?: string;
}

interface RegisteredEmployeeOption {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  designation?: string;
  assignedCountry?: string;
  assignedUniversity?: string;
  baseSalary?: number;
  bankDetails?: BankDetails;
}

interface AttendancePreviewRow {
  employeeId: string;
  staffName: string;
  role: string;
  country: string;
  university: string;
  email: string;
  phone: string;
  bankDetails: BankDetails;
  baseSalary: number;
  deductions: number;
  netSalary: number;
  attendanceSummary: AttendanceSummary;
  existingSalaryId: string | null;
  existingStatus: string | null;
}

interface CompanyBranding {
  companyName: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email: string;
  website: string;
  gstin: string;
  logoPath: string;
  signaturePath: string;
  signatoryName: string;
  signatoryTitle: string;
}

const DEFAULT_COMPANY_BRANDING: CompanyBranding = {
  companyName: "Rare Education Consultancy Pvt Ltd",
  address: "H.No.35, Near Canara Bank, PO: Khanapara, PS: Dispur",
  city: "Kamrup Metro",
  state: "Assam",
  pincode: "781022",
  phone: "+919667644116",
  email: "info@rareeducation.in",
  website: "https://rareeducation.in",
  gstin: "18AAKCR9508Q1ZV",
  logoPath: "/uploads/invoices/1796110001033-main-logo-Copy.webp",
  signaturePath: "/images/letters/signature.webp",
  signatoryName: "Authorized Signatory",
  signatoryTitle: "Central Accounts Directorate",
};

const MONTHS = ["All", ...MONTH_NAMES];

function getDefaultMonthName(): string {
  return MONTH_NAMES[new Date().getMonth()] || "December";
}

function downloadSalaryCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const esc = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv =
    "\uFEFF" + [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function createDisbursementRef(): string {
  return `NEFT-DISB-${Date.now()}`;
}

export default function AdminSalariesPage() {
  const searchParams = useSearchParams();
  const initialStaff = searchParams.get("staff") || "";
  const initialEmpId = searchParams.get("empId") || "";

  const { countries: activeCountries, universitiesByCountry } = useDestinations();
  const filterCountries = ["All", ...activeCountries];
  const [selectedCountry, setSelectedCountry] = useState("All");
  const [selectedUniversity, setSelectedUniversity] = useState("All");
  const [selectedMonth, setSelectedMonth] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [search, setSearch] = useState(initialStaff);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [metrics, setMetrics] = useState({
    totalStaff: 0,
    totalPayroll: 0,
    totalPaid: 0,
    totalPending: 0,
  });

  const [salaries, setSalaries] = useState<SalaryRecord[]>([]);
  const [registeredEmployees, setRegisteredEmployees] = useState<RegisteredEmployeeOption[]>([]);
  const [selectedEmpId, setSelectedEmpId] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);
  const [companyBranding, setCompanyBranding] = useState<CompanyBranding>(DEFAULT_COMPANY_BRANDING);

  // Modals
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingSalary, setEditingSalary] = useState<SalaryRecord | null>(null);
  const [payslipModalOpen, setPayslipModalOpen] = useState(false);
  const [selectedPayslip, setSelectedPayslip] = useState<SalaryRecord | null>(null);

  // Attendance Payroll Sync Modal
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [syncMonth, setSyncMonth] = useState<string>(getDefaultMonthName);
  const [syncYear, setSyncYear] = useState<number>(new Date().getFullYear());
  const [syncMode, setSyncMode] = useState<PayrollCalculationMode>("pro_rata");
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncSaving, setSyncSaving] = useState(false);
  const [syncRows, setSyncRows] = useState<AttendancePreviewRow[]>([]);

  // Form states for Add / Edit Salary
  const [formStaffName, setFormStaffName] = useState("");
  const [formRole, setFormRole] = useState("Local Coordinator");
  const [formCountry, setFormCountry] = useState("India");
  const [formUniversity, setFormUniversity] = useState("All Campuses");
  const [formMonth, setFormMonth] = useState<string>(getDefaultMonthName);
  const [formYear, setFormYear] = useState<number>(new Date().getFullYear());
  const [formBaseSalary, setFormBaseSalary] = useState(0);
  const [formDeductions, setFormDeductions] = useState(0);
  const [formNetOverride, setFormNetOverride] = useState<string>("");
  const [formStatus, setFormStatus] = useState<"Paid" | "Pending" | "Processing">("Pending");
  const [formPaymentDate, setFormPaymentDate] = useState("");
  const [formPaymentMode, setFormPaymentMode] = useState("Bank Transfer (NEFT/IMPS)");
  const [formRefNo, setFormRefNo] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formBankName, setFormBankName] = useState("State Bank of India");
  const [formAccountNo, setFormAccountNo] = useState("");
  const [formIfsc, setFormIfsc] = useState("");
  const [formUpiId, setFormUpiId] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const notify = (type: "ok" | "err", text: string) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 5000);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [empRes, settingsRes] = await Promise.all([
          fetch("/api/employees", { cache: "no-store" }),
          fetch("/api/invoices/settings", { cache: "no-store" }).catch(() => null),
        ]);
        const data = await empRes.json();
        const settingsData = settingsRes ? await settingsRes.json().catch(() => null) : null;
        if (cancelled) return;
        if (settingsData?.success && settingsData.setting) {
          const st = settingsData.setting;
          setCompanyBranding({
            companyName: st.companyName || DEFAULT_COMPANY_BRANDING.companyName,
            address: st.address || DEFAULT_COMPANY_BRANDING.address,
            city: st.city || DEFAULT_COMPANY_BRANDING.city,
            state: st.state || DEFAULT_COMPANY_BRANDING.state,
            pincode: st.pincode || DEFAULT_COMPANY_BRANDING.pincode,
            phone: st.phone || DEFAULT_COMPANY_BRANDING.phone,
            email: st.email || DEFAULT_COMPANY_BRANDING.email,
            website: st.website || DEFAULT_COMPANY_BRANDING.website,
            gstin: st.gstin || DEFAULT_COMPANY_BRANDING.gstin,
            logoPath: st.logoPath || DEFAULT_COMPANY_BRANDING.logoPath,
            signaturePath: st.signaturePath || DEFAULT_COMPANY_BRANDING.signaturePath,
            signatoryName: st.signatoryName || DEFAULT_COMPANY_BRANDING.signatoryName,
            signatoryTitle: st.signatoryTitle || DEFAULT_COMPANY_BRANDING.signatoryTitle,
          });
        }
        if (data.success && Array.isArray(data.employees)) {
          setRegisteredEmployees(data.employees);
          if (initialEmpId) {
            const matched = data.employees.find(
              (e: RegisteredEmployeeOption) => e._id === initialEmpId
            );
            if (matched) {
              setSelectedEmpId(matched._id);
              setFormStaffName(matched.name);
              setFormRole(matched.designation || "Local Coordinator");
              setFormCountry(matched.assignedCountry || "India");
              setFormUniversity(matched.assignedUniversity || "All Campuses");
              setFormBaseSalary(matched.baseSalary || 0);
              setFormPhone(matched.phone || "");
              setFormEmail(matched.email || "");
              if (matched.bankDetails?.bankName) setFormBankName(matched.bankDetails.bankName);
              if (matched.bankDetails?.accountNumber)
                setFormAccountNo(matched.bankDetails.accountNumber);
              if (matched.bankDetails?.ifscOrSwift) setFormIfsc(matched.bankDetails.ifscOrSwift);
              if (matched.bankDetails?.upiId) setFormUpiId(matched.bankDetails.upiId);
            }
          }
        }
      } catch {
        // Ignore employee preload error
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initialEmpId]);

  const fetchSalariesPayload = useCallback(async () => {
    const params = new URLSearchParams();
    if (selectedCountry !== "All") params.append("country", selectedCountry);
    if (selectedUniversity !== "All") params.append("university", selectedUniversity);
    if (selectedMonth !== "All") params.append("month", selectedMonth);
    if (selectedStatus !== "All") params.append("status", selectedStatus);
    if (search) params.append("search", search);

    const res = await fetch(`/api/admin/salaries?${params.toString()}`, { cache: "no-store" });
    return res.json();
  }, [selectedCountry, selectedUniversity, selectedMonth, selectedStatus, search]);

  const loadSalaries = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchSalariesPayload();
      if (data.success) {
        setMetrics(data.metrics);
        setSalaries(data.salaries || []);
      }
    } catch {
      // Ignore
    } finally {
      setLoading(false);
    }
  }, [fetchSalariesPayload]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchSalariesPayload();
        if (!cancelled && data.success) {
          setMetrics(data.metrics);
          setSalaries(data.salaries || []);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchSalariesPayload, refreshTick]);

  const handleSelectEmployee = (empId: string) => {
    setSelectedEmpId(empId);
    if (!empId) return;
    const emp = registeredEmployees.find((e) => e._id === empId);
    if (!emp) return;
    setFormStaffName(emp.name);
    setFormRole(emp.designation || "Local Coordinator");
    setFormCountry(emp.assignedCountry || "India");
    setFormUniversity(emp.assignedUniversity || "All Campuses");
    setFormBaseSalary(emp.baseSalary || 0);
    setFormDeductions(0);
    setFormNetOverride("");
    setFormPhone(emp.phone || "");
    setFormEmail(emp.email || "");
    setFormBankName(emp.bankDetails?.bankName || "State Bank of India");
    setFormAccountNo(emp.bankDetails?.accountNumber || "");
    setFormIfsc(emp.bankDetails?.ifscOrSwift || "");
    setFormUpiId(emp.bankDetails?.upiId || "");
  };

  const openAddModal = () => {
    setEditingSalary(null);
    setSelectedEmpId("");
    setFormStaffName("");
    setFormRole("Local Coordinator");
    setFormCountry("India");
    setFormUniversity("All Campuses");
    setFormMonth(selectedMonth !== "All" ? selectedMonth : getDefaultMonthName());
    setFormYear(new Date().getFullYear());
    setFormBaseSalary(0);
    setFormDeductions(0);
    setFormNetOverride("");
    setFormStatus("Pending");
    setFormPaymentDate("");
    setFormPaymentMode("Bank Transfer (NEFT/IMPS)");
    setFormRefNo("");
    setFormPhone("");
    setFormEmail("");
    setFormBankName("State Bank of India");
    setFormAccountNo("");
    setFormIfsc("");
    setFormUpiId("");
    setFormNotes("");
    setFormModalOpen(true);
  };

  const openEditModal = (rec: SalaryRecord) => {
    setEditingSalary(rec);
    setSelectedEmpId(rec.employeeId ? String(rec.employeeId) : "");
    setFormStaffName(rec.staffName);
    setFormRole(rec.role || "Local Coordinator");
    setFormCountry(rec.country || "India");
    setFormUniversity(rec.university || "All Campuses");
    setFormMonth(rec.month);
    setFormYear(rec.year || new Date().getFullYear());
    setFormBaseSalary(rec.baseSalary || 0);
    setFormDeductions(rec.deductions || 0);
    const autoNet = Math.max(0, (rec.baseSalary || 0) - (rec.deductions || 0));
    setFormNetOverride(rec.netSalary !== autoNet ? String(rec.netSalary) : "");
    setFormStatus(rec.status || "Pending");
    setFormPaymentDate(rec.paymentDate || "");
    setFormPaymentMode(rec.paymentMode || "Bank Transfer (NEFT/IMPS)");
    setFormRefNo(rec.referenceNo || "");
    setFormPhone(rec.phone || "");
    setFormEmail(rec.email || "");
    setFormBankName(rec.bankDetails?.bankName || "");
    setFormAccountNo(rec.bankDetails?.accountNumber || "");
    setFormIfsc(rec.bankDetails?.ifscOrSwift || "");
    setFormUpiId(rec.bankDetails?.upiId || "");
    setFormNotes(rec.notes || "");
    setFormModalOpen(true);
  };

  const computedFormNet =
    formNetOverride.trim() !== ""
      ? Math.max(0, Number(formNetOverride) || 0)
      : Math.max(0, (Number(formBaseSalary) || 0) - (Number(formDeductions) || 0));

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...(editingSalary ? { id: editingSalary._id } : { employeeId: selectedEmpId || undefined }),
        staffName: formStaffName,
        role: formRole,
        country: formCountry,
        university: formUniversity,
        month: formMonth,
        year: formYear,
        baseSalary: Number(formBaseSalary) || 0,
        deductions: Number(formDeductions) || 0,
        ...(formNetOverride.trim() !== "" ? { netSalary: Number(formNetOverride) || 0 } : {}),
        currency: "INR",
        status: formStatus,
        paymentDate: formPaymentDate,
        paymentMode: formPaymentMode,
        referenceNo: formRefNo,
        phone: formPhone,
        email: formEmail,
        bankDetails: {
          bankName: formBankName,
          accountNumber: formAccountNo,
          ifscOrSwift: formIfsc,
          upiId: formUpiId,
        },
        notes: formNotes,
      };

      const res = await fetch("/api/admin/salaries", {
        method: editingSalary ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        setFormModalOpen(false);
        setEditingSalary(null);
        notify("ok", data.message || "Salary record saved.");
        await loadSalaries();
      } else {
        notify("err", data.error || "Failed to save salary record");
      }
    } catch {
      notify("err", "Error saving salary record");
    } finally {
      setSubmitting(false);
    }
  };

  // Load Attendance Payroll Preview
  const loadAttendancePreview = useCallback(
    async (monthArg: string, yearArg: number, modeArg: PayrollCalculationMode) => {
      setSyncLoading(true);
      try {
        const params = new URLSearchParams({
          previewAttendance: "1",
          month: monthArg,
          year: String(yearArg),
          mode: modeArg,
        });
        const res = await fetch(`/api/admin/salaries?${params.toString()}`, { cache: "no-store" });
        const data = await res.json();
        if (data.success && Array.isArray(data.preview)) {
          setSyncRows(data.preview);
        } else {
          notify("err", data.error || "Failed to calculate attendance preview");
        }
      } catch {
        notify("err", "Network error loading attendance payroll preview");
      } finally {
        setSyncLoading(false);
      }
    },
    []
  );

  const openSyncModal = () => {
    const targetMonth = selectedMonth !== "All" ? selectedMonth : getDefaultMonthName();
    setSyncMonth(targetMonth);
    setSyncModalOpen(true);
    loadAttendancePreview(targetMonth, syncYear, syncMode);
  };

  const updateSyncRow = (idx: number, patch: Partial<AttendancePreviewRow>) => {
    setSyncRows((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const next = { ...row, ...patch };
        if (patch.baseSalary !== undefined || patch.deductions !== undefined) {
          next.netSalary = Math.max(
            0,
            (Number(next.baseSalary) || 0) - (Number(next.deductions) || 0)
          );
        }
        return next;
      })
    );
  };

  const handleSaveSyncedPayroll = async () => {
    if (syncRows.length === 0) return;
    setSyncSaving(true);
    try {
      const res = await fetch("/api/admin/salaries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate_from_attendance",
          month: syncMonth,
          year: syncYear,
          mode: syncMode,
          overwritePending: true,
          items: syncRows,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSyncModalOpen(false);
        setSelectedCountry("All");
        setSelectedUniversity("All");
        setSelectedStatus("All");
        setSearch("");
        setSelectedMonth(syncMonth);
        setRefreshTick((t) => t + 1);
        if (typeof window !== "undefined" && window.location.search) {
          window.history.replaceState({}, "", "/admin/salaries");
        }
        notify("ok", data.message || "Attendance payroll generated!");
      } else {
        notify("err", data.error || "Failed to generate attendance payroll");
      }
    } catch {
      notify("err", "Error generating attendance payroll");
    } finally {
      setSyncSaving(false);
    }
  };

  const handleExportPayrollCsv = () => {
    downloadSalaryCsv(
      `rare-payroll-${selectedMonth.toLowerCase()}-${new Date().getFullYear()}.csv`,
      [
        "Employee Name",
        "Role",
        "Country",
        "University",
        "Month",
        "Year",
        "Present Days",
        "Late Days",
        "Half-Days",
        "Leave Days",
        "Absent Days",
        "Holiday Days",
        "Payable Days",
        "Month Days",
        "Logged Hours",
        "Base Salary (INR)",
        "Attendance / Other Deductions (INR)",
        "Net Payable Salary (INR)",
        "Status",
        "Payment Mode",
        "Reference / UTR",
        "Payment Date",
        "Bank Name",
        "Account Number",
        "IFSC / SWIFT",
        "UPI ID",
        "Notes",
      ],
      salaries.map((s) => [
        s.staffName,
        s.role,
        s.country,
        s.university,
        s.month,
        s.year,
        s.attendanceSummary?.presentDays ?? "",
        s.attendanceSummary?.lateDays ?? "",
        s.attendanceSummary?.halfDays ?? "",
        s.attendanceSummary?.leaveDays ?? "",
        s.attendanceSummary?.absentDays ?? "",
        s.attendanceSummary?.holidayDays ?? "",
        s.attendanceSummary?.payableDays ?? "",
        s.attendanceSummary?.daysInMonth ?? "",
        s.attendanceSummary?.totalHours ?? "",
        s.baseSalary || 0,
        s.deductions || 0,
        s.netSalary || 0,
        s.status,
        s.paymentMode,
        s.referenceNo || "",
        s.paymentDate || "",
        s.bankDetails?.bankName || "",
        s.bankDetails?.accountNumber || "",
        s.bankDetails?.ifscOrSwift || "",
        s.bankDetails?.upiId || "",
        s.notes || "",
      ])
    );
  };

  const handleQuickStatusChange = async (
    record: SalaryRecord,
    newStatus: "Paid" | "Pending" | "Processing"
  ) => {
    let refNo = record.referenceNo;
    if (newStatus === "Paid" && !refNo) {
      refNo = createDisbursementRef();
    }

    try {
      const res = await fetch("/api/admin/salaries", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: record._id,
          status: newStatus,
          paymentDate: newStatus === "Paid" ? new Date().toISOString().split("T")[0] : "",
          referenceNo: refNo,
        }),
      });

      const data = await res.json();
      if (data.success) {
        await loadSalaries();
      }
    } catch {
      notify("err", "Error updating salary status");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to remove this payroll disbursement record?")) return;
    try {
      const res = await fetch(`/api/admin/salaries?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        await loadSalaries();
      }
    } catch {
      notify("err", "Error deleting record");
    }
  };

  const availableUnis =
    selectedCountry === "All"
      ? ["All", ...Object.values(universitiesByCountry).flat()]
      : ["All", ...(universitiesByCountry[selectedCountry] || [])];

  return (
    <div className="space-y-6">
      {banner && (
        <div
          className={`px-4 py-3 rounded-xl border text-xs font-semibold flex items-center justify-between ${
            banner.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <span>{banner.text}</span>
          <button type="button" onClick={() => setBanner(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 1. Header Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            Attendance-Linked Payroll &amp; Disbursements
          </span>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight mt-1 flex items-center space-x-2.5">
            <Users className="w-5 h-5 text-[#002147]" />
            <span>Staff &amp; Coordinator Salary Management</span>
          </h1>
          <p className="text-xs text-slate-500 font-normal mt-0.5">
            Auto-calculate salaries from employee attendance, edit payouts &amp; deductions manually, export payroll CSV, and print payslips.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openSyncModal}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Generate from Attendance</span>
          </button>

          <button
            type="button"
            onClick={handleExportPayrollCsv}
            disabled={salaries.length === 0}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>Export Payroll CSV</span>
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#ffdf00]" />
            <span>Add Manual Record</span>
          </button>
        </div>
      </div>

      {/* 2. Payroll Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Total Monthly Payroll</span>
            <DollarSign className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2">
            ₹{metrics.totalPayroll?.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Across {metrics.totalStaff} salary record(s)
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-emerald-200 bg-emerald-50/20 shadow-xs">
          <div className="flex items-center justify-between text-emerald-800">
            <span className="text-xs font-bold uppercase tracking-wider">Disbursed / Paid</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-700 mt-2">
            ₹{metrics.totalPaid?.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-600 mt-1">Transferred via Bank / UPI</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-amber-200 bg-amber-50/20 shadow-xs">
          <div className="flex items-center justify-between text-amber-900">
            <span className="text-xs font-bold uppercase tracking-wider">Pending Payouts</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-amber-700 mt-2">
            ₹{metrics.totalPending?.toLocaleString()}
          </div>
          <div className="text-[11px] text-amber-700 mt-1">Awaiting disbursement</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-blue-200 bg-blue-50/20 shadow-xs">
          <div className="flex items-center justify-between text-blue-900">
            <span className="text-xs font-bold uppercase tracking-wider">Registered Staff</span>
            <Building2 className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-blue-700 mt-2">
            {registeredEmployees.length} Staff
          </div>
          <div className="text-[11px] text-blue-600 mt-1">
            Linked to /admin/attendance
          </div>
        </div>
      </div>

      {/* 3. Filter Controls Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0 mr-1">
            Country:
          </span>
          {filterCountries.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setSelectedCountry(c);
                setSelectedUniversity("All");
              }}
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

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="space-y-1">
            <label className="font-bold text-slate-600">University:</label>
            <select
              value={selectedUniversity}
              onChange={(e) => setSelectedUniversity(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
            >
              {availableUnis.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-600">Month:</label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
            >
              {MONTHS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-600">Status:</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
            >
              <option value="All">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-600">Search Staff / UTR:</label>
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && loadSalaries()}
                placeholder="Search staff name..."
                className="w-full pl-8 pr-16 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
              <button
                type="button"
                onClick={loadSalaries}
                className="absolute right-1.5 top-1 px-2.5 py-1 bg-[#002147] text-white rounded-lg text-xs font-bold cursor-pointer"
              >
                Go
              </button>
            </div>
          </div>
        </div>

        {(search ||
          selectedCountry !== "All" ||
          selectedUniversity !== "All" ||
          selectedStatus !== "All" ||
          selectedMonth !== "All") && (
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="text-slate-500">
              Showing filtered results
              {search ? ` (Search: "${search}")` : ""}
              {selectedMonth !== "All" ? ` · Month: ${selectedMonth}` : ""}
              {selectedCountry !== "All" ? ` · Country: ${selectedCountry}` : ""}
              {selectedStatus !== "All" ? ` · Status: ${selectedStatus}` : ""}
            </span>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSelectedCountry("All");
                setSelectedUniversity("All");
                setSelectedMonth("All");
                setSelectedStatus("All");
                setRefreshTick((t) => t + 1);
                if (typeof window !== "undefined" && window.location.search) {
                  window.history.replaceState({}, "", "/admin/salaries");
                }
              }}
              className="font-semibold text-blue-700 hover:underline cursor-pointer"
            >
              Show All Employees &amp; Months
            </button>
          </div>
        )}
      </div>

      {/* 4. Staff Payroll Table */}
      {loading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#002147] mb-2" />
          <span className="text-xs text-slate-500">Loading Payroll Records...</span>
        </div>
      ) : salaries.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">No Salary Records Found</h3>
          <p className="text-xs text-slate-500">
            Click &ldquo;Generate from Attendance&rdquo; to auto-calculate salaries for all employees from their logged attendance.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-wider bg-slate-50/60">
                  <th className="py-3 px-4">Staff / Role</th>
                  <th className="py-3 px-4">Pay Period &amp; Attendance</th>
                  <th className="py-3 px-4">Base Salary</th>
                  <th className="py-3 px-4">Deductions</th>
                  <th className="py-3 px-4">Net Salary</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {salaries.map((s) => {
                  const att = s.attendanceSummary;
                  const hasAtt = att && (att.daysInMonth || 0) > 0;
                  return (
                    <tr key={s._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{s.staffName}</div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                            {s.role}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {s.country}
                          </span>
                        </div>
                        {s.referenceNo && (
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                            Ref: {s.referenceNo}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">
                          {s.month} {s.year}
                        </div>
                        {hasAtt ? (
                          <div className="mt-1 space-y-0.5">
                            <span className="inline-block px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-semibold">
                              {att.payableDays}/{att.daysInMonth} payable days ({att.totalHours || 0}h)
                            </span>
                            <div className="text-[10px] text-slate-500">
                              {att.presentDays || 0}P · {att.lateDays || 0}L · {att.halfDays || 0}HD ·{" "}
                              {att.leaveDays || 0}LV · {att.absentDays || 0}AB
                            </div>
                            {((att.paidLeaveAllowance || 0) > 0 || (att.paidLeaveUsed || 0) > 0) && (
                              <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-medium">
                                Paid Leave: {att.paidLeaveUsed || 0}/{att.paidLeaveAllowance || 0}/mo
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="text-[10px] text-slate-400">{s.paymentMode}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        ₹{s.baseSalary?.toLocaleString()}
                      </td>
                      <td className="py-3 px-4">
                        {s.deductions > 0 ? (
                          <span className="font-semibold text-rose-600">
                            -₹{s.deductions.toLocaleString()}
                          </span>
                        ) : (
                          <span className="text-slate-400">₹0</span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-extrabold text-slate-900 text-sm">
                        ₹{s.netSalary?.toLocaleString()}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-col items-start gap-1">
                          <span
                            className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              s.status === "Paid"
                                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                : s.status === "Processing"
                                ? "bg-blue-50 text-blue-800 border border-blue-200"
                                : "bg-amber-50 text-amber-800 border border-amber-200"
                            }`}
                          >
                            {s.status === "Paid" ? (
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Clock className="w-3 h-3 text-amber-600" />
                            )}
                            <span>{s.status}</span>
                          </span>

                          {s.status !== "Paid" && (
                            <button
                              type="button"
                              onClick={() => handleQuickStatusChange(s, "Paid")}
                              className="text-[10px] text-blue-700 hover:underline font-bold cursor-pointer"
                            >
                              Mark Paid
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditModal(s)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200 rounded-lg text-xs font-bold transition-all cursor-pointer"
                          title="Edit Salary, Deductions & Payment Details"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPayslip(s);
                            setPayslipModalOpen(true);
                          }}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-[#002147] text-slate-700 hover:text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
                          title="Print Salary Slip"
                        >
                          Payslip
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(s._id)}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. Modal: Generate Attendance-Based Payroll (Preview & Editable Before Save) */}
      {syncModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full overflow-hidden border border-slate-200 max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CalendarCheck className="w-4 h-4 text-emerald-600" />
                  <span>Generate Payroll from Employee Attendance</span>
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Review attendance-adjusted salaries for all registered staff, edit any values inline, export CSV, or save directly to Payroll.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSyncModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Generator Controls */}
            <div className="px-5 py-3 border-b border-slate-100 bg-white flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  value={syncMonth}
                  onChange={(e) => {
                    const nextM = e.target.value;
                    setSyncMonth(nextM);
                    loadAttendancePreview(nextM, syncYear, syncMode);
                  }}
                  className="px-3 py-1.5 border border-slate-200 rounded-xl bg-slate-50 font-semibold text-slate-900"
                >
                  {MONTH_NAMES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  value={syncYear}
                  onChange={(e) => {
                    const nextY = Number(e.target.value) || 2026;
                    setSyncYear(nextY);
                    loadAttendancePreview(syncMonth, nextY, syncMode);
                  }}
                  className="w-24 px-3 py-1.5 border border-slate-200 rounded-xl bg-slate-50 font-semibold text-slate-900"
                />

                <select
                  value={syncMode}
                  onChange={(e) => {
                    const nextMode = e.target.value as PayrollCalculationMode;
                    setSyncMode(nextMode);
                    loadAttendancePreview(syncMonth, syncYear, nextMode);
                  }}
                  className="px-3 py-1.5 border border-slate-200 rounded-xl bg-slate-50 font-semibold text-slate-900"
                >
                  <option value="pro_rata">Pro-Rata (Payable Attendance Days)</option>
                  <option value="absence_deduction">Deduct Only Absent &amp; Half-Days</option>
                </select>

                <button
                  type="button"
                  onClick={() => loadAttendancePreview(syncMonth, syncYear, syncMode)}
                  className="p-2 border border-slate-200 rounded-xl hover:bg-slate-100 cursor-pointer"
                  title="Recalculate from latest attendance"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncLoading ? "animate-spin" : ""}`} />
                </button>
              </div>

              <button
                type="button"
                disabled={syncRows.length === 0}
                onClick={() =>
                  downloadSalaryCsv(
                    `attendance-salary-preview-${syncMonth.toLowerCase()}-${syncYear}.csv`,
                    [
                      "Employee",
                      "Role",
                      "Country",
                      "Month",
                      "Year",
                      "Present",
                      "Late",
                      "Half-Day",
                      "Leave",
                      "Absent",
                      "Holiday",
                      "Payable Days",
                      "Days in Month",
                      "Hours",
                      "Base Salary",
                      "Deductions",
                      "Net Payable Salary",
                    ],
                    syncRows.map((r) => [
                      r.staffName,
                      r.role,
                      r.country,
                      syncMonth,
                      syncYear,
                      r.attendanceSummary.presentDays || 0,
                      r.attendanceSummary.lateDays || 0,
                      r.attendanceSummary.halfDays || 0,
                      r.attendanceSummary.leaveDays || 0,
                      r.attendanceSummary.absentDays || 0,
                      r.attendanceSummary.holidayDays || 0,
                      r.attendanceSummary.payableDays || 0,
                      r.attendanceSummary.daysInMonth || 0,
                      r.attendanceSummary.totalHours || 0,
                      r.baseSalary,
                      r.deductions,
                      r.netSalary,
                    ])
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white font-semibold cursor-pointer disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Preview CSV</span>
              </button>
            </div>

            {/* Preview Table */}
            <div className="overflow-auto flex-1">
              {syncLoading ? (
                <div className="py-16 text-center text-xs text-slate-500">
                  <Loader2 className="w-7 h-7 animate-spin mx-auto text-[#002147] mb-2" />
                  <span>Calculating employee attendance &amp; salaries...</span>
                </div>
              ) : syncRows.length === 0 ? (
                <div className="py-14 text-center text-xs text-slate-500">
                  No active employees found in Staff &amp; Permissions.
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 text-[11px] font-bold text-slate-500 uppercase">
                    <tr>
                      <th className="py-2.5 px-3">Employee</th>
                      <th className="py-2.5 px-3">Attendance ({syncMonth})</th>
                      <th className="py-2.5 px-3">Base (₹)</th>
                      <th className="py-2.5 px-3">Deductions (₹)</th>
                      <th className="py-2.5 px-3">Net Payable (₹)</th>
                      <th className="py-2.5 px-3">Existing</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {syncRows.map((row, idx) => {
                      const att = row.attendanceSummary;
                      const isPaidLocked = row.existingStatus === "Paid";
                      return (
                        <tr key={row.employeeId} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-3">
                            <div className="font-bold text-slate-900">{row.staffName}</div>
                            <div className="text-[10.5px] text-slate-500">
                              {row.role} • {row.country}
                            </div>
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-indigo-700">
                              {att.payableDays}/{att.daysInMonth} days ({att.totalHours}h)
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {att.presentDays}P · {att.lateDays}L · {att.halfDays}HD ·{" "}
                              {att.leaveDays}LV · {att.absentDays}AB · {att.holidayDays}H
                            </div>
                            {((att.paidLeaveAllowance || 0) > 0 || (att.paidLeaveUsed || 0) > 0) && (
                              <div className="text-[10px] font-medium text-emerald-700 mt-0.5">
                                Paid Leave: {att.paidLeaveUsed || 0}/{att.paidLeaveAllowance || 0} covered
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            <input
                              type="number"
                              min={0}
                              disabled={isPaidLocked}
                              value={row.baseSalary}
                              onChange={(e) =>
                                updateSyncRow(idx, { baseSalary: Number(e.target.value) || 0 })
                              }
                              className="w-24 px-2 py-1 border border-slate-200 rounded-lg bg-slate-50 font-semibold disabled:opacity-50"
                            />
                          </td>
                          <td className="py-2.5 px-3">
                            <input
                              type="number"
                              min={0}
                              disabled={isPaidLocked}
                              value={row.deductions}
                              onChange={(e) =>
                                updateSyncRow(idx, { deductions: Number(e.target.value) || 0 })
                              }
                              className="w-24 px-2 py-1 border border-rose-200 rounded-lg bg-rose-50/40 text-rose-700 font-semibold disabled:opacity-50"
                            />
                          </td>
                          <td className="py-2.5 px-3 font-extrabold text-slate-900 text-sm">
                            ₹{row.netSalary.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3">
                            {row.existingStatus ? (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                  isPaidLocked
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : "bg-amber-50 text-amber-700 border-amber-200"
                                }`}
                              >
                                {isPaidLocked ? "Paid (Skipped)" : `${row.existingStatus} (Updates)`}
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">
                                New
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 shrink-0 text-xs">
              <div className="font-semibold text-slate-600">
                Total Net Payroll:{" "}
                <span className="text-slate-900 font-extrabold">
                  ₹{syncRows.reduce((s, r) => s + (r.netSalary || 0), 0).toLocaleString()}
                </span>{" "}
                ({syncRows.length} employees)
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSyncModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={syncSaving || syncLoading || syncRows.length === 0}
                  onClick={handleSaveSyncedPayroll}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {syncSaving ? "Generating Payroll..." : `Save ${syncMonth} ${syncYear} Payroll`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. Modal: Add / Edit Staff Salary Record */}
      {formModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <Users className="w-4 h-4 text-[#002147]" />
                <span>
                  {editingSalary
                    ? `Edit Salary: ${editingSalary.staffName}`
                    : "Create Staff Salary Disbursement Record"}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setFormModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSaveForm}
              className="p-6 space-y-4 text-xs font-sans overflow-y-auto flex-1"
            >
              {!editingSalary && (
                <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200/90 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-amber-950">
                      Select Registered Employee (Auto-fill):
                    </span>
                    <Link
                      href="/admin/employees"
                      target="_blank"
                      className="text-[10px] text-blue-700 hover:underline font-bold"
                    >
                      Manage Staff &rarr;
                    </Link>
                  </div>
                  <select
                    value={selectedEmpId}
                    onChange={(e) => handleSelectEmployee(e.target.value)}
                    className="w-full px-3 py-2 border border-amber-300 rounded-xl bg-white text-slate-900 font-bold"
                  >
                    <option value="">-- Choose Employee to Auto-fill (or enter below) --</option>
                    {registeredEmployees.map((emp) => (
                      <option key={emp._id} value={emp._id}>
                        {emp.name} • {emp.designation} ({emp.assignedCountry}) — Base: ₹
                        {(emp.baseSalary || 0).toLocaleString()}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {editingSalary?.attendanceSummary &&
                (editingSalary.attendanceSummary.daysInMonth || 0) > 0 && (
                  <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 text-[11px] text-indigo-900">
                    <strong className="block mb-0.5">
                      Linked Attendance ({editingSalary.attendanceSummary.monthKey}):
                    </strong>
                    <span>
                      Payable Days: {editingSalary.attendanceSummary.payableDays}/
                      {editingSalary.attendanceSummary.daysInMonth} •{" "}
                      {editingSalary.attendanceSummary.presentDays || 0}P,{" "}
                      {editingSalary.attendanceSummary.lateDays || 0}L,{" "}
                      {editingSalary.attendanceSummary.halfDays || 0}HD,{" "}
                      {editingSalary.attendanceSummary.leaveDays || 0}LV,{" "}
                      {editingSalary.attendanceSummary.absentDays || 0}AB •{" "}
                      {editingSalary.attendanceSummary.totalHours || 0} hrs
                    </span>
                  </div>
                )}

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Staff / Coordinator Name:</label>
                  <input
                    type="text"
                    required
                    value={formStaffName}
                    onChange={(e) => setFormStaffName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Role / Designation:</label>
                  <input
                    type="text"
                    required
                    list="salary-role-options"
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                  />
                  <datalist id="salary-role-options">
                    <option value="Local Coordinator" />
                    <option value="Hostel Warden" />
                    <option value="University Liaison" />
                    <option value="Senior Counselor" />
                    <option value="Admission Officer" />
                    <option value="Faculty / FMGE Mentor" />
                    <option value="Consultant / Staff" />
                  </datalist>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Country:</label>
                  <select
                    value={formCountry}
                    onChange={(e) => setFormCountry(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                  >
                    {Array.from(new Set(["India", ...activeCountries, formCountry])).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">University / Campus:</label>
                  <input
                    type="text"
                    required
                    value={formUniversity}
                    onChange={(e) => setFormUniversity(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Month:</label>
                  <select
                    value={formMonth}
                    onChange={(e) => setFormMonth(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                  >
                    {MONTH_NAMES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Year:</label>
                  <input
                    type="number"
                    required
                    value={formYear}
                    onChange={(e) => setFormYear(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Base Salary (₹):</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formBaseSalary}
                    onChange={(e) => {
                      setFormBaseSalary(Number(e.target.value));
                      setFormNetOverride("");
                    }}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Deductions (₹):</label>
                  <input
                    type="number"
                    min={0}
                    value={formDeductions}
                    onChange={(e) => {
                      setFormDeductions(Number(e.target.value));
                      setFormNetOverride("");
                    }}
                    className="w-full px-3 py-2 border border-rose-200 rounded-xl bg-rose-50/40 text-rose-700 font-bold"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <span className="font-bold text-slate-800 block">
                    Net Payable Salary (₹)
                  </span>
                  <span className="text-[10px] text-slate-500">
                    Auto: Base − Deductions = ₹
                    {Math.max(
                      0,
                      (Number(formBaseSalary) || 0) - (Number(formDeductions) || 0)
                    ).toLocaleString()}
                  </span>
                </div>
                <input
                  type="number"
                  min={0}
                  value={formNetOverride !== "" ? formNetOverride : computedFormNet}
                  onChange={(e) => setFormNetOverride(e.target.value)}
                  className="w-36 px-3 py-2 border border-slate-300 rounded-xl bg-white text-slate-900 font-extrabold text-right"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Status:</label>
                  <select
                    value={formStatus}
                    onChange={(e) =>
                      setFormStatus(e.target.value as "Paid" | "Pending" | "Processing")
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Payment Mode:</label>
                  <select
                    value={formPaymentMode}
                    onChange={(e) => setFormPaymentMode(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                  >
                    <option value="Bank Transfer (NEFT/IMPS)">Bank Transfer (NEFT/IMPS)</option>
                    <option value="UPI">UPI</option>
                    <option value="Cash Voucher">Cash Voucher</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Payment Date:</label>
                  <input
                    type="date"
                    value={formPaymentDate}
                    onChange={(e) => setFormPaymentDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Reference / UTR:</label>
                  <input
                    type="text"
                    value={formRefNo}
                    onChange={(e) => setFormRefNo(e.target.value)}
                    placeholder="e.g. NEFT-UZB-910284"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">UPI ID:</label>
                  <input
                    type="text"
                    value={formUpiId}
                    onChange={(e) => setFormUpiId(e.target.value)}
                    placeholder="staff@okaxis"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Payroll Notes:</label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Optional remarks or breakdown..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setFormModalOpen(false)}
                  className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-xl font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-[#002147] hover:bg-[#0c396d] text-white rounded-xl font-bold shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {submitting
                    ? "Saving..."
                    : editingSalary
                    ? "Update Salary Record"
                    : "Save Salary Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. Modal: Printable Salary Slip */}
      {payslipModalOpen && selectedPayslip && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <style jsx global>{`
            @media print {
              body * {
                visibility: hidden !important;
              }
              #rare-payslip-print-area,
              #rare-payslip-print-area * {
                visibility: visible !important;
              }
              #rare-payslip-print-area {
                position: fixed !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                margin: 0 !important;
                padding: 24px !important;
                background: #ffffff !important;
                box-shadow: none !important;
                border: none !important;
              }
            }
          `}</style>
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 max-h-[92vh] flex flex-col">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0 print:hidden">
              <span className="text-xs font-semibold text-slate-700">
                Official Staff Payslip Preview
              </span>
              <button
                type="button"
                onClick={() => setPayslipModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 bg-slate-100/60 p-4 sm:p-6">
              <div
                id="rare-payslip-print-area"
                className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 space-y-5 text-xs shadow-2xs"
              >
                {/* Company Header with Uploaded Rare Logo */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-[#002147] pb-4">
                  <div className="flex items-start gap-3.5">
                    <div className="shrink-0 bg-white p-1.5 rounded-lg border border-slate-200/80">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={companyBranding.logoPath || "/uploads/invoices/1796110001033-main-logo-Copy.webp"}
                        alt={companyBranding.companyName}
                        className="h-11 w-auto max-w-[150px] object-contain"
                      />
                    </div>
                    <div className="space-y-0.5">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
                        {companyBranding.companyName}
                      </h3>
                      <p className="text-[11px] text-slate-500 leading-snug max-w-xs">
                        {companyBranding.address}
                        {companyBranding.city ? `, ${companyBranding.city}` : ""}
                        {companyBranding.state ? `, ${companyBranding.state}` : ""}
                        {companyBranding.pincode ? ` - ${companyBranding.pincode}` : ""}
                      </p>
                      <p className="text-[10.5px] text-slate-500">
                        {companyBranding.phone ? `Tel: ${companyBranding.phone}` : ""}
                        {companyBranding.email ? ` • ${companyBranding.email}` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right space-y-1.5 shrink-0">
                    <div className="inline-block px-3 py-1 rounded-md bg-[#002147] text-white text-[10px] font-bold uppercase tracking-wider">
                      Monthly Salary Slip
                    </div>
                    <p className="text-xs font-bold text-slate-900">
                      {selectedPayslip.month.toUpperCase()} {selectedPayslip.year}
                    </p>
                    <div className="flex sm:justify-end items-center gap-2 text-[10.5px]">
                      <span className="font-mono text-slate-500">
                        Slip #{selectedPayslip._id.slice(-6).toUpperCase()}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          selectedPayslip.status === "Paid"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : selectedPayslip.status === "Processing"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        {selectedPayslip.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Employee & Disbursement Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-3.5 space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Employee Details
                    </p>
                    <div className="grid grid-cols-[95px_1fr] gap-y-1 text-[11px]">
                      <span className="text-slate-500">Name:</span>
                      <span className="font-semibold text-slate-900">{selectedPayslip.staffName}</span>
                      <span className="text-slate-500">Designation:</span>
                      <span className="font-medium text-slate-800">{selectedPayslip.role}</span>
                      <span className="text-slate-500">Posting:</span>
                      <span className="font-medium text-slate-800">
                        {selectedPayslip.university} ({selectedPayslip.country})
                      </span>
                      {(selectedPayslip.email || selectedPayslip.phone) && (
                        <>
                          <span className="text-slate-500">Contact:</span>
                          <span className="text-slate-700 truncate">
                            {selectedPayslip.phone || selectedPayslip.email}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-3.5 space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Payment &amp; Bank Details
                    </p>
                    <div className="grid grid-cols-[95px_1fr] gap-y-1 text-[11px]">
                      <span className="text-slate-500">Pay Date:</span>
                      <span className="font-semibold text-slate-900">
                        {selectedPayslip.paymentDate || "Scheduled / Pending"}
                      </span>
                      <span className="text-slate-500">Pay Mode:</span>
                      <span className="font-medium text-slate-800">
                        {selectedPayslip.paymentMode}
                      </span>
                      <span className="text-slate-500">UTR / Ref:</span>
                      <span className="font-mono text-slate-800">
                        {selectedPayslip.referenceNo || "Pending"}
                      </span>
                      {(selectedPayslip.bankDetails?.bankName || selectedPayslip.bankDetails?.upiId) && (
                        <>
                          <span className="text-slate-500">Account / UPI:</span>
                          <span className="font-mono text-slate-700 truncate">
                            {selectedPayslip.bankDetails?.accountNumber
                              ? `${selectedPayslip.bankDetails.bankName || "Bank"} ••••${selectedPayslip.bankDetails.accountNumber.slice(-4)}`
                              : selectedPayslip.bankDetails?.upiId}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Attendance Summary Bar */}
                {selectedPayslip.attendanceSummary &&
                  (selectedPayslip.attendanceSummary.daysInMonth || 0) > 0 && (
                    <div className="px-3.5 py-2.5 rounded-lg bg-indigo-50/60 border border-indigo-200/80 text-[11px] text-indigo-950 flex flex-wrap items-center justify-between gap-2">
                      <span>
                        <strong>Attendance Summary:</strong>{" "}
                        {selectedPayslip.attendanceSummary.payableDays}/
                        {selectedPayslip.attendanceSummary.daysInMonth} payable days (
                        {selectedPayslip.attendanceSummary.totalHours || 0} hrs)
                      </span>
                      <span className="font-medium text-indigo-800">
                        {selectedPayslip.attendanceSummary.presentDays || 0}P ·{" "}
                        {selectedPayslip.attendanceSummary.lateDays || 0}L ·{" "}
                        {selectedPayslip.attendanceSummary.halfDays || 0}HD ·{" "}
                        {selectedPayslip.attendanceSummary.leaveDays || 0}LV ·{" "}
                        {selectedPayslip.attendanceSummary.absentDays || 0}AB
                      </span>
                    </div>
                  )}

                {/* Salary Breakdown Table */}
                <div className="rounded-lg border border-slate-200 overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="py-2.5 px-4">Earnings &amp; Deductions Description</th>
                        <th className="py-2.5 px-4 text-right">Amount (INR)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="py-2.5 px-4 font-medium text-slate-800">
                          Monthly Base Salary ({selectedPayslip.month} {selectedPayslip.year})
                        </td>
                        <td className="py-2.5 px-4 text-right font-semibold text-slate-900 tabular-nums">
                          ₹{(selectedPayslip.baseSalary || 0).toLocaleString("en-IN")}
                        </td>
                      </tr>
                      {selectedPayslip.deductions > 0 && (
                        <tr>
                          <td className="py-2.5 px-4 font-medium text-rose-700">
                            Attendance / Other Deductions
                          </td>
                          <td className="py-2.5 px-4 text-right font-semibold text-rose-700 tabular-nums">
                            -₹{selectedPayslip.deductions.toLocaleString("en-IN")}
                          </td>
                        </tr>
                      )}
                      <tr className="bg-[#002147]/5 border-t-2 border-slate-200">
                        <td className="py-3 px-4 font-bold text-slate-900 text-sm">
                          Net Payable / Disbursed Salary
                        </td>
                        <td className="py-3 px-4 text-right font-extrabold text-[#002147] text-base tabular-nums">
                          ₹{(selectedPayslip.netSalary || 0).toLocaleString("en-IN")}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {selectedPayslip.notes && (
                  <div className="px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600">
                    <span className="font-semibold text-slate-800">Remarks:</span>{" "}
                    {selectedPayslip.notes}
                  </div>
                )}

                {/* Authorized Signatory Footer */}
                <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="text-[10px] text-slate-400 space-y-0.5 max-w-xs">
                    <p className="font-medium text-slate-500">
                      System-generated salary statement • {companyBranding.companyName}
                    </p>
                    <p>
                      {companyBranding.gstin ? `GSTIN: ${companyBranding.gstin} • ` : ""}
                      {companyBranding.website}
                    </p>
                  </div>

                  <div className="text-left sm:text-right shrink-0">
                    {companyBranding.signaturePath && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={companyBranding.signaturePath}
                        alt="Authorized Signatory"
                        className="h-9 w-auto object-contain sm:ml-auto mb-1"
                      />
                    )}
                    <p className="text-[11px] font-bold text-slate-900">
                      {companyBranding.signatoryName}
                    </p>
                    <p className="text-[10px] text-slate-500">{companyBranding.signatoryTitle}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 shrink-0 print:hidden">
              <button
                type="button"
                onClick={() => setPayslipModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 text-xs font-medium cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 bg-[#002147] hover:bg-[#0c396d] text-white rounded-lg font-semibold text-xs flex items-center space-x-1.5 cursor-pointer shadow-xs"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Payslip</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
