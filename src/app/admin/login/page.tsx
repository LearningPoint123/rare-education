"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  User,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import { ADMIN_PERMISSIONS } from "@/lib/permissions";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@rareeducation.com");
  const [password, setPassword] = useState("Admin@12345");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [seedSuccess, setSeedSuccess] = useState("");

  // Dynamic branding state loaded from MongoDB
  const [logoUrl, setLogoUrl] = useState("/images/logo/main-logo.webp");
  const [bannerUrl, setBannerUrl] = useState("/images/login-banner.webp");
  const [bannerHeading, setBannerHeading] = useState("Shaping Medical Careers Through Global Admissions");
  const [bannerSubheading, setBannerSubheading] = useState(
    "Direct admissions in premier NMC & WHO approved medical universities across Uzbekistan, Mongolia, and the Philippines."
  );

  useEffect(() => {
    async function loadBranding() {
      try {
        const res = await fetch("/api/settings");
        if (res.ok) {
          const data = await res.json();
          if (data.settings) {
            if (data.settings.logoUrl) setLogoUrl(data.settings.logoUrl);
            if (data.settings.loginBannerUrl) setBannerUrl(data.settings.loginBannerUrl);
            if (data.settings.loginBannerHeading) setBannerHeading(data.settings.loginBannerHeading);
            if (data.settings.loginBannerSubheading) setBannerSubheading(data.settings.loginBannerSubheading);
          }
        }
      } catch {
        // Fallback to defaults
      }
    }
    loadBranding();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      const loggedRole = data.user?.role;
      const loggedPerms: string[] = Array.isArray(data.user?.permissions)
        ? data.user.permissions
        : [];
      let targetPath = "/admin";
      if (loggedRole !== "admin" && !loggedPerms.includes("dashboard")) {
        const firstAllowed = ADMIN_PERMISSIONS.find((p) => loggedPerms.includes(p.key));
        targetPath = firstAllowed?.routes[0] || "/admin/attendance";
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
      const data = await res.json();
      if (res.ok) {
        setEmail("admin@rareeducation.com");
        setPassword("Admin@12345");
        setSeedSuccess("Admin initialized! Credentials pre-filled.");
        setError("");
      }
    } catch {
      setError("Failed to auto-seed admin");
    }
  };

  return (
    <div className="min-h-screen bg-[#edf3f8] flex items-center justify-center p-4 sm:p-6 lg:p-8 font-dm-sans">
      {/* Split Card Container */}
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl shadow-blue-950/10 overflow-hidden flex flex-col md:flex-row border border-slate-200">
        
        {/* Left Side: Dynamic Leadership Banner with Premier Typography */}
        <div className="relative md:w-[52%] min-h-[420px] md:min-h-[660px] bg-[#0c234a] overflow-hidden flex flex-col justify-between p-8 sm:p-10 lg:p-12 text-white">
          {/* Dynamic Background Banner Photo */}
          <Image
            src={bannerUrl}
            alt="Rare Education Partnership"
            fill
            priority
            className="object-cover object-top opacity-80 scale-100"
            unoptimized={bannerUrl.startsWith("http")}
          />

          {/* Deep Royal Navy Duotone Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#041226]/95 via-[#092145]/88 to-[#0d2d5e]/75" />

          {/* Golden Glow Accent */}
          <div className="absolute -top-24 -left-24 w-80 h-80 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

          {/* Top Banner Tag */}
          <div className="relative z-10">
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs font-medium shadow-xs">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span>Official Overseas & Uzbekistan Delegations</span>
            </div>
          </div>

          {/* Bottom Typography Content matching user's exact specification */}
          <div className="relative z-10 space-y-4 pt-8">
            {/* 1. H2 Specification: Newsreader, Crisp White on Dark Navy */}
            <h2 className="heading-tiempos-h2 !text-white drop-shadow-md">
              {bannerHeading}
            </h2>

            {/* 2. Paragraph Specification: DM Sans, Crisp Light Tint */}
            <p className="body-dm-sans !text-slate-100/95">
              {bannerSubheading}
            </p>

            {/* 3. H3 Specification with Animated Underline: Ice Blue on Dark Navy */}
            <h3 className="heading-tiempos-h3 !text-[#e0edf9] group cursor-pointer pt-1">
              <span className="animated-underline !text-[#e0edf9]">
                <span>MBBS Abroad admissions and student care</span>
              </span>
            </h3>

            {/* 4. Radio/Label Specification: DM Sans, Crisp White */}
            <div className="flex items-center space-x-2.5 pt-1">
              <input
                className="w-4 h-4 accent-amber-400 cursor-pointer"
                checked
                readOnly
                type="radio"
                name="course-search"
                id="course-search-undergraduate"
              />
              <label
                className="label-dm-sans !text-white cursor-pointer select-none"
                htmlFor="course-search-undergraduate"
              >
                MBBS Abroad
              </label>
            </div>

            {/* 5. Button CTA Specification: DM Sans, Oxford Navy on Crisp White */}
            <div className="pt-2">
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-dm-sans-primary inline-flex items-center space-x-2.5 bg-white hover:bg-slate-100 !text-[#002147] px-6 py-3.5 rounded-full transition-all shadow-xl shadow-black/25 group cursor-pointer"
              >
                <span>Browse partner universities abroad</span>
                <ChevronRight className="w-5 h-5 text-[#002147] transition-transform group-hover:translate-x-1" />
              </a>
            </div>
          </div>
        </div>

        {/* Right Side: Clean White Login Form with Crisp Oxford Contrast */}
        <div className="flex-1 bg-white md:border-l md:border-slate-100 p-8 sm:p-10 lg:p-12 flex flex-col justify-between">
          <div>
            {/* Dynamic Official Rare Education Logo */}
            <div className="mb-6">
              <Image
                src={logoUrl}
                alt="Rare Education Logo"
                width={220}
                height={60}
                priority
                className="h-12 sm:h-14 w-auto object-contain"
                unoptimized={logoUrl.startsWith("http")}
              />
            </div>

            {/* Title & Subtitle */}
            <div className="mb-6">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0d2139] tracking-tight">
                Welcome Back
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
                Login to Academic &amp; Administrative Portal
              </p>
            </div>

            {/* Feedback Notifications */}
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            {seedSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{seedSuccess}</span>
              </div>
            )}

            {/* One-Click Auto-Fill Credentials Card */}
            <div className="mb-5 p-3.5 rounded-2xl bg-[#f4f8ff] border border-[#cfe0fa] flex items-center justify-between gap-3 shadow-xs">
              <div className="text-xs">
                <span className="font-bold text-[#0d2139] block">Pre-Filled Admin Access</span>
                <span className="text-slate-600 text-[11px] font-mono">admin@rareeducation.com</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEmail("admin@rareeducation.com");
                  setPassword("Admin@12345");
                  setError("");
                }}
                className="px-3.5 py-1.5 bg-[#0d2139] hover:bg-[#16385e] text-white text-xs font-semibold rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer shrink-0"
              >
                Auto-Fill Credentials
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              {/* Email Field */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#0d2139]/75">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@rareeducation.com"
                  className="w-full pl-10 pr-4 py-3 bg-[#f8fafc] border border-slate-200 rounded-xl text-xs sm:text-sm text-[#0f172a] focus:outline-hidden focus:bg-white focus:border-[#0d2139] focus:ring-2 focus:ring-[#0d2139]/15 transition-all placeholder:text-slate-400 font-medium"
                />
              </div>

              {/* Password Field */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#0d2139]/75">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-3 bg-[#f8fafc] border border-slate-200 rounded-xl text-xs sm:text-sm text-[#0f172a] focus:outline-hidden focus:bg-white focus:border-[#0d2139] focus:ring-2 focus:ring-[#0d2139]/15 transition-all placeholder:text-slate-400 font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-[#0d2139] cursor-pointer transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Remember Me & Forgot Password Row */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center space-x-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded-sm border-slate-300 text-[#0d2139] focus:ring-[#0d2139] accent-[#0d2139] cursor-pointer"
                  />
                  <span className="text-xs text-slate-700 font-medium">Remember me</span>
                </label>

                <button
                  type="button"
                  onClick={handleSeed}
                  className="text-xs font-semibold text-[#c2410c] hover:text-[#9a3412] hover:underline cursor-pointer transition-colors"
                >
                  Forgot Password?
                </button>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-3 py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#0d2139] to-[#13469c] hover:from-[#081628] hover:to-[#0f3880] text-white font-bold text-sm shadow-lg shadow-[#0d2139]/25 transition-all disabled:opacity-50 cursor-pointer active:scale-[0.99]"
              >
                {loading ? "Authenticating..." : "Login"}
              </button>

              <div className="text-center pt-2">
                <Link
                  href="/admin/register"
                  className="text-xs font-bold text-[#0d2139] hover:text-[#13469c] hover:underline transition-colors"
                >
                  Register New Super Admin Account &rarr;
                </Link>
              </div>
            </form>
          </div>

          {/* Footer Link */}
          <div className="text-center pt-8 mt-4 border-t border-slate-100">
            <a
              href="/"
              className="text-xs font-semibold text-[#13469c] hover:text-[#0d2139] hover:underline inline-flex items-center space-x-1 transition-colors"
            >
              <span>&larr; Return to Rare Education Website</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
