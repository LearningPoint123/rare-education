"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Loader2,
  ShieldCheck,
} from "lucide-react";

const DEFAULT_LOGO = "/uploads/invoices/1796110001033-main-logo-Copy.webp";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() || "";
  const portalHint = searchParams.get("portal")?.trim() || "";

  const [checking, setChecking] = useState(true);
  const [valid, setValid] = useState(false);
  const [tokenError, setTokenError] = useState("");
  const [portalKey, setPortalKey] = useState(portalHint || "employee");
  const [portalTitle, setPortalTitle] = useState("Rare Global Portal");
  const [recipientName, setRecipientName] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [logoUrl, setLogoUrl] = useState(DEFAULT_LOGO);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [done, setDone] = useState(false);
  const [loginUrl, setLoginUrl] = useState("/admin/login");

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
        // Ignore fallback logo errors
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!token) {
        if (!cancelled) {
          setValid(false);
          setTokenError("Password reset token is missing from this link.");
          setChecking(false);
        }
        return;
      }

      try {
        const res = await fetch(
          `/api/auth/reset-password?token=${encodeURIComponent(token)}`,
          { cache: "no-store" }
        );
        const data = await res.json();
        if (cancelled) return;
        if (res.ok && data.valid) {
          setValid(true);
          setPortalKey(data.portalKey || portalHint || "employee");
          setPortalTitle(data.portalTitle || "Rare Global Portal");
          setRecipientName(data.recipientName || "User");
          setMaskedEmail(data.maskedEmail || "");
        } else {
          setValid(false);
          setTokenError(data.error || "This password reset link is invalid or expired.");
        }
      } catch {
        if (!cancelled) {
          setValid(false);
          setTokenError("Unable to verify reset link. Please try again.");
        }
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token, portalHint]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");

    if (newPassword.trim().length < 6) {
      setSubmitError("New password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setSubmitError("Passwords do not match. Please re-enter carefully.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          newPassword: newPassword.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setSubmitError(data.error || "Failed to reset password.");
        return;
      }
      setDone(true);
      setLoginUrl(
        data.loginUrl || `/admin/login?portal=${encodeURIComponent(portalKey)}`
      );
    } catch {
      setSubmitError("Network error while resetting password. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#fbfbfd] text-[#1d1d1f] flex flex-col justify-between antialiased selection:bg-[#0071e3]/15 selection:text-[#0071e3]"
      style={{
        fontFamily:
          '"SF Pro Display", "SF Pro Icons", "Helvetica Neue", Helvetica, Arial, sans-serif',
      }}
    >
      <main className="flex-1 px-4 sm:px-6 pt-8 pb-16 flex flex-col items-center justify-center">
        <div className="w-full max-w-md mx-auto space-y-6">
          {/* Logo & Header */}
          <div className="text-center space-y-3">
            <div className="flex items-center justify-center">
              <Image
                src={logoUrl}
                alt="Rare Education"
                width={200}
                height={52}
                className="h-10 sm:h-12 w-auto object-contain"
                unoptimized={logoUrl.startsWith("http")}
                priority
              />
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1d1d1f]">
              Reset Password
            </h1>
            <p className="text-sm text-[#6e6e73]">
              {valid ? portalTitle : "Rare Global Portal Account Recovery"}
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_12px_40px_rgba(0,0,0,0.06)] p-7 sm:p-8 space-y-5">
            {checking ? (
              <div className="py-8 text-center space-y-3">
                <Loader2 className="w-7 h-7 animate-spin text-[#0071e3] mx-auto" />
                <p className="text-xs text-[#6e6e73] font-medium">
                  Verifying your secure reset link...
                </p>
              </div>
            ) : !valid ? (
              <div className="space-y-4 text-center">
                <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-200">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-[#1d1d1f]">
                    Reset Link Unavailable
                  </h2>
                  <p className="text-xs text-rose-700 leading-relaxed">{tokenError}</p>
                </div>
                <Link
                  href={
                    portalHint
                      ? `/admin/login?portal=${encodeURIComponent(portalHint)}`
                      : "/admin/login"
                  }
                  className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-[#0071e3] hover:bg-[#0077ed] text-white text-sm font-medium transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Portal Sign In</span>
                </Link>
              </div>
            ) : done ? (
              <div className="space-y-4 text-center">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-[#1d1d1f]">
                    Password Updated Successfully
                  </h2>
                  <p className="text-xs text-[#6e6e73] leading-relaxed">
                    Your new password for <strong>{portalTitle}</strong> is active. You can sign in right away.
                  </p>
                </div>
                <Link
                  href={loginUrl}
                  className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-[#0071e3] hover:bg-[#0077ed] text-white text-sm font-medium transition-colors"
                >
                  <span>Sign In to {portalTitle}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <>
                <div className="p-3.5 rounded-2xl bg-[#f5f5f7] border border-slate-200/70 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#0071e3] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 text-left">
                    <p className="text-xs font-semibold text-[#1d1d1f] truncate">
                      {recipientName}
                    </p>
                    <p className="text-[11px] text-[#6e6e73] truncate">
                      {portalTitle} {maskedEmail ? `· ${maskedEmail}` : ""}
                    </p>
                  </div>
                </div>

                {submitError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                    <span>{submitError}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#1d1d1f] mb-1.5">
                      New Password (min 6 characters)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#6e6e73]">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        type={showNew ? "text" : "password"}
                        required
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password"
                        className="w-full pl-10 pr-10 py-2.5 bg-[#fbfbfd] border border-slate-300 rounded-xl text-sm text-[#1d1d1f] focus:outline-none focus:bg-white focus:border-[#0071e3] focus:ring-2 focus:ring-[#0071e3]/20 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNew((v) => !v)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#6e6e73] hover:text-[#1d1d1f] cursor-pointer"
                      >
                        {showNew ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1d1d1f] mb-1.5">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#6e6e73]">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        type={showConfirm ? "text" : "password"}
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter new password"
                        className="w-full pl-10 pr-10 py-2.5 bg-[#fbfbfd] border border-slate-300 rounded-xl text-sm text-[#1d1d1f] focus:outline-none focus:bg-white focus:border-[#0071e3] focus:ring-2 focus:ring-[#0071e3]/20 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((v) => !v)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#6e6e73] hover:text-[#1d1d1f] cursor-pointer"
                      >
                        {showConfirm ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-4 rounded-xl bg-[#0071e3] hover:bg-[#0077ed] text-white font-medium text-sm transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>
                      {submitting ? "Updating Password..." : "Save New Password"}
                    </span>
                    {!submitting && <ArrowRight className="w-4 h-4" />}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200/70 bg-[#fbfbfd] py-4 px-4 text-center text-[11px] text-[#6e6e73]">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Rare Global Education · Secure Account Recovery</span>
          <Link href="/admin/login" className="text-[#0071e3] hover:underline font-medium">
            &larr; Back to Portal Login
          </Link>
        </div>
      </footer>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fbfbfd] flex items-center justify-center text-xs text-slate-500">
          Loading reset page...
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
