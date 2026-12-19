import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import ComplaintStaff from "@/models/ComplaintStaff";
import { signToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { ALL_PERMISSION_KEYS } from "@/lib/permissions";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    await dbConnect();

    const normalizedEmail = email.toLowerCase().trim();

    // 1. Check HR / Core Staff & Super Admin (User collection)
    const user = await User.findOne({ email: normalizedEmail }).select("+password");

    if (user) {
      if (user.isActive === false) {
        return NextResponse.json(
          { error: "Access revoked: Your account has been suspended by Super Admin." },
          { status: 403 }
        );
      }

      const isMatch = await bcrypt.compare(password, user.password || "");
      if (!isMatch) {
        return NextResponse.json(
          { error: "Invalid email or password" },
          { status: 401 }
        );
      }

      const userPermissions: string[] =
        user.role === "admin"
          ? [...ALL_PERMISSION_KEYS]
          : Array.isArray(user.permissions)
          ? Array.from(user.permissions, (p) => String(p))
          : [];

      if (user.role !== "admin" && userPermissions.length === 0) {
        return NextResponse.json(
          { error: "Access denied: No admin permissions assigned to your account. Contact Super Admin." },
          { status: 403 }
        );
      }

      const accountType: "staff" | "partner" =
        user.accountType === "partner" ? "partner" : "staff";

      const token = await signToken({
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
        staffSource: "user",
        accountType,
        permissions: userPermissions,
      });

      const response = NextResponse.json({
        success: true,
        message: "Login successful",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          staffSource: "user",
          accountType,
          agencyName: user.agencyName || "",
          permissions: userPermissions,
        },
      });

      response.cookies.set({
        name: AUTH_COOKIE_NAME,
        value: token,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60,
        path: "/",
      });

      return response;
    }

    // 2. Check Dedicated Complaint Staff (ComplaintStaff collection — separate from HR/Salary)
    const complaintStaff = await ComplaintStaff.findOne({ email: normalizedEmail }).select(
      "+password"
    );

    if (!complaintStaff) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    if (complaintStaff.isActive === false) {
      return NextResponse.json(
        { error: "Access revoked: Your Complaint Support account is currently inactive." },
        { status: 403 }
      );
    }

    const isStaffMatch = await bcrypt.compare(password, complaintStaff.password || "");
    if (!isStaffMatch) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const staffPermissions =
      complaintStaff.teamType === "india"
        ? ["complaints_india"]
        : ["complaints_mongolia"];

    const staffToken = await signToken({
      id: complaintStaff._id.toString(),
      email: complaintStaff.email,
      name: complaintStaff.name,
      role: "user",
      staffSource: "complaint_staff",
      teamType: complaintStaff.teamType,
      permissions: staffPermissions,
    });

    const staffResponse = NextResponse.json({
      success: true,
      message: "Login successful",
      user: {
        id: complaintStaff._id,
        name: complaintStaff.name,
        email: complaintStaff.email,
        role: "user",
        staffSource: "complaint_staff",
        teamType: complaintStaff.teamType,
        assignedCountry: complaintStaff.assignedCountry,
        permittedUniversities: complaintStaff.permittedUniversities || [],
        permissions: staffPermissions,
      },
    });

    staffResponse.cookies.set({
      name: AUTH_COOKIE_NAME,
      value: staffToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    return staffResponse;
  } catch (error) {
    console.error("Login Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
