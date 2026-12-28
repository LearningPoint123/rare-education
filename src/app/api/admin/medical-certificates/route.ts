import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import MedicalCertificate from "@/models/MedicalCertificate";
import MedicalCertificateSetting from "@/models/MedicalCertificateSetting";
import MedicalLab from "@/models/MedicalLab";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import { requireStaff } from "@/lib/guards/authGuard";
import { hasPermission } from "@/lib/permissions";
import {
  DEFAULT_CLINIC_CONFIG,
  DEFAULT_FORMS_DATA,
  DEFAULT_PATIENT_DATA,
  MedicalClinicConfig,
} from "@/lib/medicalCertificateDefaults";

function sanitizeClinicSettings(raw: Partial<MedicalClinicConfig> | null | undefined): MedicalClinicConfig {
  const clinicName = String(raw?.clinicName || DEFAULT_CLINIC_CONFIG.clinicName).trim();
  const upper = clinicName.toUpperCase();
  const templateStyle =
    raw?.templateStyle === "verdant_drlogy" || upper.includes("VERDANT")
      ? "verdant_drlogy"
      : raw?.templateStyle === "nova_vijaya" || upper.includes("NOVA PULSE")
        ? "nova_vijaya"
        : "classic";
  return {
    templateStyle,
    logoMode: raw?.logoMode === "custom" ? "custom" : "cross",
    logoUrl: String(raw?.logoUrl ?? DEFAULT_CLINIC_CONFIG.logoUrl).trim(),
    clinicName,
    clinicAddressLine1: String(
      raw?.clinicAddressLine1 ?? DEFAULT_CLINIC_CONFIG.clinicAddressLine1
    ).trim(),
    clinicAddressLine2: String(
      raw?.clinicAddressLine2 ?? DEFAULT_CLINIC_CONFIG.clinicAddressLine2
    ).trim(),
    stampCircleTitle: String(
      raw?.stampCircleTitle ?? DEFAULT_CLINIC_CONFIG.stampCircleTitle
    ).trim(),
    stampCircleSubtitle: String(
      raw?.stampCircleSubtitle ?? DEFAULT_CLINIC_CONFIG.stampCircleSubtitle
    ).trim(),
    stampImageUrl: String(raw?.stampImageUrl ?? DEFAULT_CLINIC_CONFIG.stampImageUrl).trim(),
    doctorName: String(raw?.doctorName || DEFAULT_CLINIC_CONFIG.doctorName).trim(),
    doctorQualification: String(
      raw?.doctorQualification ?? DEFAULT_CLINIC_CONFIG.doctorQualification
    ).trim(),
    signatureImageUrl: String(
      raw?.signatureImageUrl ?? DEFAULT_CLINIC_CONFIG.signatureImageUrl
    ).trim(),
    footerCaption: String(
      raw?.footerCaption ?? DEFAULT_CLINIC_CONFIG.footerCaption
    ).trim(),
  };
}

function canUseMedicalCertificates(role: string, permissions: string[], isSuperAdmin: boolean) {
  return isSuperAdmin || hasPermission(role, permissions, "medical_certificates");
}

async function generateNextPacketCode(): Promise<string> {
  const year = new Date().getFullYear();
  const count = await MedicalCertificate.countDocuments();
  const seq = count + 1;
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const candidate = `MED-${year}-${String(seq + attempt).padStart(4, "0")}`;
    const exists = await MedicalCertificate.exists({ packetCode: candidate });
    if (!exists) return candidate;
  }
  return `MED-${year}-${Date.now().toString().slice(-5)}`;
}

export async function GET(req: NextRequest) {
  const auth = await requireStaff(req);
  if (auth.error) return auth.error;
  if (!canUseMedicalCertificates(auth.session.role, auth.session.permissions, auth.session.isSuperAdmin)) {
    return NextResponse.json(
      { success: false, error: "Forbidden. Medical Certificates permission required." },
      { status: 403 }
    );
  }

  try {
    await dbConnect();

    const [settingDoc, records, studentsRaw, initialLabs] = await Promise.all([
      MedicalCertificateSetting.findOne({ settingKey: "primary" }).lean(),
      MedicalCertificate.find({}).sort({ updatedAt: -1 }).lean(),
      StudentPortalAccount.find({ isActive: { $ne: false } })
        .select(
          "_id studentCode fullName fatherName dateOfBirth gender address city state admissionRefNo"
        )
        .sort({ createdAt: -1 })
        .limit(300)
        .lean(),
      MedicalLab.find({}).sort({ createdAt: 1 }).lean(),
    ]);

    const settings = sanitizeClinicSettings(settingDoc as Partial<MedicalClinicConfig> | null);
    let labs = initialLabs;
    let activeLabId = settingDoc?.activeLabId ? String(settingDoc.activeLabId) : "";

    // Seed first lab automatically from existing primary setting so no existing branding is lost
    if (labs.length === 0) {
      const seededLab = await MedicalLab.create({
        ...settings,
        labTag: "Primary Lab",
        createdBy: "System",
        updatedBy: "System",
      });
      labs = [seededLab.toObject()];
      activeLabId = String(seededLab._id);
      await MedicalCertificateSetting.findOneAndUpdate(
        { settingKey: "primary" },
        { $set: { ...settings, settingKey: "primary", activeLabId } },
        { upsert: true }
      );
    } else if (!activeLabId || !labs.some((l) => String(l._id) === activeLabId)) {
      activeLabId = String(labs[0]._id);
    }

    const students = studentsRaw.map((s) => ({
      _id: String(s._id),
      studentCode: s.studentCode || s.admissionRefNo || "",
      fullName: s.fullName || "",
      fatherName: s.fatherName || "",
      dateOfBirth: s.dateOfBirth || "",
      gender: s.gender || "",
      address: [s.address, s.city, s.state].filter(Boolean).join(", "),
    }));

    return NextResponse.json({
      success: true,
      settings,
      labs,
      activeLabId,
      records,
      students,
    });
  } catch (error: unknown) {
    console.error("GET /api/admin/medical-certificates error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to load medical certificates",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireStaff(req);
  if (auth.error) return auth.error;
  if (!canUseMedicalCertificates(auth.session.role, auth.session.permissions, auth.session.isSuperAdmin)) {
    return NextResponse.json(
      { success: false, error: "Forbidden. Medical Certificates permission required." },
      { status: 403 }
    );
  }

  try {
    await dbConnect();
    const body = await req.json();

    // 1. Update shared clinic / logo / stamp / doctor settings (applies to all 6 forms globally)
    if (body?.action === "update_settings") {
      const sanitized = sanitizeClinicSettings(body.settings);
      const actor = auth.session.name || auth.session.email;
      const existingSetting = await MedicalCertificateSetting.findOne({ settingKey: "primary" }).lean();
      const targetLabId = String(body.activeLabId || existingSetting?.activeLabId || "").trim();

      const updated = await MedicalCertificateSetting.findOneAndUpdate(
        { settingKey: "primary" },
        {
          $set: {
            ...sanitized,
            ...(targetLabId ? { activeLabId: targetLabId } : {}),
            settingKey: "primary",
            updatedBy: actor,
          },
        },
        { upsert: true, new: true, runValidators: true }
      ).lean();

      if (targetLabId && mongoose.Types.ObjectId.isValid(targetLabId)) {
        await MedicalLab.findByIdAndUpdate(targetLabId, {
          $set: {
            ...sanitized,
            ...(typeof body.labTag === "string" ? { labTag: body.labTag.trim() } : {}),
            updatedBy: actor,
          },
        });
      }

      const labs = await MedicalLab.find({}).sort({ createdAt: 1 }).lean();

      return NextResponse.json({
        success: true,
        message: "Shared clinic logo, doctor & stamp settings saved across all 6 forms",
        settings: sanitizeClinicSettings(updated as Partial<MedicalClinicConfig>),
        labs,
        activeLabId: updated?.activeLabId || targetLabId,
      });
    }

    // 1b. Create a new Test Lab profile
    if (body?.action === "create_lab") {
      const sanitized = sanitizeClinicSettings(body.lab);
      const actor = auth.session.name || auth.session.email;
      const labTag = String(body.lab?.labTag || "").trim();
      const activate = body.activate !== false;

      const createdLab = await MedicalLab.create({
        ...sanitized,
        labTag,
        createdBy: actor,
        updatedBy: actor,
      });

      const createdId = String(createdLab._id);
      if (activate) {
        await MedicalCertificateSetting.findOneAndUpdate(
          { settingKey: "primary" },
          {
            $set: {
              ...sanitized,
              settingKey: "primary",
              activeLabId: createdId,
              updatedBy: actor,
            },
          },
          { upsert: true, new: true }
        );
      }

      const labs = await MedicalLab.find({}).sort({ createdAt: 1 }).lean();
      return NextResponse.json(
        {
          success: true,
          message: `Test Lab "${sanitized.clinicName}" added${activate ? " & applied to all 6 forms" : ""}`,
          lab: createdLab,
          labs,
          activeLabId: activate ? createdId : undefined,
          settings: activate ? sanitized : undefined,
        },
        { status: 201 }
      );
    }

    // 1c. Update an existing Test Lab profile
    if (body?.action === "update_lab") {
      const labId = String(body.labId || "").trim();
      if (!mongoose.Types.ObjectId.isValid(labId)) {
        return NextResponse.json({ success: false, error: "Invalid lab ID" }, { status: 400 });
      }
      const sanitized = sanitizeClinicSettings(body.lab);
      const actor = auth.session.name || auth.session.email;
      const labTag = String(body.lab?.labTag || "").trim();

      const updatedLab = await MedicalLab.findByIdAndUpdate(
        labId,
        { $set: { ...sanitized, labTag, updatedBy: actor } },
        { new: true }
      ).lean();

      if (!updatedLab) {
        return NextResponse.json({ success: false, error: "Test lab not found" }, { status: 404 });
      }

      const primarySetting = await MedicalCertificateSetting.findOne({ settingKey: "primary" }).lean();
      const isActiveLab = !primarySetting?.activeLabId || String(primarySetting.activeLabId) === labId || body.activate === true;

      if (isActiveLab) {
        await MedicalCertificateSetting.findOneAndUpdate(
          { settingKey: "primary" },
          {
            $set: {
              ...sanitized,
              settingKey: "primary",
              activeLabId: labId,
              updatedBy: actor,
            },
          },
          { upsert: true }
        );
      }

      const labs = await MedicalLab.find({}).sort({ createdAt: 1 }).lean();
      return NextResponse.json({
        success: true,
        message: `Test Lab "${sanitized.clinicName}" updated`,
        labs,
        activeLabId: isActiveLab ? labId : String(primarySetting?.activeLabId || ""),
        settings: isActiveLab ? sanitized : undefined,
      });
    }

    // 1d. Select a Test Lab and apply its logo/name/address/stamp/doctor across all 6 forms
    if (body?.action === "select_lab") {
      const labId = String(body.labId || "").trim();
      if (!mongoose.Types.ObjectId.isValid(labId)) {
        return NextResponse.json({ success: false, error: "Invalid lab ID" }, { status: 400 });
      }
      const labDoc = await MedicalLab.findById(labId).lean();
      if (!labDoc) {
        return NextResponse.json({ success: false, error: "Test lab not found" }, { status: 404 });
      }
      const sanitized = sanitizeClinicSettings(labDoc as Partial<MedicalClinicConfig>);
      const actor = auth.session.name || auth.session.email;

      await MedicalCertificateSetting.findOneAndUpdate(
        { settingKey: "primary" },
        {
          $set: {
            ...sanitized,
            settingKey: "primary",
            activeLabId: labId,
            updatedBy: actor,
          },
        },
        { upsert: true, new: true }
      );

      return NextResponse.json({
        success: true,
        message: `Switched all 6 forms to "${sanitized.clinicName}"`,
        settings: sanitized,
        activeLabId: labId,
      });
    }

    // 1e. Delete a Test Lab profile (always keep at least 1 lab)
    if (body?.action === "delete_lab") {
      const labId = String(body.labId || "").trim();
      if (!mongoose.Types.ObjectId.isValid(labId)) {
        return NextResponse.json({ success: false, error: "Invalid lab ID" }, { status: 400 });
      }
      const totalLabs = await MedicalLab.countDocuments();
      if (totalLabs <= 1) {
        return NextResponse.json(
          { success: false, error: "At least one test lab must remain" },
          { status: 400 }
        );
      }

      await MedicalLab.findByIdAndDelete(labId);
      const remainingLabs = await MedicalLab.find({}).sort({ createdAt: 1 }).lean();
      const primarySetting = await MedicalCertificateSetting.findOne({ settingKey: "primary" }).lean();
      let activeLabId = String(primarySetting?.activeLabId || "");
      let nextSettings: MedicalClinicConfig | undefined;

      if (activeLabId === labId || !remainingLabs.some((l) => String(l._id) === activeLabId)) {
        const fallback = remainingLabs[0];
        activeLabId = String(fallback._id);
        nextSettings = sanitizeClinicSettings(fallback as Partial<MedicalClinicConfig>);
        await MedicalCertificateSetting.findOneAndUpdate(
          { settingKey: "primary" },
          {
            $set: {
              ...nextSettings,
              settingKey: "primary",
              activeLabId,
              updatedBy: auth.session.name || auth.session.email,
            },
          },
          { upsert: true }
        );
      }

      return NextResponse.json({
        success: true,
        message: "Test lab deleted",
        labs: remainingLabs,
        activeLabId,
        settings: nextSettings,
      });
    }

    // 2. Save or update a 6-certificate student packet
    const patient = {
      ...DEFAULT_PATIENT_DATA,
      ...(body.patient && typeof body.patient === "object" ? body.patient : {}),
    };
    const formsData = {
      ...DEFAULT_FORMS_DATA,
      ...(body.formsData && typeof body.formsData === "object" ? body.formsData : {}),
    };

    const patientName = String(patient.patientName || "").trim();
    if (!patientName) {
      return NextResponse.json(
        { success: false, error: "Patient / Student Name is required" },
        { status: 400 }
      );
    }

    if (body._id) {
      const updated = await MedicalCertificate.findByIdAndUpdate(
        body._id,
        {
          $set: {
            studentId: String(patient.studentId || ""),
            patientName,
            regNo: String(patient.regNo || ""),
            patient,
            formsData,
            clinicSnapshot: body.clinicSnapshot || {},
            updatedBy: auth.session.name || auth.session.email,
          },
        },
        { new: true }
      ).lean();

      if (!updated) {
        return NextResponse.json(
          { success: false, error: "Medical certificate record not found" },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        message: "Medical certificate packet updated",
        data: updated,
      });
    }

    const packetCode = await generateNextPacketCode();
    const created = await MedicalCertificate.create({
      packetCode,
      studentId: String(patient.studentId || ""),
      patientName,
      regNo: String(patient.regNo || ""),
      patient,
      formsData,
      clinicSnapshot: body.clinicSnapshot || {},
      createdBy: auth.session.name || auth.session.email || "Super Admin",
      updatedBy: auth.session.name || auth.session.email || "Super Admin",
    });

    return NextResponse.json(
      {
        success: true,
        message: "6-form Medical Certificate packet saved",
        data: created,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("POST /api/admin/medical-certificates error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to save medical certificate",
      },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  return POST(req);
}

export async function DELETE(req: NextRequest) {
  const auth = await requireStaff(req);
  if (auth.error) return auth.error;
  if (!canUseMedicalCertificates(auth.session.role, auth.session.permissions, auth.session.isSuperAdmin)) {
    return NextResponse.json(
      { success: false, error: "Forbidden. Medical Certificates permission required." },
      { status: 403 }
    );
  }

  try {
    await dbConnect();
    const body = await req.json().catch(() => ({}));
    const rawIds: unknown[] = Array.isArray(body?.ids) ? body.ids : [];
    const validIds = rawIds
      .map((id) => String(id || "").trim())
      .filter((id) => mongoose.Types.ObjectId.isValid(id));

    if (validIds.length === 0) {
      return NextResponse.json(
        { success: false, error: "Please select at least one valid packet to delete" },
        { status: 400 }
      );
    }

    const result = await MedicalCertificate.deleteMany({ _id: { $in: validIds } });
    return NextResponse.json({
      success: true,
      deletedCount: result.deletedCount || 0,
      message: `${result.deletedCount || 0} medical certificate packet(s) deleted`,
    });
  } catch (error: unknown) {
    console.error("DELETE /api/admin/medical-certificates error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to bulk delete packets",
      },
      { status: 500 }
    );
  }
}
