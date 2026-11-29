import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import SiteSetting from "@/models/SiteSetting";

export async function GET() {
  try {
    await dbConnect();
    const adminCount = await User.countDocuments({ role: "admin" });

    return NextResponse.json({
      seeded: adminCount > 0,
      adminCount,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to check admin status" },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    await dbConnect();

    // 1. Check if admin user already exists
    const existingAdmin = await User.findOne({ email: "admin@rareeducation.com" });
    if (existingAdmin) {
      return NextResponse.json({
        success: true,
        message: "Admin account already exists",
        email: existingAdmin.email,
      });
    }

    // 2. Hash default password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("Admin@12345", salt);

    // 3. Create default admin
    const newAdmin = await User.create({
      name: "Rare Admin",
      email: "admin@rareeducation.com",
      password: hashedPassword,
      role: "admin",
      avatar: "",
    });

    // 4. Ensure default SiteSetting exists
    const existingSettings = await SiteSetting.findOne();
    if (!existingSettings) {
      await SiteSetting.create({
        siteName: "Rare Education",
        siteDescription: "World-Class Learning Platform for the Future",
        logoUrl: "/images/logo/main-logo.webp",
        faviconUrl: "/images/logo/fav.webp",
        contactEmail: "contact@rareeducation.com",
        contactPhone: "+91 98765 43210",
        address: "Rare Education Campus",
      });
    }

    return NextResponse.json({
      success: true,
      message: "Admin account created successfully",
      credentials: {
        email: newAdmin.email,
        defaultPassword: "Admin@12345",
      },
    });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to seed admin account" },
      { status: 500 }
    );
  }
}
