import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/dbConnect";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import StudentFeePayment from "@/models/StudentFeePayment";
import StudentFeeAccount, {
  IStudentFeeItem,
  recalculateFeeAccountBalances,
} from "@/models/StudentFeeAccount";
import PortalUniversity from "@/models/PortalUniversity";
import PortalCountry from "@/models/PortalCountry";

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const country = searchParams.get("country");
    const university = searchParams.get("university");
    const stage = searchParams.get("stage");
    const search = searchParams.get("search");

    const query: Record<string, unknown> = {};
    if (country && country !== "All") query.country = country;
    if (university && university !== "All") query.university = university;
    if (stage && stage !== "All") query.stage = stage;
    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: "i" } },
        { passportNumber: { $regex: search, $options: "i" } },
        { admissionRefNo: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    // Strip legacy "UG/" prefix from existing students so all refs start cleanly with "MBBS/..."
    try {
      const legacyRefStudents = await StudentPortalAccount.find({
        admissionRefNo: { $regex: /^UG\/MBBS\//i },
      })
        .select("_id admissionRefNo")
        .lean();
      if (legacyRefStudents.length > 0) {
        await Promise.all(
          legacyRefStudents.map((st) =>
            StudentPortalAccount.updateOne(
              { _id: st._id },
              { $set: { admissionRefNo: String(st.admissionRefNo || "").replace(/^UG\//i, "") } }
            )
          )
        );
      }
    } catch {
      // Non-blocking cleanup
    }

    const [studentsRaw, totalStudents, stageCounts, portalUnis, portalCountries] = await Promise.all([
      StudentPortalAccount.find(query).sort({ createdAt: -1 }).lean(),
      StudentPortalAccount.countDocuments({}),
      StudentPortalAccount.aggregate([
        { $group: { _id: "$stage", count: { $sum: 1 } } },
      ]),
      PortalUniversity.find({}).select("name logoUrl").lean(),
      PortalCountry.find({}).select("name currencyCode").lean(),
    ]);

    const studentIds = studentsRaw.map((s) => s._id);
    const feeAccounts = await StudentFeeAccount.find({
      studentId: { $in: studentIds },
    })
      .select("studentId currency items")
      .lean();

    const uniLogoLookup = new Map<string, string>();
    for (const u of portalUnis) {
      if (u.name && u.logoUrl) {
        uniLogoLookup.set(u.name.trim().toLowerCase(), u.logoUrl);
      }
    }

    const countryCurrencyLookup = new Map<string, string>();
    for (const c of portalCountries) {
      if (c.name && c.currencyCode) {
        countryCurrencyLookup.set(c.name.trim().toLowerCase(), c.currencyCode.toUpperCase());
      }
    }

    const feeAccountMap = new Map(feeAccounts.map((a) => [String(a.studentId), a]));

    const students = studentsRaw.map((s) => {
      const uniKey = (s.university || "").trim().toLowerCase();
      let universityLogo = uniLogoLookup.get(uniKey) || "";
      if (!universityLogo && uniKey) {
        for (const [k, v] of uniLogoLookup.entries()) {
          if (k.includes(uniKey) || uniKey.includes(k)) {
            universityLogo = v;
            break;
          }
        }
      }

      const cKey = (s.country || "").trim().toLowerCase();
      const currencyCode =
        countryCurrencyLookup.get(cKey) || (cKey === "india" ? "INR" : "USD");

      const acc = feeAccountMap.get(String(s._id));
      let liveFeeSummary: { total: number; paid: number; due: number; currency: string } | null =
        null;
      if (acc && Array.isArray(acc.items) && acc.items.length > 0) {
        const activeYear = Number(s.currentAcademicYear || 1);
        const filtered = acc.items.filter((it) => Number(it.yearNumber || 1) === activeYear);
        const yearItems = filtered.length > 0 ? filtered : acc.items;
        const total = yearItems.reduce(
          (sum, it) =>
            sum + Math.max(0, Number(it.payableAmount || 0) + Number(it.approvedAdjustments || 0)),
          0
        );
        const paid = yearItems.reduce((sum, it) => sum + Number(it.approvedPaid || 0), 0);
        liveFeeSummary = {
          total,
          paid,
          due: Math.max(0, total - paid),
          currency: (acc.currency || currencyCode).toUpperCase(),
        };
      }

      return {
        ...s,
        universityLogo,
        currencyCode,
        liveFeeSummary,
      };
    });

    const stageMap: Record<string, number> = {};
    for (const item of stageCounts) {
      if (item._id) stageMap[item._id] = item.count;
    }

    const stats = {
      total: totalStudents,
      enrolled: stageMap["Enrolled & Studying"] || 0,
      visaApproved: stageMap["Visa Approved"] || 0,
      letterIssued: stageMap["Admission Letter Issued"] || 0,
      docsVerified: stageMap["Docs Verified"] || 0,
      applicationSubmitted: stageMap["Application Submitted"] || 0,
    };

    return NextResponse.json({
      success: true,
      stats,
      students,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error fetching students";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    const rawPassport = String(body.passportNumber || "").trim().toUpperCase();
    if (!body.fullName) {
      return NextResponse.json(
        { success: false, error: "Student full name is required" },
        { status: 400 }
      );
    }

    const passportNumber =
      rawPassport || `PENDING-${Date.now().toString().slice(-6)}`;

    if (rawPassport) {
      const existing = await StudentPortalAccount.findOne({ passportNumber });
      if (existing) {
        return NextResponse.json(
          { success: false, error: `Student with passport number ${passportNumber} already exists in database.` },
          { status: 400 }
        );
      }
    }

    const count = await StudentPortalAccount.countDocuments();
    const uniCode = body.university
      ? String(body.university)
          .replace(/[^a-zA-Z0-9\s]/g, " ")
          .trim()
          .split(/\s+/)
          .filter((w) => w && !["of", "the", "and", "in", "for"].includes(w.toLowerCase()))
          .map((w) => w[0])
          .join("")
          .toUpperCase()
          .substring(0, 4) || "UNI"
      : "MED";
    const defaultRefNo = `MBBS/${uniCode}/${new Date().getFullYear()}/${String(count + 25).padStart(3, "0")}`;
    const admissionRefNo = String(body.admissionRefNo || defaultRefNo)
      .trim()
      .replace(/^UG\//i, "");

    // Fees calculation
    const feeStructure = body.feeStructure || {
      tuitionUSD: Number(body.tuitionUSD) || 3400,
      hostelUSD: Number(body.hostelUSD) || 600,
      messUSD: Number(body.messUSD) || 1200,
      registrationUSD: Number(body.registrationUSD) || 800,
      tuitionINR: Number(body.tuitionINR) || 285000,
      hostelINR: Number(body.hostelINR) || 50000,
      messINR: Number(body.messINR) || 100000,
      registrationINR: Number(body.registrationINR) || 65000,
    };

    const totalINR =
      Number(body.totalFeesINR) ||
      (feeStructure.tuitionINR + feeStructure.hostelINR + feeStructure.messINR + feeStructure.registrationINR);

    const totalUSD =
      Number(body.totalFeesUSD) ||
      (feeStructure.tuitionUSD + feeStructure.hostelUSD + feeStructure.messUSD + feeStructure.registrationUSD);

    const paidINR = Number(body.paidFeesINR) || 0;
    const paidUSD = Number(body.paidFeesUSD) || 0;
    const dueINR = Math.max(0, totalINR - paidINR);
    const dueUSD = Math.max(0, totalUSD - paidUSD);

    const rawPassword = String(body.password || "123456").trim();
    const hashedPassword = await bcrypt.hash(rawPassword, 10);
    const sessionYear = String(body.intakeYear || "2027").replace(/[^0-9]/g, "").slice(0, 4) || String(new Date().getFullYear());
    const studentCode = `RARE-${sessionYear}-${String(count + 1).padStart(4, "0")}`;

    const newStudent = await StudentPortalAccount.create({
      studentCode,
      username: studentCode.toLowerCase(),
      mustChangePassword: false,
      fullName: String(body.fullName).trim(),
      gender: String(body.gender || "").trim(),
      aadhaarNumber: String(body.aadhaarNumber || "").trim(),
      panNumber: String(body.panNumber || "").trim().toUpperCase(),
      fatherName: String(body.fatherName || "").trim(),
      fatherPhone: String(body.fatherPhone || "").trim(),
      motherName: String(body.motherName || "").trim(),
      motherPhone: String(body.motherPhone || "").trim(),
      address: String(body.address || "").trim(),
      pincode: String(body.pincode || "").trim(),
      emergencyContactName: String(body.emergencyContactName || "").trim(),
      emergencyContactRelation: String(body.emergencyContactRelation || "").trim(),
      documents: Array.isArray(body.documents) ? body.documents : [],
      passportNumber,
      dateOfBirth: body.dateOfBirth || "2004-01-01",
      email: body.email || `${passportNumber.toLowerCase()}@student.rareedu.com`,
      phone: body.phone || "+91 98765 00000",
      password: hashedPassword,
      state: body.state || "Uttar Pradesh",
      city: body.city || "Lucknow",
      country: body.country || "Uzbekistan",
      university: body.university || "Samarkand State Medical University",
      course: body.course || "General Medicine - MD Physician (NMC Compliant)",
      intakeYear: body.intakeYear || "2027-2028",
      academicSession: body.intakeYear || "2027-2028",
      currentAcademicYear: Number(body.currentAcademicYear || 1),
      admissionRefNo,
      stage: body.stage || "Admission Letter Issued",
      totalFeesINR: totalINR,
      totalFeesUSD: totalUSD,
      paidFeesINR: paidINR,
      paidFeesUSD: paidUSD,
      dueFeesINR: dueINR,
      dueFeesUSD: dueUSD,
      feeStructure,
      assignedCoordinator: body.assignedCoordinator || "Dr. Farrukh (On-ground Tashkent/Samarkand Head)",
      emergencyContact: body.emergencyContact || "+91 98765 43210 (Parent)",
      isActive: body.isActive !== false,
      avatar: body.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400",
    });

    // Attach 1-Year StudentFeeAccount snapshot for the student's selected academic year
    if (Array.isArray(body.yearWiseFeeYears) && body.yearWiseFeeYears.length > 0) {
      const currency = String(body.feeCurrency || "USD").toUpperCase();
      const targetYearNum = Math.max(1, Number(body.currentAcademicYear || 1));
      const matchedYears = body.yearWiseFeeYears.filter(
        (yr: Record<string, unknown>) => Number(yr.yearNumber || 1) === targetYearNum
      );
      const selectedYears = matchedYears.length > 0 ? matchedYears : [body.yearWiseFeeYears[0]];
      const snapshotItems: IStudentFeeItem[] = [];
      for (const yr of selectedYears) {
        const yNum = Number(yr.yearNumber || targetYearNum);
        const yLabel = String(yr.yearLabel || `Year ${yNum}`);
        const comps = Array.isArray(yr.components) ? yr.components : [];
        comps.forEach((c: Record<string, unknown>, idx: number) => {
          const compName = String(c.componentName || "").trim();
          if (!compName) return;
          const amt = Math.max(0, Number(c.amount || 0));
          snapshotItems.push({
            itemKey: `Y${yNum}-${compName.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}-${idx + 1}`,
            yearNumber: yNum,
            yearLabel: yLabel,
            componentName: compName,
            currency: String(c.currency || currency).toUpperCase(),
            isCompulsory: c.isCompulsory !== false,
            paymentFrequency: String(c.paymentFrequency || "Annual"),
            dueDate: String(c.dueDate || ""),
            payableAmount: amt,
            approvedAdjustments: 0,
            approvedPaid: 0,
            pendingApprovalAmount: 0,
            applicableCredits: 0,
            remainingBalance: amt,
            status: "Unpaid",
            adjustmentHistory: [],
          });
        });
      }

      if (snapshotItems.length > 0) {
        const feeAccount = new StudentFeeAccount({
          studentId: newStudent._id,
          studentCode,
          studentName: newStudent.fullName,
          countryName: newStudent.country,
          universityName: newStudent.university,
          courseName: newStudent.course,
          sessionName: newStudent.intakeYear,
          durationYears: 1,
          sourceFeeStructureId: body.sourceFeeStructureId || null,
          sourcePackageCode: String(body.sourcePackageCode || "CUSTOM"),
          sourcePackageVersion: Number(body.sourcePackageVersion || 1),
          currency,
          items: snapshotItems,
          snapshotCreatedAt: new Date(),
        });
        recalculateFeeAccountBalances(feeAccount);
        await feeAccount.save();
      }
    }

    // If initial payment was set, record an initial verified payment entry
    if (paidINR > 0) {
      const pCount = await StudentFeePayment.countDocuments();
      await StudentFeePayment.create({
        studentId: newStudent._id,
        studentName: newStudent.fullName,
        passportNumber: newStudent.passportNumber,
        country: newStudent.country,
        university: newStudent.university,
        receiptNumber: `REC-${new Date().getFullYear()}-${String(pCount + 1042).padStart(5, "0")}`,
        amount: paidINR,
        currency: "INR",
        feeType: "Installment 1",
        paymentMethod: "Bank Transfer (NEFT/RTGS)",
        transactionId: `INIT-DEP-${Date.now()}`,
        status: "Verified",
        paymentDate: new Date().toISOString().split("T")[0],
        verifiedBy: "Super Admin Initial Registration",
        notes: "Initial university seat confirmation deposit registered by Super Admin",
      });
    }

    return NextResponse.json({
      success: true,
      message: `Student ${newStudent.fullName} registered successfully!`,
      student: newStudent,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error registering student";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    const student = await StudentPortalAccount.findById(body._id || body.id);
    if (!student) {
      return NextResponse.json({ success: false, error: "Student not found" }, { status: 404 });
    }

    if (body.fullName !== undefined) student.fullName = body.fullName;
    if (body.passportNumber !== undefined) student.passportNumber = String(body.passportNumber).toUpperCase();
    if (body.dateOfBirth !== undefined) student.dateOfBirth = body.dateOfBirth;
    if (body.gender !== undefined) student.gender = body.gender;
    if (body.aadhaarNumber !== undefined) student.aadhaarNumber = String(body.aadhaarNumber).trim();
    if (body.panNumber !== undefined) student.panNumber = String(body.panNumber).trim().toUpperCase();
    if (body.email !== undefined) student.email = body.email;
    if (body.phone !== undefined) student.phone = body.phone;
    if (body.password !== undefined && String(body.password).trim() !== "") {
      const cleanPass = String(body.password).trim();
      student.password = await bcrypt.hash(cleanPass, 10);
    }
    if (body.fatherName !== undefined) student.fatherName = body.fatherName;
    if (body.fatherPhone !== undefined) student.fatherPhone = body.fatherPhone;
    if (body.motherName !== undefined) student.motherName = body.motherName;
    if (body.motherPhone !== undefined) student.motherPhone = body.motherPhone;
    if (body.emergencyContactName !== undefined) student.emergencyContactName = body.emergencyContactName;
    if (body.emergencyContactRelation !== undefined) student.emergencyContactRelation = body.emergencyContactRelation;
    if (body.address !== undefined) student.address = body.address;
    if (body.pincode !== undefined) student.pincode = body.pincode;
    if (body.state !== undefined) student.state = body.state;
    if (body.city !== undefined) student.city = body.city;
    if (body.country !== undefined) student.country = body.country;
    if (body.university !== undefined) student.university = body.university;
    if (body.course !== undefined) student.course = body.course;
    if (body.intakeYear !== undefined) student.intakeYear = body.intakeYear;
    if (body.admissionRefNo !== undefined) student.admissionRefNo = body.admissionRefNo;
    if (body.stage !== undefined) student.stage = body.stage;
    if (body.assignedCoordinator !== undefined) student.assignedCoordinator = body.assignedCoordinator;
    if (body.emergencyContact !== undefined) student.emergencyContact = body.emergencyContact;
    if (body.isActive !== undefined) student.isActive = body.isActive;
    if (Array.isArray(body.documents)) {
      student.documents = body.documents
        .filter((d: Record<string, unknown>) => d && d.key && d.storageKey)
        .map((d: Record<string, unknown>) => ({
          key: String(d.key),
          category: String(d.category || ""),
          label: String(d.label || ""),
          storageKey: String(d.storageKey),
          fileName: String(d.fileName || ""),
          uploadedAt: d.uploadedAt ? new Date(String(d.uploadedAt)) : new Date(),
        }));
    }

    // Update fees if modified
    if (body.feeStructure) {
      student.feeStructure = {
        ...student.feeStructure,
        ...body.feeStructure,
      };
    }

    if (body.totalFeesINR !== undefined) student.totalFeesINR = Number(body.totalFeesINR);
    if (body.totalFeesUSD !== undefined) student.totalFeesUSD = Number(body.totalFeesUSD);
    if (body.paidFeesINR !== undefined) student.paidFeesINR = Number(body.paidFeesINR);
    if (body.paidFeesUSD !== undefined) student.paidFeesUSD = Number(body.paidFeesUSD);

    student.dueFeesINR = Math.max(0, (student.totalFeesINR || 0) - (student.paidFeesINR || 0));
    student.dueFeesUSD = Math.max(0, (student.totalFeesUSD || 0) - (student.paidFeesUSD || 0));

    await student.save();

    return NextResponse.json({
      success: true,
      message: `Student ${student.fullName} updated successfully!`,
      student,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error updating student";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "Student ID required" }, { status: 400 });
    }

    await StudentPortalAccount.findByIdAndDelete(id);
    return NextResponse.json({
      success: true,
      message: "Student registration record removed successfully",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error deleting student";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
