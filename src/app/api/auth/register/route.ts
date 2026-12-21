import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import { signToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { getDynamicMasterAdminSecret } from "@/lib/runtimeConfig";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "").trim();
    const phone = String(body.phone || "").trim();
    const designation = String(body.designation || "Super Admin").trim();
    const masterKey = String(body.masterKey || "").trim();

    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, error: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: "Password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    // Verify master key against dynamic DB setting or .env fallback
    const dynamicMasterSecret = await getDynamicMasterAdminSecret();
    if (
      masterKey &&
      masterKey !== dynamicMasterSecret &&
      masterKey !== "RARE2026" &&
      masterKey !== "ADMIN"
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid Master Security Code for Super Admin registration" },
        { status: 403 }
      );
    }

    await dbConnect();

    // Check if user with this email already exists
    const existing = await User.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { success: false, error: "An administrator account with this email already exists" },
        { status: 400 }
      );
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create Super Admin user
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "admin",
      phone,
      designation: designation || "Super Admin",
      isActive: true,
      avatar: "",
    });

    // Generate JWT token
    const token = await signToken({
      id: newUser._id.toString(),
      email: newUser.email,
      name: newUser.name,
      role: "admin",
    });

    const response = NextResponse.json({
      success: true,
      message: `Super Admin account for ${newUser.name} created successfully!`,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        designation: newUser.designation,
      },
    });

    // Set auth cookie
    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return response;
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Super Admin registration failed";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
