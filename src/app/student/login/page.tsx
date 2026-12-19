"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  GraduationCap,
  ShieldCheck,
  ArrowRight,
  Loader2,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  Mail,
} from "lucide-react";

const DEMO_ACCOUNTS = [
  {
    name: "Amanullah Khan",
    passport: "Z5829104",
    dob: "2003-05-14",
    uni: "Tashkent Medical Academy",
    flag: "🇺🇿",
  },
  {
    name: "Priya Sharma",
    passport: "M7192841",
    dob: "2004-11-20",
    uni: "Samarkand State Medical University",
    flag: "🇺🇿",
  },
  {
    name: "Rohan Verma",
    passport: "P3819203",
    dob: "2003-08-09",
    uni: "Bashkir State Medical University",
    flag: "🇷🇺",
  },
];

export default function StudentLoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [password, setPassword] = useState("");
  const [usePassword, setUsePassword] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotInput, setForgotInput] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMsg, setForgotMsg] = useState("");
  const [forgotErr, setForgotErr] = useState("");

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotErr("");
    setForgotMsg("");
    setForgotLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: forgotInput.trim(),
          portal: "student",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setForgotErr(data.error || "Unable to send reset link.");
      } else {
        setForgotMsg(data.message || "Reset link sent to your registered email.");
      }
    } catch {
      setForgotErr("Network error while sending reset link.");
    } finally {
      setForgotLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/student/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier,
          dateOfBirth,
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Authentication failed. Please verify credentials.");
        setLoading(false);
        return;
      }

      router.push("/student");
      router.refresh();
    } catch {
      setError("Unable to connect to student server. Please try again.");
      setLoading(false);
    }
  };

  const applyDemo = (passport: string, dob: string) => {
    setIdentifier(passport);
    setDateOfBirth(dob);
    setPassword("password123");
    setError("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#001529] via-[#002147] to-[#041c38] text-white flex flex-col justify-between selection:bg-[#ffdf00] selection:text-slate-950 font-sans">
      {/* Top Bar */}
      <header className="px-6 py-5 max-w-7xl w-full mx-auto flex items-center justify-between border-b border-white/10">
        <Link href="/" className="flex items-center space-x-3">
          <div className="bg-white rounded-xl px-3 py-1.5 shadow-md">
            <Image
              src="/images/logo/main-logo.webp"
              alt="Rare Education Logo"
              width={130}
              height={34}
              className="h-7 w-auto object-contain"
              priority
            />
          </div>
        </Link>

        <div className="flex items-center space-x-3 text-xs">
          <span className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Official Government Contractor Student Gateway</span>
          </span>
          <Link
            href="/admin/login"
            className="text-white/70 hover:text-white transition-colors"
          >
            Staff Login →
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-7 sm:p-9 text-slate-900 border border-slate-200/80 animate-in fade-in zoom-in-95">
          {/* Form Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#002147] text-[#ffdf00] mb-3 shadow-lg">
              <GraduationCap className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Student Academic &amp; Fees Portal
            </h1>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed font-normal">
              Access your verified university admission letter, track MBBS progress, and securely pay tuition &amp; hostel fees.
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="p-3.5 mb-5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 flex items-center justify-between">
                <span>Student Phone Number (or Student ID / Passport):</span>
                <span className="text-[10px] text-slate-400 font-normal">e.g. +91 98765 43210</span>
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Enter Student Phone Number or Student ID"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-mono text-sm tracking-wider focus:outline-hidden focus:ring-2 focus:ring-[#002147] focus:bg-white transition-all"
              />
            </div>

            {!usePassword ? (
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700">Date of Birth (DOB):</label>
                  <button
                    type="button"
                    onClick={() => setUsePassword(true)}
                    className="text-[11px] text-[#002147] hover:underline font-semibold cursor-pointer"
                  >
                    Login with Password instead
                  </button>
                </div>
                <input
                  type="date"
                  required
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#002147] focus:bg-white transition-all"
                />
              </div>
            ) : (
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700">Account Password:</label>
                  <button
                    type="button"
                    onClick={() => setUsePassword(false)}
                    className="text-[11px] text-[#002147] hover:underline font-semibold cursor-pointer"
                  >
                    Login with Date of Birth instead
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your student password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#002147] focus:bg-white transition-all"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white font-extrabold text-xs shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50 mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#ffdf00]" />
                  <span>Verifying Student Enrollment...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Student Account</span>
                  <ArrowRight className="w-4 h-4 text-[#ffdf00]" />
                </>
              )}
            </button>

            <div className="flex items-center justify-end pt-1">
              <button
                type="button"
                onClick={() => {
                  setForgotOpen((prev) => !prev);
                  setForgotInput(identifier);
                  setForgotErr("");
                  setForgotMsg("");
                }}
                className="text-[11px] font-bold text-[#002147] hover:underline cursor-pointer"
              >
                {forgotOpen ? "Hide Password Reset" : "Forgot Password? Reset via Email"}
              </button>
            </div>
          </form>

          {forgotOpen && (
            <form
              onSubmit={handleForgotPassword}
              className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs"
            >
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#002147]" />
                <span>Send Student Password Reset Link</span>
              </div>
              {forgotErr && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold">
                  {forgotErr}
                </div>
              )}
              {forgotMsg && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{forgotMsg}</span>
                </div>
              )}
              <input
                type="text"
                required
                value={forgotInput}
                onChange={(e) => setForgotInput(e.target.value)}
                placeholder="Registered Email, Student ID, or Phone"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
              />
              <button
                type="submit"
                disabled={forgotLoading}
                className="w-full py-2.5 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white font-bold cursor-pointer disabled:opacity-50"
              >
                {forgotLoading ? "Sending Link..." : "Email Reset Link"}
              </button>
            </form>
          )}

          {/* Quick 1-Click Demo Login Pills */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="flex items-center space-x-1.5 text-[11px] font-bold text-slate-500 mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Test Demo Student Accounts (1-Click Fill):</span>
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              {DEMO_ACCOUNTS.map((d) => (
                <button
                  key={d.passport}
                  type="button"
                  onClick={() => applyDemo(d.passport, d.dob)}
                  className="flex items-center justify-between p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-colors cursor-pointer group"
                >
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                      <span>{d.flag}</span>
                      <span className="truncate">{d.name}</span>
                    </span>
                    <span className="text-[10px] text-slate-500 block truncate font-mono">
                      {d.passport} • {d.uni}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-[#002147] group-hover:translate-x-0.5 transition-transform shrink-0 ml-2">
                    Fill &rarr;
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Need help footer */}
          <div className="mt-5 text-center text-[11px] text-slate-400">
            <span>New Student? </span>
            <Link href="/#apply" className="font-bold text-[#002147] hover:underline">
              Apply with Official Contractor
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-4 text-center text-xs text-white/50 border-t border-white/10">
        &copy; 2026 Rare Education Overseas Admissions. Authorized Government University Contractor.
      </footer>
    </div>
  );
}
