import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import GalleryItem from "@/models/GalleryItem";

export const DEFAULT_GALLERY_ITEMS = [
  {
    title: "Rare Education Counselling & Orientation Desk",
    category: "Counselling & Events",
    country: "India",
    caption: "1-on-1 MBBS abroad counselling and document verification with students & parents.",
    imageUrl: "/images/about-rare-education.webp",
    isActive: true,
    displayOrder: 1,
  },
  {
    title: "Indian Medical Students Batch Abroad",
    category: "Campus Life",
    country: "Uzbekistan",
    caption: "Indian MBBS scholars thriving in English-medium medical faculties across Uzbekistan.",
    imageUrl: "/images/mbbs-abroad-consultancy-in-india-best.webp",
    isActive: true,
    displayOrder: 2,
  },
  {
    title: "Clinical Hospital & Simulation Lab Training",
    category: "Clinical Training",
    country: "Uzbekistan",
    caption: "Hands-on clinical rounds and modern simulation labs at affiliated state teaching hospitals.",
    imageUrl: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=1000&auto=format&fit=crop",
    isActive: true,
    displayOrder: 3,
  },
  {
    title: "Mongolia Medical University Campus",
    category: "Campus Life",
    country: "Mongolia",
    caption: "Modern heated university campuses in Ulaanbaatar for Mongolian National & Ikh Zasag students.",
    imageUrl: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1000&auto=format&fit=crop",
    isActive: true,
    displayOrder: 4,
  },
  {
    title: "Indian Hostels & Homely Mess Dining",
    category: "Hostels & Mess",
    country: "Uzbekistan",
    caption: "Hygienic North & South Indian meals prepared daily inside separate student hostel campuses.",
    imageUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1000&auto=format&fit=crop",
    isActive: true,
    displayOrder: 5,
  },
  {
    title: "Philippines English-Medium Medical Clerkship",
    category: "Clinical Training",
    country: "Philippines",
    caption: "English-speaking clinical rotations and US-patterned MD learning at AMA School of Medicine.",
    imageUrl: "https://images.unsplash.com/photo-1551076805-e1869033e561?q=80&w=1000&auto=format&fit=crop",
    isActive: true,
    displayOrder: 6,
  },
];

export async function GET() {
  try {
    await dbConnect();
    let items = await GalleryItem.find({}).sort({ displayOrder: 1, createdAt: -1 }).lean();
    if (!items || items.length === 0) {
      await GalleryItem.insertMany(DEFAULT_GALLERY_ITEMS);
      items = await GalleryItem.find({}).sort({ displayOrder: 1, createdAt: -1 }).lean();
    }
    return NextResponse.json({ success: true, items });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();
    const created = await GalleryItem.create(body);
    revalidateTag("gallery-page", "max");
    revalidatePath("/gallery");
    return NextResponse.json({ success: true, item: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();
    const { _id, ...updateData } = body;
    if (!_id) {
      return NextResponse.json({ success: false, error: "_id is required" }, { status: 400 });
    }
    const updated = await GalleryItem.findByIdAndUpdate(_id, updateData, { new: true });
    revalidateTag("gallery-page", "max");
    revalidatePath("/gallery");
    return NextResponse.json({ success: true, item: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "id is required" }, { status: 400 });
    }
    await GalleryItem.findByIdAndDelete(id);
    revalidateTag("gallery-page", "max");
    revalidatePath("/gallery");
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
