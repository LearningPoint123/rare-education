import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import StaffSalary from "@/models/StaffSalary";
import ActivityLog from "@/models/ActivityLog";
import bcrypt from "bcryptjs";
import { ALL_PERMISSION_KEYS } from "@/lib/permissions";
import { requireSuperAdmin } from "@/lib/guards/authGuard";

function getVaultKey(): Buffer {
  const secret =
    process.env.JWT_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "rare-education-super-admin-vault-key";
  return crypto.createHash("sha256").update(secret).digest();
}

function encryptForSuperAdmin(plain: string): string {
  if (!plain) return "";
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getVaultKey(), iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${enc.toString("hex")}`;
}

function decryptForSuperAdmin(payload?: string): string {
  if (!payload || !payload.includes(":")) return "";
  try {
    const [ivHex, tagHex, encHex] = payload.split(":");
    if (!ivHex || !tagHex || !encHex) return "";
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      getVaultKey(),
      Buffer.from(ivHex, "hex")
    );
    decipher.setAuthTag(Buffer.from(tagHex, "hex"));
    const dec = Buffer.concat([
      decipher.update(Buffer.from(encHex, "hex")),
      decipher.final(),
    ]);
    return dec.toString("utf8");
  } catch {
    return "";
  }
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const roleFilter = searchParams.get("role");
    const statusFilter = searchParams.get("status");
    const search = searchParams.get("search");

    const query: Record<string, unknown> = {};
    if (roleFilter && roleFilter !== "All") query.role = roleFilter;
    if (statusFilter && statusFilter !== "All") {
      query.isActive = statusFilter === "Active";
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
        { designation: { $regex: search, $options: "i" } },
        { assignedCountry: { $regex: search, $options: "i" } },
        { assignedUniversity: { $regex: search, $options: "i" } },
      ];
    }

    const superAdminCheck = await requireSuperAdmin(request);
    const isSuperAdmin = !superAdminCheck.error;

    const employees = await User.find(query)
      .select(isSuperAdmin ? "-password +adminViewPasswordEnc" : "-password")
      .sort({ createdAt: -1 })
      .lean();

    // Fetch aggregate payout stats for all employees in one query
    const employeePayouts = await StaffSalary.aggregate([
      {
        $group: {
          _id: "$staffName",
          totalPaid: {
            $sum: { $cond: [{ $eq: ["$status", "Paid"] }, { $ifNull: ["$netSalary", 0] }, 0] },
          },
          totalPending: {
            $sum: { $cond: [{ $ne: ["$status", "Paid"] }, { $ifNull: ["$netSalary", 0] }, 0] },
          },
          payoutCount: { $sum: 1 },
          lastPaymentDate: { $max: "$paymentDate" },
        },
      },
    ]);

    const payoutMap = new Map();
    for (const p of employeePayouts) {
      if (p._id) {
        payoutMap.set(p._id.toLowerCase(), p);
      }
    }

    // Attach payout stats (and decrypted portalPassword ONLY for Super Admin)
    const enrichedEmployees = employees.map((emp: any) => {
      const stats = payoutMap.get((emp.name || "").toLowerCase()) || {
        totalPaid: 0,
        totalPending: 0,
        payoutCount: 0,
        lastPaymentDate: "",
      };
      const portalPassword =
        isSuperAdmin && emp.adminViewPasswordEnc
          ? decryptForSuperAdmin(emp.adminViewPasswordEnc)
          : "";
      const { adminViewPasswordEnc: _hiddenEnc, ...cleanEmp } = emp;
      return {
        ...cleanEmp,
        ...(isSuperAdmin ? { portalPassword } : {}),
        payoutStats: stats,
      };
    });

    // Overview metrics
    const totalEmployees = enrichedEmployees.length;
    const activeEmployees = enrichedEmployees.filter((e) => e.isActive !== false).length;
    const totalMonthlyPayroll = enrichedEmployees.reduce(
      (sum, e) => sum + (e.isActive !== false ? Number(e.baseSalary || 0) : 0),
      0
    );

    return NextResponse.json({
      success: true,
      metrics: {
        totalEmployees,
        activeEmployees,
        totalMonthlyPayroll,
      },
      employees: enrichedEmployees,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();

    if (!body.name || !body.email) {
      return NextResponse.json(
        { success: false, error: "Employee Name and Email are required" },
        { status: 400 }
      );
    }

    const existing = await User.findOne({ email: body.email.toLowerCase() });
    if (existing) {
      return NextResponse.json(
        { success: false, error: "User with this email already exists" },
        { status: 400 }
      );
    }

    const rawPassword = String(body.password || "Rare@12345").trim() || "Rare@12345";
    const hashedPassword = await bcrypt.hash(rawPassword, 10);
    const assignedRole = body.role === "admin" ? "admin" : "user";
    const assignedPermissions =
      assignedRole === "admin"
        ? ALL_PERMISSION_KEYS
        : Array.isArray(body.permissions)
        ? body.permissions.filter((p: unknown) => typeof p === "string")
        : [];

    const normalizedUnis: string[] = Array.isArray(body.assignedUniversities)
      ? Array.from(
          new Set(
            body.assignedUniversities
              .map((u: unknown) => (typeof u === "string" ? u.trim() : ""))
              .filter(Boolean)
          )
        )
      : body.assignedUniversity
      ? [String(body.assignedUniversity).trim()]
      : [];

    const primaryUni =
      normalizedUnis[0] ||
      (typeof body.assignedUniversity === "string" && body.assignedUniversity.trim()) ||
      (body.assignedCountry === "India"
        ? "India Head Office"
        : "Samarkand State Medical University");

    const user = await User.create({
      name: body.name.trim(),
      email: body.email.toLowerCase().trim(),
      password: hashedPassword,
      adminViewPasswordEnc: encryptForSuperAdmin(rawPassword),
      role: assignedRole,
      permissions: assignedPermissions,
      phone: body.phone || "",
      designation: body.designation || "Staff Consultant",
      isActive: body.isActive !== undefined ? body.isActive : true,
      baseSalary: Number(body.baseSalary) || 0,
      feeType: body.feeType || "Monthly Fixed",
      commissionRate: Number(body.commissionRate) || 0,
      assignedCountry: body.assignedCountry || "Uzbekistan",
      assignedUniversity: primaryUni,
      assignedUniversities:
        normalizedUnis.length > 0 ? normalizedUnis : [primaryUni],
      bankDetails: {
        bankName: body.bankDetails?.bankName || "",
        accountNumber: body.bankDetails?.accountNumber || "",
        ifscOrSwift: body.bankDetails?.ifscOrSwift || "",
        upiId: body.bankDetails?.upiId || "",
      },
      panNumber: (body.panNumber || "").toUpperCase().trim(),
      joiningDate: body.joiningDate || new Date().toISOString().split("T")[0],
      notes: body.notes || "",
    });

    try {
      await ActivityLog.create({
        user_name: "Super Admin",
        action: "created",
        module: "employees",
        record_id: user._id.toString(),
        description: `Created new employee ${user.name} (${user.email}) - Base Fee: ₹${user.baseSalary || 0}`,
      });
    } catch {}

    const safeUser = user.toObject();
    delete safeUser.password;

    return NextResponse.json({
      success: true,
      message: `Employee ${user.name} created successfully!`,
      employee: safeUser,
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();

    if (!body.id) {
      return NextResponse.json({ success: false, error: "User ID is required" }, { status: 400 });
    }

    const user = await User.findById(body.id);
    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    if (body.toggleStatus) {
      user.isActive = !user.isActive;
    } else if (body.updatePermissionsOnly && Array.isArray(body.permissions)) {
      user.permissions = body.permissions.filter((p: unknown) => typeof p === "string");
      if (body.role === "admin" || body.role === "user") {
        user.role = body.role;
      }
    } else {
      if (body.name) user.name = body.name.trim();
      if (body.phone !== undefined) user.phone = body.phone;
      if (body.designation !== undefined) user.designation = body.designation;
      if (body.role) user.role = body.role;
      if (Array.isArray(body.permissions)) {
        user.permissions =
          (body.role || user.role) === "admin"
            ? ALL_PERMISSION_KEYS
            : body.permissions.filter((p: unknown) => typeof p === "string");
      } else if (body.role === "admin") {
        user.permissions = ALL_PERMISSION_KEYS;
      }
      if (body.password && String(body.password).trim()) {
        const cleanPass = String(body.password).trim();
        user.password = await bcrypt.hash(cleanPass, 10);
        user.adminViewPasswordEnc = encryptForSuperAdmin(cleanPass);
      }
      if (body.baseSalary !== undefined) user.baseSalary = Number(body.baseSalary);
      if (body.feeType !== undefined) user.feeType = body.feeType;
      if (body.commissionRate !== undefined) user.commissionRate = Number(body.commissionRate);
      if (body.assignedCountry !== undefined) user.assignedCountry = body.assignedCountry;
      if (Array.isArray(body.assignedUniversities)) {
        const cleanedUnis: string[] = Array.from(
          new Set(
            body.assignedUniversities
              .map((u: unknown) => (typeof u === "string" ? u.trim() : ""))
              .filter(Boolean)
          )
        );
        user.assignedUniversities = cleanedUnis;
        user.assignedUniversity =
          cleanedUnis[0] ||
          (typeof body.assignedUniversity === "string" ? body.assignedUniversity.trim() : "") ||
          "All Campuses";
      } else if (body.assignedUniversity !== undefined) {
        user.assignedUniversity = body.assignedUniversity;
        if (body.assignedUniversity) {
          user.assignedUniversities = [String(body.assignedUniversity).trim()];
        }
      }
      if (body.bankDetails) {
        user.bankDetails = {
          bankName: body.bankDetails.bankName || "",
          accountNumber: body.bankDetails.accountNumber || "",
          ifscOrSwift: body.bankDetails.ifscOrSwift || "",
          upiId: body.bankDetails.upiId || "",
        };
      }
      if (body.panNumber !== undefined) user.panNumber = body.panNumber.toUpperCase().trim();
      if (body.joiningDate !== undefined) user.joiningDate = body.joiningDate;
      if (body.notes !== undefined) user.notes = body.notes;
    }

    await user.save();

    try {
      const logDesc = body.toggleStatus
        ? `${user.isActive ? "Activated" : "Suspended"} employee login access for ${user.name}`
        : body.updatePermissionsOnly
        ? `Updated permissions for ${user.name} (${user.role === "admin" ? "Super Admin" : (user.permissions || []).join(", ") || "Revoked All"})`
        : `Updated staff profile & compensation terms for ${user.name} (${user.email})`;

      await ActivityLog.create({
        user_name: "Super Admin",
        action: body.updatePermissionsOnly ? "permissions_updated" : "updated",
        module: "employees",
        record_id: user._id.toString(),
        description: logDesc,
      });
    } catch {}

    const safeUser = user.toObject();
    delete safeUser.password;

    return NextResponse.json({
      success: true,
      message: `Employee ${user.name} updated successfully!`,
      employee: safeUser,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "Employee ID is required" }, { status: 400 });
    }

    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ success: false, error: "Employee not found" }, { status: 404 });
    }

    const userName = user.name;
    await User.findByIdAndDelete(id);

    try {
      await ActivityLog.create({
        user_name: "Super Admin",
        action: "deleted",
        module: "employees",
        record_id: id,
        description: `Deleted employee profile: ${userName}`,
      });
    } catch {}

    return NextResponse.json({
      success: true,
      message: `Employee ${userName} removed successfully!`,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
