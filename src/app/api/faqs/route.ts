import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import Faq from "@/models/Faq";

export const DEFAULT_FAQS = [
  {
    question: "Is an MBBS degree from your partner universities valid for practicing medicine in India?",
    answer:
      "Yes, absolutely. All universities contracted by Rare Education (such as Samarkand State Medical University, Andijan State Medical Institute, and Tashkent State Medical University) strictly adhere to the National Medical Commission (NMC) Foreign Medical Graduate Licentiate (FMGL) Regulations 2021. The course duration is 54+ months in 100% English medium, followed by a mandatory 12-month clinical internship. Upon graduation, students are fully eligible to appear for the NExT (National Exit Test) / FMGE licensing exam to practice across India.",
    category: "NMC & Eligibility",
    order: 1,
    isActive: true,
    isFeatured: true,
  },
  {
    question: "What is an Official University Contractor, and why is it safer than ordinary admission agents?",
    answer:
      "Rare Education holds direct legal contracts signed directly with foreign ministry rectorates and state medical universities. Unlike local sub-agents or commission brokers, we control hostel allotments, food quality in Indian mess kitchens, and student welfare on the ground. Most importantly, there are zero middleman commissions, and all tuition fees are deposited directly into the university's official state bank accounts.",
    category: "Admissions & Process",
    order: 2,
    isActive: true,
    isFeatured: true,
  },
  {
    question: "What are the minimum eligibility criteria for Indian students (NEET & 12th PCB)?",
    answer:
      "To be eligible for MBBS admissions abroad: (1) The student must have qualified the NEET-UG exam in the current year or within the last 2 preceding years. (2) Minimum 50% aggregate in Physics, Chemistry, and Biology (PCB) in 10+2 for General category (40% for SC/ST/OBC). (3) The student must be at least 17 years of age by December 31st of the admission year.",
    category: "NMC & Eligibility",
    order: 3,
    isActive: true,
    isFeatured: true,
  },
  {
    question: "How and where do we pay the university tuition fees? Are there hidden charges?",
    answer:
      "We follow 100% transparent billing. All university tuition fees and official government hostel charges are paid directly by the student or parent into the university's official foreign bank account via international wire transfer (Swift / TT) or upon physical campus registration. Rare Education does not accept tuition cash. You receive official university-stamped fee receipts for every payment.",
    category: "Fees & Finance",
    order: 4,
    isActive: true,
    isFeatured: true,
  },
  {
    question: "What are the hostel facilities and is authentic Indian food (veg & non-veg) available?",
    answer:
      "Rare Education manages dedicated student hostel wings with 24/7 CCTV surveillance, biometric security, high-speed Wi-Fi, central heating, and strictly separate floors or buildings for female students. Our in-house Indian mess operates with native Indian chefs providing 3 hygienic meals daily — including fresh rotis, rice, dal, seasonal sabzis, paneer, and certified halal non-veg dishes.",
    category: "Hostel & Indian Mess",
    order: 5,
    isActive: true,
    isFeatured: true,
  },
  {
    question: "Does Rare Education provide FMGE / NExT coaching during the 6 years of MBBS?",
    answer:
      "Yes. Rare Education organizes integrated NExT & USMLE coaching modules starting from the 1st academic year. Top Indian doctors, clinical faculty, and subject specialists conduct regular interactive masterclasses, mock exams, and clinical case discussions to ensure our students pass their licensing exams on their very first attempt.",
    category: "Clinical & Academics",
    order: 6,
    isActive: true,
    isFeatured: true,
  },
  {
    question: "What documents are required to secure an official university invitation letter?",
    answer:
      "To issue an official admission letter, we require: (1) 10th and 12th marksheet copies, (2) NEET-UG scorecard copy, (3) Scanned copy of valid passport (front and back pages), (4) 6 passport-size photographs on white background, and (5) Basic medical fitness certificate. Our legal team handles translation, MEA apostille, and embassy visa stamping end-to-end.",
    category: "Visa & Documentation",
    order: 7,
    isActive: true,
    isFeatured: false,
  },
  {
    question: "Who will receive and guide the student when they land in a foreign country?",
    answer:
      "Students travel in official Rare Education group departures accompanied by our senior staff from Delhi / Mumbai / Kolkata. Upon arrival at the international airport (e.g. Tashkent International Airport), our on-ground Uzbek reception team escorts the students in private AC buses directly to their pre-allocated hostel rooms. Our full-time local coordinators assist with local SIM cards, foreign exchange, health checkups, and university orientation.",
    category: "Travel & On-Ground Support",
    order: 8,
    isActive: true,
    isFeatured: false,
  },
];

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const activeOnly = searchParams.get("activeOnly") === "true";
    const search = searchParams.get("search");

    // Check if FAQs exist, if not, auto-seed defaults
    const count = await Faq.countDocuments();
    if (count === 0) {
      await Faq.insertMany(DEFAULT_FAQS);
    }

    const query: any = {};
    if (activeOnly) {
      query.isActive = true;
    }
    if (category && category !== "All") {
      query.category = category;
    }
    if (search && search.trim()) {
      query.$or = [
        { question: { $regex: search.trim(), $options: "i" } },
        { answer: { $regex: search.trim(), $options: "i" } },
      ];
    }

    const faqs = await Faq.find(query).sort({ order: 1, createdAt: 1 }).lean();

    // Distinct categories for quick filtering in admin & frontend
    const categories = await Faq.distinct("category");

    return NextResponse.json({
      success: true,
      faqs,
      categories: categories.filter(Boolean),
      total: faqs.length,
    });
  } catch (error: any) {
    console.error("GET /api/faqs error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to fetch FAQs" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    const { question, answer, category = "General Admissions", order = 0, isActive = true, isFeatured = false } = body;

    if (!question || !question.trim()) {
      return NextResponse.json(
        { success: false, error: "Question is required" },
        { status: 400 }
      );
    }
    if (!answer || !answer.trim()) {
      return NextResponse.json(
        { success: false, error: "Answer is required" },
        { status: 400 }
      );
    }

    const newFaq = await Faq.create({
      question: question.trim(),
      answer: answer.trim(),
      category: category.trim(),
      order: Number(order) || 0,
      isActive: Boolean(isActive),
      isFeatured: Boolean(isFeatured),
    });

    try {
      revalidatePath("/");
      revalidateTag("faqs", "page");
    } catch {
      // Ignore in non-static contexts
    }

    return NextResponse.json({
      success: true,
      faq: newFaq,
      message: "FAQ created successfully",
    });
  } catch (error: any) {
    console.error("POST /api/faqs error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to create FAQ" },
      { status: 500 }
    );
  }
}
