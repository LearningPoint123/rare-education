"use client";

import { useEffect, useState } from "react";
import {
  Globe,
  Cloud,
  Key,
  Database,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Save,
  Loader2,
  Sparkles,
  Wifi,
} from "lucide-react";

interface EnvFormState {
  siteUrl: string;
  googleSiteVerification: string;
  cloudinaryEnabled: boolean;
  cloudinaryCloudName: string;
  cloudinaryApiKey: string;
  cloudinaryApiSecret: string;
  hasCloudinarySecret: boolean;
  masterAdminSecret: string;
  hasMasterAdminSecret: boolean;
  lastCloudinaryTestAt: string | null;
  lastCloudinaryTestStatus: "success" | "failed" | "";
  lastCloudinaryTestMessage: string;
}

interface ActiveSummary {
  siteUrl: string;
  siteUrlSource: "database" | "environment" | "default";
  googleSiteVerification: string;
  cloudinaryConfigured: boolean;
  cloudinarySource: "database" | "environment" | "none";
  cloudinaryCloudName: string;
  masterAdminSecretSource: "database" | "environment" | "default";
}

interface ServerEnvInfo {
  nodeEnv: string;
  mongodbHost: string;
  jwtConfigured: boolean;
  envSiteUrl: string;
  envGoogleVerification: string;
  envCloudinaryCloudName: string;
  envCloudinaryConfigured: boolean;
  envMasterSecretConfigured: boolean;
}

export default function RuntimeEnvPanel({ embedded = false }: { embedded?: boolean }) {
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingCloud, setTestingCloud] = useState(false);

  const [showCloudSecret, setShowCloudSecret] = useState(false);
  const [showMasterSecret, setShowMasterSecret] = useState(false);

  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [cloudTestResult, setCloudTestResult] = useState<{
    ok: boolean;
    message: string;
    source?: string;
  } | null>(null);

  const [activeSummary, setActiveSummary] = useState<ActiveSummary | null>(null);
  const [serverInfo, setServerInfo] = useState<ServerEnvInfo | null>(null);

  const [form, setForm] = useState<EnvFormState>({
    siteUrl: "",
    googleSiteVerification: "",
    cloudinaryEnabled: false,
    cloudinaryCloudName: "",
    cloudinaryApiKey: "",
    cloudinaryApiSecret: "",
    hasCloudinarySecret: false,
    masterAdminSecret: "",
    hasMasterAdminSecret: false,
    lastCloudinaryTestAt: null,
    lastCloudinaryTestStatus: "",
    lastCloudinaryTestMessage: "",
  });

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/admin/env-settings", { cache: "no-store" });
        if (res.status === 401 || res.status === 403) {
          if (active) setAuthorized(false);
          return;
        }
        const data = await res.json();
        if (!active) return;
        if (res.ok && data.success) {
          setAuthorized(true);
          const rec = data.runtimeEnvConfig || {};
          setForm({
            siteUrl: rec.siteUrl || "",
            googleSiteVerification: rec.googleSiteVerification || "",
            cloudinaryEnabled: Boolean(rec.cloudinaryEnabled),
            cloudinaryCloudName: rec.cloudinaryCloudName || "",
            cloudinaryApiKey: rec.cloudinaryApiKey || "",
            cloudinaryApiSecret: "",
            hasCloudinarySecret: Boolean(rec.hasCloudinarySecret),
            masterAdminSecret: "",
            hasMasterAdminSecret: Boolean(rec.hasMasterAdminSecret),
            lastCloudinaryTestAt: rec.lastCloudinaryTestAt || null,
            lastCloudinaryTestStatus: rec.lastCloudinaryTestStatus || "",
            lastCloudinaryTestMessage: rec.lastCloudinaryTestMessage || "",
          });
          if (data.activeSummary) setActiveSummary(data.activeSummary);
          if (data.serverEnvInfo) setServerInfo(data.serverEnvInfo);
        } else {
          setAuthorized(true);
          setBanner({ type: "err", text: data.error || "Failed to load dynamic environment settings." });
        }
      } catch {
        if (active) {
          setAuthorized(true);
          setBanner({ type: "err", text: "Network error loading environment settings." });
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
    return null;
  }

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-slate-700" />
        <span>Loading Dynamic Environment Settings...</span>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/env-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteUrl: form.siteUrl,
          googleSiteVerification: form.googleSiteVerification,
          cloudinaryEnabled: form.cloudinaryEnabled,
          cloudinaryCloudName: form.cloudinaryCloudName,
          cloudinaryApiKey: form.cloudinaryApiKey,
          cloudinaryApiSecret: form.cloudinaryApiSecret,
          masterAdminSecret: form.masterAdminSecret,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setBanner({ type: "err", text: data.error || "Failed to save environment settings." });
      } else {
        const rec = data.runtimeEnvConfig || {};
        setForm((prev) => ({
          ...prev,
          ...rec,
          cloudinaryApiSecret: "",
          masterAdminSecret: "",
        }));
        if (data.activeSummary) setActiveSummary(data.activeSummary);
        setBanner({
          type: "ok",
          text: data.message || "Environment settings saved cleanly.",
        });
      }
    } catch {
      setBanner({ type: "err", text: "Error saving dynamic environment settings." });
    } finally {
      setSaving(false);
    }
  };

  const handleTestCloudinary = async (useSavedActive: boolean) => {
    setTestingCloud(true);
    setCloudTestResult(null);
    try {
      const res = await fetch("/api/admin/env-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          useSavedActive,
          cloudinaryCloudName: form.cloudinaryCloudName,
          cloudinaryApiKey: form.cloudinaryApiKey,
          cloudinaryApiSecret: form.cloudinaryApiSecret,
        }),
      });
      const data = await res.json();
      if (data.result) {
        setCloudTestResult({
          ok: Boolean(data.result.ok),
          message: data.result.message || "Test finished.",
          source: data.result.source,
        });
      } else {
        setCloudTestResult({ ok: false, message: data.error || "Cloudinary test failed." });
      }
    } catch {
      setCloudTestResult({ ok: false, message: "Network error testing Cloudinary." });
    } finally {
      setTestingCloud(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="p-2 rounded-xl bg-slate-900 text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <h2 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight">
              Dynamic Environment &amp; Integration Settings
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
              DB Overrides .env Dynamically
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Manage <strong>Public Site URL</strong>, <strong>Cloudinary Media CDN</strong>, <strong>Google Search Verification</strong>, and <strong>Master Admin Secret</strong> directly from Super Admin without touching Render `.env` files.
          </p>
        </div>
      </div>

      {/* Bootstrap Status Pills */}
      {serverInfo && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>
                <p className="font-medium text-slate-900">MongoDB Atlas</p>
                <p className="text-[10.5px] text-slate-500 truncate max-w-[170px]">
                  {serverInfo.mongodbHost || "Connected"}
                </p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-medium">
              Connected
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-blue-600 shrink-0" />
              <div>
                <p className="font-medium text-slate-900">Active Site URL</p>
                <p className="text-[10.5px] text-slate-500 truncate max-w-[170px]">
                  {activeSummary?.siteUrl || serverInfo.envSiteUrl || "Default"}
                </p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded bg-white text-slate-700 border border-slate-200 text-[10px] font-medium uppercase">
              {activeSummary?.siteUrlSource || "env"}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Cloud className="w-4 h-4 text-indigo-600 shrink-0" />
              <div>
                <p className="font-medium text-slate-900">Cloudinary CDN</p>
                <p className="text-[10.5px] text-slate-500 truncate max-w-[170px]">
                  {activeSummary?.cloudinaryCloudName || "Not Configured"}
                </p>
              </div>
            </div>
            <span
              className={`px-2 py-0.5 rounded border text-[10px] font-medium uppercase ${
                activeSummary?.cloudinaryConfigured
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-800 border-amber-200"
              }`}
            >
              {activeSummary?.cloudinarySource || "none"}
            </span>
          </div>
        </div>
      )}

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

      <form onSubmit={handleSave} className="space-y-5">
        {/* 1. Public Domain & Google Verification */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
            <h3 className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-blue-600" />
              <span>Website Domain &amp; SEO Verification (`NEXT_PUBLIC_SITE_URL`)</span>
            </h3>
            {typeof window !== "undefined" && (
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({ ...p, siteUrl: window.location.origin }))
                }
                className="px-2.5 py-1 rounded-md bg-white hover:bg-slate-100 border border-slate-200 text-[10.5px] font-medium text-slate-700 cursor-pointer"
              >
                Use Current URL ({typeof window !== "undefined" ? window.location.origin : ""})
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                Public Site URL (Overrides `NEXT_PUBLIC_SITE_URL`)
              </label>
              <input
                type="url"
                value={form.siteUrl}
                onChange={(e) => setForm((p) => ({ ...p, siteUrl: e.target.value }))}
                placeholder={
                  serverInfo?.envSiteUrl
                    ? `Leave blank to use .env (${serverInfo.envSiteUrl})`
                    : "e.g. https://rare-education.onrender.com"
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
              />
              <p className="text-[10.5px] text-slate-500">
                Used for complaint email portal links, password reset links, sitemap.xml, robots.txt &amp; SEO canonicals.
              </p>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                Google Site Verification Code (`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`)
              </label>
              <input
                type="text"
                value={form.googleSiteVerification}
                onChange={(e) =>
                  setForm((p) => ({ ...p, googleSiteVerification: e.target.value }))
                }
                placeholder="Paste Google Search Console verification token (optional)"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 font-mono"
              />
            </div>
          </div>
        </div>

        {/* 2. Cloudinary Media CDN */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
            <h3 className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
              <Cloud className="w-3.5 h-3.5 text-indigo-600" />
              <span>Cloudinary Image Storage Override (`CLOUDINARY_*`)</span>
            </h3>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.cloudinaryEnabled}
                onChange={(e) =>
                  setForm((p) => ({ ...p, cloudinaryEnabled: e.target.checked }))
                }
                className="w-4 h-4 accent-slate-900 cursor-pointer"
              />
              <span>Use DB Cloudinary Credentials</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                Cloud Name {form.cloudinaryEnabled ? "*" : ""}
              </label>
              <input
                type="text"
                required={form.cloudinaryEnabled}
                value={form.cloudinaryCloudName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, cloudinaryCloudName: e.target.value }))
                }
                placeholder={serverInfo?.envCloudinaryCloudName || "e.g. a8ozfftc"}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                Cloudinary API Key {form.cloudinaryEnabled ? "*" : ""}
              </label>
              <input
                type="text"
                required={form.cloudinaryEnabled}
                value={form.cloudinaryApiKey}
                onChange={(e) =>
                  setForm((p) => ({ ...p, cloudinaryApiKey: e.target.value }))
                }
                placeholder="Enter Cloudinary API Key"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                Cloudinary API Secret {form.hasCloudinarySecret ? "(Saved)" : ""}
              </label>
              <div className="relative">
                <input
                  type={showCloudSecret ? "text" : "password"}
                  required={form.cloudinaryEnabled && !form.hasCloudinarySecret}
                  value={form.cloudinaryApiSecret}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, cloudinaryApiSecret: e.target.value }))
                  }
                  placeholder={
                    form.hasCloudinarySecret
                      ? "Saved (enter new only to change)"
                      : "Enter Cloudinary API Secret"
                  }
                  className="w-full pl-3 pr-9 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowCloudSecret((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showCloudSecret ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={testingCloud}
                onClick={() => handleTestCloudinary(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-medium cursor-pointer disabled:opacity-50"
              >
                {testingCloud ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Wifi className="w-3.5 h-3.5 text-indigo-600" />
                )}
                <span>Test Typed Cloudinary Inputs</span>
              </button>
              <button
                type="button"
                disabled={testingCloud}
                onClick={() => handleTestCloudinary(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium cursor-pointer disabled:opacity-50"
              >
                <span>Test Active Saved / .env Cloudinary</span>
              </button>
            </div>

            {cloudTestResult && (
              <span
                className={`text-[11px] font-medium px-2.5 py-1 rounded-lg border ${
                  cloudTestResult.ok
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-rose-50 text-rose-700 border-rose-200"
                }`}
              >
                {cloudTestResult.message}
              </span>
            )}
          </div>
        </div>

        {/* 3. Master Admin Secret */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200/70">
            <h3 className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-amber-600" />
              <span>Super Admin Registration Secret (`MASTER_ADMIN_SECRET`)</span>
            </h3>
            <span className="text-[10.5px] text-slate-500">
              Active source: <strong>{activeSummary?.masterAdminSecretSource || "default"}</strong>
            </span>
          </div>

          <div className="max-w-md space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Master Security Key Override{" "}
              {form.hasMasterAdminSecret ? "(Saved in DB)" : "(Optional)"}
            </label>
            <div className="relative">
              <input
                type={showMasterSecret ? "text" : "password"}
                value={form.masterAdminSecret}
                onChange={(e) =>
                  setForm((p) => ({ ...p, masterAdminSecret: e.target.value }))
                }
                placeholder={
                  form.hasMasterAdminSecret
                    ? "Saved in DB (enter new only to change)"
                    : "Leave blank to keep .env / default"
                }
                className="w-full pl-3 pr-9 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowMasterSecret((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showMasterSecret ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-[11px] text-slate-500">
            Note: Database connection (`MONGODB_URI`) and session signing (`JWT_SECRET`) remain server-boot env variables.
          </p>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer disabled:opacity-50 transition-colors"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>{saving ? "Saving Env Settings..." : "Save Dynamic Env Settings"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
