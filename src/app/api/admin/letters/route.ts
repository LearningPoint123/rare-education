import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import GeneratedLetter, { LetterType } from "@/models/GeneratedLetter";
import StudentPortalAccount from "@/models/StudentPortalAccount";

const SAMPLE_LETTERS = [
  {
    refNumber: "RE/UG/MBBS/ADMN/2026/021",
    letterType: "fresh_admission" as LetterType,
    recipientName: "ARHAM KHAN",
    passportOrReg: "P8726154",
    courseOrSubject: "Bachelor of Medicine and Bachelor of Surgery (MBBS)",
    issueDate: "2026-03-15",
    status: "Issued" as const,
    createdBy: "Super Admin",
    letterData: {
      ref_number: "RE/UG/MBBS/ADMN/2026/021",
      issue_date: "15.03.2026",
      student_name: "ARHAM KHAN",
      date_of_birth: "14.07.2004",
      nationality: "INDIAN",
      passport_number: "P8726154",
      course_name: "Bachelor of Medicine and Bachelor of Surgery (MBBS)",
      course_code: "MBBS",
      study_mode: "Full-Time (English Medium)",
      academic_year: "2026-2027 Academic Year (Fall Intake)",
      admission_type: "fresh",
      organization_name: "Rare Education Consultancy Pvt Ltd",
      university_name: "Samarkand State Medical University",
      office_address: "H.No.35, Near Canara Bank, PO: Khanapara, Dispur, Kamrup Metro, Assam 781022",
      office_phone: "+91 8707525025",
      office_email: "info@rareeducation.in",
      office_website: "https://rareeducation.in",
      signatory_name: "Rahul Sharma (Rahul Sir)",
      signatory_designation: "Director & Authorized Signatory",
    },
  },
  {
    refNumber: "RE/TRF/MBBS/ADMN/2026/022",
    letterType: "transfer_admission" as LetterType,
    recipientName: "ZAINAB FATIMA",
    passportOrReg: "M4518290",
    courseOrSubject: "Bachelor of Medicine and Bachelor of Surgery (MBBS)",
    issueDate: "2026-03-20",
    status: "Issued" as const,
    createdBy: "Super Admin",
    letterData: {
      ref_number: "RE/TRF/MBBS/ADMN/2026/022",
      issue_date: "20.03.2026",
      student_name: "ZAINAB FATIMA",
      date_of_birth: "09.11.2003",
      nationality: "INDIAN",
      passport_number: "M4518290",
      course_name: "Bachelor of Medicine and Bachelor of Surgery (MBBS)",
      course_code: "MBBS",
      study_mode: "Full-Time (English Medium)",
      academic_year: "2026-2027 Academic Year (Fall Intake)",
      admission_type: "transfer",
      previous_institution: "Kyrgyz State Medical Academy (Bishkek)",
      organization_name: "Rare Education Consultancy Pvt Ltd",
      university_name: "Tashkent Medical Academy",
      office_address: "H.No.35, Near Canara Bank, PO: Khanapara, Dispur, Kamrup Metro, Assam 781022",
      office_phone: "+91 8707525025",
      office_email: "info@rareeducation.in",
      office_website: "https://rareeducation.in",
      signatory_name: "Rahul Sharma (Rahul Sir)",
      signatory_designation: "Director & Authorized Signatory",
    },
  },
  {
    refNumber: "REC/B2B/2026-27/0014",
    letterType: "valuable_partner" as LetterType,
    recipientName: "APEX OVERSEAS EDUCATION CONSULTANCY",
    passportOrReg: "REG/DL/2024/9812",
    courseOrSubject: "International Student Recruitment & Academic Exchange Alliance",
    issueDate: "2026-03-10",
    status: "Issued" as const,
    createdBy: "Super Admin",
    letterData: {
      ref_number: "REC/B2B/2026-27/0014",
      partnership_agreement_ref: "REG/DL/2024/9812",
      issue_date: "10 March 2026",
      academic_session: "2026–2027",
      validity_text: "For the 2026–2027 admission session, unless withdrawn earlier in writing",
      recommending_partner: "Rare Education Consultancy Pvt Ltd, India",
      recommending_partner_short: "Rare Education",
      org_name: "APEX OVERSEAS EDUCATION CONSULTANCY",
      reg_number: "REG/DL/2024/9812",
      country: "India",
      address: "Suite 402, Barakhamba Road, Connaught Place, New Delhi 110001, India",
      rep_name: "Vikram Malhotra",
      rep_designation: "Managing Director",
      email: "delhi@apexoverseas.in",
      phone: "+91 98110 54321",
      partner_type: "valuable",
      agreement_start_date: "10.03.2026",
      agreement_end_date: "09.03.2027",
      signatory_name: "Rahul Sharma (Rahul Sir)",
      signatory_designation: "Director & Authorized Signatory",
    },
  },
  {
    refNumber: "REC/B2B/2026-27/0015",
    letterType: "official_partner" as LetterType,
    recipientName: "GLOBAL HORIZON STUDY ABROAD LTD",
    passportOrReg: "CIN/U80903MH2023PTC412",
    courseOrSubject: "Official Representative Agency Charter & Institutional Mandate",
    issueDate: "2026-03-12",
    status: "Issued" as const,
    createdBy: "Super Admin",
    letterData: {
      ref_number: "REC/B2B/2026-27/0015",
      partnership_agreement_ref: "CIN/U80903MH2023PTC412",
      issue_date: "12 March 2026",
      academic_session: "2026–2027",
      validity_text: "For the 2026–2027 admission session, unless withdrawn earlier in writing",
      recommending_partner: "Rare Education Consultancy Pvt Ltd, India",
      recommending_partner_short: "Rare Education",
      org_name: "GLOBAL HORIZON STUDY ABROAD LTD",
      reg_number: "CIN/U80903MH2023PTC412",
      country: "India",
      address: "7th Floor, Trade Center, Bandra Kurla Complex (BKC), Mumbai 400051, India",
      rep_name: "Pooja Deshmukh",
      rep_designation: "Chief Executive Officer",
      email: "contact@globalhorizon.edu",
      phone: "+91 99201 88765",
      partner_type: "official",
      agreement_start_date: "12.03.2026",
      agreement_end_date: "11.03.2027",
      signatory_name: "Rahul Sharma (Rahul Sir)",
      signatory_designation: "Director & Authorized Signatory",
    },
  },
];

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim() || "";
    const type = searchParams.get("type")?.trim() || "";
    const dateFrom = searchParams.get("dateFrom")?.trim() || "";
    const dateTo = searchParams.get("dateTo")?.trim() || "";

    // Auto-seed sample letters if collection is empty
    const count = await GeneratedLetter.countDocuments();
    if (count === 0) {
      await GeneratedLetter.insertMany(SAMPLE_LETTERS);
    }

    const query: Record<string, any> = {};

    if (search) {
      query.$or = [
        { refNumber: { $regex: search, $options: "i" } },
        { recipientName: { $regex: search, $options: "i" } },
        { passportOrReg: { $regex: search, $options: "i" } },
        { courseOrSubject: { $regex: search, $options: "i" } },
      ];
    }

    if (type && type !== "All") {
      query.letterType = type;
    }

    if (dateFrom || dateTo) {
      query.issueDate = {};
      if (dateFrom) query.issueDate.$gte = dateFrom;
      if (dateTo) query.issueDate.$lte = dateTo;
    }

    const letters = await GeneratedLetter.find(query).sort({ createdAt: -1 }).lean();

    // Calculate aggregated metrics
    const totalDocs = await GeneratedLetter.countDocuments();
    const admissionsCount = await GeneratedLetter.countDocuments({
      letterType: { $in: ["fresh_admission", "transfer_admission"] },
    });
    const agreementsCount = await GeneratedLetter.countDocuments({
      letterType: { $in: ["valuable_partner", "official_partner"] },
    });

    const todayDate = new Date().toISOString().split("T")[0];
    const todayCount = await GeneratedLetter.countDocuments({
      createdAt: {
        $gte: new Date(new Date().setHours(0, 0, 0, 0)),
      },
    });

    return NextResponse.json({
      success: true,
      data: letters.map((l: any) => ({
        ...l,
        _id: l._id.toString(),
      })),
      stats: {
        totalDocs,
        admissions: admissionsCount,
        agreements: agreementsCount,
        todayCount,
      },
    });
  } catch (error: any) {
    console.error("GET /api/admin/letters error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch letters" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    const {
      workflowType, // 'admission' or 'agreement'
      letterType, // 'fresh_admission' | 'transfer_admission' | 'valuable_partner' | 'official_partner'
      // Student details
      studentName,
      dateOfBirth,
      passportNumber,
      nationality,
      universityName,
      courseName,
      courseCode,
      studyMode,
      admissionType, // 'fresh' or 'transfer'
      previousInstitution,
      // Partner details
      orgName,
      regNumber,
      repName,
      repDesignation,
      officeAddress,
      partnerCountry,
      email,
      phone,
      academicSession,
      recommendingPartner,
      // Metadata
      issueDate,
      customRefNumber,
    } = body;

    const totalExisting = await GeneratedLetter.countDocuments();
    const nextSeq = totalExisting + 21;

    let finalRefNumber = customRefNumber?.trim() || "";
    let finalLetterType: LetterType = "fresh_admission";
    let recipientName = "";
    let passportOrReg = "";
    let courseOrSubject = "";
    let letterPayload: Record<string, any> = {};

    const formattedDate = issueDate
      ? issueDate
      : new Date().toISOString().split("T")[0];

    if (workflowType === "agreement" || letterType === "valuable_partner" || letterType === "official_partner") {
      // -------------------------------------------------------------
      // PARTNER AGREEMENT LETTER WORKFLOW
      // -------------------------------------------------------------
      finalLetterType = letterType === "official_partner" ? "official_partner" : "valuable_partner";
      recipientName = (orgName || "").trim().toUpperCase();
      passportOrReg = (regNumber || "").trim();
      courseOrSubject =
        finalLetterType === "official_partner"
          ? "Official Representative Agency Charter & Institutional Mandate"
          : "International Student Recruitment & Academic Exchange Alliance";

      if (!recipientName) {
        return NextResponse.json(
          { success: false, error: "Company / Organization name is required" },
          { status: 400 }
        );
      }

      const session = academicSession || "2026–2027";
      const sessionShort = session.replace(/–|—/, "-").replace(/(\d{4})-20(\d{2})/, "$1-$2");
      const paddedSeq = String(nextSeq).padStart(4, "0");

      if (!finalRefNumber) {
        finalRefNumber = `REC/B2B/${sessionShort}/${paddedSeq}`;
      }

      letterPayload = {
        ref_number: finalRefNumber,
        partnership_agreement_ref: passportOrReg,
        issue_date: formattedDate,
        academic_session: session,
        validity_text: `For the ${session} admission session, unless withdrawn earlier in writing`,
        recommending_partner: recommendingPartner || "Rare Education Consultancy Pvt Ltd, India",
        recommending_partner_short: (recommendingPartner || "Rare Education Consultancy Pvt Ltd").split(",")[0].trim(),
        org_name: recipientName,
        reg_number: passportOrReg,
        country: partnerCountry || "India",
        address: officeAddress || "",
        rep_name: repName || "Authorized Representative",
        rep_designation: repDesignation || "Owner",
        email: email || "",
        phone: phone || "",
        partner_type: finalLetterType === "official_partner" ? "official" : "valuable",
        agreement_start_date: formattedDate,
        agreement_end_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        signatory_name: "Rahul Sharma (Rahul Sir)",
        signatory_designation: "Director & Authorized Signatory",
      };
    } else {
      // -------------------------------------------------------------
      // ADMISSION LETTER WORKFLOW (Fresh / Transfer)
      // -------------------------------------------------------------
      finalLetterType = admissionType === "transfer" ? "transfer_admission" : "fresh_admission";
      recipientName = (studentName || "").trim().toUpperCase();
      passportOrReg = (passportNumber || "").trim().toUpperCase();
      courseOrSubject = courseName || "Bachelor of Medicine and Bachelor of Surgery (MBBS)";

      if (!recipientName || !passportOrReg) {
        return NextResponse.json(
          { success: false, error: "Student name and passport number are required" },
          { status: 400 }
        );
      }

      const code = (courseCode || "MBBS").toUpperCase();
      const typeCode = finalLetterType === "transfer_admission" ? "TRF" : "ADMN";

      if (!finalRefNumber) {
        finalRefNumber = `RE/UG/${code}/${typeCode}/${nextSeq}`;
      }

      const chosenUni = universityName || "Samarkand State Medical University";

      letterPayload = {
        ref_number: finalRefNumber,
        issue_date: formattedDate,
        student_name: recipientName,
        date_of_birth: dateOfBirth || "N/A",
        nationality: (nationality || "INDIAN").toUpperCase(),
        passport_number: passportOrReg,
        course_name: courseOrSubject,
        course_code: code,
        study_mode: studyMode || "Full-Time (English Medium)",
        academic_year: "2026-2027 Academic Year (Fall Intake)",
        admission_type: finalLetterType === "transfer_admission" ? "transfer" : "fresh",
        previous_institution: previousInstitution || "",
        organization_name: "Rare Education Consultancy Pvt Ltd",
        university_name: chosenUni,
        office_address: "H.No.35, Near Canara Bank, PO: Khanapara, Dispur, Kamrup Metro, Assam 781022",
        office_phone: "+91 8707525025",
        office_email: "info@rareeducation.in",
        office_website: "https://rareeducation.in",
        signatory_name: "Rahul Sharma (Rahul Sir)",
        signatory_designation: "Director & Authorized Signatory",
      };

      // Also upsert student in StudentPortalAccount
      try {
        const existingStudent = await StudentPortalAccount.findOne({
          passportNumber: passportOrReg,
        });

        if (existingStudent) {
          existingStudent.fullName = recipientName;
          existingStudent.dateOfBirth = dateOfBirth || existingStudent.dateOfBirth;
          existingStudent.course = courseOrSubject;
          existingStudent.admissionRefNo = finalRefNumber;
          existingStudent.admissionType = finalLetterType === "transfer_admission" ? "transfer" : "fresh";
          if (chosenUni) existingStudent.university = chosenUni;
          if (previousInstitution) existingStudent.previousInstitution = previousInstitution;
          await existingStudent.save();
        } else {
          await StudentPortalAccount.create({
            fullName: recipientName,
            passportNumber: passportOrReg,
            dateOfBirth: dateOfBirth || "2004-01-01",
            email: email || `${passportOrReg.toLowerCase()}@student.rareedu.com`,
            phone: phone || "+91 8707525025",
            state: "Assam",
            city: "Dispur",
            country: nationality || "India",
            university: chosenUni,
            course: courseOrSubject,
            intakeYear: "2026-2027",
            admissionRefNo: finalRefNumber,
            admissionType: finalLetterType === "transfer_admission" ? "transfer" : "fresh",
            previousInstitution: previousInstitution || "",
            stage: "Admission Letter Issued",
            totalFeesUSD: 3400,
            totalFeesINR: 285000,
            paidFeesUSD: 500,
            paidFeesINR: 42000,
            dueFeesUSD: 2900,
            dueFeesINR: 243000,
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
            assignedCoordinator: "Rahul Sharma (Rahul Sir) / Rare Education",
            isActive: true,
          });
        }
      } catch (stuErr) {
        console.warn("Could not sync StudentPortalAccount:", stuErr);
      }
    }

    const created = await GeneratedLetter.create({
      refNumber: finalRefNumber,
      letterType: finalLetterType,
      recipientName,
      passportOrReg,
      courseOrSubject,
      issueDate: formattedDate,
      letterData: letterPayload,
      status: "Issued",
      createdBy: "Super Admin",
    });

    return NextResponse.json({
      success: true,
      message: `Document registered successfully with Ref: ${finalRefNumber}`,
      data: created,
      letterId: created._id.toString(),
    });
  } catch (error: any) {
    console.error("POST /api/admin/letters error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create document" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Letter ID is required" },
        { status: 400 }
      );
    }

    const deleted = await GeneratedLetter.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Letter record not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Letter removed from registry successfully",
    });
  } catch (error: any) {
    console.error("DELETE /api/admin/letters error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete document" },
      { status: 500 }
    );
  }
}
