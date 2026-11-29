import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import StaffSalary from "@/models/StaffSalary";
import ActivityLog from "@/models/ActivityLog";

const INITIAL_STAFF_PAYROLL = [
  {
    staffName: "Dr. Farrukhbek Usmanov",
    role: "Local Coordinator",
    country: "Uzbekistan",
    university: "Tashkent Medical Academy",
    month: "November",
    year: 2026,
    baseSalary: 65000,
    commission: 25000,
    deductions: 0,
    netSalary: 90000,
    currency: "INR",
    status: "Paid",
    paymentDate: "2026-11-05",
    paymentMode: "Bank Transfer (NEFT/IMPS)",
    referenceNo: "NEFT-UZB-9102847192",
    phone: "+998 90 123 4567",
    email: "farrukh.tashkent@rareeducation.com",
    bankDetails: {
      bankName: "Ipak Yuli Bank, Tashkent",
      accountNumber: "202080004001928471",
      ifscOrSwift: "IPAKUZ22",
    },
    notes: "Monthly stipend + 5 fresh student arrival airport coordination bonuses",
  },
  {
    staffName: "Shamsiddin Rustamov",
    role: "Local Coordinator",
    country: "Uzbekistan",
    university: "Samarkand State Medical University",
    month: "November",
    year: 2026,
    baseSalary: 60000,
    commission: 30000,
    deductions: 2000,
    netSalary: 88000,
    currency: "INR",
    status: "Paid",
    paymentDate: "2026-11-05",
    paymentMode: "Bank Transfer (NEFT/IMPS)",
    referenceNo: "NEFT-UZB-9102847201",
    phone: "+998 93 987 6543",
    email: "shams.samarkand@rareeducation.com",
    bankDetails: {
      bankName: "Kapitalbank Samarkand",
      accountNumber: "202080001009827361",
      ifscOrSwift: "KPBAUZ22",
    },
    notes: "Hostel biometric integration + Samarkand student welfare oversight",
  },
  {
    staffName: "Sunita Deshmukh",
    role: "Hostel Warden",
    country: "Uzbekistan",
    university: "Samarkand State Medical University",
    month: "November",
    year: 2026,
    baseSalary: 45000,
    commission: 5000,
    deductions: 0,
    netSalary: 50000,
    currency: "INR",
    status: "Paid",
    paymentDate: "2026-11-06",
    paymentMode: "UPI",
    referenceNo: "UPI/330192847192@sbi",
    phone: "+91 98201 12345",
    email: "sunita.warden@rareeducation.com",
    bankDetails: {
      bankName: "State Bank of India",
      accountNumber: "30192847192",
      ifscOrSwift: "SBIN0004567",
    },
    notes: "Indian Girls' Hostel management & 3 daily Indian meals supervision",
  },
  {
    staffName: "Nodirbek Alimov",
    role: "Local Coordinator",
    country: "Uzbekistan",
    university: "Bukhara State Medical Institute",
    month: "November",
    year: 2026,
    baseSalary: 55000,
    commission: 15000,
    deductions: 0,
    netSalary: 70000,
    currency: "INR",
    status: "Processing",
    paymentDate: "",
    paymentMode: "Bank Transfer (NEFT/IMPS)",
    referenceNo: "",
    phone: "+998 91 445 6789",
    email: "nodir.bukhara@rareeducation.com",
    bankDetails: {
      bankName: "National Bank of Uzbekistan, Bukhara",
      accountNumber: "202080007008172635",
      ifscOrSwift: "NBFAUZ2X",
    },
    notes: "Bukhara hospital rotations and clinical session liaison",
  },
  {
    staffName: "Batzorig Enkhbat",
    role: "Local Coordinator",
    country: "Mongolia",
    university: "Mongolian National University",
    month: "November",
    year: 2026,
    baseSalary: 65000,
    commission: 20000,
    deductions: 0,
    netSalary: 85000,
    currency: "INR",
    status: "Pending",
    paymentDate: "",
    paymentMode: "Bank Transfer (NEFT/IMPS)",
    referenceNo: "",
    phone: "+976 9911 4567",
    email: "batzorig.mnu@rareeducation.com",
    bankDetails: {
      bankName: "Khan Bank, Ulaanbaatar",
      accountNumber: "501298765432",
      ifscOrSwift: "AGMOMNUB",
    },
    notes: "Mongolia embassy visa clearance and Ulaanbaatar hostel coordination",
  },
  {
    staffName: "Dr. Marco Santos",
    role: "University Liaison",
    country: "Philippines",
    university: "AMA School of Medicine",
    month: "November",
    year: 2026,
    baseSalary: 70000,
    commission: 18000,
    deductions: 0,
    netSalary: 88000,
    currency: "INR",
    status: "Paid",
    paymentDate: "2026-11-04",
    paymentMode: "Bank Transfer (NEFT/IMPS)",
    referenceNo: "NEFT-PHL-3918274619",
    phone: "+63 917 987 6543",
    email: "marco.manila@rareeducation.com",
    bankDetails: {
      bankName: "BDO Unibank, Manila",
      accountNumber: "001234567890",
      ifscOrSwift: "BNORPHMM",
    },
    notes: "Direct Dean office liaison & clinical clerkship tracking in Manila",
  },
  {
    staffName: "Pooja Malhotra",
    role: "Senior Counselor",
    country: "India",
    university: "All Campuses",
    month: "November",
    year: 2026,
    baseSalary: 50000,
    commission: 35000,
    deductions: 2500,
    netSalary: 82500,
    currency: "INR",
    status: "Paid",
    paymentDate: "2026-11-01",
    paymentMode: "Bank Transfer (NEFT/IMPS)",
    referenceNo: "HDFCN26110192847",
    phone: "+91 98111 44556",
    email: "pooja.counselor@rareeducation.com",
    bankDetails: {
      bankName: "HDFC Bank, New Delhi",
      accountNumber: "50100291827364",
      ifscOrSwift: "HDFC0001234",
    },
    notes: "Student counseling & document apostille management",
  },
];

async function seedInitialSalaries() {
  const count = await StaffSalary.countDocuments();
  if (count === 0) {
    await StaffSalary.insertMany(INITIAL_STAFF_PAYROLL);
  }
}

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    await seedInitialSalaries();

    const { searchParams } = new URL(req.url);
    const country = searchParams.get("country");
    const university = searchParams.get("university");
    const month = searchParams.get("month");
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const employeeId = searchParams.get("employeeId");

    const query: Record<string, unknown> = {};
    if (employeeId) query.employeeId = employeeId;
    if (country && country !== "All") query.country = country;
    if (university && university !== "All") query.university = university;
    if (month && month !== "All") query.month = month;
    if (status && status !== "All") query.status = status;
    if (search) {
      query.$or = [
        { staffName: { $regex: search, $options: "i" } },
        { role: { $regex: search, $options: "i" } },
        { referenceNo: { $regex: search, $options: "i" } },
      ];
    }

    const salaries = await StaffSalary.find(query).sort({ createdAt: -1 });

    // Aggregate statistics efficiently using MongoDB aggregation
    const [statsResult] = await StaffSalary.aggregate([
      {
        $group: {
          _id: null,
          totalStaff: { $sum: 1 },
          totalPayroll: { $sum: { $ifNull: ["$netSalary", 0] } },
          totalPaid: {
            $sum: {
              $cond: [{ $eq: ["$status", "Paid"] }, { $ifNull: ["$netSalary", 0] }, 0],
            },
          },
          totalPending: {
            $sum: {
              $cond: [{ $ne: ["$status", "Paid"] }, { $ifNull: ["$netSalary", 0] }, 0],
            },
          },
        },
      },
    ]);

    const metrics = statsResult || {
      totalStaff: 0,
      totalPayroll: 0,
      totalPaid: 0,
      totalPending: 0,
    };

    return NextResponse.json({
      success: true,
      metrics,
      salaries,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error loading salaries";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    const baseSalary = Number(body.baseSalary) || 0;
    const commission = Number(body.commission) || 0;
    const deductions = Number(body.deductions) || 0;
    const netSalary = Math.max(0, baseSalary + commission - deductions);

    const newSalary = await StaffSalary.create({
      employeeId: body.employeeId || null,
      staffName: body.staffName,
      role: body.role || "Local Coordinator",
      country: body.country || "Uzbekistan",
      university: body.university || "Samarkand State Medical University",
      month: body.month || "November",
      year: Number(body.year) || 2026,
      baseSalary,
      commission,
      deductions,
      netSalary,
      currency: body.currency || "INR",
      status: body.status || "Pending",
      paymentDate: body.status === "Paid" ? body.paymentDate || new Date().toISOString().split("T")[0] : "",
      paymentMode: body.paymentMode || "Bank Transfer (NEFT/IMPS)",
      referenceNo: body.referenceNo || "",
      phone: body.phone || "",
      email: body.email || "",
      bankDetails: body.bankDetails || {
        bankName: "State Bank of India",
        accountNumber: "389201928374",
        ifscOrSwift: "SBIN0001234",
        upiId: "",
      },
      notes: body.notes || "",
    });

    try {
      await ActivityLog.create({
        user_name: "Super Admin",
        action: "created",
        module: "salaries",
        record_id: newSalary._id.toString(),
        description: `Disbursed fee/salary of ₹${newSalary.netSalary} for ${newSalary.staffName} (${newSalary.month} ${newSalary.year}) - Status: ${newSalary.status}`,
      });
    } catch {}

    return NextResponse.json({
      success: true,
      message: `Salary record for ${newSalary.staffName} created successfully!`,
      salary: newSalary,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error creating salary";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    const salary = await StaffSalary.findById(body.id);
    if (!salary) {
      return NextResponse.json({ success: false, error: "Salary record not found" }, { status: 404 });
    }

    if (body.status !== undefined) {
      salary.status = body.status;
      if (body.status === "Paid" && !salary.paymentDate) {
        salary.paymentDate = new Date().toISOString().split("T")[0];
      }
    }
    if (body.paymentDate !== undefined) salary.paymentDate = body.paymentDate;
    if (body.paymentMode !== undefined) salary.paymentMode = body.paymentMode;
    if (body.referenceNo !== undefined) salary.referenceNo = body.referenceNo;
    if (body.baseSalary !== undefined) salary.baseSalary = Number(body.baseSalary);
    if (body.commission !== undefined) salary.commission = Number(body.commission);
    if (body.deductions !== undefined) salary.deductions = Number(body.deductions);
    if (body.notes !== undefined) salary.notes = body.notes;
    if (body.bankDetails) {
      salary.bankDetails = {
        bankName: body.bankDetails.bankName || salary.bankDetails?.bankName || "",
        accountNumber: body.bankDetails.accountNumber || salary.bankDetails?.accountNumber || "",
        ifscOrSwift: body.bankDetails.ifscOrSwift || salary.bankDetails?.ifscOrSwift || "",
        upiId: body.bankDetails.upiId || salary.bankDetails?.upiId || "",
      };
    }

    salary.netSalary = Math.max(0, (salary.baseSalary || 0) + (salary.commission || 0) - (salary.deductions || 0));

    await salary.save();

    try {
      await ActivityLog.create({
        user_name: "Super Admin",
        action: "updated",
        module: "salaries",
        record_id: salary._id.toString(),
        description: `Updated salary/fee record for ${salary.staffName} (Status: ${salary.status}, Net: ₹${salary.netSalary})`,
      });
    } catch {}

    return NextResponse.json({
      success: true,
      message: `Salary record for ${salary.staffName} updated successfully!`,
      salary,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error updating salary";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "Salary ID required" }, { status: 400 });
    }

    const deleted = await StaffSalary.findByIdAndDelete(id);
    if (deleted) {
      try {
        await ActivityLog.create({
          user_name: "Super Admin",
          action: "deleted",
          module: "salaries",
          record_id: id,
          description: `Deleted salary record for ${deleted.staffName} (${deleted.month} ${deleted.year})`,
        });
      } catch {}
    }
    return NextResponse.json({ success: true, message: "Salary record deleted successfully" });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error deleting salary";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
