import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import dbConnect from "@/lib/dbConnect";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import UniversityFeeStructure from "@/models/UniversityFeeStructure";
import StudentFeeAccount, {
  IStudentFeeItem,
  recalculateFeeAccountBalances,
} from "@/models/StudentFeeAccount";
import InAppNotification from "@/models/InAppNotification";
import { requireStaff } from "@/lib/guards/authGuard";
import { recordAuditLog } from "@/lib/audit";

async function generateUniqueStudentCode(yearStr: string): Promise<string> {
  const year = yearStr.replace(/[^0-9]/g, "").slice(0, 4) || String(new Date().getFullYear());
  const prefix = `RARE-${year}-`;
  const latest = await StudentPortalAccount.findOne({
    studentCode: { $regex: `^${prefix}` },
  })
    .sort({ studentCode: -1 })
    .select("studentCode")
    .lean();

  let seq = 1;
  if (latest?.studentCode) {
    const tail = Number(latest.studentCode.split("-").pop() || 0);
    if (!Number.isNaN(tail)) seq = tail + 1;
  }

  // Ensure uniqueness even under concurrent inserts
  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = `${prefix}${String(seq + attempt).padStart(4, "0")}`;
    const exists = await StudentPortalAccount.exists({ studentCode: candidate });
    if (!exists) return candidate;
  }
  return `${prefix}${Date.now().toString().slice(-4)}`;
}

function generateTempPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#$";
  let out = "Rg";
  const bytes = crypto.randomBytes(8);
  for (let i = 0; i < 8; i++) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

/**
 * POST /api/portal/students/register
 * Authorized Employees & Super Admins only — Student self-registration is strictly disabled.
 * Creates Student Account (unique RARE-YYYY-XXXX, bcrypt temp password, mustChangePassword=true)
 * and attaches an IMMUTABLE admission-time StudentFeeAccount snapshot.
 */
export async function POST(req: NextRequest) {
  const auth = await requireStaff(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    const body = await req.json();

    const fullName = String(body.fullName || "").trim();
    const passportNumber = String(body.passportNumber || "").trim().toUpperCase();
    const dateOfBirth = String(body.dateOfBirth || "").trim();
    const phone = String(body.phone || "").trim();
    const country = String(body.country || "").trim();
    const university = String(body.university || "").trim();
    const course = String(body.course || "MBBS (General Medicine - MD Physician)").trim();
    const academicSession = String(body.academicSession || "2027-2028").trim();

    if (!fullName || !passportNumber || !dateOfBirth || !phone || !country || !university) {
      return NextResponse.json(
        {
          success: false,
          error: "Full Name, Passport Number, DOB, Mobile, Country & University are required.",
        },
        { status: 400 }
      );
    }

    const dupPassport = await StudentPortalAccount.findOne({ passportNumber }).lean();
    if (dupPassport) {
      return NextResponse.json(
        { success: false, error: `A student with passport ${passportNumber} is already registered.` },
        { status: 409 }
      );
    }

    // Resolve applicable master fee structure (by ID or by Country + University + Course + Session)
    let masterStructure = body.feeStructureId
      ? await UniversityFeeStructure.findById(body.feeStructureId).lean()
      : null;

    if (!masterStructure) {
      masterStructure = await UniversityFeeStructure.findOne({
        isActive: true,
        countryName: { $regex: `^${country.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
        universityName: { $regex: `^${university.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
        sessionName: academicSession,
      })
        .sort({ updatedAt: -1 })
        .lean();
    }

    const studentCode = await generateUniqueStudentCode(academicSession);
    const username = studentCode.toLowerCase();
    const tempPassword = generateTempPassword();
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    const totalFromMaster = masterStructure?.grandTotalAmount || Number(body.totalFeesUSD || 0);

    const student = await StudentPortalAccount.create({
      studentCode,
      username,
      password: passwordHash,
      mustChangePassword: true,
      fullName,
      fatherName: String(body.fatherName || "").trim(),
      motherName: String(body.motherName || "").trim(),
      gender: String(body.gender || "").trim(),
      nationality: String(body.nationality || "Indian").trim(),
      passportNumber,
      passportIssueDate: String(body.passportIssueDate || ""),
      passportExpiryDate: String(body.passportExpiryDate || ""),
      passportPlaceOfIssue: String(body.passportPlaceOfIssue || ""),
      dateOfBirth,
      email: String(body.email || "").trim().toLowerCase(),
      phone,
      whatsapp: String(body.whatsapp || phone).trim(),
      address: String(body.address || "").trim(),
      state: String(body.state || "").trim(),
      city: String(body.city || "").trim(),
      country,
      university,
      course,
      intakeYear: academicSession,
      academicSession,
      currentAcademicYear: 1,
      admissionRefNo: String(body.admissionRefNo || studentCode).trim(),
      emergencyContact: String(body.emergencyContact || "").trim(),
      education: body.education || {},
      assignedEmployeeId: auth.session.userId,
      registeredBy: auth.session.name,
      stage: "Application Submitted",
      totalFeesUSD: totalFromMaster,
      paidFeesUSD: 0,
      dueFeesUSD: totalFromMaster,
      isActive: true,
    });

    // Build IMMUTABLE admission-time fee account snapshot
    const snapshotItems: IStudentFeeItem[] = [];
    if (masterStructure && Array.isArray(masterStructure.years)) {
      for (const yr of masterStructure.years) {
        for (let idx = 0; idx < (yr.components || []).length; idx++) {
          const comp = yr.components[idx];
          if (comp.isActive === false) continue;
          const itemKey = `Y${yr.yearNumber}-${comp.componentName
            .toUpperCase()
            .replace(/[^A-Z0-9]+/g, "_")}-${idx + 1}`;
          snapshotItems.push({
            itemKey,
            yearNumber: yr.yearNumber,
            yearLabel: yr.yearLabel || `Year ${yr.yearNumber}`,
            componentName: comp.componentName,
            currency: comp.currency || masterStructure.currency || "USD",
            isCompulsory: comp.isCompulsory !== false,
            paymentFrequency: comp.paymentFrequency || "Annual",
            dueDate: comp.dueDate || "",
            payableAmount: Number(comp.amount || 0),
            approvedAdjustments: 0,
            approvedPaid: 0,
            pendingApprovalAmount: 0,
            applicableCredits: 0,
            remainingBalance: Number(comp.amount || 0),
            status: "Unpaid",
            adjustmentHistory: [],
          });
        }
      }
    }

    const feeAccount = new StudentFeeAccount({
      studentId: student._id,
      studentCode,
      studentName: fullName,
      countryName: country,
      universityName: university,
      courseName: course,
      sessionName: academicSession,
      durationYears: masterStructure?.durationYears || 6,
      sourceFeeStructureId: masterStructure?._id || null,
      sourcePackageCode: masterStructure?.packageCode || "CUSTOM",
      sourcePackageVersion: masterStructure?.currentVersion || 1,
      currency: masterStructure?.currency || "USD",
      items: snapshotItems,
      snapshotCreatedAt: new Date(),
    });
    recalculateFeeAccountBalances(feeAccount);
    await feeAccount.save();

    await recordAuditLog({
      req,
      actorName: auth.session.name,
      actorEmail: auth.session.email,
      action: "CREATE",
      module: "Student Registration",
      recordId: String(student._id),
      description: `Registered student ${fullName} (${studentCode}) for ${university} (${course}, ${academicSession}). Attached fee snapshot ${feeAccount.sourcePackageCode} v${feeAccount.sourcePackageVersion} (${feeAccount.currency} ${feeAccount.totalPayable}).`,
    });

    try {
      await InAppNotification.create({
        title: `New Student Registered: ${studentCode}`,
        message: `${fullName} registered for ${university} (${academicSession}) by ${auth.session.name}.`,
        type: "admission",
        is_read: false,
      });
    } catch {
      // Non-blocking notification
    }

    return NextResponse.json(
      {
        success: true,
        student: {
          _id: student._id,
          studentCode,
          username,
          fullName,
          university,
          country,
          course,
          academicSession,
        },
        credentials: {
          studentId: studentCode,
          username,
          temporaryPassword: tempPassword,
          mustChangePassword: true,
        },
        feeAccount: {
          _id: feeAccount._id,
          currency: feeAccount.currency,
          totalPayable: feeAccount.totalPayable,
          itemsCount: feeAccount.items.length,
          sourcePackageCode: feeAccount.sourcePackageCode,
          sourcePackageVersion: feeAccount.sourcePackageVersion,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/portal/students/register error:", err);
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to register student",
      },
      { status: 500 }
    );
  }
}
