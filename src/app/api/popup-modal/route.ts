import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import PopupModal from "@/models/PopupModal";

export async function GET() {
  try {
    await dbConnect();
    let popup = await PopupModal.findOne();

    if (!popup) {
      popup = await PopupModal.create({
        isActive: true,
        title: "Admission Enquiry",
        subtitle: "Fill in your details and we'll get back to you",
        bannerBadge: "Rare Education",
        bannerHeading: "MBBS Admission Experts",
        bannerText:
          "Empowering medical aspirants with structured & transparent admission guidance in India and abroad.",
        bannerImageUrl:
          "https://images.unsplash.com/photo-1594824813665-983050965e6d?q=80&w=800&auto=format&fit=crop",
        buttonText: "Submit Enquiry",
        targetAudience: "All",
        delaySeconds: 3,
        showOncePerSession: true,
        fieldsConfig: {
          showCountrySelect: true,
          showInquiryType: true,
          showCity: true,
        },
      });
    }

    return NextResponse.json({
      success: true,
      popup,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch popup configuration" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const body = await request.json();

    const updated = await PopupModal.findOneAndUpdate(
      {},
      {
        $set: {
          isActive: typeof body.isActive === "boolean" ? body.isActive : true,
          title: body.title || "Admission Enquiry",
          subtitle: body.subtitle || "Fill in your details and we'll get back to you",
          bannerBadge: body.bannerBadge || "Rare Education",
          bannerHeading: body.bannerHeading || "MBBS Admission Experts",
          bannerText: body.bannerText || "",
          bannerImageUrl: body.bannerImageUrl || "",
          buttonText: body.buttonText || "Submit Enquiry",
          targetAudience: body.targetAudience || "All",
          delaySeconds: Number(body.delaySeconds) >= 0 ? Number(body.delaySeconds) : 3,
          showOncePerSession:
            typeof body.showOncePerSession === "boolean" ? body.showOncePerSession : true,
          fieldsConfig: body.fieldsConfig || {
            showCountrySelect: true,
            showInquiryType: true,
            showCity: true,
          },
        },
      },
      { upsert: true, new: true }
    );

    try {
      revalidatePath("/");
    } catch {
      // ignore
    }

    return NextResponse.json({
      success: true,
      message: "Popup settings updated successfully",
      popup: updated,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update popup configuration" },
      { status: 500 }
    );
  }
}
