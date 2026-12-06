import { NextRequest, NextResponse } from "next/server";
import { requireStudent } from "@/lib/guards/authGuard";
import { savePrivateFile } from "@/lib/storage/privateStorage";

/**
 * POST /api/student/documents/upload
 * Allows a logged-in student to upload their personal/educational/medical/financial documents
 * into secure private storage (storage/private/student-documents/).
 */
export async function POST(req: NextRequest) {
  const auth = await requireStudent(req);
  if (auth.error) return auth.error;

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file || file.size === 0) {
      return NextResponse.json(
        { success: false, error: "Please select a valid PDF or image file." },
        { status: 400 }
      );
    }

    const saved = await savePrivateFile(file, "student-documents");
    return NextResponse.json({
      success: true,
      storageKey: saved.storageKey,
      fileName: saved.originalFileName,
      mimeType: saved.mimeType,
      sizeBytes: saved.sizeBytes,
    });
  } catch (err) {
    console.error("POST /api/student/documents/upload error:", err);
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Document upload failed",
      },
      { status: 400 }
    );
  }
}
