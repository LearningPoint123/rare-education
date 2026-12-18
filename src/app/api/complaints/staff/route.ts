import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/dbConnect";
import ComplaintStaff from "@/models/ComplaintStaff";
import User from "@/models/User";
import PortalCountry from "@/models/PortalCountry";
import CountryDestination from "@/models/CountryDestination";
import PortalUniversity from "@/models/PortalUniversity";
import University from "@/models/University";
import { requireComplaintAccess } from "@/lib/complaints/access";
import { requireSuperAdmin } from "@/lib/guards/authGuard";
import { recordAuditLog } from "@/lib/audit";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeUniversities(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  return Array.from(
    new Set(
      input
        .map((u) => (typeof u === "string" ? u.trim() : ""))
        .filter(Boolean)
    )
  );
}

export async function GET(req: NextRequest) {
  const access = await requireComplaintAccess(req);
  if (access.error) return access.error;

  try {
    await dbConnect();

    const [staffRaw, destinations, portalCountries, portalUnis, cmsUnis] = await Promise.all([
      ComplaintStaff.find({})
        .select("-password")
        .sort({ createdAt: -1 })
        .lean(),
      CountryDestination.find({ isActive: { $ne: false } })
        .select("country")
        .sort({ displayOrder: 1, country: 1 })
        .lean(),
      PortalCountry.find({ isActive: { $ne: false } }).select("name").lean(),
      PortalUniversity.find({ isActive: { $ne: false } })
        .select("name countryName")
        .sort({ countryName: 1, name: 1 })
        .lean(),
      University.find({ isActive: { $ne: false } })
        .select("name country")
        .sort({ country: 1, name: 1 })
        .lean(),
    ]);

    const indiaStaff = staffRaw
      .filter((s) => s.teamType === "india")
      .map((s) => ({ ...s, _id: String(s._id) }));

    const overseasStaff = staffRaw
      .filter((s) => s.teamType === "overseas")
      .map((s) => ({ ...s, _id: String(s._id) }));

    const countrySet = new Set<string>();
    const addCountry = (rawCountry: unknown) => {
      const c = String(rawCountry || "").trim();
      if (!c || c.toLowerCase() === "india") return;
      if (!Array.from(countrySet).some((x) => x.toLowerCase() === c.toLowerCase())) {
        countrySet.add(c);
      }
    };

    for (const d of destinations) addCountry(d.country);
    for (const c of portalCountries) addCountry(c.name);

    const universitiesByCountry: Record<string, string[]> = {};
    const addUni = (rawCountry: unknown, rawName: unknown) => {
      const country = String(rawCountry || "").trim();
      const name = String(rawName || "").trim();
      if (!name || country.toLowerCase() === "india") return;
      const bucket = country || "Other";
      addCountry(bucket);
      if (!universitiesByCountry[bucket]) universitiesByCountry[bucket] = [];
      if (!universitiesByCountry[bucket].some((u) => u.toLowerCase() === name.toLowerCase())) {
        universitiesByCountry[bucket].push(name);
      }
    };

    for (const u of cmsUnis) addUni(u.country, u.name);
    for (const u of portalUnis) addUni(u.countryName, u.name);

    return NextResponse.json({
      success: true,
      canManage: access.session.isSuperAdmin,
      indiaStaff,
      overseasStaff,
      countries: Array.from(countrySet),
      universitiesByCountry,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load complaint staff";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const adminCheck = await requireSuperAdmin(req);
  if (adminCheck.error) return adminCheck.error;

  try {
    await dbConnect();
    const body = await req.json();

    const teamType = body.teamType === "india" ? "india" : "overseas";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const password = typeof body.password === "string" ? body.password.trim() : "";
    const designation =
      typeof body.designation === "string" && body.designation.trim()
        ? body.designation.trim()
        : teamType === "india"
        ? "India Support Executive"
        : "University Support Coordinator";

    const assignedCountry =
      teamType === "india"
        ? "India"
        : typeof body.assignedCountry === "string" && body.assignedCountry.trim()
        ? body.assignedCountry.trim()
        : "Mongolia";

    const permittedUniversities =
      teamType === "india"
        ? ["India Head Office"]
        : normalizeUniversities(body.permittedUniversities);

    if (!name || name.length < 2) {
      return NextResponse.json(
        { success: false, error: "Employee full name is required." },
        { status: 400 }
      );
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { success: false, error: "A valid email address is required." },
        { status: 400 }
      );
    }
    if (!phone || phone.length < 6) {
      return NextResponse.json(
        { success: false, error: "Mobile / WhatsApp number is required." },
        { status: 400 }
      );
    }
    if (!password || password.length < 6) {
      return NextResponse.json(
        { success: false, error: "Login password must be at least 6 characters." },
        { status: 400 }
      );
    }
    if (teamType === "overseas" && permittedUniversities.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Please select at least one University (or All Campuses) for this employee.",
        },
        { status: 400 }
      );
    }

    const [dupStaff, dupUser] = await Promise.all([
      ComplaintStaff.findOne({ email }).select("_id").lean(),
      User.findOne({ email }).select("_id").lean(),
    ]);
    if (dupStaff || dupUser) {
      return NextResponse.json(
        { success: false, error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const created = await ComplaintStaff.create({
      name,
      email,
      phone,
      password: hashedPassword,
      teamType,
      assignedCountry,
      permittedUniversities,
      designation,
      isActive: true,
      createdByName: adminCheck.session.name,
    });

    await recordAuditLog({
      req,
      actorName: adminCheck.session.name,
      actorEmail: adminCheck.session.email,
      action: "created",
      module: "complaint_staff",
      recordId: String(created._id),
      description: `Registered ${
        teamType === "india" ? "India" : assignedCountry
      } complaint staff: ${name} (${email}, ${phone})`,
    });

    const safe = created.toObject();
    delete safe.password;

    return NextResponse.json(
      {
        success: true,
        message: "Complaint employee registered successfully.",
        staff: { ...safe, _id: String(created._id) },
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to register complaint staff";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const adminCheck = await requireSuperAdmin(req);
  if (adminCheck.error) return adminCheck.error;

  try {
    await dbConnect();
    const body = await req.json();
    const id = typeof body.id === "string" ? body.id.trim() : "";

    if (!id) {
      return NextResponse.json({ success: false, error: "Staff ID is required." }, { status: 400 });
    }

    const staff = await ComplaintStaff.findById(id);
    if (!staff) {
      return NextResponse.json({ success: false, error: "Complaint staff not found." }, { status: 404 });
    }

    if (body.toggleStatus) {
      staff.isActive = !staff.isActive;
    } else {
      if (typeof body.name === "string" && body.name.trim()) {
        staff.name = body.name.trim();
      }
      if (typeof body.phone === "string") {
        if (body.phone.trim().length < 6) {
          return NextResponse.json(
            { success: false, error: "Valid mobile number is required." },
            { status: 400 }
          );
        }
        staff.phone = body.phone.trim();
      }
      if (typeof body.designation === "string" && body.designation.trim()) {
        staff.designation = body.designation.trim();
      }
      if (staff.teamType === "overseas") {
        if (typeof body.assignedCountry === "string" && body.assignedCountry.trim()) {
          staff.assignedCountry = body.assignedCountry.trim();
        }
        if (Array.isArray(body.permittedUniversities)) {
          const nextUnis = normalizeUniversities(body.permittedUniversities);
          if (nextUnis.length === 0) {
            return NextResponse.json(
              {
                success: false,
                error: "Select at least one permitted university for this employee.",
              },
              { status: 400 }
            );
          }
          staff.permittedUniversities = nextUnis;
        }
      }
      if (typeof body.password === "string" && body.password.trim()) {
        const cleanPass = body.password.trim();
        if (cleanPass.length < 6) {
          return NextResponse.json(
            { success: false, error: "New password must be at least 6 characters." },
            { status: 400 }
          );
        }
        staff.password = await bcrypt.hash(cleanPass, 10);
      }
    }

    await staff.save();

    await recordAuditLog({
      req,
      actorName: adminCheck.session.name,
      actorEmail: adminCheck.session.email,
      action: "updated",
      module: "complaint_staff",
      recordId: String(staff._id),
      description: `Updated complaint staff ${staff.name} (${staff.email})`,
    });

    const safe = staff.toObject();
    delete safe.password;

    return NextResponse.json({
      success: true,
      message: `Updated ${staff.name} successfully.`,
      staff: { ...safe, _id: String(staff._id) },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update complaint staff";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const adminCheck = await requireSuperAdmin(req);
  if (adminCheck.error) return adminCheck.error;

  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const id = (searchParams.get("id") || "").trim();
    if (!id) {
      return NextResponse.json({ success: false, error: "Staff ID is required." }, { status: 400 });
    }

    const deleted = await ComplaintStaff.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Complaint staff not found." }, { status: 404 });
    }

    await recordAuditLog({
      req,
      actorName: adminCheck.session.name,
      actorEmail: adminCheck.session.email,
      action: "deleted",
      module: "complaint_staff",
      recordId: id,
      description: `Removed complaint staff ${deleted.name} (${deleted.email})`,
    });

    return NextResponse.json({
      success: true,
      message: `Removed ${deleted.name} from Complaint Staff.`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete complaint staff";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
