import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Supplier from "@/models/Supplier";

const DEFAULT_SUPPLIERS = [
  {
    name: "Sharma Wholesalers (Grains & Grocery)",
    contactPerson: "Ramesh Sharma",
    mobile: "9876543210",
    email: "sharma.wholesale@example.com",
    address: "Shop 14, Main Mandi Road, Nagaon",
    gstin: "18AAAAA0000A1Z5",
    openingBalance: 0,
    currentBalance: 0,
  },
  {
    name: "Kisan Mandi Fresh Vegetables",
    contactPerson: "Manoj Barman",
    mobile: "9876501234",
    email: "kisan.mandi@example.com",
    address: "Shed 4, Sabzi Mandi, Nagaon",
    gstin: "",
    openingBalance: 0,
    currentBalance: 0,
  },
  {
    name: "Amul & Local Dairy Distributors",
    contactPerson: "Bikash Das",
    mobile: "9864012345",
    email: "dairy.nagaon@example.com",
    address: "Station Road, Nagaon",
    gstin: "18BBBBB1111B2Z6",
    openingBalance: 0,
    currentBalance: 0,
  },
];

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    // Auto-seed if empty
    const count = await Supplier.countDocuments();
    if (count === 0) {
      await Supplier.insertMany(DEFAULT_SUPPLIERS);
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";

    const query: Record<string, any> = {};
    if (search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      query.$or = [{ name: regex }, { contactPerson: regex }, { mobile: regex }];
    }

    const suppliers = await Supplier.find(query).sort({ name: 1 }).lean();

    return NextResponse.json({ success: true, suppliers, total: suppliers.length });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to fetch suppliers" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    if (!body.name || !body.mobile) {
      return NextResponse.json(
        { success: false, error: "Supplier name and mobile are required" },
        { status: 400 }
      );
    }

    const supplier = await Supplier.create(body);
    return NextResponse.json({ success: true, supplier }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to create supplier" },
      { status: 500 }
    );
  }
}
