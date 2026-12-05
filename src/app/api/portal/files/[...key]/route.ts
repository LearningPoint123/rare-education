import { NextRequest, NextResponse } from "next/server";
import { getStaffSession, requireStudent } from "@/lib/guards/authGuard";
import { readPrivateFile } from "@/lib/storage/privateStorage";
import dbConnect from "@/lib/dbConnect";
import UniversityFeeRequest from "@/models/UniversityFeeRequest";
import StudentPortalAccount from "@/models/StudentPortalAccount";

/**
 * GET /api/portal/files/[...key]
 * Streams private files (university receipts, student documents) ONLY to authorized users.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ key: string[] }> }
) {
  try {
    const { key } = await params;
    const storageKey = (key || []).join("/");
    if (!storageKey) {
      return NextResponse.json({ error: "Missing file key" }, { status: 400 });
    }

    // 1. Check if Staff (Super Admin / Employee)
    const staff = await getStaffSession(req);
    let authorized = Boolean(staff);

    // 2. Otherwise verify Student owns the request referencing this file
    if (!authorized) {
      const studentAuth = await requireStudent(req);
      if (studentAuth.error) {
        return NextResponse.json({ error: "Unauthorized file access" }, { status: 401 });
      }
      await dbConnect();
      const [ownsReceipt, ownsDoc] = await Promise.all([
        UniversityFeeRequest.exists({
          studentId: studentAuth.session.studentObjectId,
          proofStorageKey: storageKey,
        }),
        StudentPortalAccount.exists({
          _id: studentAuth.session.studentObjectId,
          "documents.storageKey": storageKey,
        }),
      ]);
      if (!ownsReceipt && !ownsDoc) {
        return NextResponse.json(
          { error: "Forbidden. You can only access your own documents." },
          { status: 403 }
        );
      }
      authorized = true;
    }

    const { buffer, fileName, mimeType } = await readPrivateFile(storageKey);

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": mimeType,
        "Content-Disposition": `inline; filename="${fileName}"`,
        "Cache-Control": "private, no-store, max-age=0",
      },
    });
  } catch (err) {
    console.error("GET /api/portal/files error:", err);
    return NextResponse.json({ error: "File not found or inaccessible" }, { status: 404 });
  }
}
