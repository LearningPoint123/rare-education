import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import CareerJob from "@/models/CareerJob";

export const DEFAULT_CAREER_JOBS = [
  {
    title: "Senior MBBS Abroad Academic Counsellor",
    department: "Admissions & Counselling",
    location: "Guwahati, Assam (On-Site / Hybrid)",
    employmentType: "Full-Time",
    experience: "1 – 5 Years",
    salaryRange: "₹25,000 – ₹50,000 / month + Incentives",
    summary:
      "Guide NEET-UG aspirants and parents through MBBS admission pathways across Uzbekistan, Mongolia, and the Philippines with ethical, transparent counselling.",
    responsibilities: [
      "Conduct 1-on-1 phone, video, and in-office counselling sessions for students & parents",
      "Explain NMC FMGL guidelines, fee schedules, and university comparisons clearly",
      "Manage student leads in Rare Education CRM and coordinate document collection",
    ],
    requirements: [
      "Graduate in any discipline (Healthcare / Education counselling experience preferred)",
      "Strong communication skills in English and Hindi (Assamese/regional languages a plus)",
      "Student-first mindset with high integrity and attention to detail",
    ],
    isActive: true,
    displayOrder: 1,
  },
  {
    title: "Documentation, Visa & MEA Apostille Executive",
    department: "Operations & Visa Desk",
    location: "Guwahati / New Delhi",
    employmentType: "Full-Time",
    experience: "1 – 3 Years",
    salaryRange: "₹22,000 – ₹38,000 / month",
    summary:
      "Coordinate official university admission letters, Ministry visa invitations, MEA apostille legalization, and embassy student visa filings.",
    responsibilities: [
      "Verify student passports, marksheets, NEET scorecards, and medical fitness certificates",
      "Track invitation letters and embassy visa timelines with zero delays",
      "Coordinate pre-departure travel tickets and group onboarding checklists",
    ],
    requirements: [
      "Experience in overseas education documentation or visa processing",
      "High accuracy in handling passports and official government paperwork",
    ],
    isActive: true,
    displayOrder: 2,
  },
  {
    title: "On-Campus Student Welfare Coordinator",
    department: "International Student Support",
    location: "Uzbekistan / Mongolia",
    employmentType: "Full-Time",
    experience: "1 – 4 Years",
    salaryRange: "Competitive Package + Accommodation",
    summary:
      "Act as the trusted local guardian for Indian medical students abroad — overseeing hostel check-in, Indian mess quality, residence registration, and parent updates.",
    responsibilities: [
      "Welcome incoming student batches at the airport and complete university enrollment",
      "Supervise hostel safety, heating, and Indian mess food standards",
      "Assist students with local medical insurance, SIM cards, and bank accounts",
    ],
    requirements: [
      "Valid passport and willingness to relocate to university cities abroad",
      "Empathetic leadership skills and strong crisis-handling ability",
    ],
    isActive: true,
    displayOrder: 3,
  },
];

export async function GET() {
  try {
    await dbConnect();
    let jobs = await CareerJob.find({}).sort({ displayOrder: 1, createdAt: -1 }).lean();
    if (!jobs || jobs.length === 0) {
      await CareerJob.insertMany(DEFAULT_CAREER_JOBS);
      jobs = await CareerJob.find({}).sort({ displayOrder: 1, createdAt: -1 }).lean();
    }
    return NextResponse.json({ success: true, jobs });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();
    const created = await CareerJob.create(body);
    revalidateTag("career-page", "max");
    revalidatePath("/career");
    return NextResponse.json({ success: true, job: created }, { status: 201 });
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
    const updated = await CareerJob.findByIdAndUpdate(_id, updateData, { new: true });
    revalidateTag("career-page", "max");
    revalidatePath("/career");
    return NextResponse.json({ success: true, job: updated });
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
    await CareerJob.findByIdAndDelete(id);
    revalidateTag("career-page", "max");
    revalidatePath("/career");
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
