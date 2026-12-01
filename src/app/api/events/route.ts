import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import Event from "@/models/Event";

export const DEFAULT_EVENTS = [
  {
    title: "MBBS Abroad Direct Admission Fair 2026–27 (Guwahati)",
    category: "Admission Seminar",
    date: "14 December 2026",
    time: "10:30 AM – 5:00 PM IST",
    location: "Khanapara, Guwahati, Assam",
    mode: "In-Person",
    countryFocus: "Uzbekistan, Mongolia & Philippines",
    description:
      "Meet official representatives and senior medical counsellors for on-the-spot eligibility checks, written 6-year fee sheets, and direct seat booking across our 8 partner universities.",
    imageUrl: "/images/about-rare-education.webp",
    registrationLink: "/contact",
    status: "Upcoming",
    isActive: true,
    displayOrder: 1,
  },
  {
    title: "Live Webinar: NMC FMGL Regulations & NExT Preparation Roadmap",
    category: "Online Webinar",
    date: "20 December 2026",
    time: "6:00 PM – 7:30 PM IST",
    location: "Zoom Live Session (All India)",
    mode: "Online Webinar",
    countryFocus: "Uzbekistan, Mongolia & Philippines",
    description:
      "Doctor-led interactive session with Dr. Rekib Uddin explaining NMC 2021 Gazette rules, 54+12 month clinical internship verification, and Year-1 NExT preparation strategies.",
    imageUrl: "/images/mbbs-abroad-consultancy-in-india-best.webp",
    registrationLink: "/contact",
    status: "Upcoming",
    isActive: true,
    displayOrder: 2,
  },
  {
    title: "Samarkand & Tashkent State Medical University Direct Spot Counselling",
    category: "University Visit",
    date: "28 December 2026",
    time: "11:00 AM – 4:00 PM IST",
    location: "Rare Education Counselling Center & Online",
    mode: "Hybrid",
    countryFocus: "Uzbekistan",
    description:
      "Dedicated guidance for Samarkand State Medical University, Tashkent State Medical University, Bukhara State University, Andijan State Medical Institute, and KSMU Tashkent.",
    imageUrl: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=1000&auto=format&fit=crop",
    registrationLink: "/contact",
    status: "Upcoming",
    isActive: true,
    displayOrder: 3,
  },
  {
    title: "Pre-Departure Orientation & Indian Student Batch Send-Off 2026",
    category: "Pre-Departure",
    date: "18 October 2026",
    time: "10:00 AM – 3:00 PM IST",
    location: "New Delhi International Departure Briefing",
    mode: "In-Person",
    countryFocus: "Uzbekistan, Mongolia & Philippines",
    description:
      "Complete orientation for departing MBBS students and parents covering forex, winter essentials, hostel check-in, Indian mess onboarding, and airport group escort.",
    imageUrl: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1000&auto=format&fit=crop",
    registrationLink: "/contact",
    status: "Completed",
    isActive: true,
    displayOrder: 4,
  },
];

export async function GET() {
  try {
    await dbConnect();
    let events = await Event.find({}).sort({ displayOrder: 1, createdAt: -1 }).lean();
    if (!events || events.length === 0) {
      await Event.insertMany(DEFAULT_EVENTS);
      events = await Event.find({}).sort({ displayOrder: 1, createdAt: -1 }).lean();
    }
    return NextResponse.json({ success: true, events });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();
    const created = await Event.create(body);
    revalidateTag("events-page", "max");
    revalidatePath("/events");
    return NextResponse.json({ success: true, event: created }, { status: 201 });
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
    const updated = await Event.findByIdAndUpdate(_id, updateData, { new: true });
    revalidateTag("events-page", "max");
    revalidatePath("/events");
    return NextResponse.json({ success: true, event: updated });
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
    await Event.findByIdAndDelete(id);
    revalidateTag("events-page", "max");
    revalidatePath("/events");
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
