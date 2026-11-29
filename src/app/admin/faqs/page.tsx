"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  HelpCircle,
  Plus,
  Search,
  Trash2,
  Edit3,
  Save,
  X,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  RefreshCw,
  Eye,
  EyeOff,
  Filter,
  Star,
  BookOpen,
  ArrowUpRight,
  Layers,
} from "lucide-react";

interface IFaqItem {
  _id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
  isActive: boolean;
  isFeatured?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const CATEGORY_PRESETS = [
  "General Admissions",
  "NMC & Eligibility",
  "Admissions & Process",
  "Fees & Finance",
  "Hostel & Indian Mess",
  "Clinical & Academics",
  "Visa & Documentation",
  "Travel & On-Ground Support",
];

export default function AdminFaqsPage() {
  const [faqs, setFaqs] = useState<IFaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Inactive">("All");

  // Notification Toast
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<IFaqItem | null>(null);

  // Form fields
  const [formQuestion, setFormQuestion] = useState("");
  const [formAnswer, setFormAnswer] = useState("");
  const [formCategory, setFormCategory] = useState("General Admissions");
  const [customCategory, setCustomCategory] = useState("");
  const [formOrder, setFormOrder] = useState<number>(0);
  const [formIsActive, setFormIsActive] = useState<boolean>(true);
  const [formIsFeatured, setFormIsFeatured] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState(false);

  // Delete confirmation modal
  const [faqToDelete, setFaqToDelete] = useState<IFaqItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Expanded items in list
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchFaqs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/faqs");
      const data = await res.json();
      if (data.success && Array.isArray(data.faqs)) {
        setFaqs(data.faqs);
      } else {
        showToast("error", data.error || "Failed to load FAQs");
      }
    } catch {
      showToast("error", "Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqs();
  }, []);

  const openAddModal = () => {
    setEditingFaq(null);
    setFormQuestion("");
    setFormAnswer("");
    setFormCategory("General Admissions");
    setCustomCategory("");
    setFormOrder(faqs.length + 1);
    setFormIsActive(true);
    setFormIsFeatured(false);
    setIsModalOpen(true);
  };

  const openEditModal = (faq: IFaqItem) => {
    setEditingFaq(faq);
    setFormQuestion(faq.question);
    setFormAnswer(faq.answer);
    if (CATEGORY_PRESETS.includes(faq.category)) {
      setFormCategory(faq.category);
      setCustomCategory("");
    } else {
      setFormCategory("Custom");
      setCustomCategory(faq.category);
    }
    setFormOrder(faq.order);
    setFormIsActive(faq.isActive);
    setFormIsFeatured(Boolean(faq.isFeatured));
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formQuestion.trim() || !formAnswer.trim()) {
      showToast("error", "Please provide both question and answer");
      return;
    }

    const finalCategory =
      formCategory === "Custom"
        ? customCategory.trim() || "General Admissions"
        : formCategory;

    setIsSaving(true);
    try {
      if (editingFaq) {
        // Update existing
        const res = await fetch(`/api/faqs/${editingFaq._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: formQuestion.trim(),
            answer: formAnswer.trim(),
            category: finalCategory,
            order: Number(formOrder),
            isActive: formIsActive,
            isFeatured: formIsFeatured,
          }),
        });
        const data = await res.json();
        if (data.success) {
          showToast("success", "FAQ updated successfully");
          setIsModalOpen(false);
          fetchFaqs();
        } else {
          showToast("error", data.error || "Failed to update FAQ");
        }
      } else {
        // Create new
        const res = await fetch("/api/faqs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: formQuestion.trim(),
            answer: formAnswer.trim(),
            category: finalCategory,
            order: Number(formOrder),
            isActive: formIsActive,
            isFeatured: formIsFeatured,
          }),
        });
        const data = await res.json();
        if (data.success) {
          showToast("success", "New FAQ created successfully");
          setIsModalOpen(false);
          fetchFaqs();
        } else {
          showToast("error", data.error || "Failed to create FAQ");
        }
      }
    } catch {
      showToast("error", "Failed to save FAQ");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (faq: IFaqItem) => {
    try {
      const res = await fetch(`/api/faqs/${faq._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !faq.isActive }),
      });
      const data = await res.json();
      if (data.success) {
        setFaqs((prev) =>
          prev.map((item) =>
            item._id === faq._id ? { ...item, isActive: !item.isActive } : item
          )
        );
        showToast(
          "success",
          `FAQ marked as ${!faq.isActive ? "Active" : "Inactive"}`
        );
      } else {
        showToast("error", data.error || "Failed to update status");
      }
    } catch {
      showToast("error", "Error updating status");
    }
  };

  const handleDelete = async () => {
    if (!faqToDelete) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/faqs/${faqToDelete._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        showToast("success", "FAQ deleted successfully");
        setFaqs((prev) => prev.filter((item) => item._id !== faqToDelete._id));
        setFaqToDelete(null);
      } else {
        showToast("error", data.error || "Failed to delete FAQ");
      }
    } catch {
      showToast("error", "Error deleting FAQ");
    } finally {
      setIsDeleting(false);
    }
  };

  // Categories list
  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    CATEGORY_PRESETS.forEach((c) => set.add(c));
    faqs.forEach((f) => {
      if (f.category) set.add(f.category);
    });
    return Array.from(set);
  }, [faqs]);

  // Filtered FAQs
  const filteredFaqs = useMemo(() => {
    return faqs.filter((faq) => {
      const matchesSearch =
        faq.question.toLowerCase().includes(search.toLowerCase()) ||
        faq.answer.toLowerCase().includes(search.toLowerCase()) ||
        faq.category.toLowerCase().includes(search.toLowerCase());

      const matchesCat =
        selectedCategory === "All" || faq.category === selectedCategory;

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && faq.isActive) ||
        (statusFilter === "Inactive" && !faq.isActive);

      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [faqs, search, selectedCategory, statusFilter]);

  const activeCount = faqs.filter((f) => f.isActive).length;
  const inactiveCount = faqs.length - activeCount;

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center space-x-2.5 px-4 py-3 rounded-xl shadow-2xl text-xs font-bold transition-all animate-bounce ${
            toast.type === "success"
              ? "bg-slate-900 text-emerald-400 border border-emerald-500/40"
              : "bg-rose-950 text-rose-200 border border-rose-500/40"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Header (White Theme) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2 mb-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1.5 font-dm-sans">
              <Sparkles className="w-3.5 h-3.5 text-blue-600 inline" />
              <span>HOMEPAGE CONTENT MANAGEMENT</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-dm-sans">
            FAQ Management Desk
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-dm-sans">
            Add, update, reorder and control the visibility of Frequently Asked Questions on the website homepage.
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          <button
            onClick={fetchFaqs}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center space-x-1.5 cursor-pointer shadow-2xs"
            title="Refresh list"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-blue-600" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <Link
            href="/#faqs"
            target="_blank"
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors flex items-center space-x-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-slate-600" />
            <span>Live Section</span>
            <ArrowUpRight className="w-3 h-3 text-slate-400" />
          </Link>

          <button
            onClick={openAddModal}
            className="px-4 py-2 rounded-xl bg-[#002147] hover:bg-[#001733] text-white text-xs font-bold transition-all shadow-md hover:shadow-lg flex items-center space-x-2 cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4 text-[#ffdf00]" />
            <span>Add New FAQ</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards (White Theme) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Questions</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">{faqs.length}</div>
            <span className="text-[11px] text-slate-500">Across all categories</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
            <HelpCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Active Live</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1">{activeCount}</div>
            <span className="text-[11px] text-emerald-600/80 font-medium">Visible on Homepage</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Hidden / Draft</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-700 mt-1">{inactiveCount}</div>
            <span className="text-[11px] text-slate-500">Archived from site</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
            <EyeOff className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">Topic Categories</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-blue-700 mt-1">{availableCategories.length}</div>
            <span className="text-[11px] text-blue-600/80 font-medium">Distinct Topic Tabs</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
            <Layers className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar (White Theme) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search question, answer or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-9 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] text-slate-900"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Category Dropdown */}
            <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
              <Filter className="w-3.5 h-3.5 text-blue-600" />
              <label htmlFor="cat-select" className="text-xs font-bold text-slate-700 whitespace-nowrap">
                Category:
              </label>
              <select
                id="cat-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-2 py-0.5 text-xs font-bold bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 text-slate-900 cursor-pointer"
              >
                <option value="All">All Categories ({faqs.length})</option>
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Tabs */}
            <div className="flex items-center space-x-1 p-1 bg-slate-100 rounded-xl">
              {(["All", "Active", "Inactive"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    statusFilter === s
                      ? "bg-[#002147] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Categories Chips Bar */}
        <div className="flex items-center space-x-1.5 overflow-x-auto text-xs pb-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase mr-1 hidden sm:inline">
            Quick Filter:
          </span>
          <button
            onClick={() => setSelectedCategory("All")}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer shrink-0 ${
              selectedCategory === "All"
                ? "bg-[#002147] text-white"
                : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/60"
            }`}
          >
            All ({faqs.length})
          </button>
          {availableCategories.map((c) => {
            const count = faqs.filter((f) => f.category === c).length;
            return (
              <button
                key={c}
                onClick={() => setSelectedCategory(c)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer shrink-0 flex items-center space-x-1 ${
                  selectedCategory === c
                    ? "bg-[#002147] text-white font-bold"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/60"
                }`}
              >
                <span>{c}</span>
                <span className="opacity-70 text-[10px]">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* FAQs List Section (White Theme) */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 shadow-2xs">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-600 mb-3" />
          <p className="text-sm font-semibold">Loading Frequently Asked Questions...</p>
        </div>
      ) : filteredFaqs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 space-y-3 shadow-2xs">
          <HelpCircle className="w-10 h-10 mx-auto text-slate-400" />
          <h3 className="text-base font-bold text-slate-900">No FAQs Found</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {search || selectedCategory !== "All" || statusFilter !== "All"
              ? "No questions match your current search or category filter. Try clearing filters."
              : "No questions added yet. Click 'Add New FAQ' to create the first question."}
          </p>
          {(search || selectedCategory !== "All" || statusFilter !== "All") && (
            <button
              onClick={() => {
                setSearch("");
                setSelectedCategory("All");
                setStatusFilter("All");
              }}
              className="text-xs text-blue-600 hover:underline font-bold"
            >
              Reset all filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredFaqs.map((faq, index) => {
            const isExpanded = expandedId === faq._id;
            return (
              <div
                key={faq._id}
                className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden shadow-2xs hover:shadow-md ${
                  faq.isActive
                    ? "border-slate-200 hover:border-slate-300"
                    : "border-rose-200 bg-rose-50/20 opacity-80"
                }`}
              >
                {/* Header Row */}
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start space-x-3.5 flex-1 min-w-0">
                    {/* Order index pill */}
                    <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 border border-slate-200">
                      #{faq.order || index + 1}
                    </div>

                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                          {faq.category}
                        </span>

                        {faq.isFeatured && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
                            <Star className="w-2.5 h-2.5 text-amber-500 fill-amber-500" />
                            <span>Featured</span>
                          </span>
                        )}

                        {!faq.isActive && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 border border-rose-300">
                            Hidden / Inactive
                          </span>
                        )}
                      </div>

                      <h3
                        onClick={() => setExpandedId(isExpanded ? null : faq._id)}
                        className="text-sm sm:text-base font-bold text-slate-900 hover:text-[#002147] transition-colors cursor-pointer leading-snug"
                      >
                        {faq.question}
                      </h3>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex items-center space-x-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 justify-end">
                    {/* Active toggle button */}
                    <button
                      onClick={() => handleToggleStatus(faq)}
                      className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                        faq.isActive
                          ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border border-emerald-300/60"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-300/60"
                      }`}
                      title={faq.isActive ? "Click to Hide" : "Click to Make Active"}
                    >
                      {faq.isActive ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Active</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                          <span>Hidden</span>
                        </>
                      )}
                    </button>

                    {/* Edit button */}
                    <button
                      onClick={() => openEditModal(faq)}
                      className="p-2 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer transition-colors"
                      title="Edit FAQ"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    {/* Delete button */}
                    <button
                      onClick={() => setFaqToDelete(faq)}
                      className="p-2 rounded-xl bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-600 cursor-pointer transition-colors"
                      title="Delete FAQ"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    {/* Expand/Collapse preview */}
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : faq._id)}
                      className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                      title={isExpanded ? "Collapse" : "Expand"}
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Answer Preview when Expanded */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-1 border-t border-slate-100 bg-slate-50/70">
                    <div className="text-xs text-blue-700 font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Answer Content:</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line font-normal">
                      {faq.answer}
                    </p>
                    <div className="mt-3 pt-3 border-t border-slate-200/60 flex flex-wrap items-center justify-between text-[11px] text-slate-500">
                      <span>Display Sequence: Order #{faq.order}</span>
                      <span>Category: {faq.category}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal (White Theme) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 text-slate-900">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {editingFaq ? "Edit Frequently Asked Question" : "Add New Frequently Asked Question"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Configure question title, response content, category and visibility
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 sm:p-6 space-y-4">
              {/* Question */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Question <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Is an MBBS degree abroad recognized by NMC in India?"
                  value={formQuestion}
                  onChange={(e) => setFormQuestion(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147]"
                />
              </div>

              {/* Category & Order in 2 cols */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Category <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147]"
                  >
                    {CATEGORY_PRESETS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                    <option value="Custom" className="text-amber-700 font-bold">
                      + Custom Category...
                    </option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Display Order / Sequence
                  </label>
                  <input
                    type="number"
                    value={formOrder}
                    onChange={(e) => setFormOrder(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147]"
                  />
                  <span className="text-[10px] text-slate-500 block">
                    Lower number appears higher up in list (e.g. 1, 2, 3...)
                  </span>
                </div>
              </div>

              {/* Custom Category Input if selected */}
              {formCategory === "Custom" && (
                <div className="space-y-1.5 animate-in fade-in">
                  <label className="text-xs font-bold text-amber-700 uppercase tracking-wider">
                    Custom Category Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter new category name..."
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-amber-50/50 border border-amber-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-500/20"
                  />
                </div>
              )}

              {/* Answer Textarea */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Detailed Answer <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={6}
                  placeholder="Provide a comprehensive, accurate answer addressing parents and students..."
                  value={formAnswer}
                  onChange={(e) => setFormAnswer(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] leading-relaxed"
                />
              </div>

              {/* Checkboxes: Active & Featured */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <label className="flex items-center space-x-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:border-slate-300 transition-colors">
                  <input
                    type="checkbox"
                    checked={formIsActive}
                    onChange={(e) => setFormIsActive(e.target.checked)}
                    className="w-4 h-4 rounded text-[#002147] border-slate-300 focus:ring-[#002147]"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Active on Website</span>
                    <span className="text-[10px] text-slate-500 block">Visible on homepage</span>
                  </div>
                </label>

                <label className="flex items-center space-x-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:border-slate-300 transition-colors">
                  <input
                    type="checkbox"
                    checked={formIsFeatured}
                    onChange={(e) => setFormIsFeatured(e.target.checked)}
                    className="w-4 h-4 rounded text-amber-500 border-slate-300 focus:ring-amber-500"
                  />
                  <div>
                    <span className="text-xs font-bold text-amber-900 block">Mark as Featured</span>
                    <span className="text-[10px] text-slate-500 block">Special star badge</span>
                  </div>
                </label>
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-[#002147] hover:bg-[#001733] text-white font-bold text-xs transition-colors shadow-md hover:shadow-lg cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4 text-[#ffdf00]" />
                  <span>{isSaving ? "Saving..." : editingFaq ? "Update FAQ" : "Publish FAQ"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal (White Theme) */}
      {faqToDelete && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl animate-in zoom-in-95 text-slate-900">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-200">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-slate-900">Delete FAQ?</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Are you sure you want to permanently delete:
                <br />
                <span className="font-semibold text-slate-800 mt-1 block">
                  &ldquo;{faqToDelete.question}&rdquo;
                </span>
              </p>
            </div>

            <div className="flex items-center justify-center space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setFaqToDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
              >
                No, Keep It
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors shadow-md cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Yes, Delete FAQ"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
