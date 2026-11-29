import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import CourseProgram from "@/models/CourseProgram";
import StudentPortalAccount from "@/models/StudentPortalAccount";

const DEFAULT_COURSES = [
  {
    courseName: "Bachelor of Medicine and Bachelor of Surgery (MBBS)",
    courseCode: "MBBS",
    degreeLevel: "Undergraduate",
    duration: "5.8 Years (NMC Compliant)",
    studyMode: "Full-Time (English Medium)",
    status: 1,
    tuitionFeeUSD: 3400,
    tuitionFeeINR: 285000,
    description: "Full English medium general medicine curriculum recognized by WHO, WFME, and National Medical Commission (NMC).",
  },
  {
    courseName: "Doctor of Medicine - General Medicine (MD Physician)",
    courseCode: "MD",
    degreeLevel: "Undergraduate",
    duration: "6.0 Years (Clinical Rotations)",
    studyMode: "Full-Time (English Medium)",
    status: 1,
    tuitionFeeUSD: 3600,
    tuitionFeeINR: 300000,
    description: "European standard MD Physician degree equivalent to MBBS with multi-specialty clinical hospital rotations.",
  },
  {
    courseName: "Bachelor of Dental Surgery (BDS / Stomatology)",
    courseCode: "BDS",
    degreeLevel: "Undergraduate",
    duration: "5.0 Years",
    studyMode: "Full-Time (English Medium)",
    status: 1,
    tuitionFeeUSD: 3200,
    tuitionFeeINR: 270000,
    description: "Modern dental care, oral surgery, and orthodontics clinical training with international equipment.",
  },
  {
    courseName: "Bachelor of Pharmacy (B.Pharm / Clinical Pharmacy)",
    courseCode: "PHARM",
    degreeLevel: "Undergraduate",
    duration: "4.0 Years",
    studyMode: "Full-Time (English Medium)",
    status: 1,
    tuitionFeeUSD: 2800,
    tuitionFeeINR: 235000,
    description: "Pharmaceutical chemistry, pharmacology, drug regulatory affairs, and hospital pharmacy.",
  },
  {
    courseName: "Master of Surgery (MS - Clinical Specialization)",
    courseCode: "MS-SURG",
    degreeLevel: "Postgraduate",
    duration: "3.0 Years (Residency)",
    studyMode: "Full-Time (English Medium)",
    status: 1,
    tuitionFeeUSD: 4500,
    tuitionFeeINR: 380000,
    description: "Postgraduate surgical residency with intensive operative training in university affiliated hospitals.",
  },
];

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim() || "";
    const level = searchParams.get("level")?.trim() || "";

    // Auto-seed if empty
    const existingCount = await CourseProgram.countDocuments();
    if (existingCount === 0) {
      await CourseProgram.insertMany(DEFAULT_COURSES);
    }

    const query: Record<string, any> = {};
    if (search) {
      query.$or = [
        { courseName: { $regex: search, $options: "i" } },
        { courseCode: { $regex: search, $options: "i" } },
      ];
    }
    if (level && level !== "All") {
      query.degreeLevel = level;
    }

    const courses = await CourseProgram.find(query).sort({ status: -1, courseName: 1 }).lean();

    // Attach enrolled student counts
    const coursesWithCount = await Promise.all(
      courses.map(async (c: any) => {
        const enrolledCount = await StudentPortalAccount.countDocuments({
          $or: [
            { course: { $regex: c.courseCode, $options: "i" } },
            { course: { $regex: c.courseName, $options: "i" } },
          ],
        });
        return {
          ...c,
          _id: c._id.toString(),
          enrolledCount,
        };
      })
    );

    // Compute metric stats
    const totalPrograms = coursesWithCount.length;
    const activePrograms = coursesWithCount.filter((c) => c.status === 1).length;
    const ugPrograms = coursesWithCount.filter((c) => c.degreeLevel === "Undergraduate").length;
    const pgPrograms = coursesWithCount.filter((c) => c.degreeLevel === "Postgraduate").length;

    return NextResponse.json({
      success: true,
      data: coursesWithCount,
      stats: {
        total: totalPrograms,
        active: activePrograms,
        ug: ugPrograms,
        pg: pgPrograms,
      },
    });
  } catch (error: any) {
    console.error("GET /api/admin/courses error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch courses" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    const {
      courseName,
      courseCode,
      degreeLevel,
      duration,
      studyMode,
      tuitionFeeUSD,
      tuitionFeeINR,
      description,
      status,
    } = body;

    if (!courseName || !courseCode) {
      return NextResponse.json(
        { success: false, error: "Course name and unique code are required" },
        { status: 400 }
      );
    }

    const cleanCode = courseCode.trim().toUpperCase();
    const existing = await CourseProgram.findOne({ courseCode: cleanCode });
    if (existing) {
      return NextResponse.json(
        { success: false, error: `Course code '${cleanCode}' is already registered` },
        { status: 400 }
      );
    }

    const newCourse = await CourseProgram.create({
      courseName: courseName.trim(),
      courseCode: cleanCode,
      degreeLevel: degreeLevel || "Undergraduate",
      duration: duration?.trim() || "5.8 Years (NMC Compliant)",
      studyMode: studyMode?.trim() || "Full-Time (English Medium)",
      tuitionFeeUSD: Number(tuitionFeeUSD) || 3400,
      tuitionFeeINR: Number(tuitionFeeINR) || 285000,
      description: description?.trim() || "",
      status: status !== undefined ? Number(status) : 1,
    });

    return NextResponse.json({
      success: true,
      message: `Course '${newCourse.courseName}' created successfully`,
      data: newCourse,
    });
  } catch (error: any) {
    console.error("POST /api/admin/courses error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create course" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Course ID is required" },
        { status: 400 }
      );
    }

    if (updates.courseCode) {
      updates.courseCode = updates.courseCode.trim().toUpperCase();
      const dup = await CourseProgram.findOne({
        courseCode: updates.courseCode,
        _id: { $ne: id },
      });
      if (dup) {
        return NextResponse.json(
          { success: false, error: `Course code '${updates.courseCode}' is already in use` },
          { status: 400 }
        );
      }
    }

    const updated = await CourseProgram.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Course not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Course '${updated.courseName}' updated successfully`,
      data: updated,
    });
  } catch (error: any) {
    console.error("PUT /api/admin/courses error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update course" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Course ID is required" },
        { status: 400 }
      );
    }

    const course = await CourseProgram.findById(id);
    if (!course) {
      return NextResponse.json(
        { success: false, error: "Course not found" },
        { status: 404 }
      );
    }

    // Check linked students
    const linkedCount = await StudentPortalAccount.countDocuments({
      $or: [
        { course: { $regex: course.courseCode, $options: "i" } },
        { course: { $regex: course.courseName, $options: "i" } },
      ],
    });

    if (linkedCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete: ${linkedCount} student(s) are actively enrolled in this program. You can set its status to Inactive instead.`,
        },
        { status: 400 }
      );
    }

    await CourseProgram.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: `Course '${course.courseName}' deleted successfully`,
    });
  } catch (error: any) {
    console.error("DELETE /api/admin/courses error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete course" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await dbConnect();
    const { id } = await req.json();

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Course ID is required" },
        { status: 400 }
      );
    }

    const course = await CourseProgram.findById(id);
    if (!course) {
      return NextResponse.json(
        { success: false, error: "Course not found" },
        { status: 404 }
      );
    }

    course.status = course.status === 1 ? 0 : 1;
    await course.save();

    return NextResponse.json({
      success: true,
      message: `Program status changed to ${course.status === 1 ? "Active" : "Inactive"}`,
      status: course.status,
    });
  } catch (error: any) {
    console.error("PATCH /api/admin/courses error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to toggle status" },
      { status: 500 }
    );
  }
}
