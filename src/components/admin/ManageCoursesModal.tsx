"use client";

import { useState, useEffect } from "react";
import {
  X,
  BookOpen,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  DollarSign,
  Clock,
  GraduationCap,
  Sparkles,
  Users,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Upload,
  Image as ImageIcon,
} from "lucide-react";
import { ICourse } from "@/models/University";

interface ManageCoursesModalProps {
  isOpen: boolean;
  onClose: () => void;
  university: {
    _id: string;
    name: string;
    country: string;
    city: string;
    courses?: ICourse[];
    tuitionFeePerYear?: string;
    hostelFeePerYear?: string;
    courseDuration?: string;
    mediumOfInstruction?: string;
  } | null;
  onUpdated: () => void;
}

export default function ManageCoursesModal({
  isOpen,
  onClose,
  university,
  onUpdated,
}: ManageCoursesModalProps) {
  const [courses, setCourses] = useState<ICourse[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form state for adding/editing a single course
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [courseForm, setCourseForm] = useState({
    name: "",
    code: "MBBS",
    degree: "MD Physician (MBBS Equivalent)",
    duration: "5.8 Years (NMC Compliant)",
    tuitionFeePerYear: "$3,400 / yr (~₹2.8 Lakhs)",
    hostelFeePerYear: "$1,200 / yr (~₹1.0 Lakh)",
    oneTimeFee: "$1,200 (Registration & Visa)",
    medium: "100% English Medium",
    eligibility: "50% in 12th (PCB) + NEET Qualified",
    seats: "100",
    intake: "September - October 2026",
    description: "",
    imageUrl: "",
    level: "MBBS/MD" as "MBBS/MD" | "Postgraduate",
    isActive: true,
  });

  const handleCourseImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      setCourseForm((prev) => ({ ...prev, imageUrl: data.url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploadingImage(false);
    }
  };

  useEffect(() => {
    if (university) {
      setCourses(university.courses || []);
      setIsFormOpen(false);
      setEditingCourseId(null);
      setError(null);
      setSuccess(null);
    }
  }, [university]);

  if (!isOpen || !university) return null;

  const showSuccess = (msg: string) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(null), 3000);
  };

  const handleOpenAddCourse = () => {
    setEditingCourseId(null);
    setCourseForm({
      name: "",
      code: "MBBS",
      degree: "MD Physician (MBBS Equivalent)",
      duration: university.courseDuration || "5.8 Years (NMC Compliant)",
      tuitionFeePerYear: university.tuitionFeePerYear || "$3,400 / yr (~₹2.8 Lakhs)",
      hostelFeePerYear: university.hostelFeePerYear || "$1,200 / yr (~₹1.0 Lakh)",
      oneTimeFee: "$1,200 (Registration & Visa)",
      medium: university.mediumOfInstruction || "100% English Medium",
      eligibility: "50% in 12th (PCB) + NEET Qualified",
      seats: "100",
      intake: "September - October 2026",
      description: "",
      imageUrl: "",
      level: "MBBS/MD",
      isActive: true,
    });
    setIsFormOpen(true);
  };

  const handleOpenEditCourse = (course: ICourse) => {
    setEditingCourseId(course._id ? String(course._id) : null);
    setCourseForm({
      name: course.name,
      code: course.code || "MBBS",
      degree: course.degree || "MD Physician (MBBS Equivalent)",
      duration: course.duration,
      tuitionFeePerYear: course.tuitionFeePerYear,
      hostelFeePerYear: course.hostelFeePerYear || "$1,200 / yr (~₹1.0 Lakh)",
      oneTimeFee: course.oneTimeFee || "$1,200",
      medium: course.medium || "100% English Medium",
      eligibility: course.eligibility || "50% in 12th (PCB) + NEET Qualified",
      seats: String(course.seats || 100),
      intake: course.intake || "September - October 2026",
      description: course.description || "",
      imageUrl: course.imageUrl || "",
      level: course.level || "MBBS/MD",
      isActive: course.isActive !== false,
    });
    setIsFormOpen(true);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.name.trim()) {
      setError("Course name is required.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      if (editingCourseId) {
        // Update existing course
        const res = await fetch("/api/courses", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            universityId: university._id,
            courseId: editingCourseId,
            course: {
              ...courseForm,
              seats: Number(courseForm.seats) || 100,
            },
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to update course");

        setCourses((prev) =>
          prev.map((c) => (String(c._id) === editingCourseId ? data.course : c))
        );
        showSuccess("Course updated successfully!");
      } else {
        // Add new course
        const res = await fetch("/api/courses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            universityId: university._id,
            course: {
              ...courseForm,
              seats: Number(courseForm.seats) || 100,
            },
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to add course");

        setCourses((prev) => [...prev, data.course]);
        showSuccess("New course added successfully!");
      }

      setIsFormOpen(false);
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error saving course");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCourse = async (courseId?: string) => {
    if (!courseId) return;
    if (!confirm("Are you sure you want to delete this course from the university?")) return;

    setLoading(true);
    try {
      const res = await fetch(
        `/api/courses?universityId=${university._id}&courseId=${courseId}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setCourses((prev) => prev.filter((c) => String(c._id) !== String(courseId)));
        showSuccess("Course removed successfully.");
        onUpdated();
      } else {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete course");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error deleting course");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#002147] via-[#092c57] to-[#001733] text-white flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-bold text-[#ffdf00] uppercase tracking-wider">
                Academic Course Catalog
              </span>
              <span className="text-white/40">•</span>
              <span className="text-xs text-cyan-300 font-semibold">
                {university.city}, {university.country}
              </span>
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#ffdf00]" />
              <span>{university.name}</span>
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{success}</span>
          </div>
        )}

        {/* Content Area */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Top Bar with Add Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Courses Offered ({courses.length})
              </h4>
              <p className="text-xs text-slate-500">
                Add medical degrees, specializations, annual fees, and eligibility for this university.
              </p>
            </div>
            {!isFormOpen && (
              <button
                type="button"
                onClick={handleOpenAddCourse}
                className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#003366] text-white text-xs font-bold transition-all shadow-xs cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4 text-[#ffdf00]" />
                <span>Add New Course</span>
              </button>
            )}
          </div>

          {/* Inline Add / Edit Course Form */}
          {isFormOpen && (
            <form
              onSubmit={handleSaveCourse}
              className="p-5 rounded-2xl bg-slate-50 border-2 border-[#002147]/20 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200"
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <span className="text-xs font-bold text-[#002147] uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>{editingCourseId ? "Edit Course Details" : "Create New Academic Course"}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Course Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Course Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. General Medicine (MBBS / MD) or Dentistry (BDS)"
                    value={courseForm.name}
                    onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                  />
                </div>

                {/* Degree Awarded */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Degree Awarded / Designation
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. MD Physician / Bachelor of Dental Surgery"
                    value={courseForm.degree}
                    onChange={(e) => setCourseForm({ ...courseForm, degree: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                  />
                </div>

                {/* Duration */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Course Duration
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 5.8 Years (NMC Compliant)"
                    value={courseForm.duration}
                    onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                  />
                </div>

                {/* Code */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Course Code / Tag
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. MBBS, BDS, PHARM"
                    value={courseForm.code}
                    onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 uppercase font-mono"
                  />
                </div>

                {/* Tuition Fee / Year */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tuition Fee Per Year *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. $3,400 / yr (~₹2.8 Lakhs)"
                    value={courseForm.tuitionFeePerYear}
                    onChange={(e) =>
                      setCourseForm({ ...courseForm, tuitionFeePerYear: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900 font-bold"
                  />
                </div>

                {/* Hostel Fee / Year */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Hostel & Mess Fee Per Year
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. $1,200 / yr (~₹1.0 Lakh)"
                    value={courseForm.hostelFeePerYear}
                    onChange={(e) =>
                      setCourseForm({ ...courseForm, hostelFeePerYear: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                  />
                </div>

                {/* Medium of Instruction */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Medium of Teaching
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 100% English Medium"
                    value={courseForm.medium}
                    onChange={(e) => setCourseForm({ ...courseForm, medium: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                  />
                </div>

                {/* Eligibility Criteria */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Eligibility Criteria
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 50% in 12th PCB + NEET Qualified"
                    value={courseForm.eligibility}
                    onChange={(e) =>
                      setCourseForm({ ...courseForm, eligibility: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                  />
                </div>

                {/* Intake & Seats */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Intake Season
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. September - October 2026"
                    value={courseForm.intake}
                    onChange={(e) => setCourseForm({ ...courseForm, intake: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Seats Available
                  </label>
                  <input
                    type="number"
                    value={courseForm.seats}
                    onChange={(e) => setCourseForm({ ...courseForm, seats: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                  />
                </div>
              </div>

              {/* Degree Level Selector (MBBS/MD vs Postgraduate) */}
              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <label className="block text-xs font-bold text-slate-800 mb-2">
                  Course Level / Category *
                </label>
                <div className="flex items-center space-x-6">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name="courseLevelManage"
                      value="MBBS/MD"
                      checked={courseForm.level === "MBBS/MD"}
                      onChange={() => setCourseForm({ ...courseForm, level: "MBBS/MD" })}
                      className="w-4 h-4 accent-[#002147] cursor-pointer"
                    />
                    <span className="text-xs font-bold text-slate-800">MBBS / MD (Undergraduate Medical)</span>
                  </label>

                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name="courseLevelManage"
                      value="Postgraduate"
                      checked={courseForm.level === "Postgraduate"}
                      onChange={() => setCourseForm({ ...courseForm, level: "Postgraduate" })}
                      className="w-4 h-4 accent-[#002147] cursor-pointer"
                    />
                    <span className="text-xs font-bold text-slate-800">Postgraduate (Residency / MD / MS)</span>
                  </label>
                </div>
              </div>

              {/* Course Cover Image Upload */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Course / Clinical Department Cover Image
                </label>
                <div className="space-y-2 p-3 bg-white rounded-xl border border-slate-200">
                  {courseForm.imageUrl ? (
                    <div className="relative w-full h-32 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 group">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={courseForm.imageUrl}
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
                            onChange={handleCourseImageUpload}
                            className="hidden"
                            disabled={uploadingImage}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => setCourseForm((prev) => ({ ...prev, imageUrl: "" }))}
                          className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition-colors flex items-center space-x-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="border-2 border-dashed border-slate-300 hover:border-[#002147] rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-colors bg-slate-50 group">
                      {uploadingImage ? (
                        <div className="flex flex-col items-center space-y-1.5 py-2">
                          <Loader2 className="w-6 h-6 text-[#002147] animate-spin" />
                          <span className="text-xs text-slate-500 font-medium">Uploading course image...</span>
                        </div>
                      ) : (
                        <>
                          <ImageIcon className="w-7 h-7 text-slate-400 group-hover:text-[#002147] mb-1.5 transition-colors" />
                          <span className="text-xs font-bold text-slate-700 group-hover:text-[#002147]">
                            Click to upload course image
                          </span>
                          <span className="text-[10px] text-slate-400 mt-0.5">
                            PNG, JPG, WEBP up to 10MB
                          </span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCourseImageUpload}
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
                      value={courseForm.imageUrl}
                      onChange={(e) => setCourseForm((prev) => ({ ...prev, imageUrl: e.target.value }))}
                      className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#002147]"
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Brief Course Overview / Hospital Rotations
                </label>
                <textarea
                  rows={2}
                  placeholder="Overview of the program, practical clinical bedside training, and licensing alignment..."
                  value={courseForm.description}
                  onChange={(e) =>
                    setCourseForm({ ...courseForm, description: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
                />
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center space-x-1.5 px-5 py-2 rounded-xl bg-[#002147] hover:bg-[#003366] text-white text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingCourseId ? "Update Course" : "Save Course"}</span>
                </button>
              </div>
            </form>
          )}

          {/* Courses List Cards */}
          {courses.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <h5 className="text-sm font-bold text-slate-700">No courses listed yet</h5>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                Click &ldquo;+ Add New Course&rdquo; above to add MBBS, BDS, Pharmacy, or specialized medical courses.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {courses.map((c, idx) => (
                <div
                  key={c._id ? String(c._id) : idx}
                  className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-3 group"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-[#002147]/5 text-[#002147] border border-[#002147]/10 uppercase tracking-wider">
                          {c.code || "COURSE"}
                        </span>
                        <h5 className="font-bold text-slate-900 text-sm leading-snug">
                          {c.name}
                        </h5>
                        {c.degree && (
                          <p className="text-[11px] text-cyan-700 font-medium">
                            🎓 {c.degree}
                          </p>
                        )}
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center space-x-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleOpenEditCourse(c)}
                          title="Edit Course"
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-[#002147] hover:text-white text-slate-600 transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCourse(c._id ? String(c._id) : undefined)}
                          title="Delete Course"
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-600 hover:text-white text-slate-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Stats Pill Grid */}
                    <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-medium block">Tuition Fee:</span>
                        <strong className="text-slate-900 font-bold">{c.tuitionFeePerYear}</strong>
                      </div>
                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-medium block">Hostel & Mess:</span>
                        <span className="text-slate-700 font-semibold">{c.hostelFeePerYear || "Available"}</span>
                      </div>
                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-medium block">Duration:</span>
                        <span className="text-slate-700 font-semibold">{c.duration}</span>
                      </div>
                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-medium block">Medium:</span>
                        <span className="text-slate-700 font-semibold">{c.medium || "English"}</span>
                      </div>
                    </div>

                    {c.eligibility && (
                      <p className="text-[11px] text-slate-600 bg-amber-50/70 border border-amber-100/80 px-2.5 py-1 rounded-md">
                        <span className="font-semibold text-amber-900">Eligibility: </span>
                        {c.eligibility}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                    <span>Intake: {c.intake || "Sep 2026"}</span>
                    <span>Seats: {c.seats || "100"} Total</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Changes are saved directly to the database.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}