"use client";

import Link from "next/link";
import { Mail, ShieldCheck, ArrowRight, Bell, KeyRound, MessageSquareWarning } from "lucide-react";
import SmtpSettingsPanel from "@/components/admin/SmtpSettingsPanel";
import RuntimeEnvPanel from "@/components/admin/RuntimeEnvPanel";

export default function AdminEmailSettingsPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-slate-900 text-white">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-semibold text-slate-900 tracking-tight">
                SMTP Mail Server, Live Email Testing &amp; Dynamic Env Settings
              </h1>
              <p className="text-xs text-slate-500">
                Super Admin configuration for Server SMTP, Gmail App Password, Public Site URL, Cloudinary CDN, and environment overrides.
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/admin/invoices/settings"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium shrink-0 transition-colors"
        >
          <span>Open Company &amp; Billing Settings</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Connected Automated Emails Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/40 p-4 flex items-start gap-3">
          <div className="p-2 rounded-lg bg-indigo-100 text-indigo-700 shrink-0">
            <Mail className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-900">Website Inquiry Auto-Reply</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Dynamic instant reply to students &amp; optional admin alert whenever any admission/contact form is submitted.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-start gap-3">
          <div className="p-2 rounded-lg bg-rose-50 text-rose-600 shrink-0">
            <MessageSquareWarning className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-900">Student Complaint Registered</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Confirmation email to Student &amp; assignment alert to Country / University Coordinator.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-start gap-3">
          <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-900">Complaint Accepted Notice</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Automatic email to student when the assigned overseas coordinator accepts the case.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-start gap-3">
          <div className="p-2 rounded-lg bg-blue-50 text-blue-600 shrink-0">
            <KeyRound className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-900">6-Portal Password Reset</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Forgot-password recovery emails across Admin, Staff, Partner, Student &amp; Support panels.
            </p>
          </div>
        </div>
      </div>

      {/* Main Dual-Mode SMTP Config + Live Email Tester */}
      <SmtpSettingsPanel />

      {/* Dynamic Runtime Environment Settings (Site URL, Cloudinary, Google Verification, Master Key) */}
      <RuntimeEnvPanel />

      <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-start gap-2.5 text-xs text-slate-600">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <p>
          Passwords entered here are encrypted with AES-256-GCM before being saved in MongoDB. Whenever you update and enable these settings, they take effect immediately on both{" "}
          <strong>localhost</strong> and live servers like <strong>Render</strong> without needing to expose passwords in GitHub.
        </p>
      </div>
    </div>
  );
}
