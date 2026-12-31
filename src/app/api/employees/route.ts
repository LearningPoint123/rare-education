import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import StaffSalary from "@/models/StaffSalary";
import CompanySetting from "@/models/CompanySetting";
import ActivityLog from "@/models/ActivityLog";
import bcrypt from "bcryptjs";
import { ALL_PERMISSION_KEYS } from "@/lib/permissions";
import { requireSuperAdmin } from "@/lib/guards/authGuard";
import { encryptForSuperAdmin, decryptForSuperAdmin } from "@/lib/crypto/vault";

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const roleFilter = searchParams.get("role");
    const statusFilter = searchParams.get("status");
    const accountTypeFilter = searchParams.get("accountType");
    const search = searchParams.get("search");

    const query: Record<string, unknown> = {};
    if (accountTypeFilter === "partner") {
      query.accountType = "partner";
    } else if (accountTypeFilter !== "all") {
      query.accountType = { $ne: "partner" };
    }
    if (roleFilter && roleFilter !== "All") query.role = roleFilter;
    if (statusFilter && statusFilter !== "All") {
      query.isActive = statusFilter === "Active";
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { agencyName: { $regex: search, $options: "i" } },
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
    const enrichedEmployees = employees.map((emp) => {
      const empRecord = emp as unknown as Record<string, unknown> & {
        name?: string;
        adminViewPasswordEnc?: string;
        isActive?: boolean;
        baseSalary?: number;
      };
      const stats = payoutMap.get((empRecord.name || "").toLowerCase()) || {
        totalPaid: 0,
        totalPending: 0,
        payoutCount: 0,
        lastPaymentDate: "",
      };
      const portalPassword =
        isSuperAdmin && empRecord.adminViewPasswordEnc
          ? decryptForSuperAdmin(empRecord.adminViewPasswordEnc)
          : "";
      const cleanEmp = { ...empRecord };
      delete cleanEmp.adminViewPasswordEnc;
      return {
        ...cleanEmp,
        ...(isSuperAdmin ? { portalPassword } : {}),
        payoutStats: stats,
      };
    });

    // Overview metrics
    const totalEmployees = enrichedEmployees.length;
    const activeEmployees = enrichedEmployees.filter(
      (e) => (e as { isActive?: boolean }).isActive !== false
    ).length;
    const totalMonthlyPayroll = enrichedEmployees.reduce(
      (sum, e) => {
        const item = e as { isActive?: boolean; baseSalary?: number };
        return sum + (item.isActive !== false ? Number(item.baseSalary || 0) : 0);
      },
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
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to load employees";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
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
    const accountType: "staff" | "partner" =
      body.accountType === "partner" ? "partner" : "staff";
    const hashedPassword = await bcrypt.hash(rawPassword, 10);
    const assignedRole =
      accountType === "partner" ? "user" : body.role === "admin" ? "admin" : "user";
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
      accountType,
      agencyName: typeof body.agencyName === "string" ? body.agencyName.trim() : "",
      permissions: assignedPermissions,
      phone: body.phone || "",
      designation:
        (typeof body.designation === "string" && body.designation.trim()) ||
        (accountType === "partner" ? "Official Partner / Agent" : "Staff Consultant"),
      isActive: body.isActive !== undefined ? body.isActive : true,
      baseSalary: Number(body.baseSalary) || 0,
      paidLeavePerMonth: Math.max(0, Math.min(31, Number(body.paidLeavePerMonth) || 0)),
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
      const savedDesignation = String(user.designation || "").trim();
      if (savedDesignation && accountType !== "partner") {
        await CompanySetting.findOneAndUpdate(
          {},
          { $addToSet: { staffDesignations: savedDesignation } },
          { upsert: true }
        );
      }
      const entityLabel = accountType === "partner" ? "Official Partner / Agent" : "employee";
      await ActivityLog.create({
        user_name: "Super Admin",
        action: "created",
        module: accountType === "partner" ? "partners" : "employees",
        record_id: user._id.toString(),
        description: `Created new ${entityLabel} ${user.name} (${user.email})`,
      });
    } catch {}

    const safeUser = user.toObject();
    delete safeUser.password;

    return NextResponse.json({
      success: true,
      message: `${accountType === "partner" ? "Official Partner" : "Employee"} ${user.name} created successfully!`,
      employee: safeUser,
    }, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to create employee";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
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
      if (body.agencyName !== undefined) user.agencyName = String(body.agencyName || "").trim();
      if (body.accountType === "partner" || body.accountType === "staff") {
        user.accountType = body.accountType;
      }
      if (body.phone !== undefined) user.phone = body.phone;
      if (body.designation !== undefined) {
        const cleanDesignation = String(body.designation || "").trim();
        user.designation = cleanDesignation || user.designation;
        if (cleanDesignation && user.accountType !== "partner") {
          await CompanySetting.findOneAndUpdate(
            {},
            { $addToSet: { staffDesignations: cleanDesignation } },
            { upsert: true }
          ).catch(() => {});
        }
      }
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
      if (body.paidLeavePerMonth !== undefined) {
        user.paidLeavePerMonth = Math.max(0, Math.min(31, Number(body.paidLeavePerMonth) || 0));
      }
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
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to update employee";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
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
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to remove employee";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
