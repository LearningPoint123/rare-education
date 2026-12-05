import { NextRequest } from "next/server";
import dbConnect from "@/lib/dbConnect";
import ActivityLog from "@/models/ActivityLog";
import { getClientIp } from "@/lib/guards/authGuard";

interface AuditParams {
  req?: NextRequest;
  actorName: string;
  actorEmail?: string;
  action: string;
  module: string;
  recordId?: string;
  description: string;
}

export async function recordAuditLog(params: AuditParams): Promise<void> {
  try {
    await dbConnect();
    await ActivityLog.create({
      user_name: params.actorName,
      user_email: params.actorEmail || "",
      action: params.action,
      module: params.module,
      record_id: params.recordId || "",
      description: params.description,
      ip_address: params.req ? getClientIp(params.req) : "127.0.0.1",
    });
  } catch (err) {
    console.warn("Audit log write warning:", err);
  }
}
