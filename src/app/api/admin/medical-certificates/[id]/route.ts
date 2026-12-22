import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import MedicalCertificate from "@/models/MedicalCertificate";
import { requireStaff } from "@/lib/guards/authGuard";
import { hasPermission } from "@/lib/permissions";

function canUseMedicalCertificates(role: string, permissions: string[], isSuperAdmin: boolean) {
  return isSuperAdmin || hasPermission(role, permissions, "medical_certificates");
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaff(req);
  if (auth.error) return auth.error;
  if (!canUseMedicalCertificates(auth.session.role, auth.session.permissions, auth.session.isSuperAdmin)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }

  try {
    await dbConnect();
    const { id } = await context.params;
    const record = await MedicalCertificate.findById(id).lean();
    if (!record) {
      return NextResponse.json({ success: false, error: "Record not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: record });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to load record",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaff(req);
  if (auth.error) return auth.error;
  if (!canUseMedicalCertificates(auth.session.role, auth.session.permissions, auth.session.isSuperAdmin)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }

  try {
    await dbConnect();
    const { id } = await context.params;
    const deleted = await MedicalCertificate.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Record not found" }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      message: "Medical certificate record deleted",
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to delete record",
      },
      { status: 500 }
    );
  }
}
