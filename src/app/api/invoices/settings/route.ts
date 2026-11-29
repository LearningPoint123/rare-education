import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import CompanySetting from "@/models/CompanySetting";

export async function GET() {
  try {
    await dbConnect();
    let setting = await CompanySetting.findOne().lean();
    if (!setting) {
      setting = await CompanySetting.create({});
    }
    return NextResponse.json({ success: true, setting });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to fetch company settings" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    let setting = await CompanySetting.findOne();
    if (!setting) {
      setting = await CompanySetting.create(body);
    } else {
      Object.assign(setting, body);
      await setting.save();
    }

    return NextResponse.json({ success: true, setting });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update company settings" },
      { status: 500 }
    );
  }
}
