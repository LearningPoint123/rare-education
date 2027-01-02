import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import StudentLead, { IStudentLead } from "@/models/StudentLead";
import InAppNotification from "@/models/InAppNotification";
import University from "@/models/University";
import CountryDestination from "@/models/CountryDestination";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import User from "@/models/User";
import ComplaintStaff from "@/models/ComplaintStaff";
import BlogPost from "@/models/BlogPost";
import StudentComplaint from "@/models/StudentComplaint";
import GeneratedLetter from "@/models/GeneratedLetter";
import Invoice from "@/models/Invoice";
import { sendLeadAutoReplyAndAdminAlert } from "@/lib/email/leadAutoReplyMailer";

const SEED_LEADS = [
  {
    fullName: "Rahul Sharma",
    phone: "+91 98112 34567",
    email: "rahul.sharma@gmail.com",
    state: "Uttar Pradesh",
    city: "Lucknow",
    neetScore: 412,
    pcbPercentage: 82,
    targetCountry: "Uzbekistan",
    targetUniversity: "Samarkand State Medical University",
    intakeYear: "2026-2027",
    stage: "Visa Issued",
    counselor: "Dr. Rajesh Sharma",
    passportStatus: "Available",
    budget: "₹18 - ₹22 Lakhs",
    notes: "Apostille documents verified. Student visa issued by Uzbek Embassy in Delhi. Flight booking assistance in progress.",
  },
  {
    fullName: "Priya Patel",
    phone: "+91 94280 12890",
    email: "priya.patel.med@gmail.com",
    state: "Gujarat",
    city: "Ahmedabad",
    neetScore: 488,
    pcbPercentage: 88,
    targetCountry: "Russia",
    targetUniversity: "Bashkir State Medical University",
    intakeYear: "2026-2027",
    stage: "Admission Letter",
    counselor: "Meenakshi Verma",
    passportStatus: "Available",
    budget: "₹24 - ₹28 Lakhs",
    notes: "Official admission letter received from Bashkir State. Ministry Invitation Letter pending from Russian Education Ministry.",
  },
  {
    fullName: "Ankit Verma",
    phone: "+91 97098 76543",
    email: "ankit.patna99@gmail.com",
    state: "Bihar",
    city: "Patna",
    neetScore: 320,
    pcbPercentage: 74,
    targetCountry: "Kazakhstan",
    targetUniversity: "Kazakh National Medical University (Asfendiyarov)",
    intakeYear: "2026-2027",
    stage: "Docs Verified",
    counselor: "Sanjay Singhania",
    passportStatus: "Available",
    budget: "₹20 - ₹24 Lakhs",
    notes: "10th, 12th & NEET scorecard verified. MEA apostille submitted.",
  },
  {
    fullName: "Sneha Nair",
    phone: "+91 98471 23456",
    email: "sneha.nair.kl@gmail.com",
    state: "Kerala",
    city: "Kochi",
    neetScore: 510,
    pcbPercentage: 91,
    targetCountry: "Georgia",
    targetUniversity: "Batumi Shota Rustaveli State University",
    intakeYear: "2026-2027",
    stage: "Counseling",
    counselor: "Dr. Rajesh Sharma",
    passportStatus: "Available",
    budget: "₹30 - ₹35 Lakhs",
    notes: "Interested in European curriculum and USMLE prep track. Zoom session scheduled with parents.",
  },
  {
    fullName: "Mohammad Zaid",
    phone: "+91 98930 45678",
    email: "zaid.bhopal@gmail.com",
    state: "Madhya Pradesh",
    city: "Bhopal",
    neetScore: 295,
    pcbPercentage: 71,
    targetCountry: "Kyrgyzstan",
    targetUniversity: "Osh State University (Medical Faculty)",
    intakeYear: "2026-2027",
    stage: "New Inquiry",
    counselor: "Sanjay Singhania",
    passportStatus: "Applied",
    budget: "₹16 - ₹20 Lakhs",
    notes: "Budget constraint. Osh State suggested for affordable fees and Indian mess facilities.",
  },
  {
    fullName: "Rohan Deshmukh",
    phone: "+91 98220 87654",
    email: "rohan.deshmukh@gmail.com",
    state: "Maharashtra",
    city: "Pune",
    neetScore: 365,
    pcbPercentage: 79,
    targetCountry: "Philippines",
    targetUniversity: "Davao Medical School Foundation (DMSF)",
    intakeYear: "2026-2027",
    stage: "Admission Letter",
    counselor: "Meenakshi Verma",
    passportStatus: "Available",
    budget: "₹25 - ₹30 Lakhs",
    notes: "NMAT coaching guidance provided. Notice of Acceptance issued by DMSF.",
  },
  {
    fullName: "Tanvi Choudhary",
    phone: "+91 94140 33445",
    email: "tanvi.choudhary@gmail.com",
    state: "Rajasthan",
    city: "Jaipur",
    neetScore: 440,
    pcbPercentage: 85,
    targetCountry: "Bangladesh",
    targetUniversity: "Dhaka National Medical College",
    intakeYear: "2026-2027",
    stage: "Enrolled",
    counselor: "Dr. Rajesh Sharma",
    passportStatus: "Available",
    budget: "₹35 - ₹42 Lakhs",
    notes: "DGHS equivalence certificate approved. 1st year tuition installment paid. Hostel room allocated.",
  },
  {
    fullName: "Amit Kumar",
    phone: "+91 98390 11223",
    email: "amit.kumar.kanpur@gmail.com",
    state: "Uttar Pradesh",
    city: "Kanpur",
    neetScore: 380,
    pcbPercentage: 76,
    targetCountry: "Russia",
    targetUniversity: "Kazan Federal University",
    intakeYear: "2026-2027",
    stage: "Docs Verified",
    counselor: "Meenakshi Verma",
    passportStatus: "Available",
    budget: "₹28 - ₹32 Lakhs",
    notes: "Submitted medical fitness and HIV certificate. University entrance assessment cleared.",
  },
  {
    fullName: "Simran Kaur",
    phone: "+91 98720 99887",
    email: "simran.kaur.chd@gmail.com",
    state: "Punjab",
    city: "Chandigarh",
    neetScore: 425,
    pcbPercentage: 84,
    targetCountry: "Uzbekistan",
    targetUniversity: "Tashkent Medical Academy",
    intakeYear: "2026-2027",
    stage: "Admission Letter",
    counselor: "Dr. Rajesh Sharma",
    passportStatus: "Available",
    budget: "₹18 - ₹22 Lakhs",
    notes: "Admission letter issued by Tashkent Medical Academy. Waiting for Ministry of Higher Education telex code.",
  },
  {
    fullName: "Aditya Raj",
    phone: "+91 94311 55667",
    email: "aditya.raj.ranchi@gmail.com",
    state: "Jharkhand",
    city: "Ranchi",
    neetScore: 280,
    pcbPercentage: 69,
    targetCountry: "Kyrgyzstan",
    targetUniversity: "International Higher School of Medicine (IHSM)",
    intakeYear: "2026-2027",
    stage: "Counseling",
    counselor: "Sanjay Singhania",
    passportStatus: "Available",
    budget: "₹18 - ₹22 Lakhs",
    notes: "Discussed NMC 2021 gazette compliance and bilingual medium clarity with parents.",
  },
  {
    fullName: "Kavita Sen",
    phone: "+91 98300 44556",
    email: "kavita.sen.kol@gmail.com",
    state: "West Bengal",
    city: "Kolkata",
    neetScore: 465,
    pcbPercentage: 87,
    targetCountry: "Bangladesh",
    targetUniversity: "Bangladesh Medical College",
    intakeYear: "2026-2027",
    stage: "Visa Issued",
    counselor: "Dr. Rajesh Sharma",
    passportStatus: "Available",
    budget: "₹38 - ₹45 Lakhs",
    notes: "High commission visa stamped. Pre-departure briefing scheduled for next Tuesday.",
  },
  {
    fullName: "Deepankar Roy",
    phone: "+91 94350 22110",
    email: "deepankar.roy.ghy@gmail.com",
    state: "Assam",
    city: "Guwahati",
    neetScore: 345,
    pcbPercentage: 75,
    targetCountry: "Kazakhstan",
    targetUniversity: "Semey State Medical University",
    intakeYear: "2026-2027",
    stage: "New Inquiry",
    counselor: "Sanjay Singhania",
    passportStatus: "Not Applied",
    budget: "₹20 - ₹24 Lakhs",
    notes: "Advised urgent passport tatkal application. Sent brochure for Semey State Medical University.",
  },
];

const DUMMY_SEED_EMAILS = [
  "rahul.sharma@gmail.com",
  "priya.patel.med@gmail.com",
  "ankit.patna99@gmail.com",
  "sneha.nair@gmail.com",
  "zaid.med@gmail.com",
  "rohan.deshmukh@gmail.com",
  "tanvi.choudhary@gmail.com",
  "amit.kumar.med@gmail.com",
  "simran.kaur@gmail.com",
  "aditya.raj@gmail.com",
  "kavita.sen.kol@gmail.com",
  "deepankar.roy.ghy@gmail.com",
];

const DUMMY_SEED_PHONES = [
  "+91 98112 34567",
  "+91 94280 12890",
  "+91 97098 76543",
  "+91 98471 23456",
  "+91 98930 45678",
  "+91 98220 87654",
  "+91 94140 33445",
  "+91 98390 11223",
  "+91 98720 99887",
  "+91 94311 55667",
  "+91 98300 44556",
  "+91 94350 22110",
];

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    // Remove legacy dummy seed leads so only real website enquiries/students appear
    await StudentLead.deleteMany({
      $or: [
        { email: { $in: DUMMY_SEED_EMAILS } },
        { phone: { $in: DUMMY_SEED_PHONES } },
      ],
    });

    const { searchParams } = new URL(request.url);
    const country = searchParams.get("country");
    const stage = searchParams.get("stage");
    const search = searchParams.get("search");

    // Build filter
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: Record<string, any> = {};

    if (country && country !== "All") {
      filter.targetCountry = country;
    }
    if (stage && stage !== "All") {
      filter.stage = stage;
    }
    if (search && search.trim() !== "") {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [
        { fullName: regex },
        { phone: regex },
        { city: regex },
        { state: regex },
        { targetUniversity: regex },
      ];
    }

    const leads: IStudentLead[] = await StudentLead.find(filter).sort({
      createdAt: -1,
    });

    // Compute live stats for dashboard cards & funnel
    const [
      allLeads,
      universitiesTotal,
      countriesTotal,
      studentsTotal,
      hrEmployeesTotal,
      complaintStaffTotal,
      blogsTotal,
      unreadAlerts,
      complaintsTotal,
      complaintsOpen,
      lettersTotal,
      invoicesTotal,
    ] = await Promise.all([
      StudentLead.find(),
      University.countDocuments({ isActive: { $ne: false } }),
      CountryDestination.countDocuments({ isActive: { $ne: false } }),
      StudentPortalAccount.countDocuments({}),
      User.countDocuments({ role: { $ne: "admin" } }),
      ComplaintStaff.countDocuments({ isActive: { $ne: false } }),
      BlogPost.countDocuments({}),
      InAppNotification.countDocuments({
        is_read: false,
        is_deleted: { $ne: true },
      }),
      StudentComplaint.countDocuments({}),
      StudentComplaint.countDocuments({ status: { $ne: "Resolved" } }),
      GeneratedLetter.countDocuments({}),
      Invoice.countDocuments({}),
    ]);

    const overview = {
      universitiesTotal,
      countriesTotal,
      studentsTotal,
      hrEmployeesTotal,
      complaintStaffTotal,
      employeesTotal: hrEmployeesTotal + complaintStaffTotal,
      blogsTotal,
      enquiriesTotal: allLeads.length,
      unreadAlerts,
      complaintsTotal,
      complaintsOpen,
      lettersTotal,
      invoicesTotal,
    };

    const stats = {
      total: allLeads.length,
      stages: {
        newInquiry: allLeads.filter((l) => l.stage === "New Inquiry").length,
        counseling: allLeads.filter((l) => l.stage === "Counseling").length,
        docsVerified: allLeads.filter((l) => l.stage === "Docs Verified").length,
        admissionLetter: allLeads.filter((l) => l.stage === "Admission Letter")
          .length,
        visaIssued: allLeads.filter((l) => l.stage === "Visa Issued").length,
        enrolled: allLeads.filter((l) => l.stage === "Enrolled").length,
        closedLost: allLeads.filter((l) => l.stage === "Closed/Lost").length,
      },
      countries: {
        Uzbekistan: allLeads.filter((l) => l.targetCountry === "Uzbekistan")
          .length,
        Mongolia: allLeads.filter((l) => l.targetCountry === "Mongolia").length,
        Russia: allLeads.filter((l) => l.targetCountry === "Russia").length,
        Kazakhstan: allLeads.filter((l) => l.targetCountry === "Kazakhstan")
          .length,
        Kyrgyzstan: allLeads.filter((l) => l.targetCountry === "Kyrgyzstan")
          .length,
        Philippines: allLeads.filter((l) => l.targetCountry === "Philippines")
          .length,
        Georgia: allLeads.filter((l) => l.targetCountry === "Georgia").length,
        Bangladesh: allLeads.filter((l) => l.targetCountry === "Bangladesh")
          .length,
      },
      visasAndAdmissions: allLeads.filter(
        (l) =>
          l.stage === "Admission Letter" ||
          l.stage === "Visa Issued" ||
          l.stage === "Enrolled"
      ).length,
      activePipeline: allLeads.filter(
        (l) =>
          l.stage === "Counseling" ||
          l.stage === "Docs Verified" ||
          l.stage === "Admission Letter"
      ).length,
    };

    return NextResponse.json({
      success: true,
      leads,
      total: leads.length,
      stats,
      overview,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch student leads",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const body = await request.json();

    if (!body.fullName || !body.phone || !body.targetCountry) {
      return NextResponse.json(
        { error: "Full Name, Phone number, and Target Country are required." },
        { status: 400 }
      );
    }

    const newLead = await StudentLead.create({
      fullName: body.fullName,
      phone: body.phone,
      email: body.email || "",
      state: body.state || "Delhi NCR",
      city: body.city || "",
      neetScore: Number(body.neetScore) || 0,
      pcbPercentage: Number(body.pcbPercentage) || 0,
      targetCountry: body.targetCountry,
      targetUniversity: body.targetUniversity || "To be decided",
      intakeYear: body.intakeYear || "2026-2027",
      stage: body.stage || "New Inquiry",
      counselor: body.counselor || "Senior Abroad Advisor",
      passportStatus: body.passportStatus || "Available",
      budget: body.budget || "₹20 - ₹25 Lakhs",
      notes: body.notes || "",
    });

    // Automatically generate in-app notification for admin notifications desk
    try {
      const isB2B = (newLead.notes || "").toLowerCase().includes("b2b");
      const isCareer = newLead.targetCountry === "Career Application";
      await InAppNotification.create({
        user_email: "all",
        type: "lead",
        title: isCareer
          ? `New Career Application: ${newLead.fullName}`
          : isB2B
          ? `New B2B Partner Inquiry: ${newLead.fullName}`
          : `New Admission Inquiry: ${newLead.fullName}`,
        message: isCareer
          ? `${newLead.fullName} (${newLead.phone}${newLead.email ? ` • ${newLead.email}` : ""}${newLead.city ? ` • ${newLead.city}` : ""}) applied for ${newLead.targetUniversity || "Career Role"}.${newLead.notes ? ` Details: ${newLead.notes}` : ""}`
          : `${newLead.fullName} (${newLead.phone}${newLead.email ? ` • ${newLead.email}` : ""}${newLead.city ? ` • ${newLead.city}` : ""}) submitted an inquiry for MBBS in ${newLead.targetCountry}.${newLead.neetScore ? ` NEET: ${newLead.neetScore}.` : ""}${newLead.notes ? ` Details: ${newLead.notes}` : ""}`,
        link: `/admin`,
        lead_id: String(newLead._id),
        is_read: false,
      });
    } catch (notifErr) {
      console.error("Failed to create in-app notification for new lead:", notifErr);
    }

    // Automatically send dynamic auto-reply email to visitor (and optional admin alert)
    let emailNotification: Record<string, unknown> | undefined;
    if (!body.skipAutoReply) {
      try {
        emailNotification = await sendLeadAutoReplyAndAdminAlert({
          fullName: String(newLead.fullName || ""),
          phone: String(newLead.phone || ""),
          email: String(newLead.email || ""),
          targetCountry: String(newLead.targetCountry || ""),
          targetUniversity: String(newLead.targetUniversity || ""),
          city: String(newLead.city || ""),
          state: String(newLead.state || ""),
          intakeYear: String(newLead.intakeYear || "2026-2027"),
          neetScore: Number(newLead.neetScore) || 0,
          notes: String(newLead.notes || ""),
          leadId: String(newLead._id),
        });
      } catch (mailErr) {
        console.error("Failed to send lead auto-reply email:", mailErr);
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: "Student lead registered successfully",
        lead: newLead,
        ...(emailNotification ? { emailNotification } : {}),
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to create student lead",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await dbConnect();
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Student lead ID is required for updating" },
        { status: 400 }
      );
    }

    const updated = await StudentLead.findByIdAndUpdate(id, updates, {
      new: true,
    });
    if (!updated) {
      return NextResponse.json(
        { error: "Student lead not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Lead updated successfully",
      lead: updated,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to update student lead",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Student lead ID is required for deletion" },
        { status: 400 }
      );
    }

    await StudentLead.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: "Student lead deleted successfully",
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to delete student lead",
      },
      { status: 500 }
    );
  }
}
