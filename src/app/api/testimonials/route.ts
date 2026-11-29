import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import HomeSection, { IHomeSectionItem } from "@/models/HomeSection";

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const key = searchParams.get("sectionKey");

    if (key) {
      const section = await HomeSection.findOne({ sectionKey: key }).lean();
      return NextResponse.json({ success: true, section });
    }

    const [studentSection, agentSection] = await Promise.all([
      HomeSection.findOne({ sectionKey: "student_testimonials" }).lean(),
      HomeSection.findOne({ sectionKey: "agent_testimonials" }).lean(),
    ]);

    return NextResponse.json({
      success: true,
      student_testimonials: studentSection || {
        sectionKey: "student_testimonials",
        sectionTitle: "Student and Parent Testimonials",
        linkText: "Watch all video testimonials",
        linkHref: "#testimonials",
        items: [],
        isActive: true,
      },
      agent_testimonials: agentSection || {
        sectionKey: "agent_testimonials",
        sectionTitle: "What Our Education Partners & Agents Say",
        linkText: "Partner with Rare Education",
        linkHref: "#agent-testimonials",
        items: [],
        isActive: true,
      },
    });
  } catch (error: any) {
    console.error("GET /api/testimonials error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to fetch testimonials" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();
    const { sectionKey = "student_testimonials", item } = body;

    if (!item) {
      return NextResponse.json(
        { success: false, error: "Testimonial item data is required" },
        { status: 400 }
      );
    }

    let section = await HomeSection.findOne({ sectionKey });
    if (!section) {
      const defaultTitle =
        sectionKey === "agent_testimonials"
          ? "What Our Education Partners & Agents Say"
          : "Student and Parent Testimonials";
      const defaultHref =
        sectionKey === "agent_testimonials" ? "#agent-testimonials" : "#testimonials";

      section = new HomeSection({
        sectionKey,
        sectionTitle: defaultTitle,
        linkHref: defaultHref,
        items: [],
        order: sectionKey === "agent_testimonials" ? 9 : 8,
        isActive: true,
      });
    }

    // Set order to end of list if not provided
    if (typeof item.order !== "number") {
      item.order = (section.items?.length || 0) + 1;
    }

    section.items.push(item);
    await section.save();

    revalidatePath("/");
    revalidatePath("/admin/testimonials");

    const addedItem = section.items[section.items.length - 1];
    return NextResponse.json({ success: true, item: addedItem, section });
  } catch (error: any) {
    console.error("POST /api/testimonials error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to add testimonial" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();
    const {
      sectionKey = "student_testimonials",
      itemId,
      item,
      items,
      sectionTitle,
      linkText,
      linkHref,
      isActive,
    } = body;

    const section = await HomeSection.findOne({ sectionKey });
    if (!section) {
      return NextResponse.json(
        { success: false, error: `Section ${sectionKey} not found` },
        { status: 404 }
      );
    }

    // 1. Bulk replace items / reorder
    if (Array.isArray(items)) {
      section.items = items;
      if (typeof sectionTitle === "string") section.sectionTitle = sectionTitle;
      if (typeof linkText === "string") section.linkText = linkText;
      if (typeof linkHref === "string") section.linkHref = linkHref;
      if (typeof isActive === "boolean") section.isActive = isActive;

      await section.save();
      revalidatePath("/");
      revalidatePath("/admin/testimonials");
      return NextResponse.json({ success: true, section });
    }

    // 2. Single item update
    if (itemId && item) {
      const existing = (section.items as any).id(itemId);
      if (!existing) {
        return NextResponse.json(
          { success: false, error: "Testimonial item not found" },
          { status: 404 }
        );
      }

      Object.assign(existing, item);
      await section.save();

      revalidatePath("/");
      revalidatePath("/admin/testimonials");
      return NextResponse.json({ success: true, item: existing, section });
    }

    // 3. Section metadata update
    if (typeof sectionTitle === "string") section.sectionTitle = sectionTitle;
    if (typeof linkText === "string") section.linkText = linkText;
    if (typeof linkHref === "string") section.linkHref = linkHref;
    if (typeof isActive === "boolean") section.isActive = isActive;

    await section.save();
    revalidatePath("/");
    revalidatePath("/admin/testimonials");

    return NextResponse.json({ success: true, section });
  } catch (error: any) {
    console.error("PUT /api/testimonials error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to update testimonial" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const sectionKey = searchParams.get("sectionKey") || "student_testimonials";
    const itemId = searchParams.get("itemId");

    if (!itemId) {
      return NextResponse.json(
        { success: false, error: "itemId parameter is required" },
        { status: 400 }
      );
    }

    const section = await HomeSection.findOne({ sectionKey });
    if (!section) {
      return NextResponse.json(
        { success: false, error: `Section ${sectionKey} not found` },
        { status: 404 }
      );
    }

    const targetItem = (section.items as any).id(itemId);
    if (!targetItem) {
      return NextResponse.json(
        { success: false, error: "Testimonial item not found" },
        { status: 404 }
      );
    }

    targetItem.deleteOne();
    await section.save();

    revalidatePath("/");
    revalidatePath("/admin/testimonials");

    return NextResponse.json({ success: true, message: "Testimonial removed successfully" });
  } catch (error: any) {
    console.error("DELETE /api/testimonials error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to delete testimonial" },
      { status: 500 }
    );
  }
}
