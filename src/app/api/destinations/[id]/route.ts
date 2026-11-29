import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import CountryDestination from "@/models/CountryDestination";
import ActivityLog from "@/models/ActivityLog";
import { revalidateDestinationContent } from "@/lib/revalidateDestinations";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const destination = await CountryDestination.findById(id);
    if (!destination) {
      return NextResponse.json({ success: false, error: "Destination not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, destination });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await request.json();

    const destination = await CountryDestination.findById(id);
    if (!destination) {
      return NextResponse.json({ success: false, error: "Destination not found" }, { status: 404 });
    }

    if (body.toggleActive) {
      destination.isActive = !destination.isActive;
    } else {
      if (body.country) destination.country = body.country;
      if (body.flag) destination.flag = body.flag;
      if (body.slug) destination.slug = body.slug.replace(/^\//, "");
      if (body.tag) destination.tag = body.tag;
      if (body.startingFee) destination.startingFee = body.startingFee;
      if (body.duration) destination.duration = body.duration;
      if (body.medium) destination.medium = body.medium;
      if (body.recognition) destination.recognition = body.recognition;
      if (body.metaTitle !== undefined) destination.metaTitle = body.metaTitle;
      if (body.metaDescription !== undefined) destination.metaDescription = body.metaDescription;
      if (body.heroHeading !== undefined) destination.heroHeading = body.heroHeading;
      if (body.heroSubheading !== undefined) destination.heroSubheading = body.heroSubheading;
      if (body.heroHighlight !== undefined) destination.heroHighlight = body.heroHighlight;
      if (body.heroBgImage !== undefined) destination.heroBgImage = body.heroBgImage;
      if (body.displayOrder !== undefined) destination.displayOrder = Number(body.displayOrder);
      if (body.isActive !== undefined) destination.isActive = Boolean(body.isActive);
    }

    await destination.save();

    revalidateDestinationContent(destination.slug);

    try {
      await ActivityLog.create({
        user_name: "Super Admin",
        action: "updated",
        module: "destinations",
        record_id: destination._id.toString(),
        description: `Updated abroad destination page for ${destination.country} (/${destination.slug})`,
      });
    } catch {}

    return NextResponse.json({ success: true, destination });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const destination = await CountryDestination.findByIdAndDelete(id);
    if (!destination) {
      return NextResponse.json({ success: false, error: "Destination not found" }, { status: 404 });
    }
    revalidateDestinationContent(destination.slug);
    return NextResponse.json({ success: true, message: "Destination deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
