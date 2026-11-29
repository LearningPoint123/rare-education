import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import GeneratedLetter from "@/models/GeneratedLetter";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;

    const letter = await GeneratedLetter.findById(id).lean();
    if (!letter) {
      return NextResponse.json(
        { success: false, error: "Document not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        ...(letter as any),
        _id: (letter as any)._id.toString(),
      },
    });
  } catch (error: any) {
    console.error("GET /api/admin/letters/[id] error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch document" },
      { status: 500 }
    );
  }
}
