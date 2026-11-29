import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import CountryDestination from "@/models/CountryDestination";
import ActivityLog from "@/models/ActivityLog";
import { revalidateDestinationContent } from "@/lib/revalidateDestinations";

const INITIAL_DESTINATIONS = [
  {
    country: "Uzbekistan",
    slug: "mbbs-in-uzbekistan",
    flag: "🇺🇿",
    tag: "NMC & WHO Recognized",
    startingFee: "From ₹2.65 Lakh/yr",
    duration: "5.8 Years (NMC Compliant)",
    medium: "100% English Medium",
    recognition: "WHO, NMC, ECFMG, FAIMER",
    metaTitle: "MBBS in Uzbekistan 2026-27 | Top Government Medical Universities",
    metaDescription: "Study MBBS in Uzbekistan at NMC & WHO recognized government universities with low tuition and Indian hostels.",
    heroHeading: "MBBS in Uzbekistan 2026-27",
    heroSubheading: "Globally accredited MD Physician degree with subsidized tuition fees.",
    heroHighlight: "Starting ₹2.65 Lakhs/year",
    isActive: true,
    displayOrder: 1,
  },
  {
    country: "Mongolia",
    slug: "mbbs-in-mongolia",
    flag: "🇲🇳",
    tag: "Emerging Medical Hub",
    startingFee: "From ₹2.65 Lakh/yr",
    duration: "5+1 Years (NMC Compliant)",
    medium: "100% English Medium",
    recognition: "WHO, NMC, ECFMG",
    metaTitle: "MBBS in Mongolia 2026-27 | Top English Medium Universities",
    metaDescription: "Study MBBS in Mongolia at Mongolian National University & Ikh Zasag. NMC recognized degrees with affordable tuition.",
    heroHeading: "MBBS in Mongolia 2026-27",
    heroSubheading: "Quality medical education with English instruction and state-of-the-art hospitals.",
    heroHighlight: "Starting ₹2.65 Lakhs/year",
    displayOrder: 2,
    isActive: true,
  },
  {
    country: "Philippines",
    slug: "mbbs-in-philippines",
    flag: "🇵🇭",
    tag: "US-Based Curriculum",
    startingFee: "From ₹2.8 Lakh/yr",
    duration: "5.5 Years (BS + MD NMC Compliant)",
    medium: "100% English Medium",
    recognition: "WHO, NMC, CHED, USMLE",
    metaTitle: "MBBS in Philippines 2026-27 | AMA School of Medicine",
    metaDescription: "Study MBBS/MD in the Philippines with US-patterned curriculum and English medium instruction.",
    heroHeading: "MBBS in Philippines 2026-27",
    heroSubheading: "High USMLE success rates and hands-on clinical clerkships in Manila.",
    heroHighlight: "Starting ₹2.8 Lakhs/year",
    isActive: true,
    displayOrder: 3,
  },
];

export async function GET() {
  try {
    await connectDB();
    let count = await CountryDestination.countDocuments();
    if (count === 0) {
      await CountryDestination.insertMany(INITIAL_DESTINATIONS);
    }

    const destinations = await CountryDestination.find().sort({ displayOrder: 1, createdAt: 1 });
    return NextResponse.json({ success: true, destinations });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();

    let slug = body.slug || `mbbs-in-${body.country.toLowerCase().replace(/\s+/g, "-")}`;
    slug = slug.replace(/^\//, "").replace(/^mbbs-in-mbbs-in-/, "mbbs-in-");
    if (!slug.startsWith("mbbs-in-")) {
      slug = `mbbs-in-${slug}`;
    }

    const existing = await CountryDestination.findOne({ slug });
    if (existing) {
      return NextResponse.json({ success: false, error: `A destination page with slug /${slug} already exists` }, { status: 400 });
    }

    const destination = await CountryDestination.create({
      country: body.country,
      slug,
      flag: body.flag || "🌐",
      tag: body.tag || "NMC & WHO Recognized",
      startingFee: body.startingFee || "From ₹2.5 Lakh/yr",
      duration: body.duration || "5+1 Years (NMC Compliant)",
      medium: body.medium || "100% English Medium",
      recognition: body.recognition || "WHO, NMC, ECFMG",
      metaTitle: body.metaTitle || `MBBS in ${body.country} 2026-27 | Top Government Universities`,
      metaDescription: body.metaDescription || `Study MBBS in ${body.country} with low tuition fees, NMC recognition and direct admission.`,
      heroHeading: body.heroHeading || `MBBS in ${body.country} 2026-27`,
      heroSubheading: body.heroSubheading || `Earn your accredited MD Physician degree with subsidized tuition fees.`,
      heroHighlight: body.heroHighlight || body.startingFee || "Low Tuition",
      heroBgImage: body.heroBgImage || "",
      isActive: body.isActive !== false,
      displayOrder: Number(body.displayOrder || 10),
    });

    revalidateDestinationContent(destination.slug);

    try {
      await ActivityLog.create({
        user_name: "Super Admin",
        action: "created",
        module: "destinations",
        record_id: destination._id.toString(),
        description: `Created new abroad destination page for ${destination.country} (${destination.slug})`,
      });
    } catch {}

    return NextResponse.json({ success: true, destination }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
