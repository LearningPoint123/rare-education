import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import University, { IUniversity } from "@/models/University";
import { revalidateDestinationContent } from "@/lib/revalidateDestinations";

const SEED_UNIVERSITIES = [
  // 1. Mongolia - Mongolian National University
  {
    name: "Mongolian National University",
    country: "Mongolia",
    countrySlug: "mbbs-in-mongolia",
    city: "Ulaanbaatar",
    websiteUrl: "https://mongoliannationaluniversity.com/demo/index.php",
    tuitionFeePerYear: "$3,500 / yr (~₹2.9 Lakhs)",
    hostelFeePerYear: "$1,000 / yr (~₹83,000)",
    courseDuration: "5+1 Years (NMC Compliant)",
    establishedYear: 1942,
    totalQuotaSeats: 150,
    filledSeats: 85,
    nmcApproved: true,
    whoRecognized: true,
    mediumOfInstruction: "100% English Medium",
    indianMessAvailable: true,
    imageUrl: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1200&auto=format&fit=crop",
    description: "Leading national university of Mongolia offering WHO & NMC compliant English medium MBBS medical programs with modern clinical laboratories and hospital affiliations in Ulaanbaatar.",
    ranking: "Premier National Medical University of Mongolia",
    displayOrder: 1,
    isActive: true,
    courses: [
      {
        name: "General Medicine (MBBS / MD)",
        code: "MBBS",
        degree: "MD Physician (MBBS Equivalent)",
        duration: "5+1 Years (NMC Compliant)",
        tuitionFeePerYear: "$3,500 / yr (~₹2.9 Lakhs)",
        hostelFeePerYear: "$1,000 / yr (~₹83,000)",
        oneTimeFee: "$1,200 (Visa & Registration)",
        medium: "100% English Medium",
        eligibility: "50% in 12th (PCB) + NEET Qualified",
        seats: 120,
        intake: "September - October 2026",
        description: "Comprehensive 5+1 year NMC compliant medical curriculum with clinical rotations at national hospitals in Ulaanbaatar.",
        isActive: true,
        displayOrder: 1,
      },
    ],
  },

  // 2. Mongolia - Ikh Zasag International University
  {
    name: "Ikh Zasag International University",
    country: "Mongolia",
    countrySlug: "mbbs-in-mongolia",
    city: "Ulaanbaatar",
    websiteUrl: "https://ikhzasag.edu.mn",
    tuitionFeePerYear: "$3,200 / yr (~₹2.65 Lakhs)",
    hostelFeePerYear: "$950 / yr (~₹78,000)",
    courseDuration: "5+1 Years (NMC Compliant)",
    establishedYear: 1994,
    totalQuotaSeats: 120,
    filledSeats: 60,
    nmcApproved: true,
    whoRecognized: true,
    mediumOfInstruction: "100% English Medium",
    indianMessAvailable: true,
    imageUrl: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=1200&auto=format&fit=crop",
    description: "Accredited international university in Mongolia known for modern healthcare infrastructure, English-medium medical training, and international clinical rotations.",
    ranking: "Top Accredited International University in Mongolia",
    displayOrder: 2,
    isActive: true,
    courses: [
      {
        name: "General Medicine (MBBS / MD)",
        code: "MBBS",
        degree: "MD Physician (MBBS Equivalent)",
        duration: "5+1 Years (NMC Compliant)",
        tuitionFeePerYear: "$3,200 / yr (~₹2.65 Lakhs)",
        hostelFeePerYear: "$950 / yr (~₹78,000)",
        oneTimeFee: "$1,100 (Registration & Admin)",
        medium: "100% English Medium",
        eligibility: "50% in 12th (PCB) + NEET Qualified",
        seats: 100,
        intake: "September - October 2026",
        description: "English medium general medicine training meeting international medical standards and NMC requirements.",
        isActive: true,
        displayOrder: 1,
      },
    ],
  },

  // 3. Uzbekistan - Samarkand State Medical University
  {
    name: "Samarkand State Medical University",
    country: "Uzbekistan",
    countrySlug: "mbbs-in-uzbekistan",
    city: "Samarkand",
    websiteUrl: "https://www.sammu.uz/en",
    tuitionFeePerYear: "$3,400 / yr (₹2.8 Lakhs)",
    hostelFeePerYear: "$1,200 / yr (₹1.0 Lakh)",
    courseDuration: "5.8 Years (NMC Compliant)",
    establishedYear: 1930,
    totalQuotaSeats: 180,
    filledSeats: 142,
    nmcApproved: true,
    whoRecognized: true,
    mediumOfInstruction: "100% English Medium",
    indianMessAvailable: true,
    imageUrl: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop",
    description: "One of the oldest and most prestigious medical universities in Central Asia with 6 affiliated teaching hospitals, over 3,000 clinical beds, and separate Indian hostels.",
    ranking: "Top Government University in Uzbekistan",
    displayOrder: 3,
    isActive: true,
    courses: [
      {
        name: "General Medicine (MBBS / MD Physician)",
        code: "MBBS",
        degree: "MD Physician (MBBS Equivalent)",
        duration: "5.8 Years (NMC Compliant)",
        tuitionFeePerYear: "$3,400 / yr (~₹2.8 Lakhs)",
        hostelFeePerYear: "$1,200 / yr (~₹1.0 Lakh)",
        oneTimeFee: "$1,200 (Registration, Visa & Transfer)",
        medium: "100% English Medium",
        eligibility: "50% in 12th (PCB) + NEET Qualified",
        seats: 150,
        intake: "September - October 2026",
        description: "Official 5.8 year curriculum compliant with NMC 2021 Gazette regulations, hands-on clinical internships, and Indian food.",
        isActive: true,
        displayOrder: 1,
      },
    ],
  },

  // 4. Uzbekistan - Andijan State Medical Institute
  {
    name: "Andijan State Medical Institute",
    country: "Uzbekistan",
    countrySlug: "mbbs-in-uzbekistan",
    city: "Andijan",
    websiteUrl: "https://adti.uz/en/",
    tuitionFeePerYear: "$3,300 / yr (₹2.75 Lakhs)",
    hostelFeePerYear: "$1,100 / yr (₹90,000)",
    courseDuration: "5.8 Years (NMC Compliant)",
    establishedYear: 1955,
    totalQuotaSeats: 140,
    filledSeats: 110,
    nmcApproved: true,
    whoRecognized: true,
    mediumOfInstruction: "100% English Medium",
    indianMessAvailable: true,
    imageUrl: "https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?q=80&w=800&auto=format&fit=crop",
    description: "Leading institute in the Fergana Valley with state-of-the-art diagnostic clinics, English medium faculty, and specialized clinical departments recognized by NMC and WHO.",
    ranking: "Premier Regional Government Medical Institute",
    displayOrder: 4,
    isActive: true,
    courses: [
      {
        name: "General Medicine (MBBS / MD Physician)",
        code: "MBBS",
        degree: "MD Physician (MBBS Equivalent)",
        duration: "5.8 Years (NMC Compliant)",
        tuitionFeePerYear: "$3,300 / yr (~₹2.75 Lakhs)",
        hostelFeePerYear: "$1,100 / yr (~₹90,000)",
        oneTimeFee: "$1,200 (Visa & Registration)",
        medium: "100% English Medium",
        eligibility: "50% in 12th (PCB) + NEET Qualified",
        seats: 120,
        intake: "September - October 2026",
        description: "High clinical exposure in Fergana regional hospitals with dedicated Indian student support.",
        isActive: true,
        displayOrder: 1,
      },
    ],
  },

  // 5. Uzbekistan - Tashkent State Medical University
  {
    name: "Tashkent State Medical University",
    country: "Uzbekistan",
    countrySlug: "mbbs-in-uzbekistan",
    city: "Tashkent",
    websiteUrl: "https://www.tsmu.co.in/",
    tuitionFeePerYear: "$3,800 / yr (₹3.1 Lakhs)",
    hostelFeePerYear: "$1,400 / yr (₹1.15 Lakhs)",
    courseDuration: "5.8 Years (NMC Compliant)",
    establishedYear: 1919,
    totalQuotaSeats: 160,
    filledSeats: 135,
    nmcApproved: true,
    whoRecognized: true,
    mediumOfInstruction: "100% English Medium",
    indianMessAvailable: true,
    imageUrl: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=800&auto=format&fit=crop",
    description: "Apex government medical university located in the capital city of Tashkent, offering advanced simulation centers, robotic surgery units, and international medical faculty.",
    ranking: "Apex Government Medical University in Tashkent",
    displayOrder: 5,
    isActive: true,
    courses: [
      {
        name: "General Medicine (MBBS / MD Physician)",
        code: "MBBS",
        degree: "MD Physician (MBBS Equivalent)",
        duration: "5.8 Years (NMC Compliant)",
        tuitionFeePerYear: "$3,800 / yr (~₹3.1 Lakhs)",
        hostelFeePerYear: "$1,400 / yr (~₹1.15 Lakhs)",
        oneTimeFee: "$1,300 (Registration & Admin)",
        medium: "100% English Medium",
        eligibility: "50% in 12th (PCB) + NEET Qualified",
        seats: 140,
        intake: "September - October 2026",
        description: "Prestigious capital city clinical training with high-volume teaching hospitals and cutting-edge simulation facilities.",
        isActive: true,
        displayOrder: 1,
      },
    ],
  },

  // 6. Uzbekistan - Karshi State University
  {
    name: "Karshi State University",
    country: "Uzbekistan",
    countrySlug: "mbbs-in-uzbekistan",
    city: "Karshi",
    websiteUrl: "https://qarshidu.uz/en",
    tuitionFeePerYear: "$3,600 / yr (₹3.0 Lakhs)",
    hostelFeePerYear: "$1,250 / yr (₹1.05 Lakhs)",
    courseDuration: "5.8 Years (NMC Compliant)",
    establishedYear: 1992,
    totalQuotaSeats: 130,
    filledSeats: 92,
    nmcApproved: true,
    whoRecognized: true,
    mediumOfInstruction: "100% English Medium",
    indianMessAvailable: true,
    imageUrl: "https://images.unsplash.com/photo-1584467735871-8e85353a8413?q=80&w=800&auto=format&fit=crop",
    description: "Renowned international medical university branch providing comprehensive European-standard clinical education, English medium instruction, and dedicated Indian mess facilities.",
    ranking: "European Standard International Medical Program",
    displayOrder: 6,
    isActive: true,
    courses: [
      {
        name: "General Medicine (MBBS / MD Physician)",
        code: "MBBS",
        degree: "MD Physician (MBBS Equivalent)",
        duration: "5.8 Years (NMC Compliant)",
        tuitionFeePerYear: "$3,600 / yr (~₹3.0 Lakhs)",
        hostelFeePerYear: "$1,250 / yr (~₹1.05 Lakhs)",
        oneTimeFee: "$1,200 (Visa & Transfer)",
        medium: "100% English Medium",
        eligibility: "50% in 12th (PCB) + NEET Qualified",
        seats: 110,
        intake: "September - October 2026",
        description: "European-accredited curriculum with international clinical exposure and English medium instruction.",
        isActive: true,
        displayOrder: 1,
      },
    ],
  },

  // 7. Uzbekistan - Bukhara State Medical Institute
  {
    name: "Bukhara State Medical Institute",
    slug: "bukhara-state-medical-institute",
    country: "Uzbekistan",
    countrySlug: "mbbs-in-uzbekistan",
    city: "Bukhara",
    websiteUrl: "https://bsmi.uz/",
    tuitionFeePerYear: "$3,800 / yr",
    hostelFeePerYear: "$600 / yr",
    courseDuration: "6 Years (5+1 NMC Compliant)",
    establishedYear: 1990,
    totalQuotaSeats: 150,
    filledSeats: 98,
    nmcApproved: true,
    whoRecognized: true,
    mediumOfInstruction: "100% English Medium",
    indianMessAvailable: true,
    imageUrl: "https://images.unsplash.com/photo-1527613426441-4da17471b66d?q=80&w=800&auto=format&fit=crop",
    description:
      "Bukhara State Medical Institute (named after Abu Ali Ibn Sina), established in 1990 in Bukhara, Uzbekistan, is a premier government medical university recognized by NMC, WHO, and UNESCO. It offers a 6-year 100% English-medium MBBS/MD program with advanced anatomy and simulation labs, affiliated multi-profile teaching hospitals, CCTV-secured separate hostels, Indian mess facilities, and dedicated FMGE/NExT preparation.",
    ranking: "Premier State Medical Institute (Est. 1990)",
    universityType: "Government Medical Institute (Abu Ali Ibn Sina)",
    hospitalBeds: "2,500+ Hospital Beds",
    accreditations: ["NMC", "WHO", "WDOMS", "UNESCO", "Ministry of Health Uzbekistan"],
    features: [
      "Named after Abu Ali Ibn Sina (Avicenna) — Est. 1990",
      "6-Year 100% English Medium MBBS (5+1 NMC Compliant)",
      "Separate CCTV-Secured Hostels & Indian Mess Facility",
      "Integrated FMGE / NExT & USMLE Clinical Preparation",
    ],
    displayOrder: 7,
    isActive: true,
    courses: [
      {
        name: "General Medicine (MBBS / MD Physician)",
        code: "MBBS",
        degree: "MD Physician (MBBS Equivalent)",
        duration: "6 Years (5+1 NMC Compliant)",
        tuitionFeePerYear: "$3,800 / yr (USD 22,700 Total)",
        hostelFeePerYear: "$600 / yr",
        oneTimeFee: "$1,100 (Registration & Visa)",
        medium: "100% English Medium",
        eligibility: "50% in 12th (PCB) + NEET Qualified + Age 17+",
        seats: 120,
        intake: "September - October",
        description:
          "Comprehensive 6-year English-medium MBBS program including 1-year clinical internship at affiliated government hospitals.",
        isActive: true,
        displayOrder: 1,
      },
      {
        name: "Dentistry (Stomatology)",
        code: "BDS",
        degree: "Doctor of Stomatology",
        duration: "5 Years",
        tuitionFeePerYear: "$3,500 / yr",
        hostelFeePerYear: "$600 / yr",
        oneTimeFee: "$1,100 (Registration & Visa)",
        medium: "100% English Medium",
        eligibility: "50% in 12th (PCB) + NEET Qualified + Age 17+",
        seats: 40,
        intake: "September - October",
        description:
          "English-medium Dental Surgery & Stomatology program with modern dental simulation clinics.",
        isActive: true,
        displayOrder: 2,
      },
      {
        name: "Pediatrics (MD Pediatrics)",
        code: "MD-PED",
        degree: "MD Pediatrics",
        duration: "6 Years (5+1 NMC Compliant)",
        tuitionFeePerYear: "$3,800 / yr",
        hostelFeePerYear: "$600 / yr",
        oneTimeFee: "$1,100 (Registration & Visa)",
        medium: "100% English Medium",
        eligibility: "50% in 12th (PCB) + NEET Qualified + Age 17+",
        seats: 40,
        intake: "September - October",
        description:
          "Specialized medical degree in Child & Adolescent Healthcare with dedicated pediatric hospital rotations.",
        isActive: true,
        displayOrder: 3,
      },
    ],
  },

  // 8. Philippines - AMA School of Medicine
  {
    name: "AMA School of Medicine",
    country: "Philippines",
    countrySlug: "mbbs-in-philippines",
    city: "Makati, Manila",
    websiteUrl: "https://amaschoolofmedicine.amaes.edu.ph/index.html",
    tuitionFeePerYear: "$3,400 / yr (~₹2.8 Lakhs)",
    hostelFeePerYear: "$1,200 / yr (~₹1.0 Lakh)",
    courseDuration: "5.5 Years (BS + MD NMC Compliant)",
    establishedYear: 2008,
    totalQuotaSeats: 150,
    filledSeats: 120,
    nmcApproved: true,
    whoRecognized: true,
    mediumOfInstruction: "100% English Medium",
    indianMessAvailable: true,
    imageUrl: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?q=80&w=800&auto=format&fit=crop",
    description: "Premier medical institution in Makati, Metro Manila, operating under the US-patterned curriculum with clinical clerkships at top affiliated government and tertiary hospitals.",
    ranking: "Top Medical College in Makati, Metro Manila",
    displayOrder: 8,
    isActive: true,
    courses: [
      {
        name: "Doctor of Medicine (MD / MBBS)",
        code: "MD",
        degree: "MD (Doctor of Medicine / MBBS Equivalent)",
        duration: "5.5 Years (BS + MD NMC Compliant)",
        tuitionFeePerYear: "$3,400 / yr (~₹2.8 Lakhs)",
        hostelFeePerYear: "$1,200 / yr (~₹1.0 Lakh)",
        oneTimeFee: "$1,200 (Registration & Visa Conversion)",
        medium: "100% English Medium",
        eligibility: "50% in 12th (PCB) + NEET Qualified",
        seats: 130,
        intake: "September - October 2026",
        description: "US-patterned MD curriculum with hands-on clinical clerkships across tertiary hospitals in Metro Manila.",
        isActive: true,
        displayOrder: 1,
      },
    ],
  },
];

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    // Check count and auto-seed if empty
    const count = await University.countDocuments();
    if (count === 0) {
      await University.insertMany(SEED_UNIVERSITIES);
    }

    const { searchParams } = new URL(request.url);
    const country = searchParams.get("country");
    const city = searchParams.get("city");
    const search = searchParams.get("search");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: Record<string, any> = {};

    if (country && country !== "All") {
      filter.country = country;
    }
    if (city && city !== "All") {
      filter.city = city;
    }
    if (search && search.trim() !== "") {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [
        { name: regex },
        { city: regex },
        { country: regex },
        { description: regex },
      ];
    }

    const universities: IUniversity[] = await University.find(filter).sort({
      createdAt: -1,
    });

    // Unique cities and countries for filter pills
    const allUnis = await University.find();
    const cities = Array.from(new Set(allUnis.map((u) => u.city))).sort();
    const countries = Array.from(new Set(allUnis.map((u) => u.country))).sort();

    const stats = {
      totalUniversities: allUnis.length,
      totalCities: cities.length,
      totalQuotaSeats: allUnis.reduce((acc, u) => acc + (u.totalQuotaSeats || 0), 0),
      totalFilledSeats: allUnis.reduce((acc, u) => acc + (u.filledSeats || 0), 0),
    };

    return NextResponse.json({
      success: true,
      universities,
      total: universities.length,
      cities,
      countries,
      stats,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch universities",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const body = await request.json();

    if (!body.name || !body.country || !body.city) {
      return NextResponse.json(
        { error: "University name, country, and city are required." },
        { status: 400 }
      );
    }

    const newUniversity = await University.create({
      name: body.name,
      country: body.country,
      countrySlug: body.countrySlug || "",
      city: body.city,
      tuitionFeePerYear: body.tuitionFeePerYear || "$3,500 / yr (₹2.9 Lakhs)",
      hostelFeePerYear: body.hostelFeePerYear || "$1,200 / yr (₹1.0 Lakh)",
      courseDuration: body.courseDuration || "5.8 Years (NMC Compliant)",
      establishedYear: Number(body.establishedYear) || 1950,
      totalQuotaSeats: Number(body.totalQuotaSeats) || 150,
      filledSeats: Number(body.filledSeats) || 0,
      nmcApproved: body.nmcApproved !== false,
      whoRecognized: body.whoRecognized !== false,
      mediumOfInstruction: body.mediumOfInstruction || "100% English Medium",
      indianMessAvailable: body.indianMessAvailable !== false,
      imageUrl:
        body.imageUrl ||
        "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop",
      logoUrl: body.logoUrl || "",
      description: body.description || "",
      ranking: body.ranking || "Recognized Government Medical University",
      universityType: body.universityType || "",
      hospitalBeds: body.hospitalBeds || "",
      accreditations: Array.isArray(body.accreditations)
        ? body.accreditations.map((s: unknown) => String(s).trim()).filter(Boolean)
        : [],
      features: Array.isArray(body.features)
        ? body.features.map((s: unknown) => String(s).trim()).filter(Boolean)
        : [],
      websiteUrl: body.websiteUrl || "",
      courses: Array.isArray(body.courses) ? body.courses : [],
      displayOrder: Number(body.displayOrder) || 0,
      isActive: body.isActive !== false,
    });

    revalidateDestinationContent(newUniversity.countrySlug);

    return NextResponse.json(
      {
        success: true,
        message: "University & Courses added successfully",
        university: newUniversity,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to add university",
      },
      { status: 500 }
    );
  }
}
