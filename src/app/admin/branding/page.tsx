"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  Upload,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Image as ImageIcon,
  Save,
  Link as LinkIcon,
  HelpCircle,
  Sparkles,
} from "lucide-react";
import {
  WhatsAppIcon,
  InstagramIcon,
  FacebookIcon,
  YoutubeIcon,
  LinkedinIcon,
  TwitterIcon,
} from "@/components/icons/SocialIcons";

export default function BrandingPage() {
  // 1. Logos
  const [logoUrl, setLogoUrl] = useState("/images/logo/main-logo.webp");
  const [faviconUrl, setFaviconUrl] = useState("/images/logo/fav.webp");

  // 2. Dynamic Login Banner
  const [loginBannerUrl, setLoginBannerUrl] = useState("/images/login-banner.webp");
  const [loginBannerHeading, setLoginBannerHeading] = useState("Shaping Medical Careers Through Global Admissions");
  const [loginBannerSubheading, setLoginBannerSubheading] = useState(
    "Direct admissions in premier NMC & WHO approved medical universities across Uzbekistan, Russia, and Europe."
  );

  // 3. Dynamic Social Media Links
  const [socialLinks, setSocialLinks] = useState({
    whatsapp: "",
    facebook: "",
    instagram: "",
    youtube: "",
    linkedin: "",
    twitter: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Previews
  const [newLogoPreview, setNewLogoPreview] = useState<string | null>(null);
  const [newFavPreview, setNewFavPreview] = useState<string | null>(null);
  const [newBannerPreview, setNewBannerPreview] = useState<string | null>(null);

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch("/api/settings");
        if (res.ok) {
          const data = await res.json();
          if (data.settings) {
            setLogoUrl(data.settings.logoUrl || "/images/logo/main-logo.webp");
            setFaviconUrl(data.settings.faviconUrl || "/images/logo/fav.webp");
            setLoginBannerUrl(data.settings.loginBannerUrl || "/images/login-banner.webp");
            if (data.settings.loginBannerHeading) setLoginBannerHeading(data.settings.loginBannerHeading);
            if (data.settings.loginBannerSubheading) setLoginBannerSubheading(data.settings.loginBannerSubheading);
            if (data.settings.socialLinks) {
              setSocialLinks({
                whatsapp: data.settings.socialLinks.whatsapp || "",
                facebook: data.settings.socialLinks.facebook || "",
                instagram: data.settings.socialLinks.instagram || "",
                youtube: data.settings.socialLinks.youtube || "",
                linkedin: data.settings.socialLinks.linkedin || "",
                twitter: data.settings.socialLinks.twitter || "",
              });
            }
          }
        }
      } catch {
        setStatusMessage({ type: "error", text: "Failed to load current branding settings" });
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleFileUpload = async (file: File, type: "logo" | "favicon" | "banner") => {
    setStatusMessage(null);
    if (type === "logo") setUploadingLogo(true);
    else if (type === "favicon") setUploadingFavicon(true);
    else setUploadingBanner(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", `rare_education/${type}`);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to upload file");
      }

      const uploadedUrl = data.data.secure_url;

      if (type === "logo") {
        setLogoUrl(uploadedUrl);
        setNewLogoPreview(null);
      } else if (type === "favicon") {
        setFaviconUrl(uploadedUrl);
        setNewFavPreview(null);
      } else {
        setLoginBannerUrl(uploadedUrl);
        setNewBannerPreview(null);
      }

      // Auto-save to MongoDB
      await saveAllSettings({
        logoUrl: type === "logo" ? uploadedUrl : logoUrl,
        faviconUrl: type === "favicon" ? uploadedUrl : faviconUrl,
        loginBannerUrl: type === "banner" ? uploadedUrl : loginBannerUrl,
      });

      setStatusMessage({
        type: "success",
        text: `${type.toUpperCase()} uploaded to Cloudinary and saved to database!`,
      });
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Upload failed",
      });
    } finally {
      if (type === "logo") setUploadingLogo(false);
      else if (type === "favicon") setUploadingFavicon(false);
      else setUploadingBanner(false);
    }
  };

  const saveAllSettings = async (overrides: Record<string, unknown> = {}) => {
    setSaving(true);
    setStatusMessage(null);

    const payload = {
      logoUrl,
      faviconUrl,
      loginBannerUrl,
      loginBannerHeading,
      loginBannerSubheading,
      socialLinks,
      ...overrides,
    };

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save settings");
      }

      setStatusMessage({
        type: "success",
        text: "All branding, banners, and social links saved to MongoDB successfully!",
      });
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save to database",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <RefreshCw className="w-6 h-6 animate-spin mx-auto text-indigo-600 mb-2" />
        <p className="text-sm text-slate-500">Loading branding & media settings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Branding, Banner & Social Media Hub
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your official logos, dynamic login page banner, and social media handles.
          </p>
        </div>

        <button
          onClick={() => saveAllSettings()}
          disabled={saving}
          className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-[#13469c] hover:bg-[#0f377d] text-white text-xs font-semibold shadow-md shadow-blue-900/20 transition-all disabled:opacity-50 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "Saving to Database..." : "Save All Changes"}</span>
        </button>
      </div>

      {/* Feedback Alert */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl border flex items-start space-x-3 text-sm ${
            statusMessage.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {statusMessage.type === "success" ? (
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* ========================================================
          SECTION 1: MAIN LOGO & BROWSER FAVICON
          ======================================================== */}
      <div>
        <div className="flex items-center space-x-2 mb-4">
          <Sparkles className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-900">1. Official Brand Logos</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Main Logo Card */}
          <div className="bg-[#FFFFFF] border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-2.5 mb-4">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-700">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Website Header Logo</h3>
              </div>

              {/* Preview */}
              <div className="mb-4">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                  Active Logo Preview
                </span>
                <div className="h-28 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center p-4">
                  <Image
                    src={newLogoPreview || logoUrl}
                    alt="Active Logo"
                    width={220}
                    height={55}
                    className="max-h-20 w-auto object-contain"
                    unoptimized={logoUrl.startsWith("http")}
                  />
                </div>
              </div>

              {/* Upload Zone */}
              <div className="mb-4">
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Upload New Logo (WebP, PNG, SVG)
                </label>
                <div className="border-2 border-dashed border-slate-200 hover:border-blue-500 rounded-xl p-4 text-center cursor-pointer transition-colors relative bg-white">
                  <input
                    type="file"
                    accept="image/png,image/webp,image/jpeg,image/svg+xml"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setNewLogoPreview(URL.createObjectURL(file));
                        handleFileUpload(file, "logo");
                      }
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center pointer-events-none">
                    <Upload className="w-6 h-6 text-slate-400 mb-1" />
                    <span className="text-xs font-semibold text-[#13469c]">
                      {uploadingLogo ? "Uploading to Cloudinary..." : "Click to select or drag logo file"}
                    </span>
                    <span className="text-[11px] text-slate-400 mt-0.5">Recommended: Transparent WebP/PNG</span>
                  </div>
                </div>
              </div>

              {/* URL */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Direct Logo URL
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <LinkIcon className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="text"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="https://res.cloudinary.com/..."
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#13469c]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Favicon Card */}
          <div className="bg-[#FFFFFF] border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-2.5 mb-4">
                <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Browser Favicon (Tab Icon)</h3>
              </div>

              {/* Preview */}
              <div className="mb-4">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                  Active Favicon Preview (Simulated Tab)
                </span>
                <div className="h-28 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center p-4">
                  <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 shadow-xs">
                    <Image
                      src={newFavPreview || faviconUrl}
                      alt="Favicon"
                      width={24}
                      height={24}
                      className="w-5 h-5 object-contain"
                      unoptimized={faviconUrl.startsWith("http")}
                    />
                    <span className="text-xs font-semibold text-slate-700">Rare Education | Browser Tab</span>
                  </div>
                </div>
              </div>

              {/* Upload Zone */}
              <div className="mb-4">
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Upload New Favicon (WebP, ICO, PNG)
                </label>
                <div className="border-2 border-dashed border-slate-200 hover:border-amber-500 rounded-xl p-4 text-center cursor-pointer transition-colors relative bg-white">
                  <input
                    type="file"
                    accept="image/png,image/webp,image/x-icon"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setNewFavPreview(URL.createObjectURL(file));
                        handleFileUpload(file, "favicon");
                      }
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center pointer-events-none">
                    <Upload className="w-6 h-6 text-slate-400 mb-1" />
                    <span className="text-xs font-semibold text-amber-700">
                      {uploadingFavicon ? "Uploading to Cloudinary..." : "Click to select or drag favicon file"}
                    </span>
                    <span className="text-[11px] text-slate-400 mt-0.5">Square aspect ratio (e.g. 64x64)</span>
                  </div>
                </div>
              </div>

              {/* URL */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Direct Favicon URL
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <LinkIcon className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="text"
                    value={faviconUrl}
                    onChange={(e) => setFaviconUrl(e.target.value)}
                    placeholder="https://res.cloudinary.com/..."
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================
          SECTION 2: DYNAMIC ADMIN LOGIN PAGE BANNER
          ======================================================== */}
      <div>
        <div className="flex items-center space-x-2 mb-4">
          <Sparkles className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-900">2. Dynamic Admin Login Page Banner</h2>
        </div>

        <div className="bg-[#FFFFFF] border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* Live Banner Preview Box */}
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                Live Login Banner Preview
              </span>
              <div className="relative h-64 sm:h-72 rounded-2xl overflow-hidden bg-[#0c234a] border border-slate-300 shadow-md flex flex-col justify-end p-6 text-white">
                <Image
                  src={newBannerPreview || loginBannerUrl}
                  alt="Login Banner Preview"
                  fill
                  className="object-cover object-top opacity-80"
                  unoptimized={loginBannerUrl.startsWith("http")}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#061833] via-[#0d2e61]/80 to-[#13469c]/30" />

                <div className="relative z-10 space-y-2">
                  <div className="inline-flex items-center space-x-1.5 px-2 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <span>Live Banner</span>
                  </div>
                  <h3 className="font-serif text-lg font-bold text-white leading-tight drop-shadow-md">
                    {loginBannerHeading || "Shaping Medical Careers Through Global Admissions"}
                  </h3>
                  <p className="text-xs text-slate-200/90 line-clamp-2">
                    {loginBannerSubheading || "Direct admissions in premier NMC & WHO approved universities."}
                  </p>
                </div>
              </div>
            </div>

            {/* Banner Controls & Upload */}
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Upload New Banner Image (Leadership / Campus / Hospital)
                </label>
                <div className="border-2 border-dashed border-slate-200 hover:border-indigo-500 rounded-xl p-4 text-center cursor-pointer transition-colors relative bg-white">
                  <input
                    type="file"
                    accept="image/png,image/webp,image/jpeg"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setNewBannerPreview(URL.createObjectURL(file));
                        handleFileUpload(file, "banner");
                      }
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center pointer-events-none">
                    <Upload className="w-6 h-6 text-slate-400 mb-1" />
                    <span className="text-xs font-semibold text-[#13469c]">
                      {uploadingBanner ? "Uploading Banner to Cloudinary..." : "Click to select or drag banner photo"}
                    </span>
                    <span className="text-[11px] text-slate-400 mt-0.5">High-resolution horizontal or square photo</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Direct Banner Image URL
                </label>
                <input
                  type="text"
                  value={loginBannerUrl}
                  onChange={(e) => setLoginBannerUrl(e.target.value)}
                  placeholder="https://res.cloudinary.com/.../banner.png"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#13469c]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Banner Heading Title
                </label>
                <input
                  type="text"
                  value={loginBannerHeading}
                  onChange={(e) => setLoginBannerHeading(e.target.value)}
                  placeholder="Shaping Medical Careers Through Global Admissions"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#13469c]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Banner Subheading Description
                </label>
                <textarea
                  rows={2}
                  value={loginBannerSubheading}
                  onChange={(e) => setLoginBannerSubheading(e.target.value)}
                  placeholder="Direct admissions in premier NMC & WHO approved medical universities..."
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#13469c]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================
          SECTION 3: DYNAMIC SOCIAL MEDIA LINKS WITH LOGOS
          ======================================================== */}
      <div>
        <div className="flex items-center space-x-2 mb-4">
          <Sparkles className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-900">3. Dynamic Social Media Handles & Channels</h2>
        </div>

        <div className="bg-[#FFFFFF] border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
          <p className="text-xs text-slate-500 mb-6">
            Configure your official social media URLs. These will automatically link to the buttons and icons across the website header, footer, and contact sections.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* WhatsApp */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
              <div className="flex items-center space-x-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <WhatsAppIcon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">WhatsApp Support</h4>
                  <p className="text-[11px] text-slate-400">Direct Chat / Inquiries</p>
                </div>
              </div>
              <input
                type="text"
                value={socialLinks.whatsapp}
                onChange={(e) => setSocialLinks({ ...socialLinks, whatsapp: e.target.value })}
                placeholder="https://wa.me/919876543210 or +919876543210"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Instagram */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
              <div className="flex items-center space-x-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <InstagramIcon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Instagram Profile</h4>
                  <p className="text-[11px] text-slate-400">Campus Reels & Stories</p>
                </div>
              </div>
              <input
                type="text"
                value={socialLinks.instagram}
                onChange={(e) => setSocialLinks({ ...socialLinks, instagram: e.target.value })}
                placeholder="https://instagram.com/rareeducation"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-rose-500"
              />
            </div>

            {/* Facebook */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
              <div className="flex items-center space-x-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-[#1877F2] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <FacebookIcon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Facebook Page</h4>
                  <p className="text-[11px] text-slate-400">Official Announcements</p>
                </div>
              </div>
              <input
                type="text"
                value={socialLinks.facebook}
                onChange={(e) => setSocialLinks({ ...socialLinks, facebook: e.target.value })}
                placeholder="https://facebook.com/rareeducation"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {/* YouTube */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
              <div className="flex items-center space-x-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-[#FF0000] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <YoutubeIcon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">YouTube Channel</h4>
                  <p className="text-[11px] text-slate-400">University Tours & Student Reviews</p>
                </div>
              </div>
              <input
                type="text"
                value={socialLinks.youtube}
                onChange={(e) => setSocialLinks({ ...socialLinks, youtube: e.target.value })}
                placeholder="https://youtube.com/@rareeducation"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-red-600"
              />
            </div>

            {/* LinkedIn */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
              <div className="flex items-center space-x-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-[#0A66C2] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <LinkedinIcon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">LinkedIn Organization</h4>
                  <p className="text-[11px] text-slate-400">Academic Partnerships & Faculty</p>
                </div>
              </div>
              <input
                type="text"
                value={socialLinks.linkedin}
                onChange={(e) => setSocialLinks({ ...socialLinks, linkedin: e.target.value })}
                placeholder="https://linkedin.com/company/rareeducation"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-700"
              />
            </div>

            {/* Twitter / X */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
              <div className="flex items-center space-x-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <TwitterIcon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Twitter / X</h4>
                  <p className="text-[11px] text-slate-400">Live Feeds & Updates</p>
                </div>
              </div>
              <input
                type="text"
                value={socialLinks.twitter}
                onChange={(e) => setSocialLinks({ ...socialLinks, twitter: e.target.value })}
                placeholder="https://x.com/rareeducation"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
              />
            </div>
          </div>

          {/* Bottom Save Action */}
          <div className="mt-8 pt-6 border-t border-slate-200 flex justify-end">
            <button
              onClick={() => saveAllSettings()}
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-[#13469c] hover:bg-[#0f377d] text-white text-xs font-semibold shadow-md shadow-blue-900/20 transition-all flex items-center space-x-2 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Saving to Database..." : "Save All Branding & Social Links"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Helpful Info Box */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start space-x-3 text-xs text-slate-600">
        <HelpCircle className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
        <p>
          <strong>Live Integration:</strong> Changing the login banner here instantly updates the left-side banner on <code>/admin/login</code>. All social media links will automatically render with their official branding icons across the homepage header and footer.
        </p>
      </div>
    </div>
  );
}
