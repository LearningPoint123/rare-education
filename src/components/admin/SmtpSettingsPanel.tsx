"use client";

import { useEffect, useState } from "react";
import {
  Mail,
  Server,
  KeyRound,
  Send,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Save,
  ShieldCheck,
  Loader2,
  Sparkles,
  Lock,
  CloudLightning,
  Copy,
  Check,
  MessageSquareText,
  RotateCcw,
} from "lucide-react";
import {
  AUTO_REPLY_PLACEHOLDERS,
  DEFAULT_LEAD_AUTO_REPLY,
  type LeadAutoReplyConfig,
} from "@/lib/email/leadAutoReplyDefaults";

type SmtpMode = "gmail_app_password" | "custom_smtp" | "https_api";
type HttpsEmailProvider = "google_apps_script" | "brevo_api" | "resend_api";

interface SmtpFormState {
  enabled: boolean;
  mode: SmtpMode;
  apiProvider: HttpsEmailProvider;
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  hasPassword: boolean;
  fromName: string;
  fromEmail: string;
  replyTo: string;
  lastTestedAt: string | null;
  lastTestStatus: "success" | "failed" | "";
  lastTestMessage: string;
  autoReply: LeadAutoReplyConfig;
}

interface EnvStatus {
  configured: boolean;
  host: string;
  port: number;
  secure: boolean;
  user: string;
  mode: string;
}

interface TestDiagnostics {
  source: "database" | "environment" | "test_override";
  mode: SmtpMode;
  host: string;
  port: number;
  secure: boolean;
  user: string;
  from: string;
  durationMs: number;
}

interface TestResultState {
  sent: boolean;
  skipped?: boolean;
  messageId?: string;
  error?: string;
  diagnostics?: TestDiagnostics;
}

const SERVER_PRESETS: Array<{
  label: string;
  host: string;
  port: number;
  secure: boolean;
}> = [
  { label: "cPanel / Webmail (465 SSL)", host: "mail.rareeducation.in", port: 465, secure: true },
  { label: "Hostinger SMTP (465 SSL)", host: "smtp.hostinger.com", port: 465, secure: true },
  { label: "Zoho Mail (465 SSL)", host: "smtp.zoho.in", port: 465, secure: true },
  { label: "Brevo / Sendinblue (587 TLS)", host: "smtp-relay.brevo.com", port: 587, secure: false },
];

export default function SmtpSettingsPanel({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [copiedGas, setCopiedGas] = useState(false);

  const [envStatus, setEnvStatus] = useState<EnvStatus | null>(null);
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [testResult, setTestResult] = useState<TestResultState | null>(null);

  const [form, setForm] = useState<SmtpFormState>({
    enabled: true,
    mode: "gmail_app_password",
    apiProvider: "google_apps_script",
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    user: "",
    pass: "",
    hasPassword: false,
    fromName: "Rare Global Support",
    fromEmail: "",
    replyTo: "",
    lastTestedAt: null,
    lastTestStatus: "",
    lastTestMessage: "",
    autoReply: DEFAULT_LEAD_AUTO_REPLY,
  });

  const [testTo, setTestTo] = useState("");
  const [testSubject, setTestSubject] = useState("Rare Education SMTP Live Test Email");
  const [testMessage, setTestMessage] = useState(
    "Hello! This is a verification email confirming that Rare Education SMTP delivery is working properly on this server."
  );

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/admin/smtp", { cache: "no-store" });
        if (res.status === 401 || res.status === 403) {
          if (active) setAuthorized(false);
          return;
        }
        const data = await res.json();
        if (!active) return;
        if (res.ok && data.success) {
          setAuthorized(true);
          const sc = data.smtpConfig || {};
          const isUnconfigured = !sc.user && !sc.hasPassword;
          setForm((prev) => ({
            ...prev,
            enabled: isUnconfigured
              ? true
              : typeof sc.enabled === "boolean"
              ? sc.enabled
              : true,
            mode:
              sc.mode === "custom_smtp"
                ? "custom_smtp"
                : sc.mode === "https_api"
                ? "https_api"
                : "gmail_app_password",
            apiProvider:
              sc.apiProvider === "brevo_api"
                ? "brevo_api"
                : sc.apiProvider === "resend_api"
                ? "resend_api"
                : "google_apps_script",
            host: sc.host || "smtp.gmail.com",
            port: Number(sc.port) || 587,
            secure: Boolean(sc.secure),
            user: sc.user || "",
            pass: "",
            hasPassword: Boolean(sc.hasPassword),
            fromName: sc.fromName || "Rare Global Support",
            fromEmail: sc.fromEmail || "",
            replyTo: sc.replyTo || "",
            lastTestedAt: sc.lastTestedAt || null,
            lastTestStatus: sc.lastTestStatus || "",
            lastTestMessage: sc.lastTestMessage || "",
            autoReply: {
              ...DEFAULT_LEAD_AUTO_REPLY,
              ...(sc.autoReply || {}),
            },
          }));
          if (data.envStatus) setEnvStatus(data.envStatus);
          if (data.defaultTestRecipient) setTestTo(data.defaultTestRecipient);
        } else {
          setAuthorized(true);
          setBanner({ type: "err", text: data.error || "Failed to load SMTP configuration." });
        }
      } catch {
        if (active) {
          setAuthorized(true);
          setBanner({ type: "err", text: "Network error while loading SMTP settings." });
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (authorized === false) {
    if (embedded) return null;
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-2">
        <Lock className="w-8 h-8 text-rose-500 mx-auto" />
        <h3 className="text-sm font-semibold text-slate-900">Super Admin Access Required</h3>
        <p className="text-xs text-slate-500">
          Only Super Admin can configure SMTP server credentials and run live email tests.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-slate-700" />
        <span>Loading Email &amp; SMTP settings...</span>
      </div>
    );
  }

  const handleModeSelect = (nextMode: SmtpMode) => {
    setBanner(null);
    setForm((prev) => {
      if (nextMode === "gmail_app_password") {
        return {
          ...prev,
          mode: "gmail_app_password",
          host: "smtp.gmail.com",
          port: prev.port === 465 ? 465 : 587,
          secure: prev.port === 465,
        };
      }
      if (nextMode === "https_api") {
        return {
          ...prev,
          mode: "https_api",
          host:
            prev.apiProvider === "google_apps_script" &&
            prev.host.startsWith("https://script.google.com/")
              ? prev.host
              : "",
          port: 443,
          secure: true,
        };
      }
      return {
        ...prev,
        mode: "custom_smtp",
        host:
          prev.host === "smtp.gmail.com" || prev.host.startsWith("https://")
            ? ""
            : prev.host,
        port: prev.port === 443 ? 465 : prev.port || 465,
        secure: prev.port ? prev.secure : true,
      };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/smtp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: form.enabled,
          mode: form.mode,
          apiProvider: form.apiProvider,
          host: form.mode === "gmail_app_password" ? "smtp.gmail.com" : form.host,
          port: form.mode === "https_api" ? 443 : Number(form.port) || 587,
          secure: form.mode === "https_api" ? true : form.secure || Number(form.port) === 465,
          user: form.user,
          pass: form.pass,
          fromName: form.fromName,
          fromEmail: form.fromEmail,
          replyTo: form.replyTo,
          autoReply: form.autoReply,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setBanner({ type: "err", text: data.error || "Failed to save SMTP configuration." });
      } else {
        const sc = data.smtpConfig || {};
        setForm((prev) => ({
          ...prev,
          ...sc,
          pass: "",
          hasPassword: Boolean(sc.hasPassword),
          autoReply: {
            ...DEFAULT_LEAD_AUTO_REPLY,
            ...(sc.autoReply || prev.autoReply),
          },
        }));
        setBanner({
          type: "ok",
          text: data.message || "SMTP settings saved successfully.",
        });
      }
    } catch {
      setBanner({ type: "err", text: "Error saving SMTP settings." });
    } finally {
      setSaving(false);
    }
  };

  const handleRunTest = async (useSavedActive: boolean, testAutoReply = false) => {
    if (!testTo.trim() || !testTo.includes("@")) {
      setBanner({ type: "err", text: "Please enter a valid recipient email for testing." });
      return;
    }
    setTesting(true);
    setBanner(null);
    setTestResult(null);
    try {
      const res = await fetch("/api/admin/smtp", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          useSavedActive,
          testAutoReply,
          to: testTo.trim(),
          subject: testSubject.trim(),
          message: testMessage.trim(),
          mode: form.mode,
          apiProvider: form.apiProvider,
          host: form.mode === "gmail_app_password" ? "smtp.gmail.com" : form.host,
          port: form.mode === "https_api" ? 443 : Number(form.port) || 587,
          secure: form.mode === "https_api" ? true : form.secure || Number(form.port) === 465,
          user: form.user,
          pass: form.pass,
          fromName: form.fromName,
          fromEmail: form.fromEmail,
          replyTo: form.replyTo,
          autoReply: form.autoReply,
        }),
      });
      const data = await res.json();
      if (data.result) {
        setTestResult(data.result);
        setForm((prev) => ({
          ...prev,
          lastTestedAt: new Date().toISOString(),
          lastTestStatus: data.result.sent ? "success" : "failed",
          lastTestMessage: data.result.sent
            ? `Delivered to ${testTo.trim()}`
            : data.result.error || "Test failed",
        }));
      } else {
        setTestResult({ sent: false, error: data.error || "Email test failed." });
      }
    } catch {
      setTestResult({ sent: false, error: "Network error while running SMTP test." });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="p-2 rounded-xl bg-slate-900 text-white">
              <Mail className="w-4 h-4" />
            </div>
            <h2 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight">
              Email &amp; SMTP Configuration + Live Email Testing
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              Works on Live Server &amp; Localhost
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Configure either <strong>Server Email SMTP (cPanel / Hostinger / Zoho / Custom)</strong> or{" "}
            <strong>Gmail App Password</strong> directly in MongoDB so all Complaints &amp; Password Reset emails send automatically even on Render.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {form.enabled && (form.user || form.fromEmail || (form.mode === "https_api" && form.host)) ? (
            <>
              <span className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
                Active (Settings): {form.fromName || "Rare Global Support"} &lt;
                {form.fromEmail || form.user || "HTTPS Mailer"}&gt;
              </span>
              <span className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-50 text-slate-700 border border-slate-200 font-mono">
                {form.mode === "https_api"
                  ? `HTTPS 443 (${form.apiProvider})`
                  : `${form.mode === "gmail_app_password" ? "smtp.gmail.com" : form.host}:${form.port}`}
              </span>
            </>
          ) : (
            <span
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border ${
                envStatus?.configured
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-800 border-amber-200"
              }`}
            >
              Fallback .env SMTP:{" "}
              {envStatus?.configured ? `${envStatus.user} (${envStatus.host})` : "Not Set"}
            </span>
          )}
        </div>
      </div>

      {banner && (
        <div
          className={`p-3.5 rounded-xl text-xs font-medium flex items-center gap-2 border ${
            banner.type === "ok"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-rose-50 text-rose-800 border-rose-200"
          }`}
        >
          {banner.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      {/* Mode Selection Cards */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-slate-700">
          Choose Email Method (Select one to view its inputs)
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => handleModeSelect("https_api")}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
              form.mode === "https_api"
                ? "border-[#0071E3] bg-[#0071E3] text-white shadow-xs"
                : "border-emerald-200 bg-emerald-50/40 hover:bg-white hover:border-emerald-300 text-slate-800"
            }`}
          >
            <div
              className={`p-2 rounded-lg shrink-0 ${
                form.mode === "https_api"
                  ? "bg-white/15 text-emerald-300"
                  : "bg-white border border-emerald-200 text-emerald-700"
              }`}
            >
              <CloudLightning className="w-4 h-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="text-xs font-semibold">HTTPS API (Render Free)</p>
                <span
                  className={`text-[9.5px] px-1.5 py-0.5 rounded font-medium ${
                    form.mode === "https_api"
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  Port 443 • No Timeout
                </span>
              </div>
              <p
                className={`text-[11px] mt-0.5 ${
                  form.mode === "https_api" ? "text-slate-300" : "text-slate-500"
                }`}
              >
                Works on Render Free Tier where SMTP 465/587 is blocked. Supports Free Gmail Bridge, Brevo &amp; Resend.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleModeSelect("custom_smtp")}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
              form.mode === "custom_smtp"
                ? "border-[#0071E3] bg-[#0071E3] text-white shadow-xs"
                : "border-slate-200 bg-slate-50/70 hover:bg-white hover:border-slate-300 text-slate-800"
            }`}
          >
            <div
              className={`p-2 rounded-lg shrink-0 ${
                form.mode === "custom_smtp"
                  ? "bg-white/15 text-white"
                  : "bg-white border border-slate-200 text-slate-700"
              }`}
            >
              <Server className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold">Server Email SMTP</p>
                {form.mode === "custom_smtp" && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    Selected
                  </span>
                )}
              </div>
              <p
                className={`text-[11px] mt-0.5 ${
                  form.mode === "custom_smtp" ? "text-slate-300" : "text-slate-500"
                }`}
              >
                Use cPanel, Webmail, Hostinger, Zoho, Brevo, or custom domain email (Host, Port, SSL/TLS, Username &amp; Password).
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleModeSelect("gmail_app_password")}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
              form.mode === "gmail_app_password"
                ? "border-[#0071E3] bg-[#0071E3] text-white shadow-xs"
                : "border-slate-200 bg-slate-50/70 hover:bg-white hover:border-slate-300 text-slate-800"
            }`}
          >
            <div
              className={`p-2 rounded-lg shrink-0 ${
                form.mode === "gmail_app_password"
                  ? "bg-white/15 text-white"
                  : "bg-white border border-slate-200 text-slate-700"
              }`}
            >
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold">Gmail App Password</p>
                {form.mode === "gmail_app_password" && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    Selected
                  </span>
                )}
              </div>
              <p
                className={`text-[11px] mt-0.5 ${
                  form.mode === "gmail_app_password" ? "text-slate-300" : "text-slate-500"
                }`}
              >
                Use Gmail / Google Workspace with a 16-digit App Password (auto-sets smtp.gmail.com).
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Config Form */}
      <form onSubmit={handleSave} className="space-y-4">
        {/* Enable Toggle */}
        <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
          <div>
            <p className="text-xs font-semibold text-slate-900">
              Enable Database SMTP Configuration (Active on Live Server)
            </p>
            <p className="text-[11px] text-slate-500">
              When enabled, all portal emails use these credentials first (if disabled, server .env fallback is used).
            </p>
          </div>
          <input
            type="checkbox"
            checked={form.enabled}
            onChange={(e) => setForm((p) => ({ ...p, enabled: e.target.checked }))}
            className="w-4 h-4 accent-slate-900 cursor-pointer shrink-0"
          />
        </label>

        {form.mode === "https_api" ? (
          /* ================= HTTPS EMAIL API (RENDER FREE TIER PORT 443) ================= */
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/25 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-emerald-200/70">
              <h3 className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                <CloudLightning className="w-3.5 h-3.5 text-emerald-700" />
                <span>HTTPS Email Delivery (Works on Render Free Tier — Port 443)</span>
              </h3>
              <span className="text-[10.5px] font-medium text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                Bypasses SMTP 465/587 Block
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  {
                    id: "google_apps_script" as const,
                    title: "Gmail Apps Script (Free)",
                    sub: "Sends directly from your Gmail",
                  },
                  {
                    id: "brevo_api" as const,
                    title: "Brevo API (300/day Free)",
                    sub: "Any Gmail or domain From email",
                  },
                  {
                    id: "resend_api" as const,
                    title: "Resend API",
                    sub: "Verified domain HTTP API",
                  },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      apiProvider: p.id,
                      host:
                        p.id === "google_apps_script"
                          ? prev.host.startsWith("https://script.google.com/")
                            ? prev.host
                            : ""
                          : p.id === "brevo_api"
                          ? "https://api.brevo.com"
                          : "https://api.resend.com",
                    }))
                  }
                  className={`p-2.5 rounded-lg border text-left cursor-pointer transition-colors ${
                    form.apiProvider === p.id
                      ? "bg-[#0071E3] text-white border-[#0071E3]"
                      : "bg-white text-slate-800 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <p className="text-xs font-semibold">{p.title}</p>
                  <p
                    className={`text-[10.5px] ${
                      form.apiProvider === p.id ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    {p.sub}
                  </p>
                </button>
              ))}
            </div>

            {form.apiProvider === "google_apps_script" ? (
              <div className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-slate-700">
                      Google Apps Script Web App URL *
                    </label>
                    <input
                      type="url"
                      required={form.enabled}
                      value={form.host}
                      onChange={(e) => setForm((p) => ({ ...p, host: e.target.value }))}
                      placeholder="https://script.google.com/macros/s/.../exec"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-slate-700">
                      Bridge Secret Key {form.hasPassword ? "(Saved)" : "(Optional)"}
                    </label>
                    <div className="relative">
                      <input
                        type={showPass ? "text" : "password"}
                        value={form.pass}
                        onChange={(e) => setForm((p) => ({ ...p, pass: e.target.value }))}
                        placeholder="Optional secret matching script"
                        className="w-full pl-3 pr-9 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-slate-700">
                      Sender Display Name
                    </label>
                    <input
                      type="text"
                      value={form.fromName}
                      onChange={(e) => setForm((p) => ({ ...p, fromName: e.target.value }))}
                      placeholder="Rare Global Support"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-slate-700">
                      Your Gmail Address (Display)
                    </label>
                    <input
                      type="email"
                      value={form.fromEmail}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          fromEmail: e.target.value,
                          user: e.target.value,
                        }))
                      }
                      placeholder="e.g. yourname@gmail.com"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-slate-700">
                      Reply-To Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={form.replyTo}
                      onChange={(e) => setForm((p) => ({ ...p, replyTo: e.target.value }))}
                      placeholder="info@rareeducation.in"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                    />
                  </div>
                </div>

                <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold text-slate-800">
                      1-Minute Setup: Open{" "}
                      <a
                        href="https://script.google.com/home/start"
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 underline"
                      >
                        script.google.com
                      </a>{" "}
                      → Paste code below → Deploy → Web app (Execute as: <strong>Me</strong>, Who has access: <strong>Anyone</strong>) → Paste URL above.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const code = `function doPost(e) {\n  var d = JSON.parse(e.postData.contents);\n  GmailApp.sendEmail(d.to, d.subject, d.text || "", {\n    htmlBody: d.html || "",\n    name: d.fromName || "Rare Global Support",\n    replyTo: d.replyTo || undefined\n  });\n  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);\n}`;
                        navigator.clipboard.writeText(code);
                        setCopiedGas(true);
                        setTimeout(() => setCopiedGas(false), 2000);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0071E3] text-white text-[10.5px] font-medium cursor-pointer"
                    >
                      {copiedGas ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedGas ? "Copied!" : "Copy Script"}</span>
                    </button>
                  </div>
                  <pre className="text-[10px] font-mono bg-slate-950 text-slate-200 p-2.5 rounded overflow-x-auto leading-relaxed">
{`function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  GmailApp.sendEmail(d.to, d.subject, d.text || "", {
    htmlBody: d.html || "",
    name: d.fromName || "Rare Global Support",
    replyTo: d.replyTo || undefined
  });
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}`}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    {form.apiProvider === "brevo_api" ? "Brevo API Key" : "Resend API Key"}{" "}
                    {form.hasPassword ? "(Saved)" : "*"}
                  </label>
                  <div className="relative">
                    <input
                      type={showPass ? "text" : "password"}
                      required={form.enabled && !form.hasPassword}
                      value={form.pass}
                      onChange={(e) => setForm((p) => ({ ...p, pass: e.target.value }))}
                      placeholder={
                        form.hasPassword
                          ? "Saved (enter new only to change)"
                          : form.apiProvider === "brevo_api"
                          ? "xkeysib-..."
                          : "re_..."
                      }
                      className="w-full pl-3 pr-9 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Verified From Email *
                  </label>
                  <input
                    type="email"
                    required={form.enabled}
                    value={form.fromEmail}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        fromEmail: e.target.value,
                        user: e.target.value,
                      }))
                    }
                    placeholder="e.g. yourname@gmail.com or info@rareeducation.in"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Sender Display Name
                  </label>
                  <input
                    type="text"
                    value={form.fromName}
                    onChange={(e) => setForm((p) => ({ ...p, fromName: e.target.value }))}
                    placeholder="Rare Global Support"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Reply-To Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={form.replyTo}
                    onChange={(e) => setForm((p) => ({ ...p, replyTo: e.target.value }))}
                    placeholder="info@rareeducation.in"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                  />
                </div>
              </div>
            )}
          </div>
        ) : form.mode === "custom_smtp" ? (
          /* ================= CUSTOM / SERVER EMAIL SMTP INPUTS ================= */
          <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
              <h3 className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                <Server className="w-3.5 h-3.5 text-slate-700" />
                <span>Server Email SMTP Credentials</span>
              </h3>
              <div className="flex flex-wrap items-center gap-1.5">
                {SERVER_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        host: preset.host,
                        port: preset.port,
                        secure: preset.secure,
                      }))
                    }
                    className="px-2 py-1 rounded-md bg-white hover:bg-slate-100 border border-slate-200 text-[10.5px] font-medium text-slate-700 cursor-pointer transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="sm:col-span-2 space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  SMTP Server Host *
                </label>
                <input
                  type="text"
                  required={form.enabled}
                  value={form.host}
                  onChange={(e) => setForm((p) => ({ ...p, host: e.target.value }))}
                  placeholder="e.g. mail.rareeducation.in or smtp.hostinger.com"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  SMTP Port *
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    required={form.enabled}
                    min={1}
                    max={65535}
                    value={form.port}
                    onChange={(e) => {
                      const nextPort = Number(e.target.value) || 587;
                      setForm((p) => ({
                        ...p,
                        port: nextPort,
                        secure: nextPort === 465 ? true : nextPort === 587 ? false : p.secure,
                      }));
                    }}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, port: 465, secure: true }))}
                    className="px-2 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[10.5px] font-medium cursor-pointer"
                  >
                    465
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, port: 587, secure: false }))}
                    className="px-2 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[10.5px] font-medium cursor-pointer"
                  >
                    587
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Encryption / Security *
                </label>
                <select
                  value={form.secure ? "ssl" : "tls"}
                  onChange={(e) => {
                    const useSsl = e.target.value === "ssl";
                    setForm((p) => ({
                      ...p,
                      secure: useSsl,
                      port: useSsl && p.port === 587 ? 465 : !useSsl && p.port === 465 ? 587 : p.port,
                    }));
                  }}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                >
                  <option value="ssl">SSL / TLS (Port 465)</option>
                  <option value="tls">STARTTLS (Port 587)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  SMTP Username / Email *
                </label>
                <input
                  type="text"
                  required={form.enabled}
                  value={form.user}
                  onChange={(e) => setForm((p) => ({ ...p, user: e.target.value }))}
                  placeholder="e.g. support@rareeducation.in"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  SMTP Password {form.hasPassword ? "(Saved)" : "*"}
                </label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    required={form.enabled && !form.hasPassword}
                    value={form.pass}
                    onChange={(e) => setForm((p) => ({ ...p, pass: e.target.value }))}
                    placeholder={
                      form.hasPassword
                        ? "Saved (enter new only to change)"
                        : "Enter email / SMTP password"
                    }
                    className="w-full pl-3 pr-9 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Sender Display Name
                </label>
                <input
                  type="text"
                  value={form.fromName}
                  onChange={(e) => setForm((p) => ({ ...p, fromName: e.target.value }))}
                  placeholder="Rare Global Support"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  From Email Address
                </label>
                <input
                  type="email"
                  value={form.fromEmail}
                  onChange={(e) => setForm((p) => ({ ...p, fromEmail: e.target.value }))}
                  placeholder="support@rareeducation.in (or same as username)"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Reply-To Email (Optional)
                </label>
                <input
                  type="email"
                  value={form.replyTo}
                  onChange={(e) => setForm((p) => ({ ...p, replyTo: e.target.value }))}
                  placeholder="info@rareeducation.in"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
            </div>
          </div>
        ) : (
          /* ================= GMAIL APP PASSWORD INPUTS ================= */
          <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
              <h3 className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-slate-700" />
                <span>Gmail / Google Workspace App Password Setup</span>
              </h3>
              <span className="text-[11px] font-mono text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                Host: smtp.gmail.com
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Gmail Address *
                </label>
                <input
                  type="email"
                  required={form.enabled}
                  value={form.user}
                  onChange={(e) => setForm((p) => ({ ...p, user: e.target.value }))}
                  placeholder="e.g. yourname@gmail.com"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  16-Digit Gmail App Password {form.hasPassword ? "(Saved)" : "*"}
                </label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    required={form.enabled && !form.hasPassword}
                    value={form.pass}
                    onChange={(e) => setForm((p) => ({ ...p, pass: e.target.value }))}
                    placeholder={
                      form.hasPassword
                        ? "Saved (enter new only to change)"
                        : "e.g. abcd efgh ijkl mnop"
                    }
                    className="w-full pl-3 pr-9 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <p className="text-[10.5px] text-slate-500">
                  Spaces are automatically trimmed. Use Google 2FA App Password, not normal Gmail login password.
                </p>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Gmail Port &amp; Security
                </label>
                <select
                  value={form.port === 465 ? "465" : "587"}
                  onChange={(e) => {
                    const p = Number(e.target.value);
                    setForm((prev) => ({
                      ...prev,
                      port: p,
                      secure: p === 465,
                    }));
                  }}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                >
                  <option value="587">Port 587 — STARTTLS (Recommended)</option>
                  <option value="465">Port 465 — SSL / TLS (Use if 587 blocked)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Sender Display Name
                </label>
                <input
                  type="text"
                  value={form.fromName}
                  onChange={(e) => setForm((p) => ({ ...p, fromName: e.target.value }))}
                  placeholder="Rare Global Support"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  From Email (Optional)
                </label>
                <input
                  type="email"
                  value={form.fromEmail}
                  onChange={(e) => setForm((p) => ({ ...p, fromEmail: e.target.value }))}
                  placeholder="Defaults to Gmail address"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Reply-To Email (Optional)
                </label>
                <input
                  type="email"
                  value={form.replyTo}
                  onChange={(e) => setForm((p) => ({ ...p, replyTo: e.target.value }))}
                  placeholder="info@rareeducation.in"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
            </div>
          </div>
        )}

        {/* ================= DYNAMIC AUTO-REPLY EMAIL SETTINGS ================= */}
        <div className="rounded-xl border border-indigo-200/90 bg-indigo-50/35 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-indigo-200/70">
            <div className="space-y-0.5">
              <h3 className="text-xs sm:text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                <MessageSquareText className="w-4 h-4 text-indigo-700" />
                <span>Automatic Reply Email Settings (Website Lead &amp; Contact Forms)</span>
              </h3>
              <p className="text-[11px] text-slate-600">
                Whenever a student or visitor submits any inquiry form with an email address, this automated reply is sent from your active Gmail / SMTP configuration.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    autoReply: { ...DEFAULT_LEAD_AUTO_REPLY, enabled: p.autoReply.enabled },
                  }))
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-[11px] font-medium text-slate-700 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Default</span>
              </button>
              <label className="inline-flex items-center gap-2 cursor-pointer px-3 py-1.5 rounded-lg bg-white border border-indigo-200">
                <input
                  type="checkbox"
                  checked={form.autoReply.enabled}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      autoReply: { ...p.autoReply, enabled: e.target.checked },
                    }))
                  }
                  className="w-3.5 h-3.5 accent-indigo-700"
                />
                <span className="text-[11px] font-semibold text-slate-800">
                  Auto-Reply Active
                </span>
              </label>
            </div>
          </div>

          {/* Optional Admin Alert Toggle */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end bg-white/80 border border-indigo-100 rounded-xl p-3.5">
            <div className="md:col-span-5 flex items-center gap-2.5">
              <input
                id="notifyAdminToggle"
                type="checkbox"
                checked={form.autoReply.notifyAdmin}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    autoReply: { ...p.autoReply, notifyAdmin: e.target.checked },
                  }))
                }
                className="w-4 h-4 accent-indigo-700 cursor-pointer"
              />
              <label htmlFor="notifyAdminToggle" className="cursor-pointer">
                <span className="block text-xs font-semibold text-slate-800">
                  Also Email Admin on Every New Inquiry
                </span>
                <span className="block text-[10.5px] text-slate-500">
                  Receive instant copy of new lead details in your inbox.
                </span>
              </label>
            </div>

            <div className="md:col-span-7 space-y-1">
              <label className="block text-[11px] font-medium text-slate-700">
                Admin Notification Email (Optional — defaults to Gmail / Reply-To)
              </label>
              <input
                type="email"
                value={form.autoReply.adminEmail}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    autoReply: { ...p.autoReply, adminEmail: e.target.value },
                  }))
                }
                placeholder={form.replyTo || form.user || "admissions@rareeducation.in"}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
              />
            </div>
          </div>

          {/* Dynamic Variables Helper Chips */}
          <div className="space-y-1.5">
            <span className="block text-[11px] font-semibold text-slate-700">
              Click any variable below to append it into the Auto-Reply Message Body:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {AUTO_REPLY_PLACEHOLDERS.map((ph) => (
                <button
                  key={ph.token}
                  type="button"
                  title={ph.description}
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      autoReply: {
                        ...p.autoReply,
                        body: p.autoReply.body
                          ? `${p.autoReply.body} ${ph.token}`
                          : ph.token,
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white hover:bg-indigo-100 border border-indigo-200 text-[11px] font-mono text-indigo-800 cursor-pointer transition-colors"
                >
                  <span>{ph.token}</span>
                  <span className="text-[10px] font-sans text-slate-500">({ph.description})</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                Email Top Badge Text
              </label>
              <input
                type="text"
                value={form.autoReply.badgeText}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    autoReply: { ...p.autoReply, badgeText: e.target.value },
                  }))
                }
                placeholder="RARE EDUCATION • ADMISSIONS DESK"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                Email Banner Heading
              </label>
              <input
                type="text"
                value={form.autoReply.heading}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    autoReply: { ...p.autoReply, heading: e.target.value },
                  }))
                }
                placeholder="We Have Received Your Admission Inquiry"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Auto-Reply Email Subject *
            </label>
            <input
              type="text"
              required={form.autoReply.enabled}
              value={form.autoReply.subject}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  autoReply: { ...p.autoReply, subject: e.target.value },
                }))
              }
              placeholder="Thank You for Your MBBS Abroad Inquiry, {{name}} – Rare Education"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Dynamic Auto-Reply Message Body (Blank line starts a new paragraph) *
            </label>
            <textarea
              rows={7}
              required={form.autoReply.enabled}
              value={form.autoReply.body}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  autoReply: { ...p.autoReply, body: e.target.value },
                }))
              }
              className="w-full px-3 py-2.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 leading-relaxed"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Footer Note / Helpline Disclaimer
            </label>
            <input
              type="text"
              value={form.autoReply.footerNote}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  autoReply: { ...p.autoReply, footerNote: e.target.value },
                }))
              }
              placeholder="This is an automated confirmation email from Rare Education Consultancy Pvt Ltd."
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-[11px] text-slate-500">
            {form.lastTestedAt ? (
              <span>
                Last tested:{" "}
                <strong
                  className={
                    form.lastTestStatus === "success" ? "text-emerald-700" : "text-rose-700"
                  }
                >
                  {form.lastTestStatus === "success" ? "Passed" : "Failed"}
                </strong>{" "}
                ({new Date(form.lastTestedAt).toLocaleString("en-IN")})
                {form.lastTestMessage ? ` — ${form.lastTestMessage}` : ""}
              </span>
            ) : (
              <span>Not tested from Admin Panel yet.</span>
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#005bb8] text-white text-xs font-medium cursor-pointer disabled:opacity-50 transition-colors"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>{saving ? "Saving SMTP..." : "Save SMTP Settings"}</span>
          </button>
        </div>
      </form>

      {/* ================= LIVE EMAIL TESTING DESK ================= */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
          <div>
            <h3 className="text-xs sm:text-sm font-semibold text-slate-900 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Live Email Delivery Tester</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Send a real test email right now to verify either your typed credentials or your active saved configuration.
            </p>
          </div>
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Recipient Email (Send Test Mail To) *
            </label>
            <input
              type="email"
              value={testTo}
              onChange={(e) => setTestTo(e.target.value)}
              placeholder="e.g. shohrab0000@gmail.com"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Test Subject
            </label>
            <input
              type="text"
              value={testSubject}
              onChange={(e) => setTestSubject(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-slate-700">
            Test Email Body Message
          </label>
          <textarea
            rows={2}
            value={testMessage}
            onChange={(e) => setTestMessage(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={testing}
            onClick={() => handleRunTest(false)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium cursor-pointer disabled:opacity-50 transition-colors"
          >
            {testing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>{testing ? "Sending Test..." : "Test Above Inputs & Send Email"}</span>
          </button>

          <button
            type="button"
            disabled={testing}
            onClick={() => handleRunTest(true, false)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-medium cursor-pointer disabled:opacity-50 transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-emerald-600" />
            <span>Test Active Saved Server Config</span>
          </button>

          <button
            type="button"
            disabled={testing}
            onClick={() => handleRunTest(false, true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium cursor-pointer disabled:opacity-50 transition-colors"
          >
            <MessageSquareText className="w-3.5 h-3.5" />
            <span>Send Auto-Reply Template Test</span>
          </button>
        </div>

        {testResult && (
          <div
            className={`p-4 rounded-xl border text-xs space-y-2 ${
              testResult.sent
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-rose-50 border-rose-200 text-rose-900"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold">
                {testResult.sent ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                )}
                <span>
                  {testResult.sent
                    ? "Test Email Delivered Successfully!"
                    : "Email Delivery Failed"}
                </span>
              </div>
              {testResult.diagnostics && (
                <span className="text-[11px] font-mono opacity-80">
                  {testResult.diagnostics.durationMs} ms
                </span>
              )}
            </div>

            {testResult.error && (
              <p className="font-mono text-[11px] bg-white/80 p-2 rounded border border-rose-200 break-all">
                {testResult.error}
              </p>
            )}

            {testResult.messageId && (
              <p className="text-[11px] font-mono">
                Message ID: <strong>{testResult.messageId}</strong>
              </p>
            )}

            {testResult.diagnostics && (
              <div className="flex flex-wrap gap-2 pt-1 text-[10.5px]">
                <span className="px-2 py-0.5 rounded bg-white/80 border border-slate-200">
                  Source: {testResult.diagnostics.source}
                </span>
                <span className="px-2 py-0.5 rounded bg-white/80 border border-slate-200">
                  Mode: {testResult.diagnostics.mode}
                </span>
                <span className="px-2 py-0.5 rounded bg-white/80 border border-slate-200 font-mono">
                  {testResult.diagnostics.host}:{testResult.diagnostics.port} (
                  {testResult.diagnostics.secure ? "SSL/TLS" : "STARTTLS"})
                </span>
                <span className="px-2 py-0.5 rounded bg-white/80 border border-slate-200">
                  User: {testResult.diagnostics.user}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
