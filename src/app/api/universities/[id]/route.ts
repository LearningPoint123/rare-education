import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import University from "@/models/University";
import { revalidateDestinationContent } from "@/lib/revalidateDestinations";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;
    const university = await University.findById(id);

    if (!university) {
      return NextResponse.json(
        { error: "University not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, university });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch university",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;
    const body = await request.json();

    const updated = await University.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return NextResponse.json(
        { error: "University not found" },
        { status: 404 }
      );
    }

    revalidateDestinationContent(updated.countrySlug);

    return NextResponse.json({
      success: true,
      message: "University updated successfully",
      university: updated,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to update university",
      },
      { status: 500 }
    );
  }
}

export const PUT = PATCH;

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;

    const deleted = await University.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "University not found" },
        { status: 404 }
      );
    }

    revalidateDestinationContent(deleted.countrySlug);

    return NextResponse.json({
      success: true,
      message: "University deleted successfully",
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to delete university",
      },
      { status: 500 }
    );
  }
}
