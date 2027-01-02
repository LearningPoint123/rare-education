"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  FileDown,
  FilePlus2,
  FlaskConical,
  Loader2,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Search,
  Stethoscope,
  Trash2,
  Upload,
  UserCheck,
  X,
} from "lucide-react";
import {
  DEFAULT_CLINIC_CONFIG,
  DEFAULT_FORMS_DATA,
  DEFAULT_PATIENT_DATA,
  MEDICAL_FORM_TABS,
  MedicalClinicConfig,
  MedicalFormKey,
  MedicalFormsData,
  MedicalPatientData,
  MedicalTemplateStyle,
  resolveLabTemplateStyle,
} from "@/lib/medicalCertificateDefaults";
import { RenderSelectedMedicalForm } from "@/components/admin/medical/MedicalReportTemplates";
import {
  MedicalExportItem,
  downloadAllMedicalZip,
  downloadSingleMedicalJpg,
  downloadSingleMedicalPdf,
} from "@/lib/medicalExport";

interface StudentOption {
  _id: string;
  studentCode: string;
  fullName: string;
  fatherName: string;
  dateOfBirth: string;
  gender: string;
  address: string;
}

interface SavedMedicalRecord {
  _id: string;
  packetCode: string;
  studentId?: string;
  patientName: string;
  regNo?: string;
  patient: MedicalPatientData;
  formsData: MedicalFormsData;
  clinicSnapshot?: Partial<MedicalClinicConfig>;
  createdBy?: string;
  updatedAt?: string;
}

interface SavedMedicalLab extends MedicalClinicConfig {
  _id: string;
  labTag?: string;
}

function computeAgeLabel(dobStr: string): string {
  if (!dobStr) return "";
  const parsed = new Date(dobStr);
  if (Number.isNaN(parsed.getTime())) return "";
  const now = new Date();
  let age = now.getFullYear() - parsed.getFullYear();
  const m = now.getMonth() - parsed.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < parsed.getDate())) {
    age -= 1;
  }
  return age >= 0 && age < 120 ? `${age} Years` : "";
}

function formatDobForDisplay(dobStr: string): string {
  if (!dobStr) return "";
  const isoMatch = dobStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    return `${isoMatch[3]}-${isoMatch[2]}-${isoMatch[1]}`;
  }
  return dobStr;
}

export default function AdminMedicalCertificatesPage() {
  const [clinic, setClinic] = useState<MedicalClinicConfig>(DEFAULT_CLINIC_CONFIG);
  const [patient, setPatient] = useState<MedicalPatientData>(DEFAULT_PATIENT_DATA);
  const [formsData, setFormsData] = useState<MedicalFormsData>(DEFAULT_FORMS_DATA);
  const [activeTab, setActiveTab] = useState<MedicalFormKey>("all");
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [editingPacketCode, setEditingPacketCode] = useState<string>("");

  const [records, setRecords] = useState<SavedMedicalRecord[]>([]);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [labs, setLabs] = useState<SavedMedicalLab[]>([]);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [selectingLabId, setSelectingLabId] = useState<string | null>(null);
  const [labModalOpen, setLabModalOpen] = useState(false);
  const [editingLabId, setEditingLabId] = useState<string | null>(null);
  const [labDraft, setLabDraft] = useState<MedicalClinicConfig & { labTag: string }>({
    ...DEFAULT_CLINIC_CONFIG,
    labTag: "",
  });
  const [labDraftActivate, setLabDraftActivate] = useState(true);
  const [savingLab, setSavingLab] = useState(false);
  const [deletingLabId, setDeletingLabId] = useState<string | null>(null);
  const [labModalUploading, setLabModalUploading] = useState<
    "logo" | "stamp" | "signature" | null
  >(null);
  const [loading, setLoading] = useState(true);
  const [savingPacket, setSavingPacket] = useState(false);
  const [showFormResultsEditor, setShowFormResultsEditor] = useState(false);
  const [historySearch, setHistorySearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [exportingKey, setExportingKey] = useState<string | null>(null);
  const [zipProgress, setZipProgress] = useState<string | null>(null);
  const [zipMode, setZipMode] = useState<"both" | "pdf" | "jpg" | null>(null);
  const [zipStageOpen, setZipStageOpen] = useState(false);
  const sheetRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const zipStageRef = useRef<HTMLDivElement | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const notify = useCallback((type: "success" | "error", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  const fetchWorkspaceData = useCallback(async () => {
    const res = await fetch("/api/admin/medical-certificates", { cache: "no-store" });
    return res.json();
  }, []);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchWorkspaceData();
      if (data.success) {
        if (data.settings) setClinic({ ...DEFAULT_CLINIC_CONFIG, ...data.settings });
        if (Array.isArray(data.labs)) setLabs(data.labs);
        if (typeof data.activeLabId === "string") setActiveLabId(data.activeLabId);
        if (Array.isArray(data.records)) setRecords(data.records);
        if (Array.isArray(data.students)) setStudents(data.students);
      } else {
        notify("error", data.error || "Failed to load medical certificates");
      }
    } catch {
      notify("error", "Network error loading medical certificates workspace");
    } finally {
      setLoading(false);
    }
  }, [fetchWorkspaceData, notify]);

  useEffect(() => {
    let active = true;
    fetchWorkspaceData()
      .then((data) => {
        if (!active) return;
        if (data.success) {
          if (data.settings) setClinic({ ...DEFAULT_CLINIC_CONFIG, ...data.settings });
          if (Array.isArray(data.labs)) setLabs(data.labs);
          if (typeof data.activeLabId === "string") setActiveLabId(data.activeLabId);
          if (Array.isArray(data.records)) {
            setRecords(data.records);
            if (data.records.length > 0) {
              const latest = data.records[0] as SavedMedicalRecord;
              setEditingRecordId(latest._id);
              setEditingPacketCode(latest.packetCode || "");
              setPatient({ ...DEFAULT_PATIENT_DATA, ...(latest.patient || {}) });
              setFormsData({ ...DEFAULT_FORMS_DATA, ...(latest.formsData || {}) });
            }
          }
          if (Array.isArray(data.students)) setStudents(data.students);
        } else {
          notify("error", data.error || "Failed to load medical certificates");
        }
      })
      .catch(() => {
        if (active) notify("error", "Network error loading medical certificates workspace");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchWorkspaceData, notify]);

  const handleSelectLab = async (lab: SavedMedicalLab) => {
    if (selectingLabId) return;
    setSelectingLabId(lab._id);
    try {
      const res = await fetch("/api/admin/medical-certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "select_lab",
          labId: lab._id,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to switch test lab");
      }
      if (data.settings) {
        setClinic({ ...DEFAULT_CLINIC_CONFIG, ...data.settings });
      }
      setActiveLabId(data.activeLabId || lab._id);
      notify("success", `Switched all 6 forms to "${lab.clinicName}"`);
    } catch (err: unknown) {
      notify("error", err instanceof Error ? err.message : "Failed to switch test lab");
    } finally {
      setSelectingLabId(null);
    }
  };

  const openAddLabModal = () => {
    setEditingLabId(null);
    setLabDraft({
      ...DEFAULT_CLINIC_CONFIG,
      clinicName: "",
      clinicAddressLine1: "",
      clinicAddressLine2: "",
      labTag: "",
    });
    setLabDraftActivate(true);
    setLabModalOpen(true);
  };

  const openEditLabModal = (lab: SavedMedicalLab) => {
    setEditingLabId(lab._id);
    setLabDraft({
      ...DEFAULT_CLINIC_CONFIG,
      ...lab,
      templateStyle: resolveLabTemplateStyle(lab),
      labTag: lab.labTag || "",
    });
    setLabDraftActivate(lab._id === activeLabId);
    setLabModalOpen(true);
  };

  const handleUploadLabDraftAsset = async (
    file: File,
    target: "logo" | "stamp" | "signature"
  ) => {
    setLabModalUploading(target);
    try {
      const fd = new FormData();
      fd.append("files", file);
      fd.append("folder", "medical_certificates");
      fd.append("persistInDb", "true");
      fd.append("convertToWebp", "true");
      fd.append("maxWidth", "800");
      fd.append("quality", "85");

      const res = await fetch("/api/media", { method: "POST", body: fd });
      const rawText = await res.text();
      let data: {
        success?: boolean;
        error?: string;
        url?: string;
        secure_url?: string;
        imageUrl?: string;
        uploaded?: Array<{ url?: string }>;
      } = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error(`Upload failed (${res.status}). Try a smaller image under 2MB.`);
      }

      const uploadedUrl =
        data.uploaded?.[0]?.url || data.url || data.secure_url || data.imageUrl;
      if (!res.ok || !uploadedUrl) {
        throw new Error(data.error || `Upload failed (${res.status})`);
      }
      setLabDraft((prev) => {
        if (target === "logo") return { ...prev, logoUrl: uploadedUrl, logoMode: "custom" };
        if (target === "stamp") return { ...prev, stampImageUrl: uploadedUrl };
        return { ...prev, signatureImageUrl: uploadedUrl };
      });
      notify(
        "success",
        `${target === "logo" ? "Lab Logo" : target === "stamp" ? "Lab Stamp" : "Doctor Signature"} uploaded`
      );
    } catch (err: unknown) {
      notify("error", err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLabModalUploading(null);
    }
  };

  const handleSaveLabModal = async () => {
    if (!labDraft.clinicName.trim()) {
      notify("error", "Please enter the Diagnostic / Test Lab Name");
      return;
    }
    setSavingLab(true);
    try {
      const res = await fetch("/api/admin/medical-certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editingLabId
            ? {
                action: "update_lab",
                labId: editingLabId,
                lab: labDraft,
                activate: labDraftActivate,
              }
            : {
                action: "create_lab",
                lab: labDraft,
                activate: labDraftActivate,
              }
        ),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save test lab");
      }
      if (Array.isArray(data.labs)) setLabs(data.labs);
      if (typeof data.activeLabId === "string" && data.activeLabId) {
        setActiveLabId(data.activeLabId);
      }
      if (data.settings) {
        setClinic({ ...DEFAULT_CLINIC_CONFIG, ...data.settings });
      }
      setLabModalOpen(false);
      notify(
        "success",
        data.message ||
          (editingLabId ? "Test lab updated" : "New test lab added & ready across all 6 forms")
      );
    } catch (err: unknown) {
      notify("error", err instanceof Error ? err.message : "Failed to save test lab");
    } finally {
      setSavingLab(false);
    }
  };

  const handleDeleteLab = async (lab: SavedMedicalLab) => {
    if (labs.length <= 1) {
      notify("error", "At least one test lab must remain");
      return;
    }
    if (!window.confirm(`Remove test lab "${lab.clinicName}" from saved labs?`)) return;
    setDeletingLabId(lab._id);
    try {
      const res = await fetch("/api/admin/medical-certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete_lab",
          labId: lab._id,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete test lab");
      }
      if (Array.isArray(data.labs)) setLabs(data.labs);
      if (typeof data.activeLabId === "string") setActiveLabId(data.activeLabId);
      if (data.settings) {
        setClinic({ ...DEFAULT_CLINIC_CONFIG, ...data.settings });
      }
      notify("success", `Removed "${lab.clinicName}"`);
    } catch (err: unknown) {
      notify("error", err instanceof Error ? err.message : "Failed to delete test lab");
    } finally {
      setDeletingLabId(null);
    }
  };

  const handleSavePacket = async (asNew = false): Promise<boolean> => {
    if (!patient.patientName.trim()) {
      notify("error", "Please enter Patient / Student Name first");
      return false;
    }
    const loadedRecord = editingRecordId
      ? records.find((r) => r._id === editingRecordId)
      : undefined;
    const isDifferentStudent =
      Boolean(loadedRecord) &&
      loadedRecord!.patientName.trim().toLowerCase() !==
        patient.patientName.trim().toLowerCase();
    const effectiveId =
      asNew || isDifferentStudent ? undefined : editingRecordId || undefined;

    setSavingPacket(true);
    try {
      const res = await fetch("/api/admin/medical-certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          _id: effectiveId,
          patient,
          formsData,
          clinicSnapshot: clinic,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save medical certificate packet");
      }
      if (data.data?._id) {
        setEditingRecordId(data.data._id);
        setEditingPacketCode(data.data.packetCode || "");
      }
      notify("success", data.message || "6-Form Medical Certificate packet saved!");
      await loadWorkspace();
      return true;
    } catch (err: unknown) {
      notify("error", err instanceof Error ? err.message : "Save failed");
      return false;
    } finally {
      setSavingPacket(false);
    }
  };

  const handleLoadRecord = (rec: SavedMedicalRecord) => {
    setEditingRecordId(rec._id);
    setEditingPacketCode(rec.packetCode);
    setPatient({ ...DEFAULT_PATIENT_DATA, ...(rec.patient || {}) });
    setFormsData({ ...DEFAULT_FORMS_DATA, ...(rec.formsData || {}) });
    notify("success", `Loaded ${rec.packetCode} (${rec.patientName}) into all 6 forms`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteRecord = async (rec: SavedMedicalRecord) => {
    if (!window.confirm(`Delete saved packet ${rec.packetCode} for ${rec.patientName}?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/medical-certificates/${rec._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Delete failed");
      }
      if (editingRecordId === rec._id) {
        setEditingRecordId(null);
        setEditingPacketCode("");
      }
      notify("success", `Deleted ${rec.packetCode}`);
      setRecords((prev) => prev.filter((r) => r._id !== rec._id));
      setSelectedIds((prev) => prev.filter((id) => id !== rec._id));
    } catch (err: unknown) {
      notify("error", err instanceof Error ? err.message : "Delete failed");
    }
  };

  const handleResetPatientAndForms = () => {
    setEditingRecordId(null);
    setEditingPacketCode("");
    setPatient(DEFAULT_PATIENT_DATA);
    setFormsData(DEFAULT_FORMS_DATA);
    notify("success", "Reset patient & 6 form fields to default template values");
  };

  const handleSelectStudentAutofill = (studentId: string) => {
    if (!studentId) return;
    const stu = students.find((s) => s._id === studentId);
    if (!stu) return;
    const ageLabel = computeAgeLabel(stu.dateOfBirth);
    const dobFormatted = formatDobForDisplay(stu.dateOfBirth);

    setEditingRecordId(null);
    setEditingPacketCode("");
    setPatient((prev) => ({
      ...prev,
      studentId: stu._id,
      patientName: stu.fullName.toUpperCase(),
      fatherName: stu.fatherName ? stu.fatherName.toUpperCase() : prev.fatherName,
      residentialAddress: stu.address || prev.residentialAddress,
      dateOfBirth: dobFormatted || prev.dateOfBirth,
      age: ageLabel || prev.age,
      sex: stu.gender || prev.sex,
      regNo: stu.studentCode || prev.regNo,
      uhid: stu.studentCode ? `UHID-${stu.studentCode}` : prev.uhid,
      ageAndDobOverride: "",
    }));
    notify("success", `Synced student "${stu.fullName}" across all 6 forms`);
  };

  const getPdfFilenameTitle = useCallback(
    (targetTab: MedicalFormKey, nameOverride?: string) => {
      const tabMeta = MEDICAL_FORM_TABS.find((t) => t.key === targetTab);
      const baseReportName =
        targetTab === "all"
          ? "Medical Report"
          : tabMeta?.fullTitle || "Medical Certificate";
      const safeName = (nameOverride ?? patient.patientName ?? "")
        .trim()
        .replace(/[\\/:*?"<>|]+/g, "-");
      const rawTitle = safeName ? `${baseReportName} - ${safeName}` : baseReportName;
      return rawTitle.replace(/[\\/:*?"<>|]+/g, "-");
    },
    [patient.patientName]
  );

  useEffect(() => {
    let savedOriginalTitle = "";
    const handleBeforePrint = () => {
      savedOriginalTitle = document.title;
      document.title = getPdfFilenameTitle(activeTab);
    };
    const handleAfterPrint = () => {
      if (savedOriginalTitle) {
        document.title = savedOriginalTitle;
        savedOriginalTitle = "";
      }
    };
    window.addEventListener("beforeprint", handleBeforePrint);
    window.addEventListener("afterprint", handleAfterPrint);
    return () => {
      window.removeEventListener("beforeprint", handleBeforePrint);
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, [activeTab, getPdfFilenameTitle]);

  const handlePrintTarget = useCallback(
    (targetTab: MedicalFormKey) => {
      const runPrint = () => {
        const prevTitle = document.title;
        document.title = getPdfFilenameTitle(targetTab);
        window.print();
        window.setTimeout(() => {
          document.title = prevTitle;
        }, 500);
      };

      if (activeTab !== targetTab) {
        setActiveTab(targetTab);
        window.setTimeout(runPrint, 150);
      } else {
        runPrint();
      }
    },
    [activeTab, getPdfFilenameTitle]
  );

  const handlePrintAllSix = () => {
    handlePrintTarget("all");
  };

  const handleDownloadSingle = useCallback(
    async (
      formKey: Exclude<MedicalFormKey, "all">,
      format: "jpg" | "pdf",
      title: string
    ) => {
      const container = sheetRefs.current[formKey];
      const pageEl = container?.querySelector(".medical-a4-page") as HTMLElement | null;
      if (!pageEl) {
        notify("error", "Report preview not ready to export");
        return;
      }
      const busyKey = `${formKey}:${format}`;
      setExportingKey(busyKey);
      try {
        if (format === "jpg") {
          await downloadSingleMedicalJpg(pageEl, title, patient.patientName);
          notify("success", `Downloaded ${title} JPG`);
        } else {
          await downloadSingleMedicalPdf(pageEl, title, patient.patientName);
          notify("success", `Downloaded ${title} PDF`);
        }
      } catch (err: unknown) {
        notify(
          "error",
          err instanceof Error ? err.message : `Failed to export ${format.toUpperCase()}`
        );
      } finally {
        setExportingKey(null);
      }
    },
    [notify, patient.patientName]
  );

  const handleDownloadZip = useCallback(
    async (mode: "both" | "pdf" | "jpg" = "both") => {
      const orderedSheets = MEDICAL_FORM_TABS.filter(
        (
          tab
        ): tab is {
          key: Exclude<MedicalFormKey, "all">;
          shortLabel: string;
          fullTitle: string;
        } => tab.key !== "all"
      );

      setZipMode(mode);
      setZipProgress("Preparing 6 forms...");
      let openedHiddenStage = false;

      try {
        let items: MedicalExportItem[] = [];

        if (activeTab === "all") {
          items = orderedSheets
            .map<MedicalExportItem | null>((tab, idx) => {
              const pageEl = sheetRefs.current[tab.key]?.querySelector(
                ".medical-a4-page"
              ) as HTMLElement | null;
              if (!pageEl) return null;
              return {
                order: idx + 1,
                formKey: tab.key,
                title: tab.fullTitle,
                element: pageEl,
              };
            })
            .filter((item): item is MedicalExportItem => item !== null);
        } else {
          setZipStageOpen(true);
          openedHiddenStage = true;
          await new Promise((resolve) => window.setTimeout(resolve, 220));

          const stageRoot = zipStageRef.current;
          items = orderedSheets
            .map<MedicalExportItem | null>((tab, idx) => {
              const wrapper = stageRoot?.querySelector(
                `[data-zip-form-key="${tab.key}"]`
              ) as HTMLElement | null;
              const pageEl = wrapper?.querySelector(
                ".medical-a4-page"
              ) as HTMLElement | null;
              if (!pageEl) return null;
              return {
                order: idx + 1,
                formKey: tab.key,
                title: tab.fullTitle,
                element: pageEl,
              };
            })
            .filter((item): item is MedicalExportItem => item !== null);
        }

        if (items.length === 0) {
          throw new Error("Could not capture medical certificate forms for ZIP");
        }

        await downloadAllMedicalZip(items, patient.patientName, mode, (curr, total) => {
          setZipProgress(`Creating ZIP (${curr}/${total})...`);
        });
        const modeText =
          mode === "pdf"
            ? "All 6 PDF reports downloaded as ZIP!"
            : mode === "jpg"
            ? "All 6 JPG reports downloaded as ZIP!"
            : "All 6 medical reports downloaded as ZIP!";
        notify("success", modeText);
      } catch (err: unknown) {
        notify("error", err instanceof Error ? err.message : "Failed to generate ZIP");
      } finally {
        if (openedHiddenStage) setZipStageOpen(false);
        setZipProgress(null);
        setZipMode(null);
      }
    },
    [activeTab, notify, patient.patientName]
  );

  const filteredRecords = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.patientName?.toLowerCase().includes(q) ||
        r.packetCode?.toLowerCase().includes(q) ||
        r.regNo?.toLowerCase().includes(q)
    );
  }, [records, historySearch]);

  const toggleSelectRecord = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allFilteredSelected =
    filteredRecords.length > 0 &&
    filteredRecords.every((rec) => selectedIds.includes(rec._id));

  const toggleSelectAllFiltered = () => {
    if (allFilteredSelected) {
      const filteredSet = new Set(filteredRecords.map((r) => r._id));
      setSelectedIds((prev) => prev.filter((id) => !filteredSet.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...filteredRecords.map((r) => r._id)]);
      setSelectedIds(Array.from(merged));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (
      !window.confirm(
        `Delete ${selectedIds.length} selected medical certificate packet(s)? This cannot be undone.`
      )
    ) {
      return;
    }
    setBulkDeleting(true);
    try {
      const res = await fetch("/api/admin/medical-certificates", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selectedIds }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Bulk delete failed");
      }
      const deletedSet = new Set(selectedIds);
      setRecords((prev) => prev.filter((r) => !deletedSet.has(r._id)));
      if (editingRecordId && deletedSet.has(editingRecordId)) {
        setEditingRecordId(null);
        setEditingPacketCode("");
      }
      setSelectedIds([]);
      notify("success", data.message || `Deleted ${deletedSet.size} packet(s)`);
    } catch (err: unknown) {
      notify("error", err instanceof Error ? err.message : "Bulk delete failed");
    } finally {
      setBulkDeleting(false);
    }
  };

  const updatePatientField = <K extends keyof MedicalPatientData>(
    key: K,
    value: MedicalPatientData[K]
  ) => {
    setPatient((prev) => ({
      ...prev,
      [key]: value,
      ...(key === "age" || key === "dateOfBirth" ? { ageAndDobOverride: "" } : {}),
    }));
  };

  return (
    <div className="space-y-6 print:space-y-0">
      {/* Global Print Rules for Crisp A4 Multi-Page Output */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          body {
            background: #ffffff !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .medical-sheet-container {
            page-break-after: always;
            break-after: page;
          }
          .medical-sheet-container:last-child {
            page-break-after: auto;
            break-after: auto;
          }
          .medical-a4-page {
            width: 210mm !important;
            min-height: 296mm !important;
            margin: 0 auto !important;
            box-shadow: none !important;
            border: none !important;
          }
        }
      `}</style>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold flex items-center gap-2 print:hidden ${
            toast.type === "success"
              ? "bg-emerald-950 text-emerald-100 border-emerald-700"
              : "bg-rose-950 text-rose-100 border-rose-700"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast.text}</span>
        </div>
      )}

      {/* ============================================================
          TOP HEADER BAR (Hidden in Print)
          ============================================================ */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs print:hidden">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200/80 text-[11px] font-semibold">
                <Stethoscope className="w-3.5 h-3.5 shrink-0 text-teal-600" />
                <span>6-Form Medical &amp; Serology Certificate Suite</span>
              </div>
              {editingPacketCode && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-700 text-white font-mono text-[11px] font-semibold shadow-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 shrink-0" />
                  <span>{editingPacketCode}</span>
                </span>
              )}
            </div>
            <h1 className="text-lg sm:text-xl font-semibold text-slate-900 tracking-tight">
              Medical Certificates &amp; Laboratory Reports (6 Forms Sync)
            </h1>
            <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
              Edit patient details or clinic logo in <strong>one place</strong> — all 6 printable A4 forms (HIV, Hepatitis B, Hepatitis C, Syphilis, Tuberculosis, Medical  Certificate) update automatically.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetPatientAndForms}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
              title="Start Fresh / Reset Fields"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>New / Reset</span>
            </button>

            {activeTab !== "all" && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    const meta = MEDICAL_FORM_TABS.find((t) => t.key === activeTab);
                    handleDownloadSingle(
                      activeTab,
                      "jpg",
                      meta?.fullTitle || "Medical Certificate"
                    );
                  }}
                  disabled={Boolean(exportingKey || zipProgress)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white shadow-xs transition-colors cursor-pointer"
                >
                  {exportingKey === `${activeTab}:jpg` ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>Download JPG</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const meta = MEDICAL_FORM_TABS.find((t) => t.key === activeTab);
                    handleDownloadSingle(
                      activeTab,
                      "pdf",
                      meta?.fullTitle || "Medical Certificate"
                    );
                  }}
                  disabled={Boolean(exportingKey || zipProgress)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white shadow-xs transition-colors cursor-pointer"
                >
                  {exportingKey === `${activeTab}:pdf` ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileDown className="w-3.5 h-3.5" />
                  )}
                  <span>Download PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePrintTarget(activeTab)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-900 text-white shadow-xs transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => handleDownloadZip("pdf")}
              disabled={Boolean(zipProgress || exportingKey)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white shadow-xs transition-colors cursor-pointer"
              title="Download all 6 PDFs in a ZIP archive (Medical Report PDF)"
            >
              {zipProgress && zipMode === "pdf" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FileDown className="w-3.5 h-3.5" />
              )}
              <span>{zipProgress && zipMode === "pdf" ? zipProgress : "All 6 PDF (ZIP)"}</span>
            </button>

            <button
              type="button"
              onClick={() => handleDownloadZip("jpg")}
              disabled={Boolean(zipProgress || exportingKey)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white shadow-xs transition-colors cursor-pointer"
              title="Download all 6 JPG images in a ZIP archive (Medical Report JPG)"
            >
              {zipProgress && zipMode === "jpg" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>{zipProgress && zipMode === "jpg" ? zipProgress : "All 6 JPG (ZIP)"}</span>
            </button>

            <button
              type="button"
              onClick={handlePrintAllSix}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#0071E3] hover:bg-[#005bb8] text-white shadow-xs transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print All 6 Forms (PDF)</span>
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================
          SAVED TEST LABS SWITCHER (Click any lab to apply to all 6 forms)
          ============================================================ */}
      <div className="bg-white rounded-2xl border border-slate-200 border-t-[3px] border-t-[#09090b] p-5 sm:p-6 shadow-xs space-y-4 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center justify-center shrink-0">
              <FlaskConical className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm font-bold text-slate-900">
                  Saved Test Labs &amp; Diagnostic Centres
                </h2>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                  {labs.length} {labs.length === 1 ? "Lab" : "Labs"}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Click any test lab card below to instantly apply its Logo, Clinic Name, Address, Stamp &amp; Doctor Signature across all 6 forms.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openAddLabModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#0071E3] hover:bg-[#005bb8] text-white shadow-xs transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add New Test Lab</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {labs.map((lab) => {
            const isSelected = activeLabId
              ? lab._id === activeLabId
              : lab.clinicName === clinic.clinicName &&
                lab.clinicAddressLine1 === clinic.clinicAddressLine1;
            const isBusy = selectingLabId === lab._id;

            return (
              <div
                key={lab._id}
                role="button"
                tabIndex={0}
                onClick={() => handleSelectLab(lab)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelectLab(lab);
                  }
                }}
                className={`group relative rounded-2xl border p-4 text-left transition-all cursor-pointer select-none ${
                  isSelected
                    ? "bg-emerald-50/70 border-emerald-500 ring-2 ring-emerald-500/20 shadow-sm"
                    : "bg-slate-50/60 border-slate-200 hover:bg-white hover:border-indigo-300 hover:shadow-xs"
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                      {lab.logoMode === "custom" && lab.logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={lab.logoUrl}
                          alt={lab.clinicName}
                          className="w-9 h-9 object-contain"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full border-2 border-[#16365d] flex items-center justify-center text-[#16365d] font-bold text-sm">
                          +
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[13px] font-bold text-slate-900 truncate">
                        {lab.clinicName}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        {lab.labTag && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-semibold">
                            {lab.labTag}
                          </span>
                        )}
                        {isSelected ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-semibold">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Active on 6 Forms</span>
                          </span>
                        ) : (
                          <span className="text-[10px] font-medium text-slate-500 group-hover:text-indigo-600">
                            {isBusy ? "Switching..." : "Click to Apply"}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-1 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => openEditLabModal(lab)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
                      title="Edit Test Lab"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    {labs.length > 1 && (
                      <button
                        type="button"
                        disabled={deletingLabId === lab._id}
                        onClick={() => handleDeleteLab(lab)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 disabled:opacity-50 transition-colors cursor-pointer"
                        title="Delete Test Lab"
                      >
                        {deletingLabId === lab._id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-200/70 space-y-1 text-[11px] text-slate-600">
                  <p className="truncate">{lab.clinicAddressLine1 || "No address line 1"}</p>
                  {lab.clinicAddressLine2 && (
                    <p className="truncate text-slate-500">{lab.clinicAddressLine2}</p>
                  )}
                  <p className="pt-1 text-[11px] font-medium text-slate-700 truncate">
                    {lab.doctorName}
                    {lab.doctorQualification ? ` • ${lab.doctorQualification}` : ""}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ============================================================
          1-PLACE SHARED PATIENT DETAILS EDITOR (Updates All 6 Forms)
          ============================================================ */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4 print:hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              1-Place Patient &amp; Report Header (Syncs Across All 6 Forms Live)
            </h2>
            <p className="text-[11px] text-slate-500">
              Change Name, Reg. Date, Reg. No, Sample Type, Age / Sex, Print Date, or Centre once — all 6 reports update instantly.
            </p>
          </div>

          <div className="flex items-center gap-2 min-w-[260px]">
            <UserCheck className="w-4 h-4 text-teal-600 shrink-0" />
            <select
              defaultValue=""
              onChange={(e) => handleSelectStudentAutofill(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-medium text-slate-700"
            >
              <option value="">Auto-fill from Registered Student (Optional)...</option>
              {students.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.fullName} {s.studentCode ? `(${s.studentCode})` : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Name (All 6 Forms) *
            </label>
            <input
              type="text"
              value={patient.patientName}
              onChange={(e) => updatePatientField("patientName", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Reg. Date (5 Lab Forms)
            </label>
            <input
              type="text"
              value={patient.regDate}
              onChange={(e) => updatePatientField("regDate", e.target.value)}
              placeholder="25-9-2026"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Sample Collection Date
            </label>
            <input
              type="text"
              value={patient.sampleCollectionDate}
              onChange={(e) => updatePatientField("sampleCollectionDate", e.target.value)}
              placeholder="25-9-2026"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Print Date
            </label>
            <input
              type="text"
              value={patient.printDate}
              onChange={(e) => updatePatientField("printDate", e.target.value)}
              placeholder="10-10-2026 4:00"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Reg. No (5 Lab Forms)
            </label>
            <input
              type="text"
              value={patient.regNo}
              onChange={(e) => updatePatientField("regNo", e.target.value)}
              placeholder="1013176963"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Ref By
            </label>
            <input
              type="text"
              value={patient.refBy}
              onChange={(e) => updatePatientField("refBy", e.target.value)}
              placeholder="SELF"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Sample Type
            </label>
            <input
              type="text"
              value={patient.sampleType}
              onChange={(e) => updatePatientField("sampleType", e.target.value)}
              placeholder="Serum"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Reg. Centre
            </label>
            <input
              type="text"
              value={patient.regCentre}
              onChange={(e) => updatePatientField("regCentre", e.target.value)}
              placeholder="Thyagaraya Nagar"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Age
            </label>
            <input
              type="text"
              value={patient.age}
              onChange={(e) => updatePatientField("age", e.target.value)}
              placeholder="18 Years"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Sex
            </label>
            <select
              value={patient.sex}
              onChange={(e) => updatePatientField("sex", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
            >
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Date of Birth (Cert #1)
            </label>
            <input
              type="text"
              value={patient.dateOfBirth}
              onChange={(e) => updatePatientField("dateOfBirth", e.target.value)}
              placeholder="12-05-2008"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              UHID (Cert #1)
            </label>
            <input
              type="text"
              value={patient.uhid}
              onChange={(e) => updatePatientField("uhid", e.target.value)}
              placeholder="UHID-1013176963"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Father&apos;s Name (Medical Certificate #1)
            </label>
            <input
              type="text"
              value={patient.fatherName}
              onChange={(e) => updatePatientField("fatherName", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Residential Address (Medical Certificate #1)
            </label>
            <textarea
              rows={2}
              value={patient.residentialAddress}
              onChange={(e) => updatePatientField("residentialAddress", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>
        </div>

        {/* Direct Save Action Bar inside 1-Place Patient & Report Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-2 text-xs">
            {editingPacketCode ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Saved Record: <span className="font-mono">{editingPacketCode}</span>
              </span>
            ) : (
              <span className="text-slate-500">
                Fill details above and click <strong>Save Details</strong> to store &amp; update across all 6 forms.
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {editingRecordId && (
              <button
                type="button"
                onClick={handleResetPatientAndForms}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                <span>+ New Student</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleSavePacket(false)}
              disabled={savingPacket}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white shadow-xs transition-colors cursor-pointer"
            >
              {savingPacket ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>Save Details</span>
            </button>

            <button
              type="button"
              onClick={async () => {
                const ok = await handleSavePacket(false);
                if (ok) handlePrintAllSix();
              }}
              disabled={savingPacket}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#0071E3] hover:bg-[#005bb8] disabled:opacity-60 text-white shadow-xs transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Save &amp; Print All 6</span>
            </button>
          </div>
        </div>

        {/* Collapsible Individual Test Values Editor */}
        <div className="pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setShowFormResultsEditor((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800 cursor-pointer"
          >
            {showFormResultsEditor ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
            <span>
              Edit Individual Test Results, Vitals &amp; Certificate Clauses (Optional)
            </span>
          </button>

          {showFormResultsEditor && (
            <>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* 1. HIV 1 & 2 */}
              <div className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/60 space-y-2">
                <div className="text-xs font-bold text-slate-800">1. HIV 1 &amp; 2</div>
                {formsData.hivAids.rows.map((r, idx) => (
                  <div key={idx} className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      value={r.test}
                      onChange={(e) => {
                        const nextRows = [...formsData.hivAids.rows];
                        nextRows[idx] = { ...nextRows[idx], test: e.target.value };
                        setFormsData((prev) => ({
                          ...prev,
                          hivAids: { ...prev.hivAids, rows: nextRows },
                        }));
                      }}
                      className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-[11px]"
                    />
                    <input
                      type="text"
                      value={r.value}
                      onChange={(e) => {
                        const nextRows = [...formsData.hivAids.rows];
                        nextRows[idx] = { ...nextRows[idx], value: e.target.value };
                        setFormsData((prev) => ({
                          ...prev,
                          hivAids: { ...prev.hivAids, rows: nextRows },
                        }));
                      }}
                      className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-[11px] font-medium"
                    />
                  </div>
                ))}
              </div>

              {/* 2. Hepatitis B */}
              <div className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/60 space-y-2">
                <div className="text-xs font-bold text-slate-800">2. Hepatitis B (HBSAG)</div>
                <div>
                  <label className="block text-[11px] text-slate-600 mb-0.5">Result Value</label>
                  <input
                    type="text"
                    value={formsData.hepatitisB.value}
                    onChange={(e) =>
                      setFormsData((prev) => ({
                        ...prev,
                        hepatitisB: { ...prev.hepatitisB, value: e.target.value },
                      }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Unit (optional)"
                    value={formsData.hepatitisB.unit}
                    onChange={(e) =>
                      setFormsData((prev) => ({
                        ...prev,
                        hepatitisB: { ...prev.hepatitisB, unit: e.target.value },
                      }))
                    }
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Reference (optional)"
                    value={formsData.hepatitisB.reference}
                    onChange={(e) =>
                      setFormsData((prev) => ({
                        ...prev,
                        hepatitisB: { ...prev.hepatitisB, reference: e.target.value },
                      }))
                    }
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                </div>
              </div>

              {/* 3. Hepatitis C */}
              <div className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/60 space-y-2">
                <div className="text-xs font-bold text-slate-800">3. Hepatitis C (HCV)</div>
                <div>
                  <label className="block text-[11px] text-slate-600 mb-0.5">Result Value</label>
                  <input
                    type="text"
                    value={formsData.hepatitisC.value}
                    onChange={(e) =>
                      setFormsData((prev) => ({
                        ...prev,
                        hepatitisC: { ...prev.hepatitisC, value: e.target.value },
                      }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Unit (optional)"
                    value={formsData.hepatitisC.unit}
                    onChange={(e) =>
                      setFormsData((prev) => ({
                        ...prev,
                        hepatitisC: { ...prev.hepatitisC, unit: e.target.value },
                      }))
                    }
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Reference (optional)"
                    value={formsData.hepatitisC.reference}
                    onChange={(e) =>
                      setFormsData((prev) => ({
                        ...prev,
                        hepatitisC: { ...prev.hepatitisC, reference: e.target.value },
                      }))
                    }
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                </div>
              </div>

              {/* 4. Syphilis (VDRL) */}
              <div className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/60 space-y-2">
                <div className="text-xs font-bold text-slate-800">4. Syphilis (VDRL)</div>
                <div>
                  <label className="block text-[11px] text-slate-600 mb-0.5">Result Value</label>
                  <input
                    type="text"
                    value={formsData.syphilis.value}
                    onChange={(e) =>
                      setFormsData((prev) => ({
                        ...prev,
                        syphilis: { ...prev.syphilis, value: e.target.value },
                      }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Unit (optional)"
                    value={formsData.syphilis.unit}
                    onChange={(e) =>
                      setFormsData((prev) => ({
                        ...prev,
                        syphilis: { ...prev.syphilis, unit: e.target.value },
                      }))
                    }
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Reference (optional)"
                    value={formsData.syphilis.reference}
                    onChange={(e) =>
                      setFormsData((prev) => ({
                        ...prev,
                        syphilis: { ...prev.syphilis, reference: e.target.value },
                      }))
                    }
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                </div>
              </div>

              {/* 5. Tuberculosis (QFT) */}
              <div className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/60 space-y-2">
                <div className="text-xs font-bold text-slate-800">5. Tuberculosis (QFT)</div>
                {formsData.tuberculosis.rows.map((r, idx) => (
                  <div key={idx} className="grid grid-cols-3 gap-1.5">
                    <input
                      type="text"
                      value={r.test}
                      onChange={(e) => {
                        const nextRows = [...formsData.tuberculosis.rows];
                        nextRows[idx] = { ...nextRows[idx], test: e.target.value };
                        setFormsData((prev) => ({
                          ...prev,
                          tuberculosis: { ...prev.tuberculosis, rows: nextRows },
                        }));
                      }}
                      className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-[11px]"
                    />
                    <input
                      type="text"
                      value={r.value}
                      onChange={(e) => {
                        const nextRows = [...formsData.tuberculosis.rows];
                        nextRows[idx] = { ...nextRows[idx], value: e.target.value };
                        setFormsData((prev) => ({
                          ...prev,
                          tuberculosis: { ...prev.tuberculosis, rows: nextRows },
                        }));
                      }}
                      className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-[11px] font-medium"
                    />
                    <input
                      type="text"
                      value={r.unit}
                      placeholder="Unit"
                      onChange={(e) => {
                        const nextRows = [...formsData.tuberculosis.rows];
                        nextRows[idx] = { ...nextRows[idx], unit: e.target.value };
                        setFormsData((prev) => ({
                          ...prev,
                          tuberculosis: { ...prev.tuberculosis, rows: nextRows },
                        }));
                      }}
                      className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-[11px]"
                    />
                  </div>
                ))}
              </div>

              {/* 6. Medical Report */}
              <div className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/60 space-y-2.5 md:col-span-2 lg:col-span-3">
                <div className="text-xs font-bold text-slate-800">
                  6. Medical Certificate (Vaccination, Vitals &amp; Clauses 1–6)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Vaccination Administered (Row 6)
                    </label>
                    <textarea
                      rows={3}
                      value={formsData.medicalCertificate.vaccinationAdministered}
                      onChange={(e) =>
                        setFormsData((prev) => ({
                          ...prev,
                          medicalCertificate: {
                            ...prev.medicalCertificate,
                            vaccinationAdministered: e.target.value,
                          },
                        }))
                      }
                      placeholder={"MMR\nCOVID 19\nCHICKEN POX"}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      BP, Pulse Rate and SPO2 (Row 7)
                    </label>
                    <textarea
                      rows={3}
                      value={formsData.medicalCertificate.vitals}
                      onChange={(e) =>
                        setFormsData((prev) => ({
                          ...prev,
                          medicalCertificate: {
                            ...prev.medicalCertificate,
                            vitals: e.target.value,
                          },
                        }))
                      }
                      placeholder={"BP-100/70mmHg\nPULSE RATE - 80/mt\nSPO2-98%"}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Certification Clauses (1–6)
                  </label>
                  <textarea
                    rows={6}
                    value={formsData.medicalCertificate.clauses.join("\n")}
                    onChange={(e) =>
                      setFormsData((prev) => ({
                        ...prev,
                        medicalCertificate: {
                          ...prev.medicalCertificate,
                          clauses: e.target.value.split("\n"),
                        },
                      }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-[11px] leading-relaxed"
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-slate-100">
              <span className="text-[11px] text-slate-500">
                Changes above update the 6 forms live — click Save to store them with this packet.
              </span>
              <button
                type="button"
                onClick={() => handleSavePacket(false)}
                disabled={savingPacket}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
              >
                {savingPacket ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>Save Details</span>
              </button>
            </div>
            </>
          )}
        </div>
      </div>

      {/* ============================================================
          6-FORM SWITCHER TABS (Hidden in Print)
          ============================================================ */}
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        {MEDICAL_FORM_TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                isActive
                  ? "bg-[#0071E3] text-white border-[#0071E3] shadow-xs"
                  : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
              }`}
            >
              {tab.shortLabel}
            </button>
          );
        })}
      </div>

      {/* ============================================================
          A4 PRINTABLE PREVIEW SHEET(S)
          ============================================================ */}
      <div className="bg-slate-200/75 rounded-2xl border border-slate-300 p-4 sm:p-8 overflow-x-auto print:bg-white print:border-0 print:p-0 print:rounded-none print:overflow-visible">
        <div className="flex flex-col items-center gap-8 print:gap-0 print:block">
          {MEDICAL_FORM_TABS.filter(
            (tab): tab is { key: Exclude<MedicalFormKey, "all">; shortLabel: string; fullTitle: string } =>
              tab.key !== "all" && (activeTab === "all" || activeTab === tab.key)
          ).map((sheet, idx) => {
            const pageNum =
              MEDICAL_FORM_TABS.findIndex((t) => t.key === sheet.key);
            return (
              <div
                key={sheet.key}
                className="medical-sheet-container flex flex-col items-center gap-2 print:block"
              >
                {/* Separate External Report Title Header Above Each A4 Page (Hidden in Print) */}
                <div className="w-[210mm] max-w-full flex items-center justify-between gap-3 px-4 py-2 rounded-xl bg-[#002147] text-white shadow-sm print:hidden">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="px-2 py-0.5 rounded-md bg-white/15 text-[10px] font-bold uppercase tracking-wider shrink-0">
                      Page {pageNum > 0 ? pageNum : idx + 1} / 6
                    </span>
                    <span className="text-xs sm:text-sm font-semibold truncate">
                      {sheet.fullTitle}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="hidden md:inline text-[11px] text-slate-300 truncate max-w-[150px] mr-1">
                      {patient.patientName || "—"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDownloadSingle(sheet.key, "jpg", sheet.fullTitle)}
                      disabled={Boolean(exportingKey || zipProgress)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/90 hover:bg-amber-500 disabled:opacity-60 text-white text-[11px] font-semibold transition-colors cursor-pointer"
                      title="Download this report as JPG image"
                    >
                      {exportingKey === `${sheet.key}:jpg` ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Download className="w-3 h-3" />
                      )}
                      <span>JPG</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadSingle(sheet.key, "pdf", sheet.fullTitle)}
                      disabled={Boolean(exportingKey || zipProgress)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/80 hover:bg-sky-500 disabled:opacity-60 text-white text-[11px] font-semibold transition-colors cursor-pointer"
                      title="Download this report directly as PDF"
                    >
                      {exportingKey === `${sheet.key}:pdf` ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <FileDown className="w-3 h-3" />
                      )}
                      <span>PDF</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePrintTarget(sheet.key)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      <Printer className="w-3 h-3" />
                      <span>{activeTab === "all" ? "Print Page" : "Print This Page"}</span>
                    </button>
                  </div>
                </div>

                {/* Official A4 Sheet */}
                <div
                  ref={(el) => {
                    sheetRefs.current[sheet.key] = el;
                  }}
                  className="shadow-xl ring-1 ring-black/10 print:shadow-none print:ring-0"
                >
                  <RenderSelectedMedicalForm
                    formKey={sheet.key}
                    clinic={clinic}
                    patient={patient}
                    formsData={formsData}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ============================================================
          SAVED MEDICAL CERTIFICATE PACKETS HISTORY (Hidden in Print)
          ============================================================ */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Saved 6-Form Medical Certificate Packets ({records.length})
            </h2>
            <p className="text-[11px] text-slate-500">
              Reload any previously saved student medical packet to edit, reprint all 6 pages, or remove.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={handleBulkDelete}
                disabled={bulkDeleting}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white shadow-xs transition-colors cursor-pointer"
              >
                {bulkDeleting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>Delete Selected ({selectedIds.length})</span>
              </button>
            )}
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search name, Reg. No, MED code..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-8 flex items-center justify-center text-xs text-slate-500 gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading saved records...</span>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
            <FilePlus2 className="w-6 h-6 text-slate-400 mx-auto mb-1.5" />
            No saved medical packets yet. Click <strong>Save Packet</strong> above to store a student&apos;s 6-form packet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-[11px] uppercase">
                  <th className="py-2.5 px-3 w-10">
                    <input
                      type="checkbox"
                      checked={allFilteredSelected}
                      onChange={toggleSelectAllFiltered}
                      aria-label="Select all visible packets"
                      className="w-3.5 h-3.5 rounded border-slate-300 accent-teal-600 cursor-pointer"
                    />
                  </th>
                  <th className="py-2.5 px-3 font-semibold">Packet Code</th>
                  <th className="py-2.5 px-3 font-semibold">Student &amp; Personal Details</th>
                  <th className="py-2.5 px-3 font-semibold">Reg. No &amp; UHID</th>
                  <th className="py-2.5 px-3 font-semibold">Reg. Date / Centre &amp; Lab</th>
                  <th className="py-2.5 px-3 font-semibold">Vitals &amp; Status</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((rec) => {
                  const isSelected = selectedIds.includes(rec._id);
                  const labLabel = rec.clinicSnapshot?.clinicName || clinic.clinicName;
                  return (
                  <tr key={rec._id} className={isSelected ? "bg-rose-50/40" : "hover:bg-slate-50/80 align-top"}>
                    <td className="py-3 px-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectRecord(rec._id)}
                        aria-label={`Select ${rec.packetCode}`}
                        className="w-3.5 h-3.5 rounded border-slate-300 accent-teal-600 cursor-pointer"
                      />
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-mono font-semibold text-teal-700">
                        {rec.packetCode}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {rec.createdBy || "Admin"}
                      </div>
                    </td>
                    <td className="py-3 px-3 min-w-[220px]">
                      <div className="font-semibold text-slate-900">
                        {rec.patientName}
                      </div>
                      <div className="text-[11px] text-slate-600 mt-0.5">
                        S/o {rec.patient?.fatherName || "—"} &bull; {rec.patient?.age || "—"} / {rec.patient?.sex || "—"}
                        {rec.patient?.dateOfBirth ? ` • DOB: ${rec.patient.dateOfBirth}` : ""}
                      </div>
                      {rec.patient?.residentialAddress && (
                        <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1 max-w-[280px]">
                          {rec.patient.residentialAddress}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-medium text-slate-800">{rec.regNo || "—"}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        UHID: {rec.patient?.uhid || "—"}
                      </div>
                    </td>
                    <td className="py-3 px-3 min-w-[170px]">
                      <div className="text-slate-700">
                        {rec.patient?.regDate || "—"} &bull; {rec.patient?.regCentre || "—"}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate max-w-[200px]">
                        {labLabel}
                      </div>
                    </td>
                    <td className="py-3 px-3 min-w-[180px]">
                      <div className="text-[11px] text-emerald-700 font-semibold">
                        6 Forms Ready (HIV/HBV/HCV/VDRL/TB)
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5 line-clamp-2 max-w-[220px]">
                        {rec.formsData?.medicalCertificate?.vitals || "Vitals Recorded"}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleLoadRecord(rec)}
                          className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-[11px] cursor-pointer"
                        >
                          Load &amp; Print
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRecord(rec)}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                          title="Delete packet"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {/* Hidden Off-screen Stage for Full 6-Form ZIP Export when viewing a single tab */}
      {zipStageOpen && (
        <div
          ref={zipStageRef}
          aria-hidden="true"
          className="fixed -left-[99999px] top-0 pointer-events-none print:hidden"
        >
          {MEDICAL_FORM_TABS.filter(
            (
              tab
            ): tab is {
              key: Exclude<MedicalFormKey, "all">;
              shortLabel: string;
              fullTitle: string;
            } => tab.key !== "all"
          ).map((sheet) => (
            <div key={sheet.key} data-zip-form-key={sheet.key}>
              <RenderSelectedMedicalForm
                formKey={sheet.key}
                clinic={clinic}
                patient={patient}
                formsData={formsData}
              />
            </div>
          ))}
        </div>
      )}

      {/* ============================================================
          ADD / EDIT TEST LAB MODAL
          ============================================================ */}
      {labModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center p-4 print:hidden">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#002147] text-white flex items-center justify-center">
                  <FlaskConical className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {editingLabId ? "Edit Test Lab Details" : "Add New Test Lab"}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Save complete diagnostic lab header, logo, seal stamp &amp; pathologist details for instant 1-click switching across all 6 forms.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLabModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5">
              {/* Row 1: Lab Identity */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Diagnostic / Test Lab Name *
                  </label>
                  <input
                    type="text"
                    value={labDraft.clinicName}
                    onChange={(e) =>
                      setLabDraft((prev) => ({ ...prev, clinicName: e.target.value }))
                    }
                    placeholder="e.g. DIGI DIAGNOSTICS CENTRE"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-indigo-500 focus:outline-none font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Branch / Short Tag (Optional)
                  </label>
                  <input
                    type="text"
                    value={labDraft.labTag}
                    onChange={(e) =>
                      setLabDraft((prev) => ({ ...prev, labTag: e.target.value }))
                    }
                    placeholder="e.g. Chennai Main / Delhi Okhla"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Address Line 1
                  </label>
                  <input
                    type="text"
                    value={labDraft.clinicAddressLine1}
                    onChange={(e) =>
                      setLabDraft((prev) => ({ ...prev, clinicAddressLine1: e.target.value }))
                    }
                    placeholder="Plot No, Building, Street, Locality..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Address Line 2 (City, State, PIN)
                  </label>
                  <input
                    type="text"
                    value={labDraft.clinicAddressLine2}
                    onChange={(e) =>
                      setLabDraft((prev) => ({ ...prev, clinicAddressLine2: e.target.value }))
                    }
                    placeholder="City, State & Pincode"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Report Form Design Style
                  </label>
                  <select
                    value={labDraft.templateStyle || "classic"}
                    onChange={(e) =>
                      setLabDraft((prev) => ({
                        ...prev,
                        templateStyle: e.target.value as MedicalTemplateStyle,
                      }))
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:border-indigo-500 focus:outline-none font-medium"
                  >
                    <option value="classic">Classic Lab Format (Lab 1 — Boxed Times New Roman)</option>
                    <option value="nova_vijaya">Modern Diagnostic Format (Lab 2 — Nova Pulse)</option>
                    <option value="verdant_drlogy">Modern Blue Banner Format (Lab 3 — Verdant Biomedical)</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Logo & Stamp */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">Lab Header Logo</span>
                    <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-[10px] font-semibold">
                      <button
                        type="button"
                        onClick={() =>
                          setLabDraft((prev) => ({ ...prev, logoMode: "cross" }))
                        }
                        className={`px-2 py-0.5 rounded-md cursor-pointer ${
                          labDraft.logoMode === "cross"
                            ? "bg-[#0071E3] text-white"
                            : "text-slate-600"
                        }`}
                      >
                        Built-in
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setLabDraft((prev) => ({ ...prev, logoMode: "custom" }))
                        }
                        className={`px-2 py-0.5 rounded-md cursor-pointer ${
                          labDraft.logoMode === "custom"
                            ? "bg-[#0071E3] text-white"
                            : "text-slate-600"
                        }`}
                      >
                        Custom
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                      {labDraft.logoMode === "custom" && labDraft.logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={labDraft.logoUrl}
                          alt="Lab Logo Preview"
                          className="w-10 h-10 object-contain"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full border-2 border-[#16365d] flex items-center justify-center text-[#16365d] font-bold">
                          +
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-[11px] font-semibold cursor-pointer">
                        {labModalUploading === "logo" ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                        <span>Upload Logo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            e.target.value = "";
                            if (f) handleUploadLabDraftAsset(f, "logo");
                          }}
                        />
                      </label>
                      {labDraft.logoUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setLabDraft((prev) => ({
                              ...prev,
                              logoUrl: "",
                              logoMode: "cross",
                            }))
                          }
                          className="text-[11px] text-rose-600 hover:underline cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-3.5 space-y-2.5">
                  <span className="block text-xs font-bold text-slate-800">
                    Doctor &amp; Authorized Stamp
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={labDraft.doctorName}
                      onChange={(e) =>
                        setLabDraft((prev) => ({ ...prev, doctorName: e.target.value }))
                      }
                      placeholder="Dr. Shivas Reddy"
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:border-indigo-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={labDraft.doctorQualification}
                      onChange={(e) =>
                        setLabDraft((prev) => ({
                          ...prev,
                          doctorQualification: e.target.value,
                        }))
                      }
                      placeholder="MD, Pathology"
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={labDraft.stampCircleTitle}
                      onChange={(e) =>
                        setLabDraft((prev) => ({
                          ...prev,
                          stampCircleTitle: e.target.value,
                        }))
                      }
                      placeholder="Stamp Top Text"
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:border-indigo-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={labDraft.stampCircleSubtitle}
                      onChange={(e) =>
                        setLabDraft((prev) => ({
                          ...prev,
                          stampCircleSubtitle: e.target.value,
                        }))
                      }
                      placeholder="Stamp Bottom Text"
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-[11px] font-medium cursor-pointer">
                      {labModalUploading === "stamp" ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Upload className="w-3 h-3" />
                      )}
                      <span>Stamp Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = "";
                          if (f) handleUploadLabDraftAsset(f, "stamp");
                        }}
                      />
                    </label>
                    {labDraft.stampImageUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setLabDraft((prev) => ({ ...prev, stampImageUrl: "" }))
                        }
                        className="text-[11px] text-rose-600 hover:underline cursor-pointer"
                      >
                        Use CSS Stamp
                      </button>
                    )}

                    <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-[11px] font-medium cursor-pointer">
                      {labModalUploading === "signature" ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Upload className="w-3 h-3" />
                      )}
                      <span>Signature Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = "";
                          if (f) handleUploadLabDraftAsset(f, "signature");
                        }}
                      />
                    </label>
                    {labDraft.signatureImageUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setLabDraft((prev) => ({ ...prev, signatureImageUrl: "" }))
                        }
                        className="text-[11px] text-rose-600 hover:underline cursor-pointer"
                      >
                        Clear Sign
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer Caption & Apply Checkbox */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-center pt-1">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Bottom Signature Caption
                  </label>
                  <input
                    type="text"
                    value={labDraft.footerCaption}
                    onChange={(e) =>
                      setLabDraft((prev) => ({ ...prev, footerCaption: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <label className="flex items-center gap-2.5 pt-4 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={labDraftActivate}
                    onChange={(e) => setLabDraftActivate(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-indigo-600"
                  />
                  <span className="text-xs font-medium text-slate-700">
                    Immediately apply this lab across all 6 forms after saving
                  </span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 border-t border-slate-100 bg-slate-50/70">
              <button
                type="button"
                onClick={() => setLabModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveLabModal}
                disabled={savingLab}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#0071E3] hover:bg-[#005bb8] disabled:opacity-60 text-white cursor-pointer"
              >
                {savingLab ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>{editingLabId ? "Update Test Lab" : "Save Test Lab"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
