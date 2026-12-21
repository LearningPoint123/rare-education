import { NextRequest, NextResponse } from "next/server";
import { requireStaff, StaffSession } from "@/lib/guards/authGuard";
import { hasPermission } from "@/lib/permissions";
import type { EmailSendResult } from "@/lib/email/complaintMailer";

export interface ComplaintCapabilities {
  canViewAll: boolean;
  canRegister: boolean;
  canAssign: boolean;
  canHandleAssigned: boolean;
  viewerRole: "super_admin" | "india_support" | "mongolia_employee";
}

export function getComplaintCapabilities(session: StaffSession): ComplaintCapabilities | null {
  const isSuperAdmin = session.isSuperAdmin;
  const isIndiaSupport = hasPermission(session.role, session.permissions, "complaints_india");
  const isMongoliaSupport = hasPermission(session.role, session.permissions, "complaints_mongolia");

  if (!isSuperAdmin && !isIndiaSupport && !isMongoliaSupport) {
    return null;
  }

  const viewerRole: ComplaintCapabilities["viewerRole"] = isSuperAdmin
    ? "super_admin"
    : isIndiaSupport
    ? "india_support"
    : "mongolia_employee";

  return {
    canViewAll: isSuperAdmin || isIndiaSupport,
    canRegister: isSuperAdmin || isIndiaSupport,
    canAssign: isSuperAdmin || isIndiaSupport,
    canHandleAssigned: isSuperAdmin || isMongoliaSupport,
    viewerRole,
  };
}

export async function requireComplaintAccess(req: NextRequest): Promise<
  | { session: StaffSession; caps: ComplaintCapabilities; error?: never }
  | { session?: never; caps?: never; error: NextResponse }
> {
  const auth = await requireStaff(req);
  if (auth.error) {
    return { error: auth.error };
  }

  const caps = getComplaintCapabilities(auth.session);
  if (!caps) {
    return {
      error: NextResponse.json(
        {
          success: false,
          error:
            "Forbidden. You do not have permission to access the Student Complaint Management System.",
        },
        { status: 403 }
      ),
    };
  }

  return { session: auth.session, caps };
}

export function toEmailLogEntry(
  event:
    | "student_registered"
    | "employee_assigned"
    | "student_accepted"
    | "student_status_updated",
  to: string,
  result: EmailSendResult
) {
  return {
    event,
    to,
    status: result.sent ? ("sent" as const) : result.skipped ? ("skipped" as const) : ("failed" as const),
    messageId: result.messageId || "",
    error: result.error || "",
    timestamp: new Date(),
  };
}
