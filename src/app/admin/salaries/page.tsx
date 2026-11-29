"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDestinations } from "@/hooks/useDestinations";
import {
  Users,
  DollarSign,
  Building2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  Search,
  Filter,
  Printer,
  Trash2,
  Edit2,
  Download,
  Loader2,
  X,
  CreditCard,
  Phone,
  Mail,
  Calendar,
  ArrowRight,
} from "lucide-react";

interface SalaryRecord {
  _id: string;
  staffName: string;
  role: string;
  country: string;
  university: string;
  month: string;
  year: number;
  baseSalary: number;
  commission: number;
  deductions: number;
  netSalary: number;
  currency: string;
  status: "Paid" | "Pending" | "Processing";
  paymentDate?: string;
  paymentMode: string;
  referenceNo?: string;
  phone?: string;
  email?: string;
  bankDetails?: {
    bankName: string;
    accountNumber: string;
    ifscOrSwift: string;
  };
  notes?: string;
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

  const [metrics, setMetrics] = useState({
    totalStaff: 0,
    totalPayroll: 0,
    totalPaid: 0,
    totalPending: 0,
  });

  const [salaries, setSalaries] = useState<SalaryRecord[]>([]);
  const [registeredEmployees, setRegisteredEmployees] = useState<any[]>([]);
  const [selectedEmpId, setSelectedEmpId] = useState("");

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [payslipModalOpen, setPayslipModalOpen] = useState(false);
  const [selectedPayslip, setSelectedPayslip] = useState<SalaryRecord | null>(null);

  // Form states for new salary
  const [formStaffName, setFormStaffName] = useState("");
  const [formRole, setFormRole] = useState("Local Coordinator");
  const [formCountry, setFormCountry] = useState("Uzbekistan");
  const [formUniversity, setFormUniversity] = useState("Samarkand State Medical University");
  const [formMonth, setFormMonth] = useState("November");
  const [formYear, setFormYear] = useState(2026);
  const [formBaseSalary, setFormBaseSalary] = useState(60000);
  const [formCommission, setFormCommission] = useState(15000);
  const [formDeductions, setFormDeductions] = useState(0);
  const [formStatus, setFormStatus] = useState<"Paid" | "Pending" | "Processing">("Pending");
  const [formPaymentMode, setFormPaymentMode] = useState("Bank Transfer (NEFT/IMPS)");
  const [formRefNo, setFormRefNo] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formBankName, setFormBankName] = useState("HDFC Bank / Kapitalbank");
  const [formAccountNo, setFormAccountNo] = useState("389201928374");
  const [formIfsc, setFormIfsc] = useState("HDFC0001234");
  const [formNotes, setFormNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/employees")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.employees)) {
          setRegisteredEmployees(data.employees);
          if (initialEmpId) {
            const matched = data.employees.find((e: any) => e._id === initialEmpId);
            if (matched) {
              setSelectedEmpId(matched._id);
              setFormStaffName(matched.name);
              setFormRole(matched.designation || "Local Coordinator");
              setFormCountry(matched.assignedCountry || "Uzbekistan");
              setFormUniversity(matched.assignedUniversity || "Samarkand State Medical University");
              setFormBaseSalary(matched.baseSalary || 50000);
              setFormCommission(matched.commissionRate || 0);
              setFormPhone(matched.phone || "");
              if (matched.bankDetails?.bankName) setFormBankName(matched.bankDetails.bankName);
              if (matched.bankDetails?.accountNumber) setFormAccountNo(matched.bankDetails.accountNumber);
              if (matched.bankDetails?.ifscOrSwift) setFormIfsc(matched.bankDetails.ifscOrSwift);
            }
          }
        }
      })
      .catch(() => {});
  }, [initialEmpId]);

  const handleSelectEmployee = (empId: string) => {
    setSelectedEmpId(empId);
    if (!empId) return;
    const emp = registeredEmployees.find((e) => e._id === empId);
    if (!emp) return;
    setFormStaffName(emp.name);
    setFormRole(emp.designation || "Local Coordinator");
    setFormCountry(emp.assignedCountry || "Uzbekistan");
    setFormUniversity(emp.assignedUniversity || "Samarkand State Medical University");
    setFormBaseSalary(emp.baseSalary || 50000);
    setFormCommission(emp.commissionRate || 0);
    setFormPhone(emp.phone || "");
    if (emp.bankDetails?.bankName) setFormBankName(emp.bankDetails.bankName);
    if (emp.bankDetails?.accountNumber) setFormAccountNo(emp.bankDetails.accountNumber);
    if (emp.bankDetails?.ifscOrSwift) setFormIfsc(emp.bankDetails.ifscOrSwift);
  };

  const loadSalaries = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCountry !== "All") params.append("country", selectedCountry);
      if (selectedUniversity !== "All") params.append("university", selectedUniversity);
      if (selectedMonth !== "All") params.append("month", selectedMonth);
      if (selectedStatus !== "All") params.append("status", selectedStatus);
      if (search) params.append("search", search);

      const res = await fetch(`/api/admin/salaries?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setMetrics(data.metrics);
        setSalaries(data.salaries || []);
      }
    } catch {
      // Ignored
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSalaries();
  }, [selectedCountry, selectedUniversity, selectedMonth, selectedStatus]);

  const handleCountryFilter = (c: string) => {
    setSelectedCountry(c);
    setSelectedUniversity("All");
  };

  const handleCreateSalary = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/salaries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: selectedEmpId || undefined,
          staffName: formStaffName,
          role: formRole,
          country: formCountry,
          university: formUniversity,
          month: formMonth,
          year: formYear,
          baseSalary: formBaseSalary,
          commission: formCommission,
          deductions: formDeductions,
          currency: "INR",
          status: formStatus,
          paymentMode: formPaymentMode,
          referenceNo: formRefNo,
          phone: formPhone,
          bankDetails: {
            bankName: formBankName,
            accountNumber: formAccountNo,
            ifscOrSwift: formIfsc,
          },
          notes: formNotes,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setAddModalOpen(false);
        setFormStaffName("");
        setFormRefNo("");
        setFormNotes("");
        await loadSalaries();
      } else {
        alert(data.error || "Failed to create salary record");
      }
    } catch {
      alert("Error saving salary record");
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (record: SalaryRecord, newStatus: "Paid" | "Pending" | "Processing") => {
    let refNo = record.referenceNo;
    if (newStatus === "Paid" && !refNo) {
      refNo = `NEFT-DISB-${Date.now()}`;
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
      alert("Error updating salary status");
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
      alert("Error deleting record");
    }
  };

  const MONTHS = [
    "All",
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const availableUnis =
    selectedCountry === "All"
      ? ["All", ...Object.values(universitiesByCountry).flat()]
      : ["All", ...(universitiesByCountry[selectedCountry] || [])];

  return (
    <div className="space-y-6">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            Global Payroll &amp; Coordinator Disbursements
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-1 flex items-center space-x-2.5">
            <Users className="w-6 h-6 text-[#002147]" />
            <span>Staff &amp; Coordinator Salary Management</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-normal mt-0.5">
            Manage monthly salaries, on-ground coordinator stipends, hostel warden payrolls, and student enrollment commissions.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <Link
            href="/admin/employees"
            className="inline-flex items-center space-x-2 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all"
          >
            <Users className="w-4 h-4 text-[#002147]" />
            <span>Employee Profiles &amp; Fee Terms</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              setSelectedEmpId("");
              setAddModalOpen(true);
            }}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#ffdf00]" />
            <span>Add Payroll Record</span>
          </button>
        </div>
      </div>

      {/* 2. Payroll Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Monthly Payroll */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Total Monthly Payroll</span>
            <DollarSign className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2">
            ₹{metrics.totalPayroll?.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Across {metrics.totalStaff} staff &amp; coordinators
          </div>
        </div>

        {/* Total Paid Out */}
        <div className="bg-white p-5 rounded-2xl border border-emerald-200 bg-emerald-50/20 shadow-xs">
          <div className="flex items-center justify-between text-emerald-800">
            <span className="text-xs font-bold uppercase tracking-wider">Disbursed / Paid</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-700 mt-2">
            ₹{metrics.totalPaid?.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-600 mt-1">
            Transferred via Bank / UPI
          </div>
        </div>

        {/* Pending Disbursements */}
        <div className="bg-white p-5 rounded-2xl border border-amber-200 bg-amber-50/20 shadow-xs">
          <div className="flex items-center justify-between text-amber-900">
            <span className="text-xs font-bold uppercase tracking-wider">Pending Payouts</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-amber-700 mt-2">
            ₹{metrics.totalPending?.toLocaleString()}
          </div>
          <div className="text-[11px] text-amber-700 mt-1">
            Awaiting executive approval
          </div>
        </div>

        {/* Active Countries */}
        <div className="bg-white p-5 rounded-2xl border border-blue-200 bg-blue-50/20 shadow-xs">
          <div className="flex items-center justify-between text-blue-900">
            <span className="text-xs font-bold uppercase tracking-wider">Active Locations</span>
            <Building2 className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-blue-700 mt-2">
            {activeCountries.length} {activeCountries.length === 1 ? "Country" : "Countries"}
          </div>
          <div className="text-[11px] text-blue-600 mt-1">
            {activeCountries.join(", ")} • On-ground 24/7 support
          </div>
        </div>
      </div>

      {/* 3. Filter Controls Bar */}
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
      </div>

      {/* 4. Staff Payroll Table */}
      {loading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#002147] mb-2" />
          <span className="text-xs text-slate-500">Loading Payroll Records...</span>
        </div>
      ) : salaries.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-2">
          <AlertCircle className="w-8 h-8 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">No Salary Records Found</h3>
          <p className="text-xs text-slate-500">Click &ldquo;Add Payroll Record&rdquo; above to record a new staff disbursement.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-wider bg-slate-50/60">
                  <th className="py-3 px-4">Staff / Coordinator</th>
                  <th className="py-3 px-4">Country &amp; University</th>
                  <th className="py-3 px-4">Pay Period</th>
                  <th className="py-3 px-4">Base Salary</th>
                  <th className="py-3 px-4">Incentives</th>
                  <th className="py-3 px-4">Net Salary</th>
                  <th className="py-3 px-4">Payment Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {salaries.map((s) => (
                  <tr key={s._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{s.staffName}</div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {s.role}
                      </span>
                      {s.referenceNo && (
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                          Ref: {s.referenceNo}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{s.university}</div>
                      <div className="text-[10px] text-slate-500">{s.country}</div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">{s.month} {s.year}</div>
                      <div className="text-[10px] text-slate-500">{s.paymentMode}</div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      ₹{s.baseSalary?.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-semibold text-emerald-700">
                      +₹{s.commission?.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-extrabold text-slate-900 text-sm">
                      ₹{s.netSalary?.toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-1.5">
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
                        onClick={() => {
                          setSelectedPayslip(s);
                          setPayslipModalOpen(true);
                        }}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-[#002147] hover:text-white text-slate-700 rounded-lg text-xs font-bold transition-all cursor-pointer"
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
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. Modal: Add New Staff Salary Record */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <Users className="w-4 h-4 text-[#002147]" />
                <span>Create Staff Salary Disbursement Record</span>
              </h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSalary} className="p-6 space-y-4 text-xs font-sans overflow-y-auto flex-1">
              {/* Optional Registered Employee Quick Select */}
              <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200/90 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-amber-950">Select Registered Employee (Auto-fill Fee Terms):</span>
                  <Link
                    href="/admin/employees"
                    target="_blank"
                    className="text-[10px] text-blue-700 hover:underline flex items-center gap-1 font-bold"
                  >
                    <span>Manage Staff &rarr;</span>
                  </Link>
                </div>
                <select
                  value={selectedEmpId}
                  onChange={(e) => handleSelectEmployee(e.target.value)}
                  className="w-full px-3 py-2 border border-amber-300 rounded-xl bg-white text-slate-900 font-bold"
                >
                  <option value="">-- Choose Employee to Auto-fill Fee Terms (or type below) --</option>
                  {registeredEmployees.map((emp) => (
                    <option key={emp._id} value={emp._id}>
                      {emp.name} • {emp.designation} ({emp.assignedUniversity || emp.assignedCountry}) — Base: ₹{(emp.baseSalary || 0).toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Staff / Coordinator Name:</label>
                  <input
                    type="text"
                    required
                    value={formStaffName}
                    onChange={(e) => setFormStaffName(e.target.value)}
                    placeholder="e.g. Dr. Farrukhbek Usmanov"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Role / Designation:</label>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-semibold"
                  >
                    <option value="Local Coordinator">Local Coordinator</option>
                    <option value="Hostel Warden">Hostel Warden</option>
                    <option value="University Liaison">University Liaison</option>
                    <option value="Senior Counselor">Senior Counselor</option>
                    <option value="Admission Officer">Admission Officer</option>
                    <option value="Faculty / FMGE Mentor">Faculty / FMGE Mentor</option>
                  </select>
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
                    {activeCountries.map((c) => (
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
                    placeholder="e.g. Samarkand State Medical University"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Month:</label>
                  <select
                    value={formMonth}
                    onChange={(e) => setFormMonth(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900"
                  >
                    {MONTHS.filter((m) => m !== "All").map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Base Salary (₹):</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formBaseSalary}
                    onChange={(e) => setFormBaseSalary(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Incentive / Bonus (₹):</label>
                  <input
                    type="number"
                    min={0}
                    value={formCommission}
                    onChange={(e) => setFormCommission(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Payment Status:</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as "Paid" | "Pending" | "Processing")}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Payment Method:</label>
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
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Disbursement Reference / UTR:</label>
                <input
                  type="text"
                  value={formRefNo}
                  onChange={(e) => setFormRefNo(e.target.value)}
                  placeholder="e.g. NEFT-UZB-9102847192"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-xl font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-[#002147] hover:bg-[#0c396d] text-white rounded-xl font-bold shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {submitting ? "Saving..." : "Save Salary Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Modal: Printable Salary Slip */}
      {payslipModalOpen && selectedPayslip && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Official Staff Payslip Preview</span>
              <button
                type="button"
                onClick={() => setPayslipModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs font-sans">
              <div className="text-center border-b border-slate-200 pb-3">
                <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
                  RARE EDUCATION OVERSEAS ADMISSIONS
                </h3>
                <p className="text-[10px] text-slate-500">
                  Global Coordinator &amp; Staff Payroll Directorate
                </p>
                <div className="mt-2 inline-block px-3 py-1 rounded-full bg-blue-50 text-blue-900 text-[11px] font-bold border border-blue-200">
                  MONTHLY SALARY SLIP — {selectedPayslip.month.toUpperCase()} {selectedPayslip.year}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-400 block">Employee Name:</span>
                  <span className="font-bold text-slate-900">{selectedPayslip.staffName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Role / Position:</span>
                  <span className="font-bold text-slate-900">{selectedPayslip.role}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Assigned Country:</span>
                  <span className="font-semibold text-slate-900">{selectedPayslip.country}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Campus / Branch:</span>
                  <span className="font-semibold text-slate-900">{selectedPayslip.university}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Disbursement Mode:</span>
                  <span className="font-semibold text-slate-900">{selectedPayslip.paymentMode}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Reference / UTR:</span>
                  <span className="font-mono text-slate-900">{selectedPayslip.referenceNo || "Pending / Cheque"}</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                <div className="flex justify-between font-semibold text-slate-700">
                  <span>Base Monthly Salary:</span>
                  <span>₹{selectedPayslip.baseSalary?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-semibold text-slate-700">
                  <span>Incentives &amp; Arrival Bonuses:</span>
                  <span className="text-emerald-700 font-bold">+₹{selectedPayslip.commission?.toLocaleString()}</span>
                </div>
                {selectedPayslip.deductions > 0 && (
                  <div className="flex justify-between font-semibold text-slate-700">
                    <span>Deductions / Advances:</span>
                    <span className="text-rose-700 font-bold">-₹{selectedPayslip.deductions?.toLocaleString()}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-sm font-bold text-slate-900">
                  <span>Net Disbursed Salary:</span>
                  <span className="text-[#002147] font-black">₹{selectedPayslip.netSalary?.toLocaleString()} INR</span>
                </div>
              </div>

              <div className="text-[10px] text-slate-400 text-center pt-2">
                This is a computer generated salary statement approved by Rare Education Central Accounts Directorate.
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end space-x-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 bg-[#002147] text-white rounded-xl font-bold text-xs flex items-center space-x-1.5 cursor-pointer shadow-xs"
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
