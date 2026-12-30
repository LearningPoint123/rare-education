"use client";

import { useState, useEffect } from "react";
import {
  X,
  Building2,
  Globe,
  MapPin,
  DollarSign,
  GraduationCap,
  Users,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Calendar,
  Award,
  Image as ImageIcon,
  Upload,
  Trash2,
} from "lucide-react";

interface NewUniversityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  initialData?: any;
}

export default function NewUniversityModal({
  isOpen,
  onClose,
  onSaved,
  initialData,
}: NewUniversityModalProps) {
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [availableCountries, setAvailableCountries] = useState<{ country: string; flag: string }[]>([]);

  useEffect(() => {
    async function loadCountries() {
      try {
        const res = await fetch("/api/destinations");
        const data = await res.json();
        if (data.success && Array.isArray(data.destinations)) {
          setAvailableCountries(
            data.destinations.map((d: any) => ({
              country: d.country,
              flag: d.flag || "🌐",
            }))
          );
        }
      } catch (err) {
        console.error("Failed to load countries:", err);
      }
    }
    loadCountries();
  }, []);

  const [formData, setFormData] = useState({
    name: "",
    country: "Uzbekistan",
    city: "",
    tuitionFeePerYear: "$3,400 / yr (₹2.8 Lakhs)",
    hostelFeePerYear: "$1,200 / yr (₹1.0 Lakh)",
    courseDuration: "5.8 Years (NMC Compliant)",
    establishedYear: "1930",
    totalQuotaSeats: "150",
    filledSeats: "0",
    nmcApproved: true,
    whoRecognized: true,
    mediumOfInstruction: "100% English Medium",
    indianMessAvailable: true,
    imageUrl:
      "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop",
    logoUrl: "",
    description: "",
    ranking: "Top Government Medical University",
    universityType: "Top Government Medical University",
    hospitalBeds: "",
    accreditationsText: "WHO, NMC, FAIMER, WFME",
    featuresText: "",
    websiteUrl: "",
    displayOrder: "0",
    isActive: true,
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || "",
        country: initialData.country || "Uzbekistan",
        city: initialData.city || "",
        tuitionFeePerYear: initialData.tuitionFeePerYear || "",
        hostelFeePerYear: initialData.hostelFeePerYear || "",
        courseDuration: initialData.courseDuration || "5.8 Years (NMC Compliant)",
        establishedYear: String(initialData.establishedYear || "1930"),
        totalQuotaSeats: String(initialData.totalQuotaSeats || "150"),
        filledSeats: String(initialData.filledSeats || "0"),
        nmcApproved: initialData.nmcApproved !== false,
        whoRecognized: initialData.whoRecognized !== false,
        mediumOfInstruction: initialData.mediumOfInstruction || "100% English Medium",
        indianMessAvailable: initialData.indianMessAvailable !== false,
        imageUrl: initialData.imageUrl || "",
        logoUrl: initialData.logoUrl || "",
        description: initialData.description || "",
        ranking: initialData.ranking || "",
        universityType: initialData.universityType || initialData.ranking || "",
        hospitalBeds: initialData.hospitalBeds || "",
        accreditationsText: Array.isArray(initialData.accreditations)
          ? initialData.accreditations.join(", ")
          : "WHO, NMC, FAIMER",
        featuresText: Array.isArray(initialData.features)
          ? initialData.features.join("\n")
          : "",
        websiteUrl: initialData.websiteUrl || "",
        displayOrder: String(initialData.displayOrder ?? "0"),
        isActive: initialData.isActive !== false,
      });
    } else {
      setFormData({
        name: "",
        country: "Uzbekistan",
        city: "",
        tuitionFeePerYear: "$3,400 / yr",
        hostelFeePerYear: "$1,200 / yr",
        courseDuration: "5.8 Years (NMC Compliant)",
        establishedYear: "1930",
        totalQuotaSeats: "150",
        filledSeats: "0",
        nmcApproved: true,
        whoRecognized: true,
        mediumOfInstruction: "100% English Medium",
        indianMessAvailable: true,
        imageUrl:
          "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop",
        logoUrl: "",
        description: "",
        ranking: "Top Government Medical University",
        universityType: "Top Government Medical University",
        hospitalBeds: "1,500+ Hospital Beds",
        accreditationsText: "WHO, NMC, FAIMER",
        featuresText: "",
        websiteUrl: "",
        displayOrder: "0",
        isActive: true,
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setError(null);
    try {
      const uploadData = new FormData();
      uploadData.append("file", file);
      uploadData.append("folder", "campuses");
      const res = await fetch("/api/upload", {
        method: "POST",
        body: uploadData,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to upload campus image");
      }
      setFormData((prev) => ({
        ...prev,
        imageUrl: data.url || data.secure_url || "",
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setError(null);
    try {
      const uploadData = new FormData();
      uploadData.append("file", file);
      uploadData.append("folder", "university_logos");
      const res = await fetch("/api/upload", {
        method: "POST",
        body: uploadData,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to upload university logo");
      }
      setFormData((prev) => ({
        ...prev,
        logoUrl: data.url || data.secure_url || "",
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Logo upload failed");
    } finally {
      setUploadingLogo(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.name.trim() || !formData.city.trim()) {
      setError("University name and city are required.");
      return;
    }

    setLoading(true);
    try {
      const url = initialData?._id
        ? `/api/universities/${initialData._id}`
        : "/api/universities";
      const method = initialData?._id ? "PATCH" : "POST";

      const { accreditationsText, featuresText, ...restForm } = formData;
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...restForm,
          accreditations: accreditationsText
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          features: featuresText
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          establishedYear: Number(formData.establishedYear) || 1930,
          totalQuotaSeats: Number(formData.totalQuotaSeats) || 150,
          filledSeats: Number(formData.filledSeats) || 0,
          displayOrder: Number(formData.displayOrder) || 0,
          isActive: formData.isActive,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save university");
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
            <span className="text-[11px] font-bold text-[#ffdf00] uppercase tracking-wider">
              {initialData?._id ? "Edit University" : "New University & City Partner"}
            </span>
            <h3 className="text-lg font-bold text-white tracking-tight">
              {initialData?._id ? "Update University Details" : "Add Partner Medical University"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Row 1: Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              University Full Official Name *
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                required
                placeholder="e.g. Samarkand State Medical University"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
              />
            </div>
          </div>

          {/* Row 2: Country & City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Study Destination Country *
              </label>
              <div className="relative">
                <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <select
                  value={formData.country}
                  onChange={(e) =>
                    setFormData({ ...formData, country: e.target.value })
                  }
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 font-medium"
                >
                  {availableCountries.length > 0 ? (
                    availableCountries.map((c) => (
                      <option key={c.country} value={c.country}>
                        {c.flag} {c.country}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="Uzbekistan">🇺🇿 Uzbekistan</option>
                      <option value="Russia">🇷🇺 Russia</option>
                      <option value="Kazakhstan">🇰🇿 Kazakhstan</option>
                      <option value="Kyrgyzstan">🇰🇬 Kyrgyzstan</option>
                      <option value="Philippines">🇵🇭 Philippines</option>
                      <option value="Georgia">🇬🇪 Georgia</option>
                      <option value="Bangladesh">🇧🇩 Bangladesh</option>
                    </>
                  )}
                  <option value="Other">Other Country</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Campus City / Location *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Samarkand, Tashkent, Almaty..."
                  value={formData.city}
                  onChange={(e) =>
                    setFormData({ ...formData, city: e.target.value })
                  }
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Row 3: Tuition & Hostel Fees */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Annual Tuition Fee (USD & INR) *
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="e.g. $3,400 / yr (₹2.8 Lakhs)"
                  value={formData.tuitionFeePerYear}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      tuitionFeePerYear: e.target.value,
                    })
                  }
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Annual Hostel & Indian Mess Fee
              </label>
              <input
                type="text"
                placeholder="e.g. $1,200 / yr (₹1.0 Lakh)"
                value={formData.hostelFeePerYear}
                onChange={(e) =>
                  setFormData({ ...formData, hostelFeePerYear: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
              />
            </div>
          </div>

          {/* Row 4: Seats Quota & Established */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Total Quota Seats (2026-27)
              </label>
              <div className="relative">
                <Users className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="number"
                  min="1"
                  placeholder="150"
                  value={formData.totalQuotaSeats}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      totalQuotaSeats: e.target.value,
                    })
                  }
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Currently Filled Seats
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={formData.filledSeats}
                onChange={(e) =>
                  setFormData({ ...formData, filledSeats: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Established Year
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="number"
                  placeholder="1930"
                  value={formData.establishedYear}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      establishedYear: e.target.value,
                    })
                  }
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Row 5: Accreditations Checkboxes */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <span className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Accreditations & Amenities
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.nmcApproved}
                  onChange={(e) =>
                    setFormData({ ...formData, nmcApproved: e.target.checked })
                  }
                  className="rounded text-[#002147] focus:ring-[#002147]"
                />
                <span className="font-semibold text-slate-800">NMC Approved</span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.whoRecognized}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      whoRecognized: e.target.checked,
                    })
                  }
                  className="rounded text-[#002147] focus:ring-[#002147]"
                />
                <span className="font-semibold text-slate-800">WHO Listed</span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.indianMessAvailable}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      indianMessAvailable: e.target.checked,
                    })
                  }
                  className="rounded text-[#002147] focus:ring-[#002147]"
                />
                <span className="font-semibold text-slate-800">Indian Mess</span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.mediumOfInstruction.includes("English")}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      mediumOfInstruction: e.target.checked
                        ? "100% English Medium"
                        : "Bilingual",
                    })
                  }
                  className="rounded text-[#002147] focus:ring-[#002147]"
                />
                <span className="font-semibold text-slate-800">100% English</span>
              </label>
            </div>
          </div>

          {/* Row 6: Campus Cover Image Upload */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Campus Cover Image
            </label>
            <div className="space-y-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
              {formData.imageUrl ? (
                <div className="space-y-2">
                  <div className="relative w-full h-36 rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={formData.imageUrl}
                      alt="Campus cover"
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
                    <label className="px-3 py-1.5 rounded-lg bg-[#002147] text-white text-xs font-bold cursor-pointer hover:bg-[#0c2e59] transition-colors inline-flex items-center space-x-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingImage ? "Uploading..." : "Change Campus Image"}</span>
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
                      onClick={() => setFormData({ ...formData, imageUrl: "" })}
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
                      <span className="text-xs text-slate-500 font-medium">Uploading campus image...</span>
                    </div>
                  ) : (
                    <>
                      <ImageIcon className="w-7 h-7 text-slate-400 group-hover:text-[#002147] mb-1.5 transition-colors" />
                      <span className="text-xs font-bold text-slate-700 group-hover:text-[#002147]">
                        Click to upload campus cover image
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
                  value={formData.imageUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, imageUrl: e.target.value })
                  }
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#002147]"
                />
              </div>
            </div>
          </div>

          {/* Row 6a-2: Official University Logo (Homepage Partner Logo Slider) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              University Official Logo / Emblem (Shown in Homepage Partner Logo Slider)
            </label>
            <div className="p-3.5 rounded-xl bg-blue-50/40 border border-blue-200/70 space-y-3">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <div className="w-20 h-20 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0 p-2 shadow-2xs relative">
                  {formData.logoUrl ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={formData.logoUrl}
                        alt="University logo preview"
                        className="w-full h-full object-contain"
                      />
                    </>
                  ) : (
                    <Building2 className="w-7 h-7 text-slate-300" />
                  )}
                  {uploadingLogo && (
                    <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center">
                      <Loader2 className="w-5 h-5 animate-spin text-white" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-2 w-full">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="px-3 py-1.5 rounded-lg bg-[#002147] text-white text-xs font-bold cursor-pointer hover:bg-[#0c2e59] transition-colors inline-flex items-center space-x-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingLogo
                          ? "Uploading Logo..."
                          : formData.logoUrl
                          ? "Change University Logo"
                          : "Upload University Logo"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                        disabled={uploadingLogo}
                      />
                    </label>
                    {formData.logoUrl && (
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, logoUrl: "" })}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100 transition-colors inline-flex items-center space-x-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="Or paste logo image URL (PNG/WEBP transparent recommended)"
                    value={formData.logoUrl}
                    onChange={(e) =>
                      setFormData({ ...formData, logoUrl: e.target.value })
                    }
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#002147]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Row 6b: National Ranking / Badge */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                National Ranking / Badge
              </label>
              <div className="relative">
                <Award className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="e.g. Ranked #1 Medical Academy"
                  value={formData.ranking}
                  onChange={(e) =>
                    setFormData({ ...formData, ranking: e.target.value })
                  }
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                University Type Label (Partner Directory Card)
              </label>
              <input
                type="text"
                placeholder="e.g. Top Government University"
                value={formData.universityType}
                onChange={(e) =>
                  setFormData({ ...formData, universityType: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
              />
            </div>
          </div>

          {/* Row 6c: Hospital Beds & Accreditations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Hospital Bed Capacity (Partner Card)
              </label>
              <input
                type="text"
                placeholder="e.g. 3,000+ Hospital Beds"
                value={formData.hospitalBeds}
                onChange={(e) =>
                  setFormData({ ...formData, hospitalBeds: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Accreditations (comma-separated)
              </label>
              <input
                type="text"
                placeholder="WHO, NMC, FAIMER, WFME"
                value={formData.accreditationsText}
                onChange={(e) =>
                  setFormData({ ...formData, accreditationsText: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
              />
            </div>
          </div>

          {/* Row 6d: Partner Card Key Bullet Features */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Partner Card Key Features (One bullet point per line)
            </label>
            <textarea
              rows={3}
              placeholder={"Exclusive Rare Education Contractor Desk\n4 Separate Indian Student Hostels\nAuthentic Indian Mess with Indian Chefs\nIntegrated NExT / USMLE Coaching Classes"}
              value={formData.featuresText}
              onChange={(e) =>
                setFormData({ ...formData, featuresText: e.target.value })
              }
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
            />
          </div>

          {/* Row 6b: Official University Website URL */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Official University Website URL
            </label>
            <div className="relative">
              <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="https://www.example.edu"
                value={formData.websiteUrl}
                onChange={(e) =>
                  setFormData({ ...formData, websiteUrl: e.target.value })
                }
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
              />
            </div>
          </div>

          {/* Row 6e: Display Order & Active Visibility */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Display Order (Homepage Slider &amp; Directory)
              </label>
              <input
                type="number"
                value={formData.displayOrder}
                onChange={(e) =>
                  setFormData({ ...formData, displayOrder: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
              />
            </div>

            <label className="flex items-center space-x-2 text-xs cursor-pointer p-3 rounded-xl bg-slate-50 border border-slate-200 mt-4 sm:mt-5">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) =>
                  setFormData({ ...formData, isActive: e.target.checked })
                }
                className="rounded text-[#002147] focus:ring-[#002147]"
              />
              <span className="font-semibold text-slate-800">
                Visible on Homepage &amp; Partner Directory
              </span>
            </label>
          </div>

          {/* Row 7: Description (Shown on Homepage Card & Detail Page) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              University Highlights & Clinical Facilities
            </label>
            <textarea
              rows={3}
              placeholder="e.g. 6 multidisciplinary teaching hospitals, 3000 clinical beds, simulation labs, separate Indian hostels with North/South food..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || uploadingImage}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-[#002147] hover:bg-[#0c2e59] text-white text-sm font-semibold shadow-md disabled:opacity-50 transition-all cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{initialData?._id ? "Update University" : "Save University"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
