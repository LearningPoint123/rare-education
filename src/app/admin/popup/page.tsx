"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import {
  Sparkles,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Eye,
  Upload,
  Sliders,
  X,
  User,
  Mail,
  Phone,
  MapPin,
  Send,
  Building2,
  GraduationCap,
  Globe2,
  RefreshCw,
  Clock,
  Layers,
  HelpCircle,
} from "lucide-react";

interface PopupConfig {
  isActive: boolean;
  title: string;
  subtitle: string;
  bannerBadge: string;
  bannerHeading: string;
  bannerText: string;
  bannerImageUrl: string;
  buttonText: string;
  targetAudience: "All" | "B2B Partners" | "Students & Parents";
  delaySeconds: number;
  showOncePerSession: boolean;
  fieldsConfig: {
    showCountrySelect: boolean;
    showInquiryType: boolean;
    showCity: boolean;
  };
}

const DEFAULT_CONFIG: PopupConfig = {
  isActive: true,
  title: "Admission Enquiry",
  subtitle: "Fill in your details and we'll get back to you",
  bannerBadge: "Rare Education",
  bannerHeading: "MBBS Admission Experts",
  bannerText:
    "Empowering medical aspirants with structured & transparent admission guidance in India and abroad.",
  bannerImageUrl:
    "https://images.unsplash.com/photo-1594824813665-983050965e6d?q=80&w=800&auto=format&fit=crop",
  buttonText: "Submit Enquiry",
  targetAudience: "All",
  delaySeconds: 3,
  showOncePerSession: true,
  fieldsConfig: {
    showCountrySelect: true,
    showInquiryType: true,
    showCity: true,
  },
};

interface DestinationOption {
  _id?: string;
  country: string;
  tag?: string;
  isActive?: boolean;
}

export default function AdminPopupPage() {
  const [config, setConfig] = useState<PopupConfig>(DEFAULT_CONFIG);
  const [countries, setCountries] = useState<DestinationOption[]>([
    { country: "Uzbekistan", tag: "Direct Contractor Seat" },
    { country: "Mongolia", tag: "Emerging Medical Hub" },
    { country: "Philippines", tag: "US-Based Curriculum" },
  ]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Live preview test modal state
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [previewRole, setPreviewRole] = useState<"student" | "b2b">("student");

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchPopupConfig();
    fetch("/api/destinations")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.destinations) && data.destinations.length > 0) {
          const activeList = data.destinations.filter(
            (d: DestinationOption) => d.isActive !== false && d.country
          );
          if (activeList.length > 0) {
            setCountries(activeList);
          }
        }
      })
      .catch(() => {});
  }, []);

  const fetchPopupConfig = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/popup-modal");
      const data = await res.json();
      if (data.success && data.popup) {
        setConfig({
          isActive: data.popup.isActive ?? true,
          title: data.popup.title || DEFAULT_CONFIG.title,
          subtitle: data.popup.subtitle || DEFAULT_CONFIG.subtitle,
          bannerBadge: data.popup.bannerBadge || DEFAULT_CONFIG.bannerBadge,
          bannerHeading: data.popup.bannerHeading || DEFAULT_CONFIG.bannerHeading,
          bannerText: data.popup.bannerText || DEFAULT_CONFIG.bannerText,
          bannerImageUrl: data.popup.bannerImageUrl || DEFAULT_CONFIG.bannerImageUrl,
          buttonText: data.popup.buttonText || DEFAULT_CONFIG.buttonText,
          targetAudience: data.popup.targetAudience || DEFAULT_CONFIG.targetAudience,
          delaySeconds: data.popup.delaySeconds ?? 3,
          showOncePerSession: data.popup.showOncePerSession ?? true,
          fieldsConfig: {
            showCountrySelect: data.popup.fieldsConfig?.showCountrySelect ?? true,
            showInquiryType: data.popup.fieldsConfig?.showInquiryType ?? true,
            showCity: data.popup.fieldsConfig?.showCity ?? true,
          },
        });
      }
    } catch (err) {
      console.error("Failed to fetch popup config:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/popup-modal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = await res.json();

      if (data.success) {
        setStatusMessage({
          type: "success",
          text: "Popup settings successfully saved and applied to homepage!",
        });
      } else {
        throw new Error(data.error || "Failed to save settings.");
      }
    } catch (err: any) {
      setStatusMessage({
        type: "error",
        text: err.message || "Failed to save popup settings.",
      });
    } finally {
      setSaving(false);
      setTimeout(() => setStatusMessage(null), 5000);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file (PNG, JPG, WEBP).");
      return;
    }

    setUploadingImage(true);
    setStatusMessage(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "popup_banners");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Image upload failed.");
      }

      const uploadedUrl =
        data.url ||
        data.secure_url ||
        data.imageUrl ||
        data.data?.url ||
        data.data?.secure_url;

      if (!uploadedUrl) {
        throw new Error("No image URL returned from upload server.");
      }

      // Update config state with uploaded image
      const updatedConfig = { ...config, bannerImageUrl: uploadedUrl };
      setConfig(updatedConfig);

      // Auto-save immediately to database so popup updates in real-time
      const saveRes = await fetch("/api/popup-modal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedConfig),
      });
      const saveData = await saveRes.json();

      if (saveData.success) {
        setStatusMessage({
          type: "success",
          text: "Image uploaded and applied successfully to live popup!",
        });
      } else {
        setStatusMessage({
          type: "success",
          text: "Image uploaded! Click 'Save Settings' to persist all changes.",
        });
      }
    } catch (err: any) {
      console.error("Popup image upload error:", err);
      setStatusMessage({
        type: "error",
        text: err.message || "Failed to upload image. Please try again.",
      });
      alert(err.message || "Failed to upload image.");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setTimeout(() => setStatusMessage(null), 5000);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-600 mb-3" />
        <p className="text-sm font-semibold">Loading popup settings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2.5 mb-1.5">
            <div className="w-8 h-8 rounded-lg bg-blue-500/15 text-blue-600 flex items-center justify-center border border-blue-500/30">
              <Sliders className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              LEAD GENERATION &amp; B2B MODAL
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Homepage Lead &amp; B2B Popup Manager
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Configure the automatic high-converting admission enquiry and B2B partner modal displayed to homepage visitors.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setShowLivePreview(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs sm:text-sm transition-all shadow-2xs cursor-pointer active:scale-95"
          >
            <Eye className="w-4 h-4 text-blue-600" />
            <span>Test Live Popup</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs sm:text-sm transition-all shadow-md shadow-blue-600/20 cursor-pointer active:scale-95 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{saving ? "Saving Changes..." : "Save Settings"}</span>
          </button>
        </div>
      </div>

      {/* Status banner */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl text-xs font-semibold flex items-center gap-2 animate-fade-in ${
            statusMessage.type === "success"
              ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
              : "bg-rose-50 border border-rose-200 text-rose-800"
          }`}
        >
          {statusMessage.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Main Grid: Form Settings & Live Preview side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Columns (Form Controls): 7 cols */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: Activation & Display Behavior */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-blue-600" />
                  <span>Activation &amp; Trigger Timing</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Control whether the popup is shown and how quickly it triggers.
                </p>
              </div>

              {/* Master Active Toggle */}
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.isActive}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, isActive: e.target.checked }))
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                <span className="ml-2.5 text-xs font-bold text-slate-800">
                  {config.isActive ? (
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Live on Site
                    </span>
                  ) : (
                    <span className="text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      Inactive
                    </span>
                  )}
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Display Delay (Seconds)
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={config.delaySeconds}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        delaySeconds: Math.max(0, Number(e.target.value)),
                      }))
                    }
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Seconds after visitor lands on the homepage before popup triggers (Default: 3s).
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Target Audience
                </label>
                <select
                  value={config.targetAudience}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      targetAudience: e.target.value as any,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                >
                  <option value="All">All Visitors (Students, Parents &amp; B2B)</option>
                  <option value="Students & Parents">Students &amp; Parents Only</option>
                  <option value="B2B Partners">Education Consultants &amp; B2B Only</option>
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  Defines default role focus in lead categorization.
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-800">
                  Smart Frequency Cap (Show Once Per Session)
                </span>
                <p className="text-[11px] text-slate-400">
                  If closed or submitted, do not show again to the same user for 24 hours.
                </p>
              </div>
              <input
                type="checkbox"
                checked={config.showOncePerSession}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    showOncePerSession: e.target.checked,
                  }))
                }
                className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Card 2: Left Visual Banner Content */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 pb-3 border-b border-slate-100">
              <Sparkles className="w-4 h-4 text-[#ffdf00]" />
              <span>Left Graphic Banner (Image &amp; Brand Text)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Brand Badge Text
                </label>
                <input
                  type="text"
                  value={config.bannerBadge}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, bannerBadge: e.target.value }))
                  }
                  placeholder="e.g. Rare Education"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Main Headline
                </label>
                <input
                  type="text"
                  value={config.bannerHeading}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, bannerHeading: e.target.value }))
                  }
                  placeholder="e.g. MBBS Admission Experts"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Banner Tagline Description
              </label>
              <textarea
                rows={2}
                value={config.bannerText}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, bannerText: e.target.value }))
                }
                placeholder="Empowering medical aspirants with structured & transparent admission guidance..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            {/* Banner Image Upload & URL */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Banner Doctor Image (Left Side)
              </label>
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <input
                  type="text"
                  value={config.bannerImageUrl}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, bannerImageUrl: e.target.value }))
                  }
                  placeholder="https://... or upload from computer"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 font-mono"
                />

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingImage}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shrink-0 cursor-pointer transition-colors disabled:opacity-50"
                >
                  {uploadingImage ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>{uploadingImage ? "Uploading..." : "Upload Photo"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Card 3: Form Fields & Right Column Settings */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 pb-3 border-b border-slate-100">
              <User className="w-4 h-4 text-emerald-600" />
              <span>Right Column Enquiry Form Text &amp; Fields</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Form Heading
                </label>
                <input
                  type="text"
                  value={config.title}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Admission Enquiry"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Form Subtitle
                </label>
                <input
                  type="text"
                  value={config.subtitle}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, subtitle: e.target.value }))
                  }
                  placeholder="Fill in your details and we'll get back to you"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Submit Button Label
              </label>
              <input
                type="text"
                value={config.buttonText}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, buttonText: e.target.value }))
                }
                placeholder="Submit Enquiry"
                className="w-full sm:w-1/2 px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            {/* Field Toggles */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Enable / Disable Form Fields
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer hover:bg-slate-100/80 transition-colors">
                  <input
                    type="checkbox"
                    checked={config.fieldsConfig.showInquiryType}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        fieldsConfig: {
                          ...prev.fieldsConfig,
                          showInquiryType: e.target.checked,
                        },
                      }))
                    }
                    className="w-4 h-4 rounded text-blue-600"
                  />
                  <span className="text-xs font-semibold text-slate-800">
                    B2B / Student Role Switch
                  </span>
                </label>

                <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer hover:bg-slate-100/80 transition-colors">
                  <input
                    type="checkbox"
                    checked={config.fieldsConfig.showCountrySelect}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        fieldsConfig: {
                          ...prev.fieldsConfig,
                          showCountrySelect: e.target.checked,
                        },
                      }))
                    }
                    className="w-4 h-4 rounded text-blue-600"
                  />
                  <span className="text-xs font-semibold text-slate-800">
                    Target Country Dropdown
                  </span>
                </label>

                <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer hover:bg-slate-100/80 transition-colors">
                  <input
                    type="checkbox"
                    checked={config.fieldsConfig.showCity}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        fieldsConfig: {
                          ...prev.fieldsConfig,
                          showCity: e.target.checked,
                        },
                      }))
                    }
                    className="w-4 h-4 rounded text-blue-600"
                  />
                  <span className="text-xs font-semibold text-slate-800">
                    City / Location Field
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Right Columns (Live Interactive In-Page Mockup): 5 cols */}
        <div className="lg:col-span-5 space-y-4 sticky top-24">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Live Real-Time Preview
            </span>
            <button
              type="button"
              onClick={() => setShowLivePreview(true)}
              className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Full Screen Test</span>
            </button>
          </div>

          {/* Mini Mockup Container (Left Doctor + Clean Light Form side) */}
          <div className="rounded-2xl border border-slate-200 bg-white text-slate-900 overflow-hidden shadow-xl relative">
            <div className="p-4 sm:p-5 space-y-3.5">
              {/* Doctor Header Banner inside card with Angled Navy Overlay */}
              <div className="relative rounded-xl overflow-hidden h-36 bg-white border border-slate-200">
                {/* Medical Doodles Pattern */}
                <div className="absolute inset-0 pointer-events-none opacity-20">
                  <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <pattern id="admin-mini-doodles" width="40" height="40" patternUnits="userSpaceOnUse">
                        <path d="M 16 10 H 24 V 16 H 30 V 24 H 24 V 30 H 16 V 24 H 10 V 16 H 16 Z" fill="#002147" opacity="0.4" />
                        <rect x="4" y="28" width="10" height="5" rx="2.5" transform="rotate(-35 9 30)" fill="#002147" opacity="0.35" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#admin-mini-doodles)" />
                  </svg>
                </div>

                {/* Doctor Photo on Left */}
                <div className="absolute left-0 bottom-0 top-0 w-[55%] overflow-hidden">
                  <Image
                    src={config.bannerImageUrl || "https://images.unsplash.com/photo-1594824813665-983050965e6d?q=80&w=800&auto=format&fit=crop"}
                    alt={config.bannerHeading}
                    fill
                    className="object-cover object-top"
                    unoptimized
                  />
                </div>

                {/* Angled Navy Ribbon */}
                <div
                  className="absolute right-0 top-0 bottom-0 w-[65%] bg-gradient-to-br from-[#0c2a52] via-[#081e3d] to-[#04142b] text-white p-3 sm:pl-7 flex flex-col justify-center"
                  style={{ clipPath: "polygon(22% 0, 100% 0, 100% 100%, 0 100%)" }}
                >
                  <span className="text-[9px] font-semibold text-slate-300 uppercase tracking-wider">
                    {config.bannerBadge}
                  </span>
                  <div className="leading-none mt-0.5">
                    <span className="block text-[#ffc107] font-black text-lg uppercase">MBBS</span>
                    <span className="block text-white font-extrabold text-sm leading-tight">Admission Experts</span>
                  </div>
                </div>
              </div>

              {/* Form Title & Subtitle (Light Version) */}
              <div>
                <h4 className="text-base font-bold text-[#0d2139]">{config.title}</h4>
                <p className="text-xs text-slate-500 mt-0.5">{config.subtitle}</p>
              </div>

              {/* Role Toggle pills (Light Version) */}
              {config.fieldsConfig.showInquiryType && (
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setPreviewRole("student")}
                    className={`py-1 text-[11px] font-bold rounded-lg transition-all ${
                      previewRole === "student"
                        ? "bg-[#00a8ff] text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Student / Parent
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewRole("b2b")}
                    className={`py-1 text-[11px] font-bold rounded-lg transition-all ${
                      previewRole === "b2b"
                        ? "bg-[#00a8ff] text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    B2B Partner / Agent
                  </button>
                </div>
              )}

              {/* 2x2 Grid Sample Inputs (Light Version) */}
              <div className="space-y-2 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      disabled
                      placeholder={previewRole === "b2b" ? "Agency Name" : "Full Name"}
                      className="w-full pl-7 pr-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-xs"
                    />
                  </div>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      disabled
                      placeholder="Email Address"
                      className="w-full pl-7 pr-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      disabled
                      placeholder="Phone Number"
                      className="w-full pl-7 pr-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-xs"
                    />
                  </div>
                  {config.fieldsConfig.showCity && (
                    <div className="relative">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        disabled
                        placeholder="City"
                        className="w-full pl-7 pr-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-xs"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="button"
                disabled
                className="w-full py-2.5 rounded-xl bg-[#00a8ff] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md shadow-sky-500/25"
              >
                <Send className="w-3.5 h-3.5 -rotate-12" />
                <span>{config.buttonText}</span>
              </button>

              <p className="text-[10px] text-center text-slate-500">
                By submitting, you agree to be contacted by our counsellors.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Full Live Screen Preview Modal Dialog (Left Doctor + Clean Light Form side) */}
      {showLivePreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-4xl bg-white text-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 animate-scale-in">
            {/* Close Preview Button */}
            <button
              onClick={() => setShowLivePreview(false)}
              className="absolute top-4 right-4 z-30 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer border border-slate-200"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Left Column: Doctor + Medical Pattern + Angled Blue Ribbon (5 cols) */}
            <div className="md:col-span-5 relative bg-white overflow-hidden min-h-[260px] md:min-h-[460px] flex flex-col justify-between">
              {/* Medical Icons Pattern Background */}
              <div className="absolute inset-0 pointer-events-none opacity-20">
                <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern id="modal-preview-doodles" width="64" height="64" patternUnits="userSpaceOnUse">
                      <path d="M 26 18 H 38 V 26 H 46 V 38 H 38 V 46 H 26 V 38 H 18 V 26 H 26 Z" fill="#002147" opacity="0.4" />
                      <rect x="6" y="44" width="16" height="8" rx="4" transform="rotate(-35 14 48)" fill="#002147" opacity="0.35" />
                      <path d="M 38 54 L 42 54 L 45 46 L 49 60 L 52 50 L 55 54 L 60 54" stroke="#002147" strokeWidth="1.5" fill="none" opacity="0.45" />
                      <circle cx="14" cy="14" r="5" stroke="#002147" strokeWidth="1.2" fill="none" opacity="0.35" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#modal-preview-doodles)" />
                </svg>
              </div>

              {/* Doctor Photo on Left Side */}
              <div className="absolute left-0 bottom-0 top-0 w-[55%] sm:w-[58%] overflow-hidden z-0">
                <Image
                  src={config.bannerImageUrl || "https://images.unsplash.com/photo-1594824813665-983050965e6d?q=80&w=800&auto=format&fit=crop"}
                  alt="MBBS Admission Experts"
                  fill
                  className="object-cover object-top"
                  unoptimized
                />
                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white/90 to-transparent" />
              </div>

              {/* Angled Rich Blue Geometric Ribbon Shape on Right Side */}
              <div
                className="absolute right-0 top-0 bottom-0 w-[66%] sm:w-[62%] bg-gradient-to-br from-[#0c2a52] via-[#081e3d] to-[#04142b] text-white p-5 sm:p-6 sm:pl-9 flex flex-col justify-center z-10"
                style={{ clipPath: "polygon(22% 0%, 100% 0%, 100% 100%, 0% 100%)" }}
              >
                <p className="text-[10px] sm:text-[11px] font-semibold text-slate-300 tracking-wider uppercase mb-1">
                  {config.bannerBadge || "Rare Education"}
                </p>
                <h3 className="font-sans leading-none tracking-tight">
                  <span className="block text-[#ffc107] font-black text-3xl sm:text-4xl md:text-5xl uppercase drop-shadow-sm">
                    MBBS
                  </span>
                  <span className="block text-white font-extrabold text-2xl sm:text-3xl md:text-4xl mt-1 leading-[1.05]">
                    Admission<br />Experts
                  </span>
                </h3>
                <p className="text-[11px] sm:text-xs text-white/80 leading-relaxed mt-2.5 font-sans font-normal max-w-[210px]">
                  {config.bannerText || "Empowering medical aspirants with structured & transparent admission guidance in India and abroad."}
                </p>
              </div>

              {/* Bottom Brand Bar / Emblem */}
              <div className="relative z-20 mt-auto p-2 sm:p-2.5 flex items-center justify-between bg-gradient-to-r from-[#002147] to-[#0d2a4a] border-t border-white/10">
                <div className="flex items-center space-x-2">
                  <div className="bg-[#00a8ff] text-[#002147] font-black text-[10px] px-2 py-0.5 rounded tracking-wider uppercase">
                    RARE
                  </div>
                  <span className="text-[9px] sm:text-[10px] font-bold text-white tracking-wider uppercase">
                    Education Service Centre
                  </span>
                </div>
                <div className="text-[9px] font-bold text-amber-300 tracking-wider uppercase bg-amber-400/20 px-2 py-0.5 rounded border border-amber-400/30">
                  Official Contractor Desk
                </div>
              </div>
            </div>

            {/* Right Column: Clean Light Form (7 cols) */}
            <div className="md:col-span-7 bg-white p-6 sm:p-8 flex flex-col justify-between space-y-4">
              <div>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#0d2139] tracking-tight font-tiempos">
                  {config.title || "Admission Enquiry"}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1 font-dm-sans">
                  {config.subtitle || "Fill in your details and we'll get back to you"}
                </p>
              </div>

              {/* Role Toggle pills (Light Version) */}
              {config.fieldsConfig.showInquiryType && (
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setPreviewRole("student")}
                    className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      previewRole === "student"
                        ? "bg-[#00a8ff] text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Student / Parent</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewRole("b2b")}
                    className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      previewRole === "b2b"
                        ? "bg-[#00a8ff] text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>B2B Partner / Agent</span>
                  </button>
                </div>
              )}

              {/* 2x2 Grid Inputs (Light Version) */}
              <div className="space-y-3 sm:space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1.5 font-sans">
                      {previewRole === "b2b" ? "Consultant / Agency Name" : "FULL NAME"}
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        placeholder={previewRole === "b2b" ? "Enter agency name" : "Enter your full name"}
                        className="w-full pl-10 pr-3 py-2.5 sm:py-3 rounded-xl bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-xs sm:text-sm focus:outline-hidden focus:border-[#00a8ff] focus:ring-2 focus:ring-[#00a8ff]/20 font-sans"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1.5 font-sans">
                      EMAIL ADDRESS
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="email"
                        placeholder="Enter your email address"
                        className="w-full pl-10 pr-3 py-2.5 sm:py-3 rounded-xl bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-xs sm:text-sm focus:outline-hidden focus:border-[#00a8ff] focus:ring-2 focus:ring-[#00a8ff]/20 font-sans"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1.5 font-sans">
                      PHONE NUMBER
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="tel"
                        placeholder="Enter your phone number"
                        className="w-full pl-10 pr-3 py-2.5 sm:py-3 rounded-xl bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-xs sm:text-sm focus:outline-hidden focus:border-[#00a8ff] focus:ring-2 focus:ring-[#00a8ff]/20 font-sans"
                      />
                    </div>
                  </div>

                  {config.fieldsConfig.showCity && (
                    <div>
                      <label className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1.5 font-sans">
                        CITY
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          placeholder="Enter your city"
                          className="w-full pl-10 pr-3 py-2.5 sm:py-3 rounded-xl bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-xs sm:text-sm focus:outline-hidden focus:border-[#00a8ff] focus:ring-2 focus:ring-[#00a8ff]/20 font-sans"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {config.fieldsConfig.showCountrySelect && (
                  <div>
                    <label className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1.5 font-sans">
                      {previewRole === "b2b" ? "Partnership Country Interest" : "Target Study Destination"}
                    </label>
                    <div className="relative">
                      <Globe2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select className="w-full pl-10 pr-3 py-2.5 sm:py-3 rounded-xl bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200 text-slate-900 text-xs sm:text-sm focus:outline-hidden focus:border-[#00a8ff] focus:ring-2 focus:ring-[#00a8ff]/20 cursor-pointer font-sans">
                        {countries.map((c) => (
                          <option key={c._id || c.country} value={c.country} className="bg-white text-slate-900">
                            {c.country}
                            {c.country === "Uzbekistan"
                              ? " (Direct Contractor Seat)"
                              : c.tag
                              ? ` (${c.tag})`
                              : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="button"
                onClick={() => {
                  alert("Test popup preview: Form submission works properly!");
                  setShowLivePreview(false);
                }}
                className="w-full mt-2 py-3.5 sm:py-4 rounded-xl bg-[#00a8ff] hover:bg-[#0096e6] active:bg-[#0084cc] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-[#00a8ff]/25 transition-all cursor-pointer active:scale-[0.99]"
              >
                <Send className="w-4 h-4 -rotate-12" />
                <span>{config.buttonText}</span>
              </button>

              <p className="text-[11px] sm:text-xs text-center text-slate-500 font-sans font-normal pt-1">
                By submitting, you agree to be contacted by our counsellors.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
