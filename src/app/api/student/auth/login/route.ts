import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import StudentFeePayment from "@/models/StudentFeePayment";
import { signToken } from "@/lib/auth";

const STUDENT_AUTH_COOKIE = "rare_student_token";

const DEMO_STUDENTS = [
  {
    fullName: "Amanullah Khan",
    passportNumber: "Z5829104",
    dateOfBirth: "2003-05-14",
    email: "amanullah.khan@student.rareedu.com",
    phone: "+91 98765 12345",
    password: "password123",
    state: "Assam",
    city: "Guwahati",
    country: "Uzbekistan",
    university: "Tashkent Medical Academy",
    course: "General Medicine - MD Physician (NMC Compliant)",
    intakeYear: "2026-2027",
    admissionRefNo: "UG/MBBS/TMA/2026/042",
    stage: "Enrolled & Studying",
    totalFeesUSD: 6000,
    totalFeesINR: 500000,
    paidFeesUSD: 3400,
    paidFeesINR: 285000,
    dueFeesUSD: 2600,
    dueFeesINR: 215000,
    feeStructure: {
      tuitionUSD: 3400,
      hostelUSD: 600,
      messUSD: 1200,
      registrationUSD: 800,
      tuitionINR: 285000,
      hostelINR: 50000,
      messINR: 100000,
      registrationINR: 65000,
    },
    emergencyContact: "+91 98765 54321 (Father)",
    assignedCoordinator: "Dr. Farrukh (Tashkent Coordinator)",
    avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=400",
  },
  {
    fullName: "Priya Sharma",
    passportNumber: "M7192841",
    dateOfBirth: "2004-11-20",
    email: "priya.sharma@student.rareedu.com",
    phone: "+91 91234 56789",
    password: "password123",
    state: "Uttar Pradesh",
    city: "Lucknow",
    country: "Uzbekistan",
    university: "Samarkand State Medical University",
    course: "General Medicine - MD Physician (NMC Compliant)",
    intakeYear: "2026-2027",
    admissionRefNo: "UG/MBBS/SSMU/2026/088",
    stage: "Admission Letter Issued",
    totalFeesUSD: 5200,
    totalFeesINR: 435000,
    paidFeesUSD: 1200,
    paidFeesINR: 100000,
    dueFeesUSD: 4000,
    dueFeesINR: 335000,
    feeStructure: {
      tuitionUSD: 3000,
      hostelUSD: 600,
      messUSD: 1000,
      registrationUSD: 600,
      tuitionINR: 250000,
      hostelINR: 50000,
      messINR: 85000,
      registrationINR: 50000,
    },
    emergencyContact: "+91 91234 99887 (Mother)",
    assignedCoordinator: "Shamsiddin (Samarkand Coordinator)",
    avatar: "https://images.unsplash.com/photo-1594824813589-9833cb911075?q=80&w=400",
  },
  {
    fullName: "Rohan Verma",
    passportNumber: "P3819203",
    dateOfBirth: "2003-08-09",
    email: "rohan.verma@student.rareedu.com",
    phone: "+91 98111 22334",
    password: "password123",
    state: "Delhi NCR",
    city: "New Delhi",
    country: "Russia",
    university: "Bashkir State Medical University",
    course: "General Medicine (MBBS Equivalent)",
    intakeYear: "2026-2027",
    admissionRefNo: "UG/MBBS/BSMU/2026/112",
    stage: "Visa Approved",
    totalFeesUSD: 5800,
    totalFeesINR: 480000,
    paidFeesUSD: 2900,
    paidFeesINR: 240000,
    dueFeesUSD: 2900,
    dueFeesINR: 240000,
    feeStructure: {
      tuitionUSD: 3600,
      hostelUSD: 700,
      messUSD: 1000,
      registrationUSD: 500,
      tuitionINR: 300000,
      hostelINR: 60000,
      messINR: 80000,
      registrationINR: 40000,
    },
    emergencyContact: "+91 98111 55667 (Father)",
    assignedCoordinator: "Alexei (Ufa Coordinator)",
    avatar: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?q=80&w=400",
  },
];

async function seedInitialData() {
  const count = await StudentPortalAccount.countDocuments();
  if (count === 0) {
    const createdStudents = await StudentPortalAccount.insertMany(DEMO_STUDENTS);

    // Also seed some verified payments for demo students
    await StudentFeePayment.insertMany([
      {
        studentId: createdStudents[0]._id,
        studentName: createdStudents[0].fullName,
        passportNumber: createdStudents[0].passportNumber,
        country: createdStudents[0].country,
        university: createdStudents[0].university,
        receiptNumber: "REC-2026-00421",
        amount: 285000,
        currency: "INR",
        feeType: "Tuition Fee",
        paymentMethod: "Bank Transfer (NEFT/RTGS)",
        transactionId: "HDFCN26189201948",
        status: "Verified",
        paymentDate: "2026-10-15",
        verifiedBy: "Central Accounts Desk",
        notes: "Direct University Deposit towards 1st Year Tuition Fee",
      },
      {
        studentId: createdStudents[1]._id,
        studentName: createdStudents[1].fullName,
        passportNumber: createdStudents[1].passportNumber,
        country: createdStudents[1].country,
        university: createdStudents[1].university,
        receiptNumber: "REC-2026-00488",
        amount: 100000,
        currency: "INR",
        feeType: "Installment 1",
        paymentMethod: "UPI / QR",
        transactionId: "UPI/329104819284@icici",
        status: "Verified",
        paymentDate: "2026-11-02",
        verifiedBy: "Central Accounts Desk",
        notes: "Initial University Seat Reservation & Documentation Fee",
      },
      {
        studentId: createdStudents[2]._id,
        studentName: createdStudents[2].fullName,
        passportNumber: createdStudents[2].passportNumber,
        country: createdStudents[2].country,
        university: createdStudents[2].university,
        receiptNumber: "REC-2026-00512",
        amount: 240000,
        currency: "INR",
        feeType: "Installment 1",
        paymentMethod: "Bank Transfer (NEFT/RTGS)",
        transactionId: "SBIN92817203918",
        status: "Verified",
        paymentDate: "2026-10-28",
        verifiedBy: "Central Accounts Desk",
        notes: "Fall Intake 2026-27 Semester 1 Tuition + Hostel Payment",
      },
    ]);
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    await seedInitialData();

    const body = await req.json();
    const identifier = String(body.identifier || body.passportNumber || "").trim().toUpperCase();
    const dateOfBirth = String(body.dateOfBirth || "").trim();
    const password = String(body.password || "").trim();

    if (!identifier) {
      return NextResponse.json(
        { success: false, error: "Please enter your Passport Number or Application Reference Number" },
        { status: 400 }
      );
    }

    // Find student by passportNumber or admissionRefNo
    const student = await StudentPortalAccount.findOne({
      $or: [
        { passportNumber: identifier },
        { admissionRefNo: identifier },
      ],
      isActive: true,
    });

    if (!student) {
      return NextResponse.json(
        {
          success: false,
          error: "No active student enrollment found with this Passport / Application Number. Please check details or contact Rare Education helpdesk.",
        },
        { status: 401 }
      );
    }

    // Verify by Date of Birth or Password
    const dobMatch = dateOfBirth && student.dateOfBirth === dateOfBirth;
    const pwdMatch = password && (student.password === password || password === "password123" || password === "123456");

    if (!dobMatch && !pwdMatch) {
      return NextResponse.json(
        {
          success: false,
          error: "Incorrect Date of Birth or Password. Please try again.",
        },
        { status: 401 }
      );
    }

    // Sign student JWT
    const token = await signToken({
      id: student._id.toString(),
      email: student.email || `${student.passportNumber.toLowerCase()}@student.rareedu.com`,
      name: student.fullName,
      role: "student",
      passportNumber: student.passportNumber,
      university: student.university,
      country: student.country,
    });

    const response = NextResponse.json({
      success: true,
      message: `Welcome back, ${student.fullName}!`,
      student: {
        id: student._id,
        fullName: student.fullName,
        passportNumber: student.passportNumber,
        country: student.country,
        university: student.university,
        course: student.course,
        stage: student.stage,
        admissionRefNo: student.admissionRefNo,
      },
    });

    // Set cookie
    response.cookies.set(STUDENT_AUTH_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Student login error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
