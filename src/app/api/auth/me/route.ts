import { NextRequest, NextResponse } from "next/server";
import { verifyToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import ComplaintStaff from "@/models/ComplaintStaff";
import { ALL_PERMISSION_KEYS } from "@/lib/permissions";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const payload = await verifyToken(token);
  if (!payload || !payload.id) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  try {
    await dbConnect();

    if (payload.staffSource === "complaint_staff") {
      const cStaff = await ComplaintStaff.findById(payload.id).select("-password").lean();
      if (!cStaff || cStaff.isActive === false) {
        return NextResponse.json(
          { authenticated: false, reason: "Account inactive or removed" },
          { status: 401 }
        );
      }

      const staffPermissions =
        cStaff.teamType === "india"
          ? ["complaints_india"]
          : ["complaints_mongolia"];

      return NextResponse.json({
        authenticated: true,
        user: {
          id: String(cStaff._id),
          email: cStaff.email,
          name: cStaff.name,
          role: "user",
          staffSource: "complaint_staff",
          teamType: cStaff.teamType,
          assignedCountry: cStaff.assignedCountry,
          permittedUniversities: cStaff.permittedUniversities || [],
          designation: cStaff.designation || "",
          permissions: staffPermissions,
        },
      });
    }

    const liveUser = await User.findById(payload.id).select("-password").lean();

    // If account was deleted or deactivated by Super Admin, reject immediately
    if (!liveUser || liveUser.isActive === false) {
      return NextResponse.json({ authenticated: false, reason: "Account inactive or removed" }, { status: 401 });
    }

    const permissions: string[] =
      liveUser.role === "admin"
        ? [...ALL_PERMISSION_KEYS]
        : Array.isArray(liveUser.permissions)
        ? Array.from(liveUser.permissions, (p) => String(p))
        : [];

    return NextResponse.json({
      authenticated: true,
      user: {
        id: String(liveUser._id),
        email: liveUser.email,
        name: liveUser.name,
        role: liveUser.role,
        staffSource: "user",
        accountType: liveUser.accountType === "partner" ? "partner" : "staff",
        agencyName: liveUser.agencyName || "",
        designation: liveUser.designation || "",
        permissions,
      },
    });
  } catch {
    return NextResponse.json({
      authenticated: true,
      user: {
        ...payload,
        permissions:
          payload.role === "admin"
            ? ALL_PERMISSION_KEYS
            : Array.isArray(payload.permissions)
            ? payload.permissions
            : [],
      },
    });
  }
}
