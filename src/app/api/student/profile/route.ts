import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import { requireStudent } from "@/lib/guards/authGuard";

/**
 * GET /api/student/profile
 * Returns the logged-in student's own profile & documents (derived strictly from verified student JWT).
 */
export async function GET(req: NextRequest) {
  const auth = await requireStudent(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    const student = await StudentPortalAccount.findById(auth.session.studentObjectId)
      .select("-password")
      .lean();
    if (!student) {
      return NextResponse.json({ success: false, error: "Student profile not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, student });
  } catch (err) {
    console.error("GET /api/student/profile error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to load student profile" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/student/profile
 * Allows the logged-in student to self-fill/update their remaining personal details,
 * parent details, emergency contact, address, and private documents.
 * Strictly blocks editing university, fees, paid balances, or account status.
 */
export async function PUT(req: NextRequest) {
  const auth = await requireStudent(req);
  if (auth.error) return auth.error;

  try {
    await dbConnect();
    const student = await StudentPortalAccount.findById(auth.session.studentObjectId);
    if (!student) {
      return NextResponse.json({ success: false, error: "Student profile not found" }, { status: 404 });
    }

    const body = await req.json();

    if (body.fullName !== undefined && String(body.fullName).trim()) {
      student.fullName = String(body.fullName).trim();
    }

    if (body.passportNumber !== undefined && String(body.passportNumber).trim()) {
      const nextPassport = String(body.passportNumber).trim().toUpperCase();
      if (nextPassport !== student.passportNumber) {
        const dup = await StudentPortalAccount.findOne({
          passportNumber: nextPassport,
          _id: { $ne: student._id },
        }).lean();
        if (dup) {
          return NextResponse.json(
            { success: false, error: `Passport number ${nextPassport} is already registered to another student.` },
            { status: 409 }
          );
        }
        student.passportNumber = nextPassport;
      }
    }

    if (body.dateOfBirth !== undefined) student.dateOfBirth = String(body.dateOfBirth).trim();
    if (body.gender !== undefined) student.gender = String(body.gender).trim();
    if (body.aadhaarNumber !== undefined) student.aadhaarNumber = String(body.aadhaarNumber).trim();
    if (body.panNumber !== undefined) student.panNumber = String(body.panNumber).trim().toUpperCase();
    if (body.email !== undefined) student.email = String(body.email).trim().toLowerCase();
    if (body.whatsapp !== undefined) student.whatsapp = String(body.whatsapp).trim();

    // Parent Information
    if (body.fatherName !== undefined) student.fatherName = String(body.fatherName).trim();
    if (body.fatherPhone !== undefined) student.fatherPhone = String(body.fatherPhone).trim();
    if (body.motherName !== undefined) student.motherName = String(body.motherName).trim();
    if (body.motherPhone !== undefined) student.motherPhone = String(body.motherPhone).trim();

    // Emergency Contact
    if (body.emergencyContactName !== undefined) {
      student.emergencyContactName = String(body.emergencyContactName).trim();
    }
    if (body.emergencyContactRelation !== undefined) {
      student.emergencyContactRelation = String(body.emergencyContactRelation).trim();
    }
    if (body.emergencyContact !== undefined) {
      student.emergencyContact = String(body.emergencyContact).trim();
    }

    // Address
    if (body.address !== undefined) student.address = String(body.address).trim();
    if (body.state !== undefined) student.state = String(body.state).trim();
    if (body.city !== undefined) student.city = String(body.city).trim();
    if (body.pincode !== undefined) student.pincode = String(body.pincode).trim();

    // Documents (merge/update sanitized document records)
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

    await student.save();

    const cleanStudent = student.toObject();
    delete cleanStudent.password;

    return NextResponse.json({
      success: true,
      message: "Your profile & documents have been saved successfully!",
      student: cleanStudent,
    });
  } catch (err) {
    console.error("PUT /api/student/profile error:", err);
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Failed to save profile" },
      { status: 500 }
    );
  }
}
