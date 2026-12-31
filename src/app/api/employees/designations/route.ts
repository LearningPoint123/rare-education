import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import CompanySetting from "@/models/CompanySetting";
import User from "@/models/User";

export const DEFAULT_STAFF_DESIGNATIONS = [
  "Local Coordinator",
  "Hostel Warden",
  "Senior Counselor",
  "University Liaison",
  "Admission Officer",
  "Faculty / FMGE Mentor",
  "Branch Manager",
  "HR Manager",
  "Accounts Executive",
  "Operations Executive",
];

function mergeDesignations(...lists: Array<Array<string | null | undefined>>): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const list of lists) {
    for (const raw of list) {
      const clean = String(raw || "").trim();
      if (!clean) continue;
      const key = clean.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        result.push(clean);
      }
    }
  }
  return result;
}

export async function GET() {
  try {
    await connectDB();
    const [settings, usedDesignations] = await Promise.all([
      CompanySetting.findOne().select("staffDesignations").lean(),
      User.distinct("designation", { accountType: { $ne: "partner" } }),
    ]);

    const saved = Array.isArray(settings?.staffDesignations)
      ? settings.staffDesignations
      : [];
    const designations = mergeDesignations(
      DEFAULT_STAFF_DESIGNATIONS,
      saved,
      usedDesignations as string[]
    );

    return NextResponse.json({
      success: true,
      designations,
      customDesignations: saved,
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to load designations",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();
    const clean = String(body.designation || "").trim();

    if (!clean) {
      return NextResponse.json(
        { success: false, error: "Designation name is required." },
        { status: 400 }
      );
    }

    let settings = await CompanySetting.findOne();
    if (!settings) {
      settings = await CompanySetting.create({ staffDesignations: [clean] });
    } else {
      const current = Array.isArray(settings.staffDesignations)
        ? settings.staffDesignations
        : [];
      const exists = current.some((d) => d.toLowerCase() === clean.toLowerCase());
      if (!exists) {
        settings.staffDesignations = [...current, clean];
        await settings.save();
      }
    }

    const usedDesignations = await User.distinct("designation", {
      accountType: { $ne: "partner" },
    });
    const saved = Array.isArray(settings.staffDesignations)
      ? settings.staffDesignations
      : [];
    const designations = mergeDesignations(
      DEFAULT_STAFF_DESIGNATIONS,
      saved,
      usedDesignations as string[]
    );

    return NextResponse.json(
      {
        success: true,
        designation: clean,
        designations,
        customDesignations: saved,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to save designation",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    let target = String(searchParams.get("name") || "").trim();
    if (!target) {
      try {
        const body = await request.json();
        target = String(body.designation || "").trim();
      } catch {
        // Ignore empty body
      }
    }

    if (!target) {
      return NextResponse.json(
        { success: false, error: "Designation name is required." },
        { status: 400 }
      );
    }

    const settings = await CompanySetting.findOne();
    if (settings && Array.isArray(settings.staffDesignations)) {
      settings.staffDesignations = settings.staffDesignations.filter(
        (d) => d.toLowerCase() !== target.toLowerCase()
      );
      await settings.save();
    }

    const usedDesignations = await User.distinct("designation", {
      accountType: { $ne: "partner" },
    });
    const saved = Array.isArray(settings?.staffDesignations)
      ? settings.staffDesignations
      : [];
    const designations = mergeDesignations(
      DEFAULT_STAFF_DESIGNATIONS,
      saved,
      usedDesignations as string[]
    );

    return NextResponse.json({
      success: true,
      designations,
      customDesignations: saved,
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to delete designation",
      },
      { status: 500 }
    );
  }
}
