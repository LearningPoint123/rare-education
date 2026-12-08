import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import FeeComponent, { DEFAULT_FEE_COMPONENTS } from "@/models/FeeComponent";
import { requireStaff, requireSuperAdmin } from "@/lib/guards/authGuard";
import { recordAuditLog } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const auth = await requireStaff(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    let components = await FeeComponent.find({}).sort({ sortOrder: 1, name: 1 }).lean();

    if (components.length === 0) {
      await FeeComponent.insertMany(DEFAULT_FEE_COMPONENTS);
      components = await FeeComponent.find({}).sort({ sortOrder: 1, name: 1 }).lean();
    }

    // Ensure "Manage Equal Fee" exists in master fee components
    if (!components.some((c) => c.name?.toLowerCase() === "manage equal fee")) {
      try {
        await FeeComponent.create({
          name: "Manage Equal Fee",
          code: "MANAGE_EQUAL_FEE",
          isCompulsory: false,
          defaultFrequency: "Annual",
          sortOrder: components.length + 1,
          isActive: true,
        });
        components = await FeeComponent.find({}).sort({ sortOrder: 1, name: 1 }).lean();
      } catch {
        // Ignore duplicate race condition
      }
    }

    return NextResponse.json({ success: true, components });
  } catch (err) {
    console.error("GET /api/portal/fee-components error:", err);
    return NextResponse.json({ success: false, error: "Failed to load fee components" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    const body = await req.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ success: false, error: "Component name is required" }, { status: 400 });
    }

    const code =
      String(body.code || "")
        .trim()
        .toUpperCase() ||
      name
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, "_")
        .replace(/^_|_$/g, "")
        .slice(0, 20);

    const created = await FeeComponent.create({
      name,
      code,
      description: String(body.description || "").trim(),
      isCompulsory: body.isCompulsory !== false,
      defaultFrequency: body.defaultFrequency || "Annual",
      defaultDueDay: String(body.defaultDueDay || ""),
      sortOrder: Number(body.sortOrder || 20),
      isActive: body.isActive !== false,
    });

    await recordAuditLog({
      req,
      actorName: auth.session.name,
      actorEmail: auth.session.email,
      action: "CREATE",
      module: "Fee Components",
      recordId: String(created._id),
      description: `Added fee component ${created.name} (${created.code})`,
    });

    return NextResponse.json({ success: true, component: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/portal/fee-components error:", err);
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Failed to create fee component" },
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
      return NextResponse.json({ success: false, error: "Component ID required" }, { status: 400 });
    }

    const updated = await FeeComponent.findByIdAndUpdate(id, updates, { new: true });
    if (!updated) {
      return NextResponse.json({ success: false, error: "Component not found" }, { status: 404 });
    }

    await recordAuditLog({
      req,
      actorName: auth.session.name,
      actorEmail: auth.session.email,
      action: "UPDATE",
      module: "Fee Components",
      recordId: String(updated._id),
      description: `Updated fee component ${updated.name}`,
    });

    return NextResponse.json({ success: true, component: updated });
  } catch (err) {
    console.error("PATCH /api/portal/fee-components error:", err);
    return NextResponse.json({ success: false, error: "Failed to update fee component" }, { status: 500 });
  }
}
