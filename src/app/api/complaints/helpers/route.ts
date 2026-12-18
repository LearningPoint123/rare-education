import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import ComplaintStaff from "@/models/ComplaintStaff";
import StudentPortalAccount from "@/models/StudentPortalAccount";
import PortalUniversity from "@/models/PortalUniversity";
import University from "@/models/University";
import { requireComplaintAccess } from "@/lib/complaints/access";
import { getPermittedUniversities } from "@/lib/complaints/universityScope";

export async function GET(req: NextRequest) {
  const access = await requireComplaintAccess(req);
  if (access.error) return access.error;

  try {
    await dbConnect();

    // Fetch ONLY dedicated ComplaintStaff records — never mix with HR/Salary Users
    const [overseasRaw, indiaRaw, studentsRaw, portalUnisRaw, cmsUnisRaw] =
      await Promise.all([
        ComplaintStaff.find({ isActive: { $ne: false }, teamType: "overseas" })
          .select("_id name email phone designation assignedCountry permittedUniversities")
          .sort({ assignedCountry: 1, name: 1 })
          .lean(),
        ComplaintStaff.find({ isActive: { $ne: false }, teamType: "india" })
          .select("_id name email phone designation assignedCountry")
          .sort({ name: 1 })
          .lean(),
        access.caps.canRegister
          ? StudentPortalAccount.find({ isActive: { $ne: false } })
              .select("_id studentCode admissionRefNo fullName email phone whatsapp country university")
              .sort({ createdAt: -1 })
              .limit(500)
              .lean()
          : Promise.resolve([]),
        PortalUniversity.find({ isActive: { $ne: false } })
          .select("name countryName")
          .sort({ countryName: 1, name: 1 })
          .lean(),
        University.find({ isActive: { $ne: false } })
          .select("name country")
          .sort({ country: 1, name: 1 })
          .lean(),
      ]);

    const mongoliaEmployees = overseasRaw.map((emp) => {
      const unis = getPermittedUniversities(emp);
      return {
        _id: String(emp._id),
        name: emp.name || "",
        email: emp.email || "",
        phone: emp.phone || "",
        designation: emp.designation || "University Coordinator",
        assignedCountry: emp.assignedCountry || "",
        assignedUniversity: unis[0] || "All Campuses",
        assignedUniversities: unis,
      };
    });

    const indiaEmployees = indiaRaw.map((emp) => ({
      _id: String(emp._id),
      name: emp.name || "",
      email: emp.email || "",
      phone: emp.phone || "",
      designation: emp.designation || "India Support Executive",
      assignedCountry: "India",
    }));

    const students = studentsRaw.map((s) => ({
      _id: String(s._id),
      studentCode: s.studentCode || s.admissionRefNo || "",
      fullName: s.fullName || "",
      email: s.email || "",
      phone: s.phone || s.whatsapp || "",
      country: s.country || "",
      university: s.university || "",
    }));

    const universitiesByCountry: Record<string, string[]> = {};
    const addUniversity = (rawCountry: unknown, rawName: unknown) => {
      const country = String(rawCountry || "").trim();
      const name = String(rawName || "").trim();
      if (!name || country.toLowerCase() === "india") return;
      const bucket = country || "Other";
      if (!universitiesByCountry[bucket]) universitiesByCountry[bucket] = [];
      if (!universitiesByCountry[bucket].some((u) => u.toLowerCase() === name.toLowerCase())) {
        universitiesByCountry[bucket].push(name);
      }
    };

    for (const u of portalUnisRaw) addUniversity(u.countryName, u.name);
    for (const u of cmsUnisRaw) addUniversity(u.country, u.name);

    const allUniversities = Object.entries(universitiesByCountry).flatMap(
      ([country, unis]) => unis.map((name) => ({ name, country }))
    );

    return NextResponse.json({
      success: true,
      mongoliaEmployees,
      indiaEmployees,
      students,
      universitiesByCountry,
      allUniversities,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load helper data";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
