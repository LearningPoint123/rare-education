"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ShieldCheck,
  User,
  Lock,
  Mail,
  Phone,
  Briefcase,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Loader2,
  Crown,
} from "lucide-react";

export default function SuperAdminRegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState("Managing Director & Super Admin");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [masterKey, setMasterKey] = useState("RARE_SUPER_ADMIN_2026");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          designation,
          password,
          masterKey,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Super Admin registration failed");
        setLoading(false);
        return;
      }

      setSuccess("Super Admin account created successfully! Redirecting to dashboard...");
      setTimeout(() => {
        router.push("/admin");
        router.refresh();
      }, 1000);
    } catch {
      setError("Connection to server failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#edf3f8] flex items-center justify-center p-4 sm:p-6 lg:p-8 font-dm-sans">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl shadow-blue-950/10 overflow-hidden flex flex-col md:flex-row border border-slate-200">
        {/* Left Side: Branding Banner */}
        <div className="md:w-5/12 bg-gradient-to-br from-[#001529] via-[#002147] to-[#041c38] p-8 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10 space-y-4">
            <div className="bg-white rounded-xl p-2.5 inline-block shadow-md">
              <Image
                src="/images/logo/main-logo.webp"
                alt="Rare Education Logo"
                width={140}
                height={38}
                className="h-8 w-auto object-contain"
                priority
              />
            </div>

            <div className="pt-4">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#ffdf00] text-slate-950 uppercase tracking-wider mb-2">
                <Crown className="w-3.5 h-3.5" />
                <span>Super Admin Registration</span>
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
                Executive Control &amp; System Governance
              </h2>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                Register administrative accounts with full privileges to manage student registrations, fee accounts, university contracts, coordinator stipends, and site CMS.
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-6 border-t border-white/10 text-xs text-slate-400 space-y-2">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Full Access: Student Management &amp; Letter Generation</span>
            </div>
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Full Access: Fee Ledgers &amp; Global Staff Payroll</span>
            </div>
          </div>
        </div>

        {/* Right Side: Registration Form */}
        <div className="md:w-7/12 p-6 sm:p-8 bg-white flex flex-col justify-center">
          <div className="mb-5">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Register Super Admin Account
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Initial master admin setup. For daily staff &amp; Super Admin onboarding with permissions, use{" "}
              <Link href="/admin/employees" className="text-blue-600 font-bold hover:underline">
                Staff &amp; Permissions
              </Link>.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Full Name:</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Director Rohit Sharma"
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147] focus:bg-white text-xs"
                  />
                  <User className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Official Email:</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rohit@rareeducation.com"
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147] focus:bg-white text-xs"
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Mobile Phone / WhatsApp:</label>
                <div className="relative">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147] focus:bg-white text-xs"
                  />
                  <Phone className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Designation / Role:</label>
                <div className="relative">
                  <select
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147] focus:bg-white text-xs font-semibold"
                  >
                    <option value="Managing Director & Super Admin">Managing Director &amp; Super Admin</option>
                    <option value="Chief Admissions Director">Chief Admissions Director</option>
                    <option value="Principal Managing Partner">Principal Managing Partner</option>
                    <option value="Chief Finance Controller">Chief Finance Controller</option>
                    <option value="Head of International Operations">Head of International Operations</option>
                  </select>
                  <Briefcase className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Password (Min 6 chars):</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-9 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147] focus:bg-white text-xs"
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Confirm Password:</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#002147] focus:bg-white text-xs"
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 flex items-center justify-between">
                <span>Master Security Code:</span>
                <span className="text-[10px] text-slate-400 font-normal">Pre-filled default</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={masterKey}
                  onChange={(e) => setMasterKey(e.target.value)}
                  placeholder="Enter Master Security Key"
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-mono text-xs font-bold"
                />
                <KeyRound className="w-4 h-4 text-amber-500 absolute left-2.5 top-2.5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50 mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#ffdf00]" />
                  <span>Registering Super Admin...</span>
                </>
              ) : (
                <>
                  <span>Create Super Admin Account</span>
                  <ArrowRight className="w-4 h-4 text-[#ffdf00]" />
                </>
              )}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Already have an account?</span>
            <Link
              href="/admin/login"
              className="font-bold text-[#002147] hover:underline"
            >
              Sign In to Admin &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
