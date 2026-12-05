import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import AcademicSession from "@/models/AcademicSession";
import { requireStaff, requireSuperAdmin } from "@/lib/guards/authGuard";
import { recordAuditLog } from "@/lib/audit";

const DEFAULT_SESSIONS = [
  {
    sessionName: "2026-2027",
    admissionYear: "2026",
    intake: "September",
    startDate: "2026-09-01",
    endDate: "2027-06-30",
    admissionStatus: "Active" as const,
    isActive: true,
  },
  {
    sessionName: "2027-2028",
    admissionYear: "2027",
    intake: "September",
    startDate: "2027-09-01",
    endDate: "2028-06-30",
    admissionStatus: "Upcoming" as const,
    isActive: true,
  },
];

export async function GET(req: NextRequest) {
  const auth = await requireStaff(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    let sessions = await AcademicSession.find({}).sort({ admissionYear: -1, createdAt: -1 }).lean();

    if (sessions.length === 0) {
      await AcademicSession.insertMany(DEFAULT_SESSIONS);
      sessions = await AcademicSession.find({}).sort({ admissionYear: -1, createdAt: -1 }).lean();
    }

    return NextResponse.json({ success: true, sessions });
  } catch (err) {
    console.error("GET /api/portal/sessions error:", err);
    return NextResponse.json({ success: false, error: "Failed to fetch sessions" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    const body = await req.json();
    const sessionName = String(body.sessionName || "").trim();
    const admissionYear = String(body.admissionYear || sessionName.slice(0, 4) || "").trim();

    if (!sessionName || !admissionYear) {
      return NextResponse.json(
        { success: false, error: "Session Name and Admission Year are required." },
        { status: 400 }
      );
    }

    const created = await AcademicSession.create({
      sessionName,
      admissionYear,
      intake: String(body.intake || "September").trim(),
      startDate: String(body.startDate || ""),
      endDate: String(body.endDate || ""),
      countryName: String(body.countryName || "").trim(),
      universityName: String(body.universityName || "").trim(),
      courseName: String(body.courseName || "").trim(),
      admissionStatus: body.admissionStatus || "Active",
      isActive: body.isActive !== false,
    });

    await recordAuditLog({
      req,
      actorName: auth.session.name,
      actorEmail: auth.session.email,
      action: "CREATE",
      module: "Academic Sessions",
      recordId: String(created._id),
      description: `Created academic session ${sessionName} (${created.intake})`,
    });

    return NextResponse.json({ success: true, session: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/portal/sessions error:", err);
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Failed to create session" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json({ success: false, error: "Session ID required" }, { status: 400 });
    }

    const updated = await AcademicSession.findByIdAndUpdate(id, updates, { new: true });
    if (!updated) {
      return NextResponse.json({ success: false, error: "Session not found" }, { status: 404 });
    }

    await recordAuditLog({
      req,
      actorName: auth.session.name,
      actorEmail: auth.session.email,
      action: "UPDATE",
      module: "Academic Sessions",
      recordId: String(updated._id),
      description: `Updated academic session ${updated.sessionName}`,
    });

    return NextResponse.json({ success: true, session: updated });
  } catch (err) {
    console.error("PATCH /api/portal/sessions error:", err);
    return NextResponse.json({ success: false, error: "Failed to update session" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "Session ID required" }, { status: 400 });
    }

    const deleted = await AcademicSession.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Session not found" }, { status: 404 });
    }

    await recordAuditLog({
      req,
      actorName: auth.session.name,
      actorEmail: auth.session.email,
      action: "DELETE",
      module: "Academic Sessions",
      recordId: id,
      description: `Deleted academic session ${deleted.sessionName}`,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/portal/sessions error:", err);
    return NextResponse.json({ success: false, error: "Failed to delete session" }, { status: 500 });
  }
}
