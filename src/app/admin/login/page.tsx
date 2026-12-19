"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  User,
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Briefcase,
  GraduationCap,
  Headphones,
  Globe,
  Handshake,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
} from "lucide-react";

type PortalKey =
  | "super_admin"
  | "employee"
  | "official_partner"
  | "student"
  | "india_support"
  | "country_uni";

interface PortalConfig {
  key: PortalKey;
  title: string;
  shortLabel: string;
  route: string;
  loginHeading: string;
  loginSubheading: string;
  identifierLabel: string;
  placeholder: string;
  accentBg: string;
  accentText: string;
  accentRing: string;
  buttonClass: string;
  badgeText: string;
  icon: typeof ShieldCheck;
}

const PORTAL_OPTIONS: PortalConfig[] = [
  {
    key: "super_admin",
    title: "Super Admin Panel",
    shortLabel: "Full System Control",
    route: "/admin",
    loginHeading: "Super Admin Sign In",
    loginSubheading:
      "Sign in with master administrator credentials for full ERP, staff, SEO, and settings access.",
    identifierLabel: "Admin Email Address",
    placeholder: "admin@rareeducation.com",
    accentBg: "bg-[#0071e3]/10",
    accentText: "text-[#0071e3]",
    accentRing: "border-[#0071e3]/30",
    buttonClass: "bg-[#0071e3] hover:bg-[#0077ed]",
    badgeText: "Master Administrator",
    icon: ShieldCheck,
  },
  {
    key: "employee",
    title: "Employee Dashboard",
    shortLabel: "Staff & Counselors",
    route: "/employee",
    loginHeading: "Employee Dashboard Sign In",
    loginSubheading:
      "Access your admissions CRM, student onboarding, salary slips, and assigned HR modules.",
    identifierLabel: "Employee Email Address",
    placeholder: "employee@rareeducation.com",
    accentBg: "bg-indigo-50",
    accentText: "text-indigo-600",
    accentRing: "border-indigo-200",
    buttonClass: "bg-indigo-600 hover:bg-indigo-700",
    badgeText: "Admissions & HR Staff",
    icon: Briefcase,
  },
  {
    key: "official_partner",
    title: "Official Partner",
    shortLabel: "Authorized Partners",
    route: "/employee",
    loginHeading: "Official Partner Sign In",
    loginSubheading:
      "Access your admissions CRM, student onboarding, salary slips, and assigned HR modules.",
    identifierLabel: "Official Partner Email Address",
    placeholder: "partner@rareeducation.com",
    accentBg: "bg-indigo-50",
    accentText: "text-indigo-600",
    accentRing: "border-indigo-200",
    buttonClass: "bg-indigo-600 hover:bg-indigo-700",
    badgeText: "Official Partner Access",
    icon: Handshake,
  },
  {
    key: "student",
    title: "Student Portal",
    shortLabel: "MBBS Students",
    route: "/student",
    loginHeading: "Student Portal Sign In",
    loginSubheading:
      "View admission letters, university fees, uploaded documents, and departure updates.",
    identifierLabel: "Student ID, Email, Phone, or Passport",
    placeholder: "RARE-2027-0001 or student@email.com",
    accentBg: "bg-emerald-50",
    accentText: "text-emerald-600",
    accentRing: "border-emerald-200",
    buttonClass: "bg-emerald-600 hover:bg-emerald-700",
    badgeText: "MBBS Student Account",
    icon: GraduationCap,
  },
  {
    key: "india_support",
    title: "India Support Panel",
    shortLabel: "Complaint Desk",
    route: "/admin/complaints",
    loginHeading: "Rare Care",
    loginSubheading: "Student Support & Welfare",
    identifierLabel: "India Support Email",
    placeholder: "india.support@rareeducation.in",
    accentBg: "bg-amber-50",
    accentText: "text-amber-600",
    accentRing: "border-amber-200",
    buttonClass: "bg-amber-600 hover:bg-amber-700",
    badgeText: "India Complaint Desk",
    icon: Headphones,
  },
  {
    key: "country_uni",
    title: "Country / Uni Panel",
    shortLabel: "Overseas Desk",
    route: "/admin/complaints/assigned",
    loginHeading: "Rare Global Care",
    loginSubheading: "Country & University Support",
    identifierLabel: "Coordinator Email",
    placeholder: "coordinator@rareeducation.in",
    accentBg: "bg-rose-50",
    accentText: "text-rose-600",
    accentRing: "border-rose-200",
    buttonClass: "bg-rose-600 hover:bg-rose-700",
    badgeText: "Country & University Support",
    icon: Globe,
  },
];

const DEFAULT_LOGO = "/uploads/invoices/1796110001033-main-logo-Copy.webp";

function AdminLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromPath = searchParams.get("from") || "";
  const portalParam = searchParams.get("portal") as PortalKey | null;
  const isValidPortalParam = PORTAL_OPTIONS.some((p) => p.key === portalParam);

  const initialPortal: PortalKey | null = isValidPortalParam
    ? portalParam
    : fromPath.startsWith("/admin/complaints/assigned")
    ? "country_uni"
    : fromPath.startsWith("/admin/complaints")
    ? "india_support"
    : fromPath.startsWith("/employee")
    ? "employee"
    : fromPath.startsWith("/student")
    ? "student"
    : null;

  const [selectedPortal, setSelectedPortal] = useState<PortalKey | null>(initialPortal);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [seedSuccess, setSeedSuccess] = useState("");
  const [logoUrl, setLogoUrl] = useState(DEFAULT_LOGO);
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotIdentifier, setForgotIdentifier] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/settings");
        if (res.ok && !cancelled) {
          const data = await res.json();
          if (data.settings?.logoUrl) {
            setLogoUrl(data.settings.logoUrl);
          }
        }
      } catch {
        // Fallback to default logo
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const activePortal =
    PORTAL_OPTIONS.find((p) => p.key === selectedPortal) || null;

  const openPortalLogin = (key: PortalKey) => {
    setSelectedPortal(key);
    setError("");
    setSeedSuccess("");
    setShowPassword(false);
    setForgotMode(false);
    setForgotIdentifier("");
    setForgotError("");
    setForgotSuccess("");
    if (key === "super_admin") {
      setIdentifier("admin@rareeducation.com");
      setPassword("Admin@12345");
    } else {
      setIdentifier("");
      setPassword("");
    }
  };

  const handleBackToPortals = () => {
    setSelectedPortal(null);
    setError("");
    setSeedSuccess("");
    setIdentifier("");
    setPassword("");
    setForgotMode(false);
    setForgotIdentifier("");
    setForgotError("");
    setForgotSuccess("");
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePortal) return;
    setForgotError("");
    setForgotSuccess("");
    setForgotLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: forgotIdentifier.trim(),
          portal: activePortal.key,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Unable to send password reset link");
      }
      setForgotSuccess(
        data.message || "Password reset link sent to your email address."
      );
    } catch (err) {
      setForgotError(
        err instanceof Error ? err.message : "Failed to send reset link"
      );
    } finally {
      setForgotLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePortal) return;

    setError("");
    setSeedSuccess("");
    setLoading(true);

    try {
      // Student Portal authentication
      if (activePortal.key === "student") {
        const res = await fetch("/api/student/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            identifier: identifier.trim(),
            password,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Student login failed");
        }
        router.push("/student");
        router.refresh();
        return;
      }

      // Admin / Employee / India Support / Country-Uni Staff authentication
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: identifier.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      const loggedRole = data.user?.role;
      const staffSource = data.user?.staffSource;
      const accountType = data.user?.accountType;
      const teamType = data.user?.teamType;
      const perms: string[] = Array.isArray(data.user?.permissions)
        ? data.user.permissions
        : [];
      const hasComplaintsIndia = perms.includes("complaints_india");
      const hasComplaintsCountry = perms.includes("complaints_mongolia");
      const hasAdmissionsWorkspace =
        perms.includes("students_register") ||
        perms.includes("university_fees") ||
        perms.includes("dashboard");

      let targetPath = activePortal.route;
      if (staffSource === "complaint_staff") {
        targetPath =
          teamType === "overseas" ? "/admin/complaints/assigned" : "/admin/complaints";
      } else if (loggedRole === "admin") {
        targetPath = activePortal.route;
      } else if (activePortal.key === "official_partner" || accountType === "partner") {
        targetPath = "/employee";
      } else {
        if (hasComplaintsCountry && !hasComplaintsIndia && !hasAdmissionsWorkspace) {
          targetPath = "/admin/complaints/assigned";
        } else if (hasComplaintsIndia && !hasAdmissionsWorkspace) {
          targetPath = "/admin/complaints";
        } else {
          targetPath = "/employee";
        }
      }

      if (fromPath.startsWith("/") && !fromPath.startsWith("//")) {
        if (loggedRole === "admin") {
          targetPath = fromPath;
        } else if (
          staffSource === "complaint_staff" &&
          fromPath.startsWith("/admin/complaints")
        ) {
          targetPath =
            teamType === "overseas" && fromPath === "/admin/complaints"
              ? "/admin/complaints/assigned"
              : fromPath;
        }
      }

      router.push(targetPath);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const handleSeed = async () => {
    try {
      const res = await fetch("/api/auth/seed", { method: "POST" });
      if (res.ok) {
        setSelectedPortal("super_admin");
        setIdentifier("admin@rareeducation.com");
        setPassword("Admin@12345");
        setSeedSuccess("Super Admin credentials initialized & pre-filled.");
        setError("");
      }
    } catch {
      setError("Failed to initialize Super Admin.");
    }
  };

  const appleHeadingStyle = {
    fontFamily: '"SF Pro Display", "SF Pro Icons", "Helvetica Neue", Helvetica, Arial, sans-serif',
    fontWeight: 600,
    color: "rgb(29, 29, 31)",
  };

  const appleSubtitleStyle = {
    fontFamily: '"SF Pro Display", "SF Pro Icons", "Helvetica Neue", Helvetica, Arial, sans-serif',
    fontSize: "24px",
    fontWeight: 400,
    lineHeight: "32.0018px",
    color: "rgb(29, 29, 31)",
  };

  return (
    <div
      className="min-h-screen bg-white text-[#1d1d1f] flex flex-col antialiased"
      style={{
        fontFamily: '"SF Pro Display", "SF Pro Icons", "Helvetica Neue", Helvetica, Arial, sans-serif',
      }}
    >
      {/* Apple-Style Top Minimal Navigation Bar (No logo in header) */}
      <nav className="w-full border-b border-slate-200/70 bg-white/95 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-11 flex items-center justify-between text-[12px] text-[#1d1d1f]/80">
          <button
            type="button"
            onClick={handleBackToPortals}
            className="text-[12px] font-medium text-[#1d1d1f] hover:text-[#0071e3] transition-colors cursor-pointer"
          >
            Portals
          </button>

          <div className="hidden md:flex items-center gap-6">
            {PORTAL_OPTIONS.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => openPortalLogin(p.key)}
                className={`transition-colors cursor-pointer ${
                  selectedPortal === p.key
                    ? "text-[#0071e3] font-medium"
                    : "text-[#1d1d1f]/75 hover:text-[#1d1d1f]"
                }`}
              >
                {p.title}
              </button>
            ))}
          </div>

          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1d1d1f]/75 hover:text-[#0071e3]"
          >
            <span>Website</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </nav>

      {/* VIEW 1: Apple Support–Style Portal Picker (6 Separate Portal Boxes) */}
      {!activePortal ? (
        <main className="flex-1 px-4 sm:px-6 pt-7 pb-14 sm:pt-10 sm:pb-20 flex flex-col items-center justify-start">
          <div className="w-full max-w-5xl mx-auto text-center space-y-5">
            {/* Centered Official Rare Education Logo */}
            <div className="flex items-center justify-center mx-auto">
              <Image
                src={logoUrl}
                alt="Rare Education"
                width={220}
                height={56}
                priority
                className="h-12 sm:h-14 w-auto object-contain"
                unoptimized={logoUrl.startsWith("http")}
              />
            </div>

            {/* Bold Centered Apple-Style Heading & Subtitle */}
            <div className="space-y-3 pt-1">
              <h1
                className="text-[38px] leading-[42px] sm:text-[52px] sm:leading-[56px] lg:text-[64px] lg:leading-[68px] tracking-tight"
                style={appleHeadingStyle}
              >
                Rare Global Portal
              </h1>
              <p style={appleSubtitleStyle}>
                Need access? Select a portal below to open its login page.
              </p>
            </div>

            {/* 6 Separate Portal Boxes */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 pt-6 sm:pt-10">
              {PORTAL_OPTIONS.map((portal) => {
                const Icon = portal.icon;
                return (
                  <button
                    key={portal.key}
                    type="button"
                    onClick={() => openPortalLogin(portal.key)}
                    className="group rounded-2xl border border-slate-200/80 bg-[#fbfbfd] hover:bg-white hover:border-[#0071e3] hover:shadow-md hover:shadow-slate-900/5 p-5 sm:p-6 flex flex-col items-center text-center transition-all cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3 text-[#1d1d1f] group-hover:text-[#0071e3] transition-colors">
                      <Icon className="w-9 h-9 stroke-[1.35]" />
                    </div>
                    <span className="text-xs sm:text-[13px] font-medium text-[#1d1d1f] group-hover:text-[#0071e3] transition-colors leading-snug">
                      {portal.title}
                    </span>
                    <span className="text-[10.5px] text-[#6e6e73] mt-1">
                      {portal.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </main>
      ) : (
        /* VIEW 2: Dedicated Login Page for the Selected Portal */
        <main className="flex-1 px-4 sm:px-6 pt-7 pb-14 sm:pt-10 sm:pb-16 flex flex-col items-center justify-start bg-[#fbfbfd]">
          <div className="w-full max-w-4xl mx-auto text-center space-y-4 mb-7">
            <div className="flex items-center justify-between max-w-md mx-auto">
              <button
                type="button"
                onClick={handleBackToPortals}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6e6e73] hover:text-[#1d1d1f] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Portals</span>
              </button>

              <span
                className={`text-[10.5px] font-semibold px-2.5 py-1 rounded-full border ${activePortal.accentBg} ${activePortal.accentText} ${activePortal.accentRing}`}
              >
                {activePortal.badgeText}
              </span>
            </div>

            <div className="flex items-center justify-center pt-1">
              <Image
                src={logoUrl}
                alt="Rare Education"
                width={200}
                height={52}
                className="h-10 sm:h-12 w-auto object-contain"
                unoptimized={logoUrl.startsWith("http")}
              />
            </div>

            <h1
              className="text-[34px] leading-[38px] sm:text-[48px] sm:leading-[52px] lg:text-[64px] lg:leading-[68px] tracking-tight"
              style={appleHeadingStyle}
            >
              {activePortal.loginHeading}
            </h1>
            <p className="max-w-xl mx-auto" style={appleSubtitleStyle}>
              {activePortal.loginSubheading}
            </p>
          </div>

          <div className="w-full max-w-md mx-auto space-y-5">
            {/* Dedicated Portal Login Card */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_12px_40px_rgba(0,0,0,0.06)] p-7 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl ${activePortal.accentBg} ${activePortal.accentText} flex items-center justify-center shrink-0`}
                  >
                    <activePortal.icon className="w-5 h-5 stroke-[1.75]" />
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-semibold text-[#1d1d1f]">
                      {activePortal.title}
                    </div>
                    <div className="text-[10.5px] font-mono text-slate-500">
                      {activePortal.route}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-[#6e6e73]">
                  Secure Login
                </span>
              </div>

              {forgotMode ? (
                <div className="space-y-4">
                  <div className="text-left space-y-1">
                    <h2 className="text-sm font-semibold text-[#1d1d1f]">
                      Reset Your Password via Email
                    </h2>
                    <p className="text-xs text-[#6e6e73] leading-relaxed">
                      Enter your registered{" "}
                      {activePortal.key === "student"
                        ? "email, Student ID, or phone number"
                        : "email address"}{" "}
                      for <strong>{activePortal.title}</strong> and we&apos;ll send a reset link.
                    </p>
                  </div>

                  {forgotError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2 text-left">
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                      <span>{forgotError}</span>
                    </div>
                  )}

                  {forgotSuccess && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 text-left">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                      <span>{forgotSuccess}</span>
                    </div>
                  )}

                  <form onSubmit={handleForgotPassword} className="space-y-4">
                    <div className="text-left">
                      <label className="block text-xs font-medium text-[#1d1d1f] mb-1.5">
                        {activePortal.key === "student"
                          ? "Registered Email / Student ID / Phone"
                          : activePortal.identifierLabel}
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#6e6e73]">
                          <Mail className="w-4 h-4" />
                        </div>
                        <input
                          type={activePortal.key === "student" ? "text" : "email"}
                          required
                          value={forgotIdentifier}
                          onChange={(e) => setForgotIdentifier(e.target.value)}
                          placeholder={activePortal.placeholder}
                          className="w-full pl-10 pr-4 py-2.5 bg-[#fbfbfd] border border-slate-300 rounded-xl text-sm text-[#1d1d1f] focus:outline-none focus:bg-white focus:border-[#0071e3] focus:ring-2 focus:ring-[#0071e3]/20 transition-all placeholder:text-slate-400"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={forgotLoading}
                      className={`w-full py-3 px-4 rounded-xl ${activePortal.buttonClass} text-white font-medium text-sm transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2`}
                    >
                      <span>
                        {forgotLoading ? "Sending Reset Link..." : "Send Reset Link to Email"}
                      </span>
                      {!forgotLoading && <ArrowRight className="w-4 h-4" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setForgotMode(false);
                        setForgotError("");
                        setForgotSuccess("");
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#6e6e73] hover:text-[#1d1d1f] py-1 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back to Sign In</span>
                    </button>
                  </form>
                </div>
              ) : (
                <>
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{error}</span>
                </div>
              )}

              {seedSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{seedSuccess}</span>
                </div>
              )}

              {activePortal.key === "super_admin" && (
                <div className="px-3.5 py-2.5 rounded-xl bg-[#f5f5f7] border border-slate-200/70 flex items-center justify-between gap-3">
                  <div className="text-xs min-w-0">
                    <span className="font-medium text-[#1d1d1f] block">
                      Quick Admin Access
                    </span>
                    <span className="text-[#6e6e73] text-[11px] font-mono truncate block">
                      admin@rareeducation.com
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIdentifier("admin@rareeducation.com");
                      setPassword("Admin@12345");
                      setError("");
                    }}
                    className="px-3 py-1.5 bg-[#1d1d1f] hover:bg-black text-white text-[11px] font-medium rounded-lg cursor-pointer shrink-0"
                  >
                    Auto-Fill
                  </button>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#1d1d1f] mb-1.5">
                    {activePortal.identifierLabel}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#6e6e73]">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type={activePortal.key === "student" ? "text" : "email"}
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder={activePortal.placeholder}
                      className="w-full pl-10 pr-4 py-2.5 bg-[#fbfbfd] border border-slate-300 rounded-xl text-sm text-[#1d1d1f] focus:outline-none focus:bg-white focus:border-[#0071e3] focus:ring-2 focus:ring-[#0071e3]/20 transition-all placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1d1d1f] mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#6e6e73]">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-2.5 bg-[#fbfbfd] border border-slate-300 rounded-xl text-sm text-[#1d1d1f] focus:outline-none focus:bg-white focus:border-[#0071e3] focus:ring-2 focus:ring-[#0071e3]/20 transition-all placeholder:text-slate-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#6e6e73] hover:text-[#1d1d1f] cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-0.5 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer select-none text-[#6e6e73]">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-3.5 h-3.5 rounded accent-[#0071e3] cursor-pointer"
                    />
                    <span>Keep me signed in</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(true);
                      setForgotIdentifier(identifier);
                      setForgotError("");
                      setForgotSuccess("");
                    }}
                    className="font-medium text-[#0071e3] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-3 px-4 rounded-xl ${activePortal.buttonClass} text-white font-medium text-sm transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2`}
                >
                  <span>
                    {loading ? "Signing in..." : `Sign in to ${activePortal.title}`}
                  </span>
                  {!loading && <ArrowRight className="w-4 h-4" />}
                </button>

                {activePortal.key === "super_admin" && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-center pt-1">
                    <Link
                      href="/admin/register"
                      className="text-xs font-medium text-[#0071e3] hover:underline"
                    >
                      Register Super Admin &rarr;
                    </Link>
                    <button
                      type="button"
                      onClick={handleSeed}
                      className="text-xs font-medium text-[#6e6e73] hover:text-[#1d1d1f] hover:underline cursor-pointer"
                    >
                      Seed Default Admin
                    </button>
                  </div>
                )}

                {activePortal.key === "student" && (
                  <div className="text-center pt-1">
                    <Link
                      href="/student/login"
                      className="text-xs font-medium text-[#0071e3] hover:underline"
                    >
                      Open Full Student Login &rarr;
                    </Link>
                  </div>
                )}
              </form>
                </>
              )}
            </div>
          </div>
        </main>
      )}

      {/* Minimal Footer */}
      <footer className="border-t border-slate-200/70 bg-[#fbfbfd] py-4 px-4 text-center text-[11px] text-[#6e6e73]">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Rare Global Education · Unified Access Gateway</span>
          <Link href="/" className="text-[#0071e3] hover:underline font-medium">
            &larr; Return to Main Website
          </Link>
        </div>
      </footer>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center text-xs text-slate-500">
          Loading portal...
        </div>
      }
    >
      <AdminLoginContent />
    </Suspense>
  );
}
