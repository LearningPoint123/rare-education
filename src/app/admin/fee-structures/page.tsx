"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Layers,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Calendar,
  Tag,
  Copy,
  History,
  X,
  Building2,
  Power,
  RefreshCw,
  ChevronDown,
} from "lucide-react";

type PaymentFrequency = "One Time" | "Annual" | "Semester Wise" | "Instalment Wise";

interface YearComponentItem {
  componentId?: string;
  componentName: string;
  amount: number;
  currency: string;
  isCompulsory: boolean;
  paymentFrequency: PaymentFrequency;
  dueDate?: string;
  instalmentsCount?: number;
  isActive: boolean;
}

interface AcademicYearBlock {
  yearNumber: number;
  yearLabel: string;
  components: YearComponentItem[];
  yearTotal?: number;
  compulsoryTotal?: number;
  optionalTotal?: number;
}

interface FeeStructureDoc {
  _id: string;
  packageCode: string;
  title: string;
  countryName: string;
  universityName: string;
  courseName: string;
  durationYears: number;
  sessionName: string;
  currency: string;
  effectiveFrom?: string;
  years: AcademicYearBlock[];
  totalCompulsoryAmount: number;
  totalOptionalAmount: number;
  grandTotalAmount: number;
  currentVersion: number;
  versions?: Array<{
    versionNumber: number;
    grandTotalAmount: number;
    changeSummary: string;
    updatedBy: string;
    updatedAt: string;
  }>;
  isActive: boolean;
}

interface SessionDoc {
  _id: string;
  sessionName: string;
  admissionYear: string;
  intake: string;
  startDate?: string;
  endDate?: string;
  admissionStatus: "Active" | "Upcoming" | "Closed";
  isActive: boolean;
}

interface FeeComponentDoc {
  _id: string;
  name: string;
  code: string;
  isCompulsory: boolean;
  defaultFrequency: PaymentFrequency;
  isActive: boolean;
}

interface CountryOption {
  _id: string;
  country: string;
  flag?: string;
  currencyCode?: string;
}

interface UniversityOption {
  _id: string;
  name: string;
  country: string;
}

interface CourseOption {
  _id: string;
  courseName: string;
  courseCode: string;
  countryName?: string;
  universityName?: string;
  durationYears?: number;
  duration?: string;
}

const CURRENCIES = ["USD", "INR", "RUB", "MNT", "PHP", "EUR", "UZS"];
const FREQUENCIES: PaymentFrequency[] = [
  "Annual",
  "One Time",
  "Semester Wise",
  "Instalment Wise",
];

function createEmptyYears(count: number, currency: string): AcademicYearBlock[] {
  return Array.from({ length: count }, (_, idx) => ({
    yearNumber: idx + 1,
    yearLabel: `Year ${idx + 1}`,
    components: [
      {
        componentName: "Tuition Fee",
        amount: 0,
        currency,
        isCompulsory: true,
        paymentFrequency: "Annual",
        dueDate: "",
        instalmentsCount: 1,
        isActive: true,
      },
      {
        componentName: "Hostel Fee",
        amount: 0,
        currency,
        isCompulsory: true,
        paymentFrequency: "Annual",
        dueDate: "",
        instalmentsCount: 1,
        isActive: true,
      },
      {
        componentName: "Mess Fee",
        amount: 0,
        currency,
        isCompulsory: false,
        paymentFrequency: "Annual",
        dueDate: "",
        instalmentsCount: 1,
        isActive: true,
      },
      {
        componentName: "Medical Fee",
        amount: 0,
        currency,
        isCompulsory: true,
        paymentFrequency: "Annual",
        dueDate: "",
        instalmentsCount: 1,
        isActive: true,
      },
    ],
  }));
}

export default function AdminFeeStructuresPage() {
  const [activeTab, setActiveTab] = useState<"structures" | "sessions" | "components">("structures");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Master Data
  const [structures, setStructures] = useState<FeeStructureDoc[]>([]);
  const [sessions, setSessions] = useState<SessionDoc[]>([]);
  const [components, setComponents] = useState<FeeComponentDoc[]>([]);
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [universities, setUniversities] = useState<UniversityOption[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);

  // Builder Modal State
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeYearIdx, setActiveYearIdx] = useState(0);

  const [countryName, setCountryName] = useState("");
  const [universityName, setUniversityName] = useState("");
  const [courseName, setCourseName] = useState("MBBS (General Medicine - MD Physician)");
  const [sessionName, setSessionName] = useState("2027-2028");
  const [durationYears, setDurationYears] = useState(6);
  const [currency, setCurrency] = useState("USD");
  const [effectiveFrom, setEffectiveFrom] = useState(new Date().toISOString().slice(0, 10));
  const [changeSummary, setChangeSummary] = useState("");
  const [years, setYears] = useState<AcademicYearBlock[]>(() => createEmptyYears(6, "USD"));

  // Version History Modal
  const [historyDoc, setHistoryDoc] = useState<FeeStructureDoc | null>(null);

  // Expanded year per fee structure card (key: `${doc._id}:${yearNumber}`)
  const [openYearMap, setOpenYearMap] = useState<Record<string, number | null>>({});
  const [countryFilter, setCountryFilter] = useState<string>("All");

  const sortedStructures = useMemo(() => {
    const rank = (country: string) => {
      const c = (country || "").toLowerCase();
      if (c === "mongolia") return 0;
      if (c === "uzbekistan") return 1;
      if (c === "philippines") return 2;
      return 3;
    };
    return [...structures]
      .filter((s) => countryFilter === "All" || s.countryName === countryFilter)
      .sort((a, b) => {
        const diff = rank(a.countryName) - rank(b.countryName);
        if (diff !== 0) return diff;
        return a.universityName.localeCompare(b.universityName);
      });
  }, [structures, countryFilter]);

  const structureCountryList = useMemo(() => {
    const unique = Array.from(new Set(structures.map((s) => s.countryName).filter(Boolean)));
    const rank = (c: string) => {
      const l = c.toLowerCase();
      if (l === "mongolia") return 0;
      if (l === "uzbekistan") return 1;
      if (l === "philippines") return 2;
      return 3;
    };
    return unique.sort((a, b) => rank(a) - rank(b));
  }, [structures]);

  // Session Form (Create / Edit)
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [newSession, setNewSession] = useState({
    sessionName: "",
    admissionYear: "2027",
    intake: "September",
    startDate: "",
    endDate: "",
    admissionStatus: "Active" as "Active" | "Upcoming" | "Closed",
  });

  // Component Form (Create / Edit)
  const [editingCompId, setEditingCompId] = useState<string | null>(null);
  const [newComp, setNewComp] = useState({
    name: "",
    code: "",
    isCompulsory: true,
    defaultFrequency: "Annual" as PaymentFrequency,
    isActive: true,
  });

  const notify = (text: string, type: "success" | "error" = "success") => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [sRes, sesRes, cRes, masterRes] = await Promise.all([
        fetch("/api/portal/fee-structures", { cache: "no-store" }),
        fetch("/api/portal/sessions", { cache: "no-store" }),
        fetch("/api/portal/fee-components", { cache: "no-store" }),
        fetch("/api/portal/master", { cache: "no-store" }),
      ]);

      const [sData, sesData, cData, masterData] = await Promise.all([
        sRes.json(),
        sesRes.json(),
        cRes.json(),
        masterRes.json(),
      ]);

      if (sData.success) setStructures(sData.structures || []);
      if (sesData.success) setSessions(sesData.sessions || []);
      if (cData.success) setComponents(cData.components || []);
      if (masterData.success) {
        setCountries(
          (masterData.countries || []).map(
            (c: { _id: string; name: string; flag?: string; currencyCode?: string }) => ({
              _id: c._id,
              country: c.name,
              flag: c.flag,
              currencyCode: c.currencyCode,
            })
          )
        );
        setUniversities(
          (masterData.universities || []).map((u: { _id: string; name: string; countryName: string }) => ({
            _id: u._id,
            name: u.name,
            country: u.countryName,
          }))
        );
        setCourses(masterData.courses || []);
      }
    } catch {
      notify("Failed to load fee structure master data", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const availableCurrencies = useMemo(() => {
    const set = new Set<string>(CURRENCIES);
    for (const c of countries) {
      if (c.currencyCode && c.currencyCode.trim()) {
        set.add(c.currencyCode.trim().toUpperCase());
      }
    }
    if (currency && currency.trim()) {
      set.add(currency.trim().toUpperCase());
    }
    return Array.from(set);
  }, [countries, currency]);

  const applyCurrency = (nextCurr: string) => {
    const code = (nextCurr || "USD").trim().toUpperCase();
    setCurrency(code);
    setYears((prev) =>
      prev.map((yr) => ({
        ...yr,
        components: yr.components.map((c) => ({ ...c, currency: code })),
      }))
    );
  };

  const filteredUniversities = useMemo(() => {
    if (!countryName) return universities;
    return universities.filter(
      (u) => u.country?.toLowerCase() === countryName.toLowerCase()
    );
  }, [universities, countryName]);

  const filteredCourses = useMemo(() => {
    const byUni = universityName
      ? courses.filter(
          (c) =>
            (c.universityName || "").trim().toLowerCase() === universityName.trim().toLowerCase()
        )
      : [];
    if (byUni.length > 0) return byUni;
    if (countryName) {
      const byCountry = courses.filter(
        (c) => (c.countryName || "").trim().toLowerCase() === countryName.trim().toLowerCase()
      );
      if (byCountry.length > 0) return byCountry;
    }
    return [];
  }, [courses, universityName, countryName]);

  const findCoursesForUni = (cName: string, uName: string) => {
    const byUni = uName
      ? courses.filter(
          (c) => (c.universityName || "").trim().toLowerCase() === uName.trim().toLowerCase()
        )
      : [];
    if (byUni.length > 0) return byUni;
    if (cName) {
      return courses.filter(
        (c) => (c.countryName || "").trim().toLowerCase() === cName.trim().toLowerCase()
      );
    }
    return [];
  };

  const liveTotals = useMemo(() => {
    let compulsory = 0;
    let optional = 0;
    const perYear = years.map((yr) => {
      let yComp = 0;
      let yOpt = 0;
      yr.components.forEach((c) => {
        if (c.isActive !== false) {
          const amt = Number(c.amount || 0);
          if (c.isCompulsory) yComp += amt;
          else yOpt += amt;
        }
      });
      compulsory += yComp;
      optional += yOpt;
      return { yComp, yOpt, yTotal: yComp + yOpt };
    });
    return { compulsory, optional, grand: compulsory + optional, perYear };
  }, [years]);

  useEffect(() => {
    if (!builderOpen || editingId || !countryName) return;
    const countryObj = countries.find(
      (c) => c.country.trim().toLowerCase() === countryName.trim().toLowerCase()
    );
    if (countryObj?.currencyCode) {
      const code = countryObj.currencyCode.trim().toUpperCase();
      if (code && code !== currency) {
        applyCurrency(code);
      }
    }
  }, [builderOpen, editingId, countryName, countries]);

  const openCreateBuilder = () => {
    setEditingId(null);
    const defaultCountryObj = countries[0];
    const defaultCountry = defaultCountryObj?.country || "Uzbekistan";
    const defaultCurrency = (defaultCountryObj?.currencyCode || "USD").toUpperCase();
    setCountryName(defaultCountry);
    const matchingUni = universities.find(
      (u) => u.country?.toLowerCase() === defaultCountry.toLowerCase()
    );
    const nextUniName = matchingUni?.name || "";
    setUniversityName(nextUniName);
    const matchingCourses = findCoursesForUni(defaultCountry, nextUniName);
    const firstCourse = matchingCourses[0];
    const nextDuration = firstCourse?.durationYears || 6;
    setCourseName(firstCourse?.courseName || "MBBS (General Medicine - MD Physician)");
    setSessionName(sessions[0]?.sessionName || "2027-2028");
    setDurationYears(nextDuration);
    setCurrency(defaultCurrency);
    setEffectiveFrom(new Date().toISOString().slice(0, 10));
    setChangeSummary("Initial year-wise fee structure");
    setYears(createEmptyYears(nextDuration, defaultCurrency));
    setActiveYearIdx(0);
    setBuilderOpen(true);
  };

  const openEditBuilder = (doc: FeeStructureDoc, initialYearIdx = 0) => {
    setEditingId(doc._id);
    setCountryName(doc.countryName);
    setUniversityName(doc.universityName);
    setCourseName(doc.courseName);
    setSessionName(doc.sessionName);
    setDurationYears(doc.durationYears || doc.years.length || 6);
    setCurrency(doc.currency || "USD");
    setEffectiveFrom(doc.effectiveFrom || new Date().toISOString().slice(0, 10));
    setChangeSummary("");
    setYears(
      doc.years.map((y) => ({
        yearNumber: y.yearNumber,
        yearLabel: y.yearLabel || `Year ${y.yearNumber}`,
        components: y.components.map((c) => ({ ...c })),
      }))
    );
    setActiveYearIdx(Math.min(initialYearIdx, Math.max(0, doc.years.length - 1)));
    setBuilderOpen(true);
  };

  const handleDurationChange = (nextDuration: number) => {
    const clamped = Math.min(8, Math.max(1, nextDuration));
    setDurationYears(clamped);
    setYears((prev) => {
      if (clamped === prev.length) return prev;
      if (clamped < prev.length) {
        if (activeYearIdx >= clamped) setActiveYearIdx(clamped - 1);
        return prev.slice(0, clamped);
      }
      const extra: AcademicYearBlock[] = [];
      for (let i = prev.length; i < clamped; i++) {
        extra.push({
          yearNumber: i + 1,
          yearLabel: `Year ${i + 1}`,
          components: [
            {
              componentName: "Tuition Fee",
              amount: 0,
              currency,
              isCompulsory: true,
              paymentFrequency: "Annual",
              dueDate: "",
              instalmentsCount: 1,
              isActive: true,
            },
          ],
        });
      }
      return [...prev, ...extra];
    });
  };

  const copyYearOneToAll = () => {
    if (!years[0]) return;
    const template = years[0].components;
    setYears((prev) =>
      prev.map((yr, idx) =>
        idx === 0
          ? yr
          : {
              ...yr,
              components: template.map((c) => ({ ...c })),
            }
      )
    );
    notify("Copied Year 1 fee components to all years!");
  };

  const addComponentRow = (yearIdx: number) => {
    const firstActiveComp = components.find((c) => c.isActive);
    setYears((prev) =>
      prev.map((yr, idx) =>
        idx !== yearIdx
          ? yr
          : {
              ...yr,
              components: [
                ...yr.components,
                {
                  componentId: firstActiveComp?._id || "",
                  componentName: firstActiveComp?.name || "Other Charges",
                  amount: 0,
                  currency,
                  isCompulsory: firstActiveComp?.isCompulsory ?? true,
                  paymentFrequency: firstActiveComp?.defaultFrequency || "Annual",
                  dueDate: "",
                  instalmentsCount: 1,
                  isActive: true,
                },
              ],
            }
      )
    );
  };

  const updateComponentRow = (
    yearIdx: number,
    compIdx: number,
    patch: Partial<YearComponentItem>
  ) => {
    setYears((prev) =>
      prev.map((yr, yIdx) =>
        yIdx !== yearIdx
          ? yr
          : {
              ...yr,
              components: yr.components.map((c, cIdx) =>
                cIdx === compIdx ? { ...c, ...patch } : c
              ),
            }
      )
    );
  };

  const removeComponentRow = (yearIdx: number, compIdx: number) => {
    setYears((prev) =>
      prev.map((yr, yIdx) =>
        yIdx !== yearIdx
          ? yr
          : {
              ...yr,
              components: yr.components.filter((_, cIdx) => cIdx !== compIdx),
            }
      )
    );
  };

  const handleSaveStructure = async () => {
    if (!countryName || !universityName || !courseName || !sessionName) {
      notify("Country, University, Course & Academic Session are required.", "error");
      return;
    }

    setSaving(true);
    try {
      const method = editingId ? "PATCH" : "POST";
      const payload = {
        id: editingId || undefined,
        countryName,
        universityName,
        courseName,
        sessionName,
        durationYears,
        currency,
        effectiveFrom,
        changeSummary: changeSummary || (editingId ? "Updated fee structure" : "Initial version"),
        years,
      };

      const res = await fetch("/api/portal/fee-structures", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data.success) {
        notify(data.error || "Failed to save fee structure", "error");
        return;
      }

      notify(
        editingId
          ? `Fee structure updated to v${data.structure?.currentVersion}. Existing student snapshots remain unchanged.`
          : `Created year-wise fee structure (${data.structure?.packageCode})!`
      );
      setBuilderOpen(false);
      await loadAll();
    } catch {
      notify("Error saving fee structure", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleStructureActive = async (doc: FeeStructureDoc) => {
    try {
      const res = await fetch("/api/portal/fee-structures", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: doc._id, isActive: !doc.isActive }),
      });
      const data = await res.json();
      if (data.success) {
        notify(`${doc.packageCode} ${!doc.isActive ? "activated" : "deactivated"}`);
        await loadAll();
      }
    } catch {
      notify("Failed to toggle status", "error");
    }
  };

  const handleDeleteStructure = async (doc: FeeStructureDoc) => {
    if (
      !window.confirm(
        `Delete university fee structure for "${doc.universityName}" (${doc.courseName} • ${doc.sessionName})? Existing student fee accounts will not be affected.`
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/portal/fee-structures?id=${encodeURIComponent(doc._id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        notify(data.error || "Failed to delete fee structure", "error");
        return;
      }
      notify(`Deleted fee structure for ${doc.universityName}`);
      await loadAll();
    } catch {
      notify("Failed to delete fee structure", "error");
    }
  };

  const handleAddSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSession.sessionName.trim()) return;
    try {
      const method = editingSessionId ? "PATCH" : "POST";
      const payload = editingSessionId ? { id: editingSessionId, ...newSession } : newSession;
      const res = await fetch("/api/portal/sessions", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        notify(
          editingSessionId
            ? `Academic session ${newSession.sessionName} updated!`
            : `Academic session ${newSession.sessionName} created!`
        );
        setEditingSessionId(null);
        setNewSession({
          sessionName: "",
          admissionYear: "2027",
          intake: "September",
          startDate: "",
          endDate: "",
          admissionStatus: "Active",
        });
        await loadAll();
      } else {
        notify(data.error || "Failed to save session", "error");
      }
    } catch {
      notify("Error saving session", "error");
    }
  };

  const handleDeleteSession = async (s: SessionDoc) => {
    if (!window.confirm(`Delete academic session "${s.sessionName}"?`)) return;
    try {
      const res = await fetch(`/api/portal/sessions?id=${s._id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        notify(`Deleted session ${s.sessionName}`);
        if (editingSessionId === s._id) setEditingSessionId(null);
        await loadAll();
      }
    } catch {
      notify("Failed to delete session", "error");
    }
  };

  const handleAddComponent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComp.name.trim()) return;
    try {
      const method = editingCompId ? "PATCH" : "POST";
      const payload = editingCompId ? { id: editingCompId, ...newComp } : newComp;
      const res = await fetch("/api/portal/fee-components", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        notify(
          editingCompId
            ? `Fee component "${newComp.name}" updated!`
            : `Fee component "${newComp.name}" added!`
        );
        setEditingCompId(null);
        setNewComp({
          name: "",
          code: "",
          isCompulsory: true,
          defaultFrequency: "Annual",
          isActive: true,
        });
        await loadAll();
      } else {
        notify(data.error || "Failed to save component", "error");
      }
    } catch {
      notify("Error saving component", "error");
    }
  };

  const currentYear = years[activeYearIdx] || years[0];

  return (
    <div className="min-h-screen bg-slate-50/80 p-3 sm:p-6 lg:p-8 overflow-x-hidden">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg border text-xs sm:text-sm font-semibold ${
            toast.type === "success"
              ? "bg-emerald-950 text-emerald-50 border-emerald-700"
              : "bg-rose-950 text-rose-50 border-rose-700"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-bold uppercase tracking-wider mb-2">
              <Layers className="w-3.5 h-3.5" />
              <span>Super Admin Master Config</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              University Year-Wise Fee Structures
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Configure Country → University → Course → Academic Session → Year 1–N Fee Components with automatic snapshots &amp; versioning.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadAll}
              className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              onClick={openCreateBuilder}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#002147] hover:bg-[#00316b] text-white text-xs sm:text-sm font-semibold shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Build Year-Wise Fee Structure</span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
          {[
            { id: "structures" as const, label: `Fee Structures (${structures.length})`, icon: Layers },
            { id: "sessions" as const, label: `Academic Sessions (${sessions.length})`, icon: Calendar },
            { id: "components" as const, label: `Fee Components (${components.length})`, icon: Tag },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-[#002147] text-white shadow-xs"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: FEE STRUCTURES */}
        {activeTab === "structures" && (
          <div className="space-y-4">
            {loading ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center text-slate-500">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
                Loading university fee structures...
              </div>
            ) : structures.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-14 text-center space-y-3">
                <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-base font-bold text-slate-800">No Year-Wise Fee Structures Yet</p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Create your first university fee structure (Country → University → Course → Session → Year 1..6) so employees can automatically attach it during student registration.
                </p>
                <button
                  type="button"
                  onClick={openCreateBuilder}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#002147] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create First Fee Structure</span>
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Country Quick Filter Pills (Mongolia First) */}
                {structureCountryList.length > 1 && (
                  <div className="flex flex-wrap items-center gap-2">
                    {["All", ...structureCountryList].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCountryFilter(c)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                          countryFilter === c
                            ? "bg-[#002147] text-white"
                            : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {c === "All"
                          ? `All Countries (${structures.length})`
                          : `${c} (${structures.filter((s) => s.countryName === c).length})`}
                      </button>
                    ))}
                  </div>
                )}

                {sortedStructures.map((doc) => {
                  const selectedYearNum = openYearMap[doc._id] ?? null;
                  const activeYearBlock =
                    selectedYearNum !== null
                      ? doc.years.find((y) => y.yearNumber === selectedYearNum) || null
                      : null;

                  return (
                    <div
                      key={doc._id}
                      className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs hover:shadow-md transition-all space-y-4"
                    >
                      {/* University, Course, Session & Grand Total Header */}
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-[11px] font-bold">
                              {doc.packageCode}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[11px] font-bold">
                              v{doc.currentVersion || 1}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[11px] font-bold">
                              Session: {doc.sessionName}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold ${
                                doc.isActive
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-rose-50 text-rose-700"
                              }`}
                            >
                              {doc.isActive ? "Active" : "Inactive"}
                            </span>
                          </div>
                          <h3 className="text-lg font-extrabold text-slate-900">
                            {doc.universityName}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 font-medium">
                            {doc.countryName} • {doc.courseName} •{" "}
                            <span className="text-[#002147] font-bold">
                              {doc.durationYears} Academic Years
                            </span>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 md:text-right shrink-0">
                          <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2">
                            <p className="text-[10px] uppercase font-bold text-slate-400">
                              Complete {doc.durationYears}-Year Total
                            </p>
                            <p className="text-xl font-extrabold text-[#002147]">
                              {doc.currency} {doc.grandTotalAmount.toLocaleString()}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setHistoryDoc(doc)}
                              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                            >
                              <History className="w-3.5 h-3.5" />
                              <span>Versions</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditBuilder(doc, 0)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#002147] hover:bg-[#00316b] text-white text-xs font-bold cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                              <span>Edit Structure</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleStructureActive(doc)}
                              className={`p-2 rounded-xl cursor-pointer ${
                                doc.isActive
                                  ? "bg-rose-50 text-rose-600 hover:bg-rose-100"
                                  : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                              }`}
                              title={doc.isActive ? "Deactivate" : "Activate"}
                            >
                              <Power className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteStructure(doc)}
                              className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                              title={`Delete ${doc.universityName} fee structure`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* All Years Clickable Dropdown Pills */}
                      <div className="pt-3 border-t border-slate-100 space-y-3">
                        <div className="flex items-center justify-between">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Click any Academic Year to view complete fee breakdown
                          </p>
                          <span className="text-[11px] text-slate-500">
                            Compulsory:{" "}
                            <strong className="text-slate-800">
                              {doc.currency} {doc.totalCompulsoryAmount.toLocaleString()}
                            </strong>{" "}
                            • Optional:{" "}
                            <strong className="text-slate-800">
                              {doc.currency} {doc.totalOptionalAmount.toLocaleString()}
                            </strong>
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                          {doc.years.map((y) => {
                            const isOpen = selectedYearNum === y.yearNumber;
                            return (
                              <button
                                key={y.yearNumber}
                                type="button"
                                onClick={() =>
                                  setOpenYearMap((prev) => ({
                                    ...prev,
                                    [doc._id]: isOpen ? null : y.yearNumber,
                                  }))
                                }
                                className={`rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                                  isOpen
                                    ? "bg-[#002147] text-white border-[#002147] shadow-sm"
                                    : "bg-slate-50 hover:bg-blue-50/70 text-slate-800 border-slate-200 hover:border-blue-300"
                                }`}
                              >
                                <div>
                                  <p
                                    className={`text-[11px] font-bold ${
                                      isOpen ? "text-[#ffdf00]" : "text-slate-500"
                                    }`}
                                  >
                                    {y.yearLabel}
                                  </p>
                                  <p
                                    className={`text-sm font-extrabold mt-0.5 ${
                                      isOpen ? "text-white" : "text-slate-900"
                                    }`}
                                  >
                                    {doc.currency} {(y.yearTotal || 0).toLocaleString()}
                                  </p>
                                  <p
                                    className={`text-[10px] mt-0.5 ${
                                      isOpen ? "text-slate-300" : "text-slate-400"
                                    }`}
                                  >
                                    {y.components.length} items
                                  </p>
                                </div>
                                <ChevronDown
                                  className={`w-4 h-4 shrink-0 transition-transform ${
                                    isOpen ? "rotate-180 text-[#ffdf00]" : "text-slate-400"
                                  }`}
                                />
                              </button>
                            );
                          })}
                        </div>

                        {/* Expanded Year Fee Breakdown Dropdown Panel */}
                        {activeYearBlock && (
                          <div className="rounded-2xl border border-blue-200 bg-slate-50/70 overflow-hidden animate-in fade-in duration-150">
                            <div className="px-4 py-3 bg-blue-50/90 border-b border-blue-200 flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="px-2.5 py-0.5 rounded-lg bg-[#002147] text-white text-xs font-bold">
                                  {activeYearBlock.yearLabel}
                                </span>
                                <span className="text-xs font-bold text-slate-800">
                                  {doc.universityName} — {doc.courseName}
                                </span>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="text-xs font-extrabold text-[#002147]">
                                  Year Total: {doc.currency}{" "}
                                  {(activeYearBlock.yearTotal || 0).toLocaleString()}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    openEditBuilder(
                                      doc,
                                      Math.max(0, activeYearBlock.yearNumber - 1)
                                    )
                                  }
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold cursor-pointer"
                                >
                                  <Edit2 className="w-3 h-3" />
                                  <span>Edit {activeYearBlock.yearLabel} Fees</span>
                                </button>
                              </div>
                            </div>

                            <div className="overflow-x-auto bg-white">
                              <table className="w-full text-left border-collapse text-xs">
                                <thead>
                                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                                    <th className="py-2.5 px-4">Fee Component</th>
                                    <th className="py-2.5 px-4">Amount</th>
                                    <th className="py-2.5 px-4">Frequency</th>
                                    <th className="py-2.5 px-4">Due Date</th>
                                    <th className="py-2.5 px-4 text-right">Requirement Type</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {activeYearBlock.components.map((c, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50/70">
                                      <td className="py-2.5 px-4 font-bold text-slate-900">
                                        {c.componentName}
                                      </td>
                                      <td className="py-2.5 px-4 font-extrabold text-[#002147]">
                                        {c.currency || doc.currency}{" "}
                                        {Number(c.amount || 0).toLocaleString()}
                                      </td>
                                      <td className="py-2.5 px-4">
                                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[11px]">
                                          {c.paymentFrequency}
                                        </span>
                                      </td>
                                      <td className="py-2.5 px-4 font-mono text-[11px] text-slate-600">
                                        {c.dueDate || "Not Set"}
                                      </td>
                                      <td className="py-2.5 px-4 text-right">
                                        <span
                                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                            c.isCompulsory
                                              ? "bg-blue-50 text-blue-700 border border-blue-200"
                                              : "bg-amber-50 text-amber-800 border border-amber-200"
                                          }`}
                                        >
                                          {c.isCompulsory ? "Compulsory" : "Optional"}
                                        </span>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ACADEMIC SESSIONS */}
        {activeTab === "sessions" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={handleAddSession}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 h-fit"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">
                  {editingSessionId ? "Edit Academic Session" : "Add Academic Session"}
                </h2>
                {editingSessionId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSessionId(null);
                      setNewSession({
                        sessionName: "",
                        admissionYear: "2027",
                        intake: "September",
                        startDate: "",
                        endDate: "",
                        admissionStatus: "Active",
                      });
                    }}
                    className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Session Name * (e.g. 2027-2028)
                </label>
                <input
                  type="text"
                  required
                  value={newSession.sessionName}
                  onChange={(e) => setNewSession({ ...newSession, sessionName: e.target.value })}
                  placeholder="2027-2028"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Admission Year</label>
                  <input
                    type="text"
                    value={newSession.admissionYear}
                    onChange={(e) => setNewSession({ ...newSession, admissionYear: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Intake</label>
                  <select
                    value={newSession.intake}
                    onChange={(e) => setNewSession({ ...newSession, intake: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
                  >
                    <option value="September">September</option>
                    <option value="February">February</option>
                    <option value="Fall">Fall</option>
                    <option value="Spring">Spring</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={newSession.startDate}
                    onChange={(e) => setNewSession({ ...newSession, startDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">End Date</label>
                  <input
                    type="date"
                    value={newSession.endDate}
                    onChange={(e) => setNewSession({ ...newSession, endDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                <select
                  value={newSession.admissionStatus}
                  onChange={(e) =>
                    setNewSession({
                      ...newSession,
                      admissionStatus: e.target.value as "Active" | "Upcoming" | "Closed",
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
                >
                  <option value="Active">Active</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#002147] hover:bg-[#00316b] text-white text-xs font-bold cursor-pointer"
              >
                {editingSessionId ? "Save Session Changes" : "Create Session"}
              </button>
            </form>

            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                    <th className="py-3 px-4">Session</th>
                    <th className="py-3 px-4">Intake</th>
                    <th className="py-3 px-4">Dates</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sessions.map((s) => (
                    <tr key={s._id}>
                      <td className="py-3 px-4 font-bold text-slate-900">{s.sessionName}</td>
                      <td className="py-3 px-4 text-slate-600">{s.intake}</td>
                      <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                        {s.startDate || "—"} → {s.endDate || "—"}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                            s.admissionStatus === "Active"
                              ? "bg-emerald-50 text-emerald-700"
                              : s.admissionStatus === "Upcoming"
                                ? "bg-blue-50 text-blue-700"
                                : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {s.admissionStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSessionId(s._id);
                              setNewSession({
                                sessionName: s.sessionName,
                                admissionYear: s.admissionYear,
                                intake: s.intake,
                                startDate: s.startDate || "",
                                endDate: s.endDate || "",
                                admissionStatus: s.admissionStatus,
                              });
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold cursor-pointer"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSession(s)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                            title="Delete Session"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: DYNAMIC FEE COMPONENTS */}
        {activeTab === "components" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={handleAddComponent}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 h-fit"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">
                  {editingCompId ? "Edit Fee Component" : "Add Dynamic Fee Component"}
                </h2>
                {editingCompId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCompId(null);
                      setNewComp({
                        name: "",
                        code: "",
                        isCompulsory: true,
                        defaultFrequency: "Annual",
                        isActive: true,
                      });
                    }}
                    className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Component Name *
                </label>
                <input
                  type="text"
                  required
                  value={newComp.name}
                  onChange={(e) => setNewComp({ ...newComp, name: e.target.value })}
                  placeholder="e.g. Library & Lab Fee"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Default Payment Frequency
                </label>
                <select
                  value={newComp.defaultFrequency}
                  onChange={(e) =>
                    setNewComp({ ...newComp, defaultFrequency: e.target.value as PaymentFrequency })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
                >
                  {FREQUENCIES.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newComp.isCompulsory}
                  onChange={(e) => setNewComp({ ...newComp, isCompulsory: e.target.checked })}
                  className="w-4 h-4 accent-[#002147]"
                />
                <span>Compulsory by default</span>
              </label>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#002147] hover:bg-[#00316b] text-white text-xs font-bold cursor-pointer"
              >
                {editingCompId ? "Save Component Changes" : "Add Component"}
              </button>
            </form>

            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                    <th className="py-3 px-4">Component</th>
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Default Frequency</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {components.map((c) => (
                    <tr key={c._id}>
                      <td className="py-3 px-4 font-bold text-slate-900">{c.name}</td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-500">{c.code}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            c.isCompulsory
                              ? "bg-blue-50 text-blue-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {c.isCompulsory ? "Compulsory" : "Optional"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{c.defaultFrequency}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            c.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          {c.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCompId(c._id);
                            setNewComp({
                              name: c.name,
                              code: c.code,
                              isCompulsory: c.isCompulsory,
                              defaultFrequency: c.defaultFrequency,
                              isActive: c.isActive,
                            });
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold cursor-pointer"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* YEAR-WISE FEE STRUCTURE BUILDER MODAL */}
      {builderOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-5xl shadow-2xl border border-slate-200 overflow-hidden my-6">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#002147] text-white flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider font-bold text-[#ffdf00]">
                  {editingId ? "Edit Master Structure (Creates New Version)" : "New University Fee Structure"}
                </p>
                <h2 className="text-lg font-bold">Year-Wise University Fee Structure Builder</h2>
              </div>
              <button
                type="button"
                onClick={() => setBuilderOpen(false)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5 max-h-[78vh] overflow-y-auto">
              {/* Hierarchy Selector Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">1. Country *</label>
                  <select
                    value={countryName}
                    onChange={(e) => {
                      const nextC = e.target.value;
                      setCountryName(nextC);
                      const countryObj = countries.find(
                        (c) => c.country.toLowerCase() === nextC.toLowerCase()
                      );
                      if (countryObj?.currencyCode) {
                        applyCurrency(countryObj.currencyCode);
                      }
                      const firstUni = universities.find(
                        (u) => u.country?.toLowerCase() === nextC.toLowerCase()
                      );
                      const nextUniName = firstUni?.name || "";
                      setUniversityName(nextUniName);
                      const matchedCourses = findCoursesForUni(nextC, nextUniName);
                      if (matchedCourses.length > 0) {
                        setCourseName(matchedCourses[0].courseName);
                        if (matchedCourses[0].durationYears) {
                          handleDurationChange(matchedCourses[0].durationYears);
                        }
                      } else {
                        setCourseName("");
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
                  >
                    <option value="">Select Country</option>
                    {countries.map((c) => (
                      <option key={c._id} value={c.country}>
                        {c.flag ? `${c.flag} ` : ""}{c.country}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">2. University *</label>
                  <select
                    value={universityName}
                    onChange={(e) => {
                      const nextUni = e.target.value;
                      setUniversityName(nextUni);
                      const matchedCourses = findCoursesForUni(countryName, nextUni);
                      if (matchedCourses.length > 0) {
                        setCourseName(matchedCourses[0].courseName);
                        if (matchedCourses[0].durationYears) {
                          handleDurationChange(matchedCourses[0].durationYears);
                        }
                      } else {
                        setCourseName("");
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
                  >
                    <option value="">Select University</option>
                    {filteredUniversities.map((u) => (
                      <option key={u._id} value={u.name}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">3. Course *</label>
                  {filteredCourses.length > 0 ? (
                    <select
                      value={courseName}
                      onChange={(e) => {
                        const nextCourseName = e.target.value;
                        setCourseName(nextCourseName);
                        const matched = filteredCourses.find(
                          (c) => c.courseName === nextCourseName
                        );
                        if (matched?.durationYears) {
                          handleDurationChange(matched.durationYears);
                        }
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white font-semibold"
                    >
                      {!filteredCourses.some((c) => c.courseName === courseName) && courseName && (
                        <option value={courseName}>{courseName}</option>
                      )}
                      {filteredCourses.map((c) => (
                        <option key={c._id} value={c.courseName}>
                          {c.courseName} {c.durationYears ? `(${c.durationYears} Yrs)` : ""}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={courseName}
                      onChange={(e) => setCourseName(e.target.value)}
                      placeholder="No course in Portal Master — type course name"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">4. Academic Session *</label>
                  <select
                    value={sessionName}
                    onChange={(e) => setSessionName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
                  >
                    {sessions.map((s) => (
                      <option key={s._id} value={s.sessionName}>
                        {s.sessionName} ({s.intake})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    5. Course Duration (Academic Years)
                  </label>
                  <select
                    value={durationYears}
                    onChange={(e) => handleDurationChange(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
                  >
                    {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                      <option key={n} value={n}>
                        {n} Academic {n === 1 ? "Year" : "Years"}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Currency</label>
                    <select
                      value={currency}
                      onChange={(e) => applyCurrency(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white font-semibold"
                    >
                      {availableCurrencies.map((cur) => (
                        <option key={cur} value={cur}>
                          {cur}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Effective Date</label>
                    <input
                      type="date"
                      value={effectiveFrom}
                      onChange={(e) => setEffectiveFrom(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Year Selector Tabs */}
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {years.map((yr, idx) => (
                      <button
                        key={yr.yearNumber}
                        type="button"
                        onClick={() => setActiveYearIdx(idx)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          activeYearIdx === idx
                            ? "bg-[#002147] text-white"
                            : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {yr.yearLabel} ({currency}{" "}
                        {(liveTotals.perYear[idx]?.yTotal || 0).toLocaleString()})
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={copyYearOneToAll}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Year 1 → All Years</span>
                  </button>
                </div>

                {/* Active Year Components Table */}
                {currentYear && (
                  <div className="space-y-2.5">
                    {currentYear.components.map((comp, cIdx) => (
                      <div
                        key={cIdx}
                        className="grid grid-cols-12 gap-2 items-center bg-white p-2.5 rounded-xl border border-slate-200"
                      >
                        <div className="col-span-12 sm:col-span-3">
                          <select
                            value={comp.componentName}
                            onChange={(e) =>
                              updateComponentRow(activeYearIdx, cIdx, {
                                componentName: e.target.value,
                              })
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-900 bg-white"
                          >
                            {components.map((mc) => (
                              <option key={mc._id} value={mc.name}>
                                {mc.name}
                              </option>
                            ))}
                            {!components.some((mc) => mc.name === comp.componentName) && (
                              <option value={comp.componentName}>{comp.componentName}</option>
                            )}
                          </select>
                        </div>

                        <div className="col-span-6 sm:col-span-2">
                          <input
                            type="number"
                            min={0}
                            step="any"
                            value={comp.amount}
                            onChange={(e) =>
                              updateComponentRow(activeYearIdx, cIdx, {
                                amount: Number(e.target.value || 0),
                              })
                            }
                            placeholder="Amount"
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-900"
                          />
                        </div>

                        <div className="col-span-6 sm:col-span-2">
                          <select
                            value={comp.paymentFrequency}
                            onChange={(e) =>
                              updateComponentRow(activeYearIdx, cIdx, {
                                paymentFrequency: e.target.value as PaymentFrequency,
                              })
                            }
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white"
                          >
                            {FREQUENCIES.map((f) => (
                              <option key={f} value={f}>
                                {f}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="col-span-6 sm:col-span-2">
                          <input
                            type="date"
                            value={comp.dueDate || ""}
                            onChange={(e) =>
                              updateComponentRow(activeYearIdx, cIdx, {
                                dueDate: e.target.value,
                              })
                            }
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700"
                          />
                        </div>

                        <div className="col-span-4 sm:col-span-2">
                          <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={comp.isCompulsory}
                              onChange={(e) =>
                                updateComponentRow(activeYearIdx, cIdx, {
                                  isCompulsory: e.target.checked,
                                })
                              }
                              className="w-3.5 h-3.5 accent-[#002147]"
                            />
                            <span>{comp.isCompulsory ? "Compulsory" : "Optional"}</span>
                          </label>
                        </div>

                        <div className="col-span-2 sm:col-span-1 text-right">
                          <button
                            type="button"
                            onClick={() => removeComponentRow(activeYearIdx, cIdx)}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                            title="Remove row"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => addComponentRow(activeYearIdx)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-dashed border-slate-300 hover:border-blue-500 text-xs font-semibold text-slate-700 hover:text-blue-700 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Fee Component to {currentYear.yearLabel}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Summary Strip + Change Note */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-blue-50/70 border border-blue-200 rounded-2xl p-4">
                <div className="space-y-1">
                  <p className="text-[11px] uppercase font-bold text-blue-800">
                    Complete Course Fee Summary ({durationYears} Years)
                  </p>
                  <p className="text-xl font-extrabold text-[#002147]">
                    {currency} {liveTotals.grand.toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-600">
                    Compulsory: <strong>{currency} {liveTotals.compulsory.toLocaleString()}</strong> • Optional: <strong>{currency} {liveTotals.optional.toLocaleString()}</strong>
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Version Note / Change Summary
                  </label>
                  <input
                    type="text"
                    value={changeSummary}
                    onChange={(e) => setChangeSummary(e.target.value)}
                    placeholder="e.g. Updated Year 2 tuition fee for 2027-2028 session"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-900"
                  />
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setBuilderOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveStructure}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#002147] hover:bg-[#00316b] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>{editingId ? "Save New Version" : "Publish Fee Structure"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VERSION HISTORY MODAL */}
      {historyDoc && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 bg-[#002147] text-white flex items-center justify-between">
              <div>
                <p className="text-[11px] text-[#ffdf00] font-bold">{historyDoc.packageCode}</p>
                <h3 className="text-sm font-bold">Fee Structure Version History</h3>
              </div>
              <button
                type="button"
                onClick={() => setHistoryDoc(null)}
                className="p-1 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 max-h-[60vh] overflow-y-auto">
              {(historyDoc.versions || []).slice().reverse().map((v) => (
                <div
                  key={v.versionNumber}
                  className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      Version {v.versionNumber} — {historyDoc.currency} {v.grandTotalAmount.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-slate-600 mt-0.5">{v.changeSummary}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      By {v.updatedBy} • {new Date(v.updatedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
