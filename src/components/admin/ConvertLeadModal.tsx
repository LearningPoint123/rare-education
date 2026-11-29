"use client";

import { useState, useEffect } from "react";
import {
  X,
  UserCheck,
  GraduationCap,
  Building2,
  CheckCircle2,
  Loader2,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  KeyRound,
} from "lucide-react";

interface ConvertLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: {
    _id: string;
    fullName: string;
    phone: string;
    email?: string;
    state: string;
    city: string;
    targetCountry: string;
    targetUniversity: string;
    intakeYear: string;
    budget?: string;
    notes?: string;
  } | null;
  onSuccess: (message: string) => void;
}

export default function ConvertLeadModal({
  isOpen,
  onClose,
  lead,
  onSuccess,
}: ConvertLeadModalProps) {
  const [fullName, setFullName] = useState("");
  const [passportNumber, setPassportNumber] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("2004-01-01");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("Uzbekistan");
  const [university, setUniversity] = useState("Samarkand State Medical University");
  const [course, setCourse] = useState("General Medicine - MD Physician (NMC Compliant)");
  const [stage, setStage] = useState<
    "Application Submitted" | "Docs Verified" | "Admission Letter Issued" | "Visa Approved" | "Enrolled & Studying"
  >("Enrolled & Studying");
  const [totalFeesINR, setTotalFeesINR] = useState(450000);
  const [paidFeesINR, setPaidFeesINR] = useState(50000);
  const [initialPassword, setInitialPassword] = useState("123456");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (lead) {
      setFullName(lead.fullName || "");
      setPhone(lead.phone || "");
      setEmail(lead.email || `${lead.fullName.toLowerCase().replace(/[^a-z0-9]/g, "")}@student.rareedu.com`);
      setCountry(lead.targetCountry || "Uzbekistan");
      setUniversity(lead.targetUniversity || "Samarkand State Medical University");
      // Default provisional passport if empty
      const randomDigits = Math.floor(100000 + Math.random() * 900000);
      setPassportNumber(`P${randomDigits}`);
    }
  }, [lead]);

  if (!isOpen || !lead) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const cleanPassport = passportNumber.trim().toUpperCase();
      if (!cleanPassport) {
        throw new Error("Passport Number or Registration Reference is required.");
      }

      // 1. Create StudentPortalAccount
      const res = await fetch("/api/admin/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          passportNumber: cleanPassport,
          dateOfBirth,
          email,
          phone,
          password: initialPassword || "123456",
          state: lead.state || "Delhi NCR",
          city: lead.city || "New Delhi",
          country,
          university,
          course,
          intakeYear: lead.intakeYear || "2026-2027",
          stage,
          totalFeesINR: Number(totalFeesINR),
          paidFeesINR: Number(paidFeesINR),
          totalFeesUSD: Math.round(Number(totalFeesINR) / 84),
          paidFeesUSD: Math.round(Number(paidFeesINR) / 84),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to create Student Portal Account.");
      }

      // 2. Update Lead stage to "Enrolled" in CRM
      try {
        await fetch("/api/leads", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: lead._id,
            stage: "Enrolled",
            notes: `${lead.notes ? lead.notes + " | " : ""}Converted to Enrolled Student: ${data.student?.admissionRefNo || cleanPassport}`,
          }),
        });
      } catch (err) {
        console.warn("Could not patch lead stage:", err);
      }

      onSuccess(
        `Lead converted successfully! Enrolled ${fullName} into Student Portal (Ref: ${data.student?.admissionRefNo}).`
      );
      onClose();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Error converting lead.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 my-8">
        {/* Header */}
        <div className="bg-[#002147] text-white p-5 sm:p-6 flex items-center justify-between border-b border-sky-400/20">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-400/30">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#ffdf00] bg-white/10 px-2.5 py-0.5 rounded-full inline-block">
                CRM to Student Portal Pipeline
              </span>
              <h3 className="text-base sm:text-lg font-black tracking-tight mt-0.5">
                Convert Lead to Enrolled Student Account
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-4 text-xs font-sans text-slate-800">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase">Applicant</p>
              <p className="text-sm font-black text-slate-900">{lead.fullName}</p>
              <p className="text-[11px] text-slate-600 font-mono mt-0.5">{lead.phone} • {lead.city}, {lead.state}</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
              Active CRM Lead
            </span>
          </div>

          {/* Row 1: Passport & DOB */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                Passport / Reg Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={passportNumber}
                onChange={(e) => setPassportNumber(e.target.value.toUpperCase())}
                placeholder="e.g. Z5829104"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900 font-mono font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                Date of Birth (YYYY-MM-DD) <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900 font-medium"
              />
            </div>
          </div>

          {/* Row 2: Country & University */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                Admitted Destination Country
              </label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                Admitted University
              </label>
              <input
                type="text"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900 font-semibold"
              />
            </div>
          </div>

          {/* Row 3: Course & Stage */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                Enrolled Program
              </label>
              <input
                type="text"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                Current Enrollment Stage
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900 font-bold"
              >
                <option value="Application Submitted">1. Application Submitted</option>
                <option value="Docs Verified">2. Docs Verified</option>
                <option value="Admission Letter Issued">3. Admission Letter Issued</option>
                <option value="Visa Approved">4. Visa Approved</option>
                <option value="Enrolled & Studying">5. Enrolled & Studying</option>
              </select>
            </div>
          </div>

          {/* Row 4: Total Fees & Initial Payment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                Total Billed Fees (INR)
              </label>
              <input
                type="number"
                value={totalFeesINR}
                onChange={(e) => setTotalFeesINR(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900 font-mono font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                Initial Seat Booking Deposit Paid (INR)
              </label>
              <input
                type="number"
                value={paidFeesINR}
                onChange={(e) => setPaidFeesINR(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900 font-mono font-bold"
              />
            </div>
          </div>

          {/* Student Portal Login Details */}
          <div className="p-3.5 rounded-2xl bg-blue-50/80 border border-blue-200 space-y-2">
            <div className="flex items-center space-x-1.5 text-blue-900 font-bold text-xs">
              <KeyRound className="w-4 h-4 text-blue-700" />
              <span>Student Portal Login Credentials</span>
            </div>
            <p className="text-[11px] text-blue-800">
              Student can log in at <code className="bg-white px-1.5 py-0.5 rounded text-blue-900 font-mono">/student/login</code> using Passport: <strong className="font-mono">{passportNumber}</strong> and default password:
            </p>
            <input
              type="text"
              value={initialPassword}
              onChange={(e) => setInitialPassword(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-blue-200 bg-white font-mono text-xs text-blue-950 font-bold"
            />
          </div>

          {/* Footer Buttons */}
          <div className="pt-2 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 font-bold cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold shadow-md transition-all cursor-pointer flex items-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Enrolling Student...</span>
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4 text-[#ffdf00]" />
                  <span>Confirm &amp; Create Student Account</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
