"use client";

import { useState, useEffect } from "react";
import {
  X,
  BookOpen,
  Building2,
  Globe,
  Sparkles,
  AlertCircle,
  Loader2,
  Upload,
  Trash2,
  Image as ImageIcon,
} from "lucide-react";
import { ICourse } from "@/models/University";

interface CourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  initialData?: (ICourse & { universityId?: string }) | null;
  universities: Array<{ _id: string; name: string; country: string; city: string }>;
  defaultUniversityId?: string;
}

export default function CourseModal({
  isOpen,
  onClose,
  onSaved,
  initialData,
  universities,
  defaultUniversityId,
}: CourseModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [universityId, setUniversityId] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("MBBS");
  const [degree, setDegree] = useState("MD Physician (MBBS Equivalent)");
  const [duration, setDuration] = useState("5.8 Years (NMC Compliant)");
  const [tuitionFeePerYear, setTuitionFeePerYear] = useState("$3,400 / yr (~₹2.8 Lakhs)");
  const [hostelFeePerYear, setHostelFeePerYear] = useState("$1,200 / yr (~₹1.0 Lakh)");
  const [oneTimeFee, setOneTimeFee] = useState("$1,200");
  const [medium, setMedium] = useState("100% English Medium");
  const [eligibility, setEligibility] = useState("50% in 12th (PCB) + NEET Qualified");
  const [seats, setSeats] = useState("100");
  const [intake, setIntake] = useState("September - October 2026");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [level, setLevel] = useState<"MBBS/MD" | "Postgraduate">("MBBS/MD");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (initialData) {
      setUniversityId(initialData.universityId || defaultUniversityId || (universities[0]?._id ?? ""));
      setName(initialData.name || "");
      setCode(initialData.code || "MBBS");
      setDegree(initialData.degree || "MD Physician (MBBS Equivalent)");
      setDuration(initialData.duration || "5.8 Years (NMC Compliant)");
      setTuitionFeePerYear(initialData.tuitionFeePerYear || "$3,400 / yr (~₹2.8 Lakhs)");
      setHostelFeePerYear(initialData.hostelFeePerYear || "$1,200 / yr (~₹1.0 Lakh)");
      setOneTimeFee(initialData.oneTimeFee || "$1,200");
      setMedium(initialData.medium || "100% English Medium");
      setEligibility(initialData.eligibility || "50% in 12th (PCB) + NEET Qualified");
      setSeats(String(initialData.seats || 100));
      setIntake(initialData.intake || "September - October 2026");
      setDescription(initialData.description || "");
      setImageUrl(initialData.imageUrl || "");
      setLevel(initialData.level || "MBBS/MD");
      setIsActive(initialData.isActive !== false);
    } else {
      setUniversityId(defaultUniversityId || (universities[0]?._id ?? ""));
      setName("");
      setCode("MBBS");
      setDegree("MD Physician (MBBS Equivalent)");
      setDuration("5.8 Years (NMC Compliant)");
      setTuitionFeePerYear("$3,400 / yr (~₹2.8 Lakhs)");
      setHostelFeePerYear("$1,200 / yr (~₹1.0 Lakh)");
      setOneTimeFee("$1,200");
      setMedium("100% English Medium");
      setEligibility("50% in 12th (PCB) + NEET Qualified");
      setSeats("100");
      setIntake("September - October 2026");
      setDescription("");
      setImageUrl("");
      setLevel("MBBS/MD");
      setIsActive(true);
    }
    setError(null);
  }, [initialData, defaultUniversityId, universities, isOpen]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "courses");

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to upload course image");
      }
      setImageUrl(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploadingImage(false);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Course name is required.");
      return;
    }
    if (!universityId) {
      setError("Please select a target university.");
      return;
    }

    setLoading(true);
    setError(null);

    const coursePayload = {
      name: name.trim(),
      code: code.trim(),
      degree: degree.trim(),
      duration: duration.trim(),
      tuitionFeePerYear: tuitionFeePerYear.trim(),
      hostelFeePerYear: hostelFeePerYear.trim(),
      oneTimeFee: oneTimeFee.trim(),
      medium: medium.trim(),
      eligibility: eligibility.trim(),
      seats: Number(seats) || 100,
      intake: intake.trim(),
      description: description.trim(),
      imageUrl: imageUrl.trim(),
      level,
      isActive,
    };

    try {
      if (initialData?._id) {
        // Edit course
        const res = await fetch("/api/courses", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            universityId,
            courseId: initialData._id,
            course: coursePayload,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to update course");
      } else {
        // Create course
        const res = await fetch("/api/courses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            universityId,
            course: coursePayload,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to add course");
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
              <span>{initialData?._id ? "Edit Course Program" : "Add Course / Medical Program"}</span>
            </span>
            <h3 className="text-lg font-bold text-white tracking-tight">
              {initialData?._id ? `Update ${name || "Course"}` : "Create University Course Offering"}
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
          {/* Target University Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select University &amp; Campus *
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <select
                required
                value={universityId}
                onChange={(e) => setUniversityId(e.target.value)}
                disabled={Boolean(initialData?._id)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 font-medium cursor-pointer disabled:bg-slate-100 disabled:text-slate-600"
              >
                {universities.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} — {u.city}, {u.country}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 1: Course Name & Code */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Course Program Name *
              </label>
              <div className="relative">
                <BookOpen className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="e.g. General Medicine (MBBS / MD), Dentistry (BDS)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Code / Tag
              </label>
              <input
                type="text"
                placeholder="MBBS, BDS, PHARM"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono uppercase bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
              />
            </div>
          </div>

          {/* Row 2: Degree Awarded & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Degree Awarded
              </label>
              <input
                type="text"
                placeholder="e.g. MD Physician (MBBS Equivalent)"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Duration (NMC Compliant)
              </label>
              <input
                type="text"
                placeholder="e.g. 5.8 Years (NMC Compliant)"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
              />
            </div>
          </div>

          {/* Row 3: Tuition Fee & Hostel Fee */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Annual Tuition Fee *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. $3,400 / yr (~₹2.8 Lakhs)"
                value={tuitionFeePerYear}
                onChange={(e) => setTuitionFeePerYear(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Hostel &amp; Mess Fee / Year
              </label>
              <input
                type="text"
                placeholder="e.g. $1,200 / yr (~₹1.0 Lakh)"
                value={hostelFeePerYear}
                onChange={(e) => setHostelFeePerYear(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
              />
            </div>
          </div>

          {/* Row 4: Medium & Eligibility */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Teaching Medium
              </label>
              <input
                type="text"
                placeholder="e.g. 100% English Medium"
                value={medium}
                onChange={(e) => setMedium(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Eligibility Criteria
              </label>
              <input
                type="text"
                placeholder="e.g. 50% in 12th (PCB) + NEET Qualified"
                value={eligibility}
                onChange={(e) => setEligibility(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
              />
            </div>
          </div>

          {/* Row 5: Seats & Intake Season */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Total Allocated Seats
              </label>
              <input
                type="number"
                value={seats}
                onChange={(e) => setSeats(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Intake Season
              </label>
              <input
                type="text"
                placeholder="September - October 2026"
                value={intake}
                onChange={(e) => setIntake(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
              />
            </div>
          </div>

          {/* Degree Level Selector (MBBS/MD vs Postgraduate) */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <label className="block text-xs font-bold text-slate-800 mb-2">
              Course Level / Category *
            </label>
            <div className="flex items-center space-x-6">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="courseLevel"
                  value="MBBS/MD"
                  checked={level === "MBBS/MD"}
                  onChange={() => setLevel("MBBS/MD")}
                  className="w-4 h-4 accent-[#002147] cursor-pointer"
                />
                <span className="text-xs font-bold text-slate-800">MBBS / MD (Undergraduate Medical)</span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="courseLevel"
                  value="Postgraduate"
                  checked={level === "Postgraduate"}
                  onChange={() => setLevel("Postgraduate")}
                  className="w-4 h-4 accent-[#002147] cursor-pointer"
                />
                <span className="text-xs font-bold text-slate-800">Postgraduate (Residency / MD / MS)</span>
              </label>
            </div>
          </div>

          {/* Course Cover Image Upload */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Course / Department Cover Image
            </label>
            <div className="space-y-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
              {imageUrl ? (
                <div className="relative w-full h-32 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl}
                    alt="Course cover"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                    <label className="px-3 py-1.5 rounded-lg bg-white/90 text-slate-900 text-xs font-bold cursor-pointer hover:bg-white transition-colors flex items-center space-x-1">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Change</span>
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
                      onClick={() => setImageUrl("")}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition-colors flex items-center space-x-1 cursor-pointer"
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
                      <span className="text-xs text-slate-500 font-medium">Uploading course image...</span>
                    </div>
                  ) : (
                    <>
                      <ImageIcon className="w-7 h-7 text-slate-400 group-hover:text-[#002147] mb-1.5 transition-colors" />
                      <span className="text-xs font-bold text-slate-700 group-hover:text-[#002147]">
                        Click to upload course / clinical image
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
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#002147]"
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Course Description &amp; Hospital Clinical Details
            </label>
            <textarea
              rows={2}
              placeholder="Overview of bedside clinical training, hospital network, simulation labs..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
            />
          </div>

          {/* Active Status Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-800">
                Course Active Status
              </label>
              <span className="text-[10px] text-slate-500">Enable to make this course visible in website course search</span>
            </div>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 accent-[#002147] rounded cursor-pointer"
              />
              <span className="text-xs font-semibold text-slate-700">Active</span>
            </label>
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
              disabled={loading}
              className="inline-flex items-center space-x-1.5 px-6 py-2.5 rounded-xl bg-[#002147] hover:bg-[#003366] text-white text-xs font-bold shadow-md transition-all cursor-pointer disabled:opacity-50"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{initialData?._id ? "Update Course" : "Save Course"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}