import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import PortalCountry from "@/models/PortalCountry";
import PortalUniversity from "@/models/PortalUniversity";
import PortalCourse from "@/models/PortalCourse";
import { requireStaff, requireSuperAdmin } from "@/lib/guards/authGuard";
import { recordAuditLog } from "@/lib/audit";
import { revalidateDestinationContent } from "@/lib/revalidateDestinations";

const INITIAL_COUNTRIES = [
  { name: "Uzbekistan", countryCode: "+998", isoCode: "UZ", currency: "US Dollar", currencyCode: "USD", flag: "🇺🇿", isActive: true },
  { name: "Mongolia", countryCode: "+976", isoCode: "MN", currency: "US Dollar", currencyCode: "USD", flag: "🇲🇳", isActive: true },
  { name: "Philippines", countryCode: "+63", isoCode: "PH", currency: "US Dollar", currencyCode: "USD", flag: "🇵🇭", isActive: true },
];

const INITIAL_UNIVERSITIES = [
  { name: "Samarkand State Medical University", countryName: "Uzbekistan", city: "Samarkand", partnershipStatus: "Official Contractor" as const, isActive: true },
  { name: "Tashkent State Medical University", countryName: "Uzbekistan", city: "Tashkent", partnershipStatus: "Official Contractor" as const, isActive: true },
  { name: "Andijan State Medical Institute", countryName: "Uzbekistan", city: "Andijan", partnershipStatus: "Official Contractor" as const, isActive: true },
  { name: "Bukhara State University (BSU)", countryName: "Uzbekistan", city: "Bukhara", partnershipStatus: "Official Contractor" as const, isActive: true },
  { name: "Mongolian National University", countryName: "Mongolia", city: "Ulaanbaatar", partnershipStatus: "Official Contractor" as const, isActive: true },
  { name: "Ikh Zasag International University", countryName: "Mongolia", city: "Ulaanbaatar", partnershipStatus: "Official Contractor" as const, isActive: true },
  { name: "AMA School of Medicine", countryName: "Philippines", city: "Makati, Manila", partnershipStatus: "Official Contractor" as const, isActive: true },
];

async function seedIfEmpty() {
  const cCount = await PortalCountry.countDocuments();
  if (cCount === 0) {
    const createdCountries = await PortalCountry.insertMany(INITIAL_COUNTRIES);
    const cMap = new Map(createdCountries.map((c) => [c.name, c._id]));

    const uCount = await PortalUniversity.countDocuments();
    if (uCount === 0) {
      const createdUnis = await PortalUniversity.insertMany(
        INITIAL_UNIVERSITIES.map((u) => ({
          ...u,
          countryId: cMap.get(u.countryName) || null,
        }))
      );

      const crsCount = await PortalCourse.countDocuments();
      if (crsCount === 0) {
        await PortalCourse.insertMany(
          createdUnis.map((u) => ({
            courseName: "MBBS (General Medicine - MD Physician)",
            courseCode: "MBBS-6Y",
            countryName: u.countryName,
            universityId: u._id,
            universityName: u.name,
            durationYears: 6,
            teachingLanguage: "English",
            isActive: true,
          }))
        );
      }
    }
  }
}

/**
 * GET /api/portal/master
 * Returns isolated Student Portal Countries, Universities & Courses (separate from Website CMS).
 */
export async function GET(req: NextRequest) {
  const auth = await requireStaff(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    await seedIfEmpty();

    const [countries, universities, courses] = await Promise.all([
      PortalCountry.find({}).sort({ name: 1 }).lean(),
      PortalUniversity.find({}).sort({ countryName: 1, name: 1 }).lean(),
      PortalCourse.find({}).sort({ universityName: 1, courseName: 1 }).lean(),
    ]);

    return NextResponse.json({
      success: true,
      countries,
      universities,
      courses,
    });
  } catch (err) {
    console.error("GET /api/portal/master error:", err);
    return NextResponse.json({ success: false, error: "Failed to load portal master data" }, { status: 500 });
  }
}

/**
 * POST /api/portal/master (Super Admin Only)
 * Body: { entity: "country" | "university" | "course", data: {...} }
 */
export async function POST(req: NextRequest) {
  const auth = await requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    const body = await req.json();
    const entity = String(body.entity || "");
    const data = body.data || {};

    if (entity === "country") {
      const created = await PortalCountry.create({
        name: String(data.name || "").trim(),
        countryCode: String(data.countryCode || "").trim(),
        isoCode: String(data.isoCode || "").trim().toUpperCase(),
        currency: String(data.currency || "US Dollar").trim(),
        currencyCode: String(data.currencyCode || "USD").trim().toUpperCase(),
        flag: String(data.flag || "🌐").trim(),
        isActive: data.isActive !== false,
      });
      await recordAuditLog({
        req,
        actorName: auth.session.name,
        actorEmail: auth.session.email,
        action: "CREATE",
        module: "Portal Country Master",
        recordId: String(created._id),
        description: `Added Portal Country: ${created.name} (${created.currencyCode})`,
      });
      revalidateDestinationContent("/admissions");
      return NextResponse.json({ success: true, item: created }, { status: 201 });
    }

    if (entity === "university") {
      const created = await PortalUniversity.create({
        name: String(data.name || "").trim(),
        countryId: data.countryId || null,
        countryName: String(data.countryName || "").trim(),
        city: String(data.city || "").trim(),
        address: String(data.address || "").trim(),
        logoUrl: String(data.logoUrl || "").trim(),
        website: String(data.website || "").trim(),
        contactDetails: String(data.contactDetails || "").trim(),
        description: String(data.description || "").trim(),
        partnershipStatus: data.partnershipStatus || "Official Contractor",
        internalNotes: String(data.internalNotes || "").trim(),
        isActive: data.isActive !== false,
      });
      await recordAuditLog({
        req,
        actorName: auth.session.name,
        actorEmail: auth.session.email,
        action: "CREATE",
        module: "Portal University Master",
        recordId: String(created._id),
        description: `Added Portal University: ${created.name} (${created.countryName})`,
      });
      revalidateDestinationContent("/admissions");
      return NextResponse.json({ success: true, item: created }, { status: 201 });
    }

    if (entity === "course") {
      const courseName = String(data.courseName || "").trim();
      const courseCode =
        String(data.courseCode || "").trim().toUpperCase() ||
        `${courseName.replace(/[^A-Za-z0-9]/g, "").slice(0, 6).toUpperCase()}-${data.durationYears || 6}Y`;
      const created = await PortalCourse.create({
        courseName,
        courseCode,
        countryName: String(data.countryName || "").trim(),
        universityId: data.universityId || null,
        universityName: String(data.universityName || "").trim(),
        durationYears: Math.min(10, Math.max(1, Number(data.durationYears || 6))),
        teachingLanguage: String(data.teachingLanguage || "English").trim(),
        description: String(data.description || "").trim(),
        isActive: data.isActive !== false,
      });
      await recordAuditLog({
        req,
        actorName: auth.session.name,
        actorEmail: auth.session.email,
        action: "CREATE",
        module: "Portal Course Master",
        recordId: String(created._id),
        description: `Added Portal Course: ${created.courseName} at ${created.universityName} (${created.durationYears} yrs)`,
      });
      revalidateDestinationContent("/admissions");
      return NextResponse.json({ success: true, item: created }, { status: 201 });
    }

    return NextResponse.json({ success: false, error: "Invalid entity" }, { status: 400 });
  } catch (err) {
    console.error("POST /api/portal/master error:", err);
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Failed to save master record" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/portal/master (Super Admin Only)
 * Body: { entity: "country" | "university" | "course", id: string, data: {...} }
 */
export async function PATCH(req: NextRequest) {
  const auth = await requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    const body = await req.json();
    const { entity, id, data } = body;
    if (!id || !entity) {
      return NextResponse.json({ success: false, error: "entity and id required" }, { status: 400 });
    }

    let updated = null;
    if (entity === "country") {
      updated = await PortalCountry.findByIdAndUpdate(id, data, { new: true });
    } else if (entity === "university") {
      updated = await PortalUniversity.findByIdAndUpdate(id, data, { new: true });
    } else if (entity === "course") {
      updated = await PortalCourse.findByIdAndUpdate(id, data, { new: true });
    }

    if (!updated) {
      return NextResponse.json({ success: false, error: "Record not found" }, { status: 404 });
    }

    await recordAuditLog({
      req,
      actorName: auth.session.name,
      actorEmail: auth.session.email,
      action: "UPDATE",
      module: `Portal ${entity} Master`,
      recordId: id,
      description: `Updated Portal ${entity} record (${id})`,
    });

    revalidateDestinationContent("/admissions");
    return NextResponse.json({ success: true, item: updated });
  } catch (err) {
    console.error("PATCH /api/portal/master error:", err);
    return NextResponse.json({ success: false, error: "Failed to update record" }, { status: 500 });
  }
}

/**
 * DELETE /api/portal/master?entity=...&id=... (Super Admin Only)
 */
export async function DELETE(req: NextRequest) {
  const auth = await requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const entity = searchParams.get("entity");
    const id = searchParams.get("id");
    if (!entity || !id) {
      return NextResponse.json({ success: false, error: "entity and id required" }, { status: 400 });
    }

    if (entity === "country") await PortalCountry.findByIdAndDelete(id);
    else if (entity === "university") await PortalUniversity.findByIdAndDelete(id);
    else if (entity === "course") await PortalCourse.findByIdAndDelete(id);
    else return NextResponse.json({ success: false, error: "Invalid entity" }, { status: 400 });

    await recordAuditLog({
      req,
      actorName: auth.session.name,
      actorEmail: auth.session.email,
      action: "DELETE",
      module: `Portal ${entity} Master`,
      recordId: id,
      description: `Deleted Portal ${entity} (${id})`,
    });

    revalidateDestinationContent("/admissions");
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/portal/master error:", err);
    return NextResponse.json({ success: false, error: "Failed to delete record" }, { status: 500 });
  }
}
