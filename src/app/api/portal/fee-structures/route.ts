import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import UniversityFeeStructure, {
  IAcademicYearFeeBlock,
  IYearFeeComponentItem,
} from "@/models/UniversityFeeStructure";
import { requireStaff, requireSuperAdmin } from "@/lib/guards/authGuard";
import { recordAuditLog } from "@/lib/audit";

function normalizeYears(rawYears: IAcademicYearFeeBlock[], defaultCurrency: string) {
  let totalCompulsoryAmount = 0;
  let totalOptionalAmount = 0;

  const years: IAcademicYearFeeBlock[] = (Array.isArray(rawYears) ? rawYears : [])
    .map((yr, idx) => {
      const yearNumber = Number(yr.yearNumber || idx + 1);
      const yearLabel = String(yr.yearLabel || `Year ${yearNumber}`).trim();
      let compulsoryTotal = 0;
      let optionalTotal = 0;

      const components: IYearFeeComponentItem[] = (Array.isArray(yr.components) ? yr.components : [])
        .filter((c) => c && String(c.componentName || "").trim())
        .map((c) => {
          const amount = Math.max(0, Number(c.amount || 0));
          const isCompulsory = c.isCompulsory !== false;
          const isActive = c.isActive !== false;
          if (isActive) {
            if (isCompulsory) compulsoryTotal += amount;
            else optionalTotal += amount;
          }
          return {
            componentId: String(c.componentId || ""),
            componentName: String(c.componentName).trim(),
            amount,
            currency: String(c.currency || defaultCurrency || "USD").toUpperCase(),
            isCompulsory,
            paymentFrequency: c.paymentFrequency || "Annual",
            dueDate: String(c.dueDate || ""),
            instalmentsCount: Math.max(1, Number(c.instalmentsCount || 1)),
            isActive,
          };
        });

      totalCompulsoryAmount += compulsoryTotal;
      totalOptionalAmount += optionalTotal;

      return {
        yearNumber,
        yearLabel,
        components,
        compulsoryTotal,
        optionalTotal,
        yearTotal: compulsoryTotal + optionalTotal,
      };
    })
    .sort((a, b) => a.yearNumber - b.yearNumber);

  return {
    years,
    totalCompulsoryAmount,
    totalOptionalAmount,
    grandTotalAmount: totalCompulsoryAmount + totalOptionalAmount,
  };
}

function buildSixYearTemplate(
  tuitionY1: number,
  tuitionNext: number,
  hostel: number,
  mess: number,
  medical: number,
  regY1: number
): IAcademicYearFeeBlock[] {
  return [1, 2, 3, 4, 5, 6].map((yr) => {
    const tuition = yr === 1 ? tuitionY1 : tuitionNext;
    const components: IYearFeeComponentItem[] = [
      {
        componentName: "Tuition Fee",
        amount: tuition,
        currency: "USD",
        isCompulsory: true,
        paymentFrequency: "Annual",
        dueDate: "",
        instalmentsCount: 1,
        isActive: true,
      },
      {
        componentName: "Hostel Fee",
        amount: hostel,
        currency: "USD",
        isCompulsory: true,
        paymentFrequency: "Annual",
        dueDate: "",
        instalmentsCount: 1,
        isActive: true,
      },
      {
        componentName: "Mess Fee",
        amount: mess,
        currency: "USD",
        isCompulsory: false,
        paymentFrequency: "Annual",
        dueDate: "",
        instalmentsCount: 1,
        isActive: true,
      },
      {
        componentName: "Medical Fee",
        amount: medical,
        currency: "USD",
        isCompulsory: true,
        paymentFrequency: "Annual",
        dueDate: "",
        instalmentsCount: 1,
        isActive: true,
      },
    ];
    if (yr === 1 && regY1 > 0) {
      components.push({
        componentName: "Registration Fee",
        amount: regY1,
        currency: "USD",
        isCompulsory: true,
        paymentFrequency: "One Time",
        dueDate: "",
        instalmentsCount: 1,
        isActive: true,
      });
    }
    const compulsoryTotal = components
      .filter((c) => c.isCompulsory)
      .reduce((s, c) => s + c.amount, 0);
    const optionalTotal = components
      .filter((c) => !c.isCompulsory)
      .reduce((s, c) => s + c.amount, 0);
    return {
      yearNumber: yr,
      yearLabel: `Year ${yr}`,
      components,
      compulsoryTotal,
      optionalTotal,
      yearTotal: compulsoryTotal + optionalTotal,
    };
  });
}

async function seedDefaultFeeStructuresIfEmpty() {
  const count = await UniversityFeeStructure.countDocuments();
  if (count > 0) return;

  const presets = [
    { code: "UZ-SSMU-2027", country: "Uzbekistan", uni: "Samarkand State Medical University", t1: 3500, tn: 3500, h: 650, m: 1200, med: 100, reg: 500 },
    { code: "UZ-TSMU-2027", country: "Uzbekistan", uni: "Tashkent State Medical University", t1: 3600, tn: 3600, h: 700, m: 1200, med: 100, reg: 500 },
    { code: "UZ-ASMI-2027", country: "Uzbekistan", uni: "Andijan State Medical Institute", t1: 3400, tn: 3400, h: 600, m: 1200, med: 100, reg: 500 },
    { code: "UZ-BSU-2027", country: "Uzbekistan", uni: "Bukhara State University (BSU)", t1: 3400, tn: 3400, h: 600, m: 1200, med: 100, reg: 500 },
    { code: "MN-MNU-2027", country: "Mongolia", uni: "Mongolian National University", t1: 3300, tn: 3300, h: 650, m: 1200, med: 100, reg: 500 },
    { code: "MN-IZIU-2027", country: "Mongolia", uni: "Ikh Zasag International University", t1: 3200, tn: 3200, h: 650, m: 1200, med: 100, reg: 500 },
    { code: "PH-AMA-2027", country: "Philippines", uni: "AMA School of Medicine", t1: 3600, tn: 3600, h: 800, m: 1200, med: 100, reg: 500 },
  ];

  const docs = presets.map((p) => {
    const years = buildSixYearTemplate(p.t1, p.tn, p.h, p.m, p.med, p.reg);
    const totalCompulsoryAmount = years.reduce((s, y) => s + y.compulsoryTotal, 0);
    const totalOptionalAmount = years.reduce((s, y) => s + y.optionalTotal, 0);
    const grandTotalAmount = totalCompulsoryAmount + totalOptionalAmount;
    return {
      packageCode: p.code,
      title: `${p.uni} — MBBS (2027-2028)`,
      countryName: p.country,
      universityName: p.uni,
      courseName: "MBBS (General Medicine - MD Physician)",
      durationYears: 6,
      sessionName: "2027-2028",
      currency: "USD",
      effectiveFrom: "2027-01-01",
      years,
      totalCompulsoryAmount,
      totalOptionalAmount,
      grandTotalAmount,
      currentVersion: 1,
      versions: [
        {
          versionNumber: 1,
          years,
          grandTotalAmount,
          changeSummary: "Initial template (editable by Super Admin)",
          updatedBy: "Super Admin",
          updatedAt: new Date(),
        },
      ],
      isActive: true,
      createdBy: "Super Admin",
      updatedBy: "Super Admin",
    };
  });

  await UniversityFeeStructure.insertMany(docs);
}

/**
 * GET /api/portal/fee-structures
 * Supports ?resolve=true&country=...&university=...&course=...&session=...
 */
export async function GET(req: NextRequest) {
  const auth = await requireStaff(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    await seedDefaultFeeStructuresIfEmpty();
    const { searchParams } = new URL(req.url);
    const resolve = searchParams.get("resolve") === "true";
    const country = searchParams.get("country")?.trim() || "";
    const university = searchParams.get("university")?.trim() || "";
    const course = searchParams.get("course")?.trim() || "";
    const session = searchParams.get("session")?.trim() || "";

    if (resolve) {
      const query: Record<string, unknown> = { isActive: true };
      if (country) query.countryName = { $regex: `^${country.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" };
      if (university) query.universityName = { $regex: `^${university.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" };
      if (course) query.courseName = { $regex: `^${course.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" };
      if (session) query.sessionName = { $regex: `^${session.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" };

      const matched = await UniversityFeeStructure.findOne(query).sort({ updatedAt: -1 }).lean();
      return NextResponse.json({ success: true, structure: matched || null });
    }

    const filter: Record<string, unknown> = {};
    if (country && country !== "All") filter.countryName = country;
    if (university && university !== "All") filter.universityName = university;
    if (session && session !== "All") filter.sessionName = session;

    const structures = await UniversityFeeStructure.find(filter)
      .sort({ updatedAt: -1 })
      .lean();

    return NextResponse.json({ success: true, structures });
  } catch (err) {
    console.error("GET /api/portal/fee-structures error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to load university fee structures" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/portal/fee-structures (Super Admin Only)
 * Creates a new year-wise university fee structure with Version 1.
 */
export async function POST(req: NextRequest) {
  const auth = await requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    const body = await req.json();

    const countryName = String(body.countryName || "").trim();
    const universityName = String(body.universityName || "").trim();
    const courseName = String(body.courseName || "").trim();
    const sessionName = String(body.sessionName || "").trim();
    const currency = String(body.currency || "USD").toUpperCase().trim();
    const durationYears = Math.min(10, Math.max(1, Number(body.durationYears || 6)));

    if (!countryName || !universityName || !courseName || !sessionName) {
      return NextResponse.json(
        {
          success: false,
          error: "Country, University, Course, and Academic Session are required.",
        },
        { status: 400 }
      );
    }

    const computed = normalizeYears(body.years || [], currency);
    if (computed.years.length === 0) {
      return NextResponse.json(
        { success: false, error: "At least one academic year with fee components is required." },
        { status: 400 }
      );
    }

    const shortCode = `${countryName.slice(0, 2)}${universityName.replace(/[^A-Za-z0-9]/g, "").slice(0, 4)}-${sessionName.slice(0, 4)}-${Math.floor(100 + Math.random() * 900)}`.toUpperCase();
    const packageCode = String(body.packageCode || shortCode).toUpperCase().trim();
    const title =
      String(body.title || "").trim() ||
      `${universityName} — ${courseName} (${sessionName})`;

    const created = await UniversityFeeStructure.create({
      packageCode,
      title,
      countryName,
      universityId: body.universityId || null,
      universityName,
      courseId: body.courseId || null,
      courseName,
      durationYears,
      academicSessionId: body.academicSessionId || null,
      sessionName,
      currency,
      effectiveFrom: String(body.effectiveFrom || new Date().toISOString().slice(0, 10)),
      years: computed.years,
      totalCompulsoryAmount: computed.totalCompulsoryAmount,
      totalOptionalAmount: computed.totalOptionalAmount,
      grandTotalAmount: computed.grandTotalAmount,
      currentVersion: 1,
      versions: [
        {
          versionNumber: 1,
          years: computed.years,
          grandTotalAmount: computed.grandTotalAmount,
          changeSummary: String(body.changeSummary || "Initial fee structure published"),
          updatedBy: auth.session.name,
          updatedAt: new Date(),
        },
      ],
      isActive: body.isActive !== false,
      createdBy: auth.session.name,
      updatedBy: auth.session.name,
    });

    await recordAuditLog({
      req,
      actorName: auth.session.name,
      actorEmail: auth.session.email,
      action: "CREATE",
      module: "University Fee Structure",
      recordId: String(created._id),
      description: `Created fee structure ${created.packageCode} for ${universityName} (${courseName}, ${sessionName}) — Grand Total ${currency} ${computed.grandTotalAmount}`,
    });

    return NextResponse.json({ success: true, structure: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/portal/fee-structures error:", err);
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Failed to create fee structure" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/portal/fee-structures (Super Admin Only)
 * Updates master structure & appends a new immutable PackageVersion.
 * IMPORTANT: Does NOT alter existing students' saved admission-time fee snapshots.
 */
export async function PATCH(req: NextRequest) {
  const auth = await requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    const body = await req.json();
    const { id } = body;
    if (!id) {
      return NextResponse.json({ success: false, error: "Fee structure ID required" }, { status: 400 });
    }

    const existing = await UniversityFeeStructure.findById(id);
    if (!existing) {
      return NextResponse.json({ success: false, error: "Fee structure not found" }, { status: 404 });
    }

    // Simple active toggle if only toggling isActive
    if (typeof body.isActive === "boolean" && !body.years) {
      existing.isActive = body.isActive;
      existing.updatedBy = auth.session.name;
      await existing.save();

      await recordAuditLog({
        req,
        actorName: auth.session.name,
        actorEmail: auth.session.email,
        action: "UPDATE",
        module: "University Fee Structure",
        recordId: String(existing._id),
        description: `${body.isActive ? "Activated" : "Deactivated"} fee structure ${existing.packageCode}`,
      });

      return NextResponse.json({ success: true, structure: existing });
    }

    const currency = String(body.currency || existing.currency || "USD").toUpperCase();
    const computed = normalizeYears(body.years || existing.years, currency);
    const nextVersion = (existing.currentVersion || 1) + 1;

    existing.title = String(body.title || existing.title).trim();
    existing.countryName = String(body.countryName || existing.countryName).trim();
    existing.universityName = String(body.universityName || existing.universityName).trim();
    existing.courseName = String(body.courseName || existing.courseName).trim();
    existing.sessionName = String(body.sessionName || existing.sessionName).trim();
    existing.durationYears = Number(body.durationYears || computed.years.length || existing.durationYears);
    existing.currency = currency;
    existing.effectiveFrom = String(body.effectiveFrom || existing.effectiveFrom || "");
    existing.years = computed.years;
    existing.totalCompulsoryAmount = computed.totalCompulsoryAmount;
    existing.totalOptionalAmount = computed.totalOptionalAmount;
    existing.grandTotalAmount = computed.grandTotalAmount;
    existing.currentVersion = nextVersion;
    existing.updatedBy = auth.session.name;
    existing.versions.push({
      versionNumber: nextVersion,
      years: computed.years,
      grandTotalAmount: computed.grandTotalAmount,
      changeSummary: String(body.changeSummary || `Updated to v${nextVersion}`),
      updatedBy: auth.session.name,
      updatedAt: new Date(),
    });

    await existing.save();

    await recordAuditLog({
      req,
      actorName: auth.session.name,
      actorEmail: auth.session.email,
      action: "UPDATE",
      module: "University Fee Structure",
      recordId: String(existing._id),
      description: `Updated fee structure ${existing.packageCode} to v${nextVersion} (Grand Total ${currency} ${computed.grandTotalAmount}). Existing student snapshots preserved.`,
    });

    return NextResponse.json({ success: true, structure: existing });
  } catch (err) {
    console.error("PATCH /api/portal/fee-structures error:", err);
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Failed to update fee structure" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/portal/fee-structures?id=... (Super Admin Only)
 * Deletes a university fee structure template. Existing student fee snapshots remain intact.
 */
export async function DELETE(req: NextRequest) {
  const auth = await requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    const id = (req.nextUrl.searchParams.get("id") || "").trim();
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Valid fee structure ID is required." },
        { status: 400 }
      );
    }

    const existing = await UniversityFeeStructure.findByIdAndDelete(id).lean();
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Fee structure not found." },
        { status: 404 }
      );
    }

    await recordAuditLog({
      req,
      actorName: auth.session.name,
      actorEmail: auth.session.email,
      action: "DELETE",
      module: "University Fee Structure",
      recordId: id,
      description: `Deleted fee structure ${existing.packageCode} for ${existing.universityName} (${existing.courseName} - ${existing.sessionName}).`,
    });

    return NextResponse.json({
      success: true,
      deletedId: id,
      message: `Deleted fee structure for ${existing.universityName}`,
    });
  } catch (err) {
    console.error("DELETE /api/portal/fee-structures error:", err);
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to delete fee structure",
      },
      { status: 500 }
    );
  }
}
