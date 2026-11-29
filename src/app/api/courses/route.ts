import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import University, { ICourse } from "@/models/University";
import CountryDestination from "@/models/CountryDestination";
import mongoose from "mongoose";
import { revalidateDestinationContent } from "@/lib/revalidateDestinations";

// GET: Returns courses filtered by country, university, search, or full 3-tier hierarchy
export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const country = searchParams.get("country");
    const universityId = searchParams.get("universityId");
    const search = searchParams.get("search");
    const format = searchParams.get("format"); // 'tree' or 'flat'

    // Build query for universities
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const uniQuery: Record<string, any> = { isActive: { $ne: false } };
    if (country && country !== "All") {
      uniQuery.country = country;
    }
    if (universityId && universityId !== "All") {
      uniQuery._id = universityId;
    }

    const [universities, destinations] = await Promise.all([
      University.find(uniQuery).sort({ displayOrder: 1, name: 1 }).lean(),
      CountryDestination.find({ isActive: true }).sort({ displayOrder: 1, country: 1 }).lean(),
    ]);

    // Flatten courses with university & country metadata for easy search
    interface EnrichedCourse extends ICourse {
      universityId: string;
      universityName: string;
      city: string;
      country: string;
      countryFlag: string;
      universityImage: string;
    }

    const flagMap: Record<string, string> = {};
    destinations.forEach((d) => {
      flagMap[d.country] = d.flag || "🌐";
    });

    const allCourses: EnrichedCourse[] = [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    universities.forEach((uni: any) => {
      const courses: ICourse[] = Array.isArray(uni.courses) ? uni.courses : [];
      courses.forEach((c) => {
        if (c.isActive !== false) {
          allCourses.push({
            ...c,
            universityId: String(uni._id),
            universityName: uni.name,
            city: uni.city,
            country: uni.country,
            countryFlag: flagMap[uni.country] || "🌐",
            universityImage: uni.imageUrl,
          });
        }
      });
    });

    // If search term provided, filter enriched courses
    let filteredCourses = allCourses;
    if (search && search.trim() !== "") {
      const term = search.toLowerCase();
      filteredCourses = allCourses.filter(
        (c) =>
          c.name.toLowerCase().includes(term) ||
          (c.degree && c.degree.toLowerCase().includes(term)) ||
          c.universityName.toLowerCase().includes(term) ||
          c.country.toLowerCase().includes(term) ||
          c.city.toLowerCase().includes(term)
      );
    }

    // Return hierarchical structure for 3-tier pickers: Country -> Universities -> Courses
    const hierarchy = destinations.map((dest) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const countryUnis = universities.filter((u: any) => u.country === dest.country);
      return {
        country: dest.country,
        slug: dest.slug,
        flag: dest.flag,
        startingFee: dest.startingFee,
        tag: dest.tag || "NMC & WHO Recognized",
        heroBgImage: dest.heroBgImage || "",
        universities: countryUnis.map((u: any) => ({
          _id: String(u._id),
          name: u.name,
          city: u.city,
          imageUrl: u.imageUrl,
          establishedYear: u.establishedYear,
          courses: (u.courses || []).filter((c: any) => c.isActive !== false),
        })),
      };
    });

    return NextResponse.json({
      success: true,
      totalCourses: filteredCourses.length,
      courses: filteredCourses,
      hierarchy,
      countries: destinations.map((d) => ({
        country: d.country,
        slug: d.slug,
        flag: d.flag,
      })),
      universities: universities.map((u: any) => ({
        _id: String(u._id),
        name: u.name,
        country: u.country,
        city: u.city,
        courseCount: (u.courses || []).length,
      })),
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to fetch courses",
      },
      { status: 500 }
    );
  }
}

// POST: Add a new course to a university
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const body = await request.json();
    const { universityId, course } = body;

    if (!universityId || !course || !course.name) {
      return NextResponse.json(
        { error: "universityId and course with name are required." },
        { status: 400 }
      );
    }

    const university = await University.findById(universityId);
    if (!university) {
      return NextResponse.json(
        { error: "University not found" },
        { status: 404 }
      );
    }

    const newCourse = {
      _id: new mongoose.Types.ObjectId(),
      name: course.name,
      code: course.code || "MBBS",
      degree: course.degree || "MD Physician (MBBS Equivalent)",
      duration: course.duration || "5.8 Years (NMC Compliant)",
      tuitionFeePerYear: course.tuitionFeePerYear || university.tuitionFeePerYear,
      hostelFeePerYear: course.hostelFeePerYear || university.hostelFeePerYear,
      oneTimeFee: course.oneTimeFee || "$1,200",
      medium: course.medium || university.mediumOfInstruction || "100% English Medium",
      eligibility: course.eligibility || "50% in 12th (PCB) + NEET Qualified",
      seats: Number(course.seats) || 100,
      intake: course.intake || "September - October 2026",
      description: course.description || "",
      imageUrl: course.imageUrl || "",
      level: course.level || "MBBS/MD",
      isActive: course.isActive !== false,
      displayOrder: course.displayOrder || (university.courses?.length || 0) + 1,
    };

    university.courses.push(newCourse as any);
    await university.save();
    revalidateDestinationContent(university.countrySlug);

    return NextResponse.json(
      {
        success: true,
        message: "Course added successfully",
        course: newCourse,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to add course",
      },
      { status: 500 }
    );
  }
}

// PUT: Update an existing course inside a university
export async function PUT(request: NextRequest) {
  try {
    await dbConnect();
    const body = await request.json();
    const { universityId, courseId, course } = body;

    if (!universityId || !courseId || !course) {
      return NextResponse.json(
        { error: "universityId, courseId, and course data are required." },
        { status: 400 }
      );
    }

    const university = await University.findById(universityId);
    if (!university) {
      return NextResponse.json(
        { error: "University not found" },
        { status: 404 }
      );
    }

    const targetIndex = university.courses.findIndex(
      (c: any) => String(c._id) === String(courseId)
    );

    if (targetIndex === -1) {
      return NextResponse.json(
        { error: "Course not found in this university" },
        { status: 404 }
      );
    }

    // Merge updates
    const existing = university.courses[targetIndex] as any;
    const existingObj = typeof existing?.toObject === "function" ? existing.toObject() : existing;
    university.courses[targetIndex] = {
      ...existingObj,
      ...course,
      _id: existing._id,
    };

    await university.save();
    revalidateDestinationContent(university.countrySlug);

    return NextResponse.json({
      success: true,
      message: "Course updated successfully",
      course: university.courses[targetIndex],
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to update course",
      },
      { status: 500 }
    );
  }
}

// DELETE: Remove a course from a university
export async function DELETE(request: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const universityId = searchParams.get("universityId");
    const courseId = searchParams.get("courseId");

    if (!universityId || !courseId) {
      return NextResponse.json(
        { error: "universityId and courseId are required parameters." },
        { status: 400 }
      );
    }

    const university = await University.findById(universityId);
    if (!university) {
      return NextResponse.json(
        { error: "University not found" },
        { status: 404 }
      );
    }

    university.courses = university.courses.filter(
      (c: any) => String(c._id) !== String(courseId)
    );
    await university.save();
    revalidateDestinationContent(university.countrySlug);

    return NextResponse.json({
      success: true,
      message: "Course deleted successfully",
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to delete course",
      },
      { status: 500 }
    );
  }
}