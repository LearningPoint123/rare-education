import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";

export async function GET() {
  try {
    const conn = await dbConnect();
    const isConnected = conn.connection.readyState === 1;

    return NextResponse.json({
      status: "online",
      project: "Rare Education",
      database: isConnected ? "connected" : "connecting",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        message: error instanceof Error ? error.message : "Failed to connect to database",
      },
      { status: 500 }
    );
  }
}
