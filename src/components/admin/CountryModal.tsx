"use client";

import { useState, useEffect } from "react";
import {
  X,
  Globe,
  DollarSign,
  Clock,
  BookOpen,
  Award,
  Sparkles,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Upload,
  Image as ImageIcon,
  Trash2,
} from "lucide-react";

export interface DestinationCountry {
  _id?: string;
  country: string;
  slug: string;
  flag: string;
  tag: string;
  startingFee: string;
  duration?: string;
  medium?: string;
  recognition?: string;
  metaTitle?: string;
  metaDescription?: string;
  heroHeading?: string;
  heroSubheading?: string;
  heroHighlight?: string;
  heroBgImage?: string;
  displayOrder?: number;
  isActive?: boolean;
}

interface CountryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  initialData?: DestinationCountry | null;
}

export default function CountryModal({
  isOpen,
  onClose,
  onSaved,
  initialData,
}: CountryModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [country, setCountry] = useState("");
  const [slug, setSlug] = useState("");
  const [flag, setFlag] = useState("🌐");
  const [tag, setTag] = useState("NMC & WHO Recognized");
  const [startingFee, setStartingFee] = useState("From ₹2.5 Lakh/yr");
  const [duration, setDuration] = useState("5+1 Years (NMC Compliant)");
  const [medium, setMedium] = useState("100% English Medium");
  const [recognition, setRecognition] = useState("WHO, NMC, ECFMG");
  const [heroHeading, setHeroHeading] = useState("");
  const [heroSubheading, setHeroSubheading] = useState("");
  const [heroHighlight, setHeroHighlight] = useState("");
  const [heroBgImage, setHeroBgImage] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [displayOrder, setDisplayOrder] = useState<number>(1);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (initialData) {
      setCountry(initialData.country || "");
      setSlug(initialData.slug || "");
      setFlag(initialData.flag || "🌐");
      setTag(initialData.tag || "NMC & WHO Recognized");
      setStartingFee(initialData.startingFee || "From ₹2.5 Lakh/yr");
      setDuration(initialData.duration || "5+1 Years (NMC Compliant)");
      setMedium(initialData.medium || "100% English Medium");
      setRecognition(initialData.recognition || "WHO, NMC, ECFMG");
      setHeroHeading(initialData.heroHeading || `MBBS in ${initialData.country} 2026-27`);
      setHeroSubheading(initialData.heroSubheading || "");
      setHeroHighlight(initialData.heroHighlight || initialData.startingFee || "");
      setHeroBgImage(initialData.heroBgImage || "");
      setMetaTitle(initialData.metaTitle || "");
      setMetaDescription(initialData.metaDescription || "");
      setDisplayOrder(initialData.displayOrder || 1);
      setIsActive(initialData.isActive !== false);
    } else {
      setCountry("");
      setSlug("");
      setFlag("🌐");
      setTag("NMC & WHO Recognized");
      setStartingFee("From ₹2.5 Lakh/yr");
      setDuration("5+1 Years (NMC Compliant)");
      setMedium("100% English Medium");
      setRecognition("WHO, NMC, ECFMG");
      setHeroHeading("");
      setHeroSubheading("");
      setHeroHighlight("");
      setHeroBgImage("");
      setMetaTitle("");
      setMetaDescription("");
      setDisplayOrder(1);
      setIsActive(true);
    }
    setError(null);
  }, [initialData, isOpen]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "destinations");
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to upload image");
      }
      setHeroBgImage(data.url || data.secure_url || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploadingImage(false);
    }
  };

  // Auto-generate slug and hero heading when country name changes
  const handleCountryNameChange = (val: string) => {
    setCountry(val);
    if (!initialData) {
      const generatedSlug = `mbbs-in-${val.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")}`;
      setSlug(generatedSlug);
      setHeroHeading(`MBBS in ${val} 2026-27`);
      setHeroSubheading(`Globally accredited MD Physician degree with subsidized tuition fees in ${val}.`);
      setMetaTitle(`MBBS in ${val} 2026-27 | Top Government Medical Universities`);
      setMetaDescription(`Study MBBS in ${val} at NMC & WHO recognized government medical colleges with affordable tuition fees.`);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!country.trim()) {
      setError("Country name is required.");
      return;
    }

    setLoading(true);
    setError(null);

    const payload = {
      country: country.trim(),
      slug: slug.trim(),
      flag: flag.trim() || "🌐",
      tag: tag.trim(),
      startingFee: startingFee.trim(),
      duration: duration.trim(),
      medium: medium.trim(),
      recognition: recognition.trim(),
      heroHeading: heroHeading.trim(),
      heroSubheading: heroSubheading.trim(),
      heroHighlight: heroHighlight.trim() || startingFee.trim(),
      heroBgImage: heroBgImage.trim(),
      metaTitle: metaTitle.trim(),
      metaDescription: metaDescription.trim(),
      displayOrder: Number(displayOrder) || 1,
      isActive,
    };

    try {
      const url = initialData?._id
        ? `/api/destinations/${initialData._id}`
        : "/api/destinations";
      const method = initialData?._id ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save country destination");
      }

      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#002147] via-[#092c57] to-[#001733] text-white flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#ffdf00] uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#ffdf00]" />
              <span>{initialData?._id ? "Edit Country Destination" : "Add New Country Destination"}</span>
            </span>
            <h3 className="text-lg font-bold text-white tracking-tight">
              {initialData?._id ? `Update ${country || "Country"}` : "Register Study Destination Country"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Row 1: Country Name & Flag */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Country Official Name *
              </label>
              <div className="relative">
                <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Uzbekistan, Russia, Egypt, Georgia"
                  value={country}
                  onChange={(e) => handleCountryNameChange(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Flag Emoji / Icon
              </label>
              <input
                type="text"
                placeholder="🇺🇿, 🇷🇺, 🇰🇿"
                value={flag}
                onChange={(e) => setFlag(e.target.value)}
                className="w-full px-3 py-2 text-center text-lg bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147]"
              />
            </div>
          </div>

          {/* Row 2: URL Slug & Tag */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                URL Slug (Destination Page Path) *
              </label>
              <div className="relative">
                <span className="text-xs text-slate-400 font-mono absolute left-3 top-2.5">/</span>
                <input
                  type="text"
                  required
                  placeholder="mbbs-in-uzbekistan"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full pl-6 pr-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Badge / Tagline
              </label>
              <input
                type="text"
                placeholder="e.g. NMC & WHO Recognized, 260+ Yrs Heritage"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
              />
            </div>
          </div>

          {/* Row 3: Starting Fee & Course Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Starting Tuition Fee *
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  placeholder="e.g. From ₹2.5 Lakh/yr ($3,000/yr)"
                  value={startingFee}
                  onChange={(e) => setStartingFee(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Program Duration
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="e.g. 5+1 Years (NMC Compliant)"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Row 4: Teaching Medium & Accreditations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Teaching Medium
              </label>
              <div className="relative">
                <BookOpen className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="e.g. 100% English Medium"
                  value={medium}
                  onChange={(e) => setMedium(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Accreditations & Recognition
              </label>
              <div className="relative">
                <Award className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="e.g. WHO, NMC, ECFMG, FAIMER, WFME"
                  value={recognition}
                  onChange={(e) => setRecognition(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Row 5: Hero Heading & Subheading */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Hero Banner Heading
              </label>
              <input
                type="text"
                placeholder="e.g. MBBS in Uzbekistan 2026-27"
                value={heroHeading}
                onChange={(e) => setHeroHeading(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Hero Subheading / Summary
              </label>
              <textarea
                rows={2}
                placeholder="Globally accredited MD Physician degree with subsidized tuition fees..."
                value={heroSubheading}
                onChange={(e) => setHeroSubheading(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
              />
            </div>

            {/* Destination Cover / Hero Image Upload */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Destination Cover / Banner Image
              </label>
              <div className="space-y-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                {heroBgImage ? (
                  <div className="space-y-2">
                    <div className="relative w-full h-36 rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={heroBgImage}
                        alt="Destination cover"
                        className="w-full h-full object-cover"
                      />
                      {uploadingImage && (
                        <div className="absolute inset-0 bg-slate-900/70 flex flex-col items-center justify-center text-white gap-1.5">
                          <Loader2 className="w-6 h-6 animate-spin" />
                          <span className="text-xs font-semibold">Uploading new image...</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="px-3 py-1.5 rounded-lg bg-[#002147] text-white text-xs font-bold cursor-pointer hover:bg-[#003366] transition-colors inline-flex items-center space-x-1.5">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingImage ? "Uploading..." : "Change Image"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                          disabled={uploadingImage}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setHeroBgImage("")}
                        className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100 transition-colors inline-flex items-center space-x-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="border-2 border-dashed border-slate-300 hover:border-[#002147] rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-colors bg-white group">
                    {uploadingImage ? (
                      <div className="flex flex-col items-center space-y-1.5 py-2">
                        <Loader2 className="w-6 h-6 text-[#002147] animate-spin" />
                        <span className="text-xs text-slate-500 font-medium">Uploading image...</span>
                      </div>
                    ) : (
                      <>
                        <ImageIcon className="w-7 h-7 text-slate-400 group-hover:text-[#002147] mb-1.5 transition-colors" />
                        <span className="text-xs font-bold text-slate-700 group-hover:text-[#002147]">
                          Click to upload destination image
                        </span>
                        <span className="text-[10px] text-slate-400 mt-0.5">
                          PNG, JPG, WEBP up to 10MB
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={uploadingImage}
                    />
                  </label>
                )}

                {/* Direct Image URL input */}
                <div className="relative">
                  <span className="text-[10px] text-slate-400 font-bold block mb-1">Or paste image URL:</span>
                  <input
                    type="text"
                    placeholder="https://images.unsplash.com/photo-... or /uploads/..."
                    value={heroBgImage}
                    onChange={(e) => setHeroBgImage(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#002147]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Row 6: Display Order & Active Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-800">
                Display Order Priority
              </label>
              <span className="text-[10px] text-slate-500">Lower numbers appear first on the website</span>
            </div>
            <div className="flex items-center space-x-3">
              <input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="w-16 px-2 py-1 text-xs text-center font-bold bg-white border border-slate-200 rounded-lg"
              />
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 accent-[#002147] rounded cursor-pointer"
                />
                <span className="text-xs font-semibold text-slate-700">Active Status</span>
              </label>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || uploadingImage}
              className="inline-flex items-center space-x-1.5 px-6 py-2.5 rounded-xl bg-[#002147] hover:bg-[#003366] text-white text-xs font-bold shadow-md transition-all cursor-pointer disabled:opacity-50"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{initialData?._id ? "Update Country Destination" : "Save New Country"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}