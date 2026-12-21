import { EmailSendResult, escapeHtml, sendMailSafely } from "./smtp";
import { getDynamicSiteUrl } from "@/lib/runtimeConfig";
export type { EmailSendResult };

interface ComplaintEmailContext {
  complaintId: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  subject: string;
  category: string;
  description: string;
  registeredAt: Date;
}

function formatReadableDate(date: Date): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

function buildEmailShell(title: string, subtitle: string, bodyHtml: string): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:24px 12px;">
          <tr>
            <td align="center">
              <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;">
                <tr>
                  <td style="background:#002147;padding:22px 28px;color:#ffffff;">
                    <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#ffdf00;margin-bottom:6px;">
                      RARE GLOBAL • STUDENT SUPPORT DESK
                    </div>
                    <h1 style="margin:0;font-size:20px;line-height:1.3;font-weight:700;color:#ffffff;">
                      ${escapeHtml(title)}
                    </h1>
                    <p style="margin:6px 0 0;font-size:13px;color:#cbd5e1;">
                      ${escapeHtml(subtitle)}
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:26px 28px;font-size:14px;line-height:1.6;color:#334155;">
                    ${bodyHtml}
                  </td>
                </tr>
                <tr>
                  <td style="background:#f8fafc;padding:16px 28px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
                    This is an automated notification from Rare Global Student Complaint Management System. Please retain your Complaint ID for future reference.
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
}

/**
 * Notification 1: Student - Complaint Successfully Registered with Complaint ID
 */
export async function sendStudentComplaintRegisteredEmail(
  ctx: ComplaintEmailContext
): Promise<EmailSendResult> {
  const regDate = formatReadableDate(ctx.registeredAt);
  const subject = `[${ctx.complaintId}] Your Student Complaint Has Been Registered – Rare Global`;

  const text = [
    `Dear ${ctx.studentName},`,
    "",
    "Your complaint has been successfully registered with the Rare Global India Support Team.",
    "",
    `Complaint ID: ${ctx.complaintId}`,
    `Subject: ${ctx.subject}`,
    `Category: ${ctx.category}`,
    `Status: New`,
    `Registration Date: ${regDate}`,
    "",
    "Complaint Details:",
    ctx.description,
    "",
    "Our Mongolia Support Team will be assigned shortly and will contact you directly to resolve your concern.",
    "",
    "Regards,",
    "Rare Global Student Support Team",
  ].join("\n");

  const html = buildEmailShell(
    "Complaint Successfully Registered",
    `Complaint Reference: ${ctx.complaintId}`,
    `
      <p style="margin-top:0;">Dear <strong>${escapeHtml(ctx.studentName)}</strong>,</p>
      <p>Your complaint has been successfully registered with the <strong>Rare Global India Support Team</strong>. Please keep your Complaint ID below for tracking.</p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:18px 0;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
        <tr>
          <td style="padding:14px 18px;">
            <p style="margin:4px 0;"><strong>Complaint ID:</strong> <span style="color:#002147;font-family:monospace;font-size:15px;">${escapeHtml(ctx.complaintId)}</span></p>
            <p style="margin:4px 0;"><strong>Subject:</strong> ${escapeHtml(ctx.subject)}</p>
            <p style="margin:4px 0;"><strong>Category:</strong> ${escapeHtml(ctx.category)}</p>
            <p style="margin:4px 0;"><strong>Current Status:</strong> New</p>
            <p style="margin:4px 0;"><strong>Registration Date:</strong> ${escapeHtml(regDate)}</p>
          </td>
        </tr>
      </table>
      <p style="margin-bottom:6px;"><strong>Complaint Details:</strong></p>
      <div style="padding:12px 16px;background:#ffffff;border-left:4px solid #2563eb;border-radius:4px;border:1px solid #e2e8f0;white-space:pre-wrap;">${escapeHtml(ctx.description)}</div>
      <p style="margin-top:18px;">Our Mongolia Support Team will review your case shortly and reach out to you directly.</p>
      <p style="margin-bottom:0;">Warm regards,<br/><strong>Rare Global Student Support Team</strong></p>
    `
  );

  return sendMailSafely({
    to: ctx.studentEmail,
    subject,
    text,
    html,
  });
}

/**
 * Notification 2: Mongolia Employee - New Complaint Assigned
 */
export async function sendMongoliaEmployeeAssignedEmail(
  ctx: ComplaintEmailContext & {
    employeeName: string;
    employeeEmail: string;
    assignedByName: string;
    complaintMongoId: string;
  }
): Promise<EmailSendResult> {
  const baseUrl = await getDynamicSiteUrl("");
  const portalLink = baseUrl
    ? `${baseUrl}/admin/complaints/${ctx.complaintMongoId}`
    : `/admin/complaints/${ctx.complaintMongoId}`;

  const subject = `[${ctx.complaintId}] New Student Complaint Assigned to You – Rare Global`;

  const text = [
    `Hello ${ctx.employeeName},`,
    "",
    `A new student complaint has been assigned to you by ${ctx.assignedByName} (India Support Team).`,
    "",
    `Complaint ID: ${ctx.complaintId}`,
    `Student Name: ${ctx.studentName}`,
    `Student Email: ${ctx.studentEmail}`,
    `Student Contact: ${ctx.studentPhone}`,
    `Subject: ${ctx.subject}`,
    `Category: ${ctx.category}`,
    "",
    "Complaint Details:",
    ctx.description,
    "",
    `Please log in to the Rare Global Admin Portal to accept this complaint and contact the student: ${portalLink}`,
    "",
    "Regards,",
    "Rare Global Support Desk",
  ].join("\n");

  const html = buildEmailShell(
    "New Student Complaint Assigned",
    `Action Required • Complaint ID: ${ctx.complaintId}`,
    `
      <p style="margin-top:0;">Hello <strong>${escapeHtml(ctx.employeeName)}</strong>,</p>
      <p>A student complaint has been assigned to you by <strong>${escapeHtml(ctx.assignedByName)}</strong> (India Support Desk). Please log in to the Admin Portal, accept the complaint, and contact the student.</p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:18px 0;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
        <tr>
          <td style="padding:14px 18px;">
            <p style="margin:4px 0;"><strong>Complaint ID:</strong> <span style="color:#002147;font-family:monospace;font-size:15px;">${escapeHtml(ctx.complaintId)}</span></p>
            <p style="margin:4px 0;"><strong>Student Name:</strong> ${escapeHtml(ctx.studentName)}</p>
            <p style="margin:4px 0;"><strong>Student Email:</strong> ${escapeHtml(ctx.studentEmail)}</p>
            <p style="margin:4px 0;"><strong>Contact Number:</strong> ${escapeHtml(ctx.studentPhone)}</p>
            <p style="margin:4px 0;"><strong>Subject:</strong> ${escapeHtml(ctx.subject)}</p>
            <p style="margin:4px 0;"><strong>Category:</strong> ${escapeHtml(ctx.category)}</p>
          </td>
        </tr>
      </table>
      <p style="margin-bottom:6px;"><strong>Complaint Description:</strong></p>
      <div style="padding:12px 16px;background:#ffffff;border-left:4px solid #f59e0b;border-radius:4px;border:1px solid #e2e8f0;white-space:pre-wrap;">${escapeHtml(ctx.description)}</div>
      ${
        baseUrl
          ? `<p style="margin-top:20px;"><a href="${escapeHtml(portalLink)}" style="display:inline-block;background:#002147;color:#ffffff;text-decoration:none;font-weight:700;padding:11px 20px;border-radius:8px;font-size:13px;">Open &amp; Accept Complaint</a></p>`
          : ""
      }
      <p style="margin-bottom:0;">Regards,<br/><strong>Rare Global Support Operations</strong></p>
    `
  );

  return sendMailSafely({
    to: ctx.employeeEmail,
    subject,
    text,
    html,
  });
}

/**
 * Notification 3: Student - Complaint Received & Accepted by Mongolia Employee
 */
export async function sendStudentComplaintAcceptedEmail(
  ctx: ComplaintEmailContext & {
    acceptedByName: string;
    acceptedByPhone?: string;
    acceptedAt: Date;
  }
): Promise<EmailSendResult> {
  const acceptedDate = formatReadableDate(ctx.acceptedAt);
  const subject = `[${ctx.complaintId}] Your Complaint Has Been Received & Accepted – Rare Global`;

  const text = [
    `Dear ${ctx.studentName},`,
    "",
    `Your complaint (${ctx.complaintId}) has been received and accepted by our Mongolia Support Representative, ${ctx.acceptedByName}.`,
    "",
    "Action is now being taken on your issue, and our representative will contact you shortly.",
    "",
    `Complaint ID: ${ctx.complaintId}`,
    `Subject: ${ctx.subject}`,
    `Assigned Representative: ${ctx.acceptedByName}${ctx.acceptedByPhone ? ` (${ctx.acceptedByPhone})` : ""}`,
    `Accepted On: ${acceptedDate}`,
    `Current Status: Accepted`,
    "",
    "Regards,",
    "Rare Global Mongolia Support Team",
  ].join("\n");

  const html = buildEmailShell(
    "Complaint Received & Action Started",
    `Complaint Reference: ${ctx.complaintId}`,
    `
      <p style="margin-top:0;">Dear <strong>${escapeHtml(ctx.studentName)}</strong>,</p>
      <p>Good news — your complaint has been <strong>received and accepted</strong> by our Mongolia Support Team, and action is currently being taken to resolve your concern.</p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:18px 0;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;">
        <tr>
          <td style="padding:14px 18px;">
            <p style="margin:4px 0;"><strong>Complaint ID:</strong> <span style="color:#002147;font-family:monospace;font-size:15px;">${escapeHtml(ctx.complaintId)}</span></p>
            <p style="margin:4px 0;"><strong>Subject:</strong> ${escapeHtml(ctx.subject)}</p>
            <p style="margin:4px 0;"><strong>Handled By:</strong> ${escapeHtml(ctx.acceptedByName)}${ctx.acceptedByPhone ? ` (${escapeHtml(ctx.acceptedByPhone)})` : ""}</p>
            <p style="margin:4px 0;"><strong>Accepted On:</strong> ${escapeHtml(acceptedDate)}</p>
            <p style="margin:4px 0;"><strong>Current Status:</strong> Accepted</p>
          </td>
        </tr>
      </table>
      <p>Our Mongolia Support Representative will contact you directly at <strong>${escapeHtml(ctx.studentPhone)}</strong> to discuss the details and work toward a resolution.</p>
      <p style="margin-bottom:0;">Warm regards,<br/><strong>Rare Global Mongolia Support Team</strong></p>
    `
  );

  return sendMailSafely({
    to: ctx.studentEmail,
    subject,
    text,
    html,
  });
}

/**
 * Notification 4: Student - Complaint Status / Progress Updated (Contacted / In Progress / Resolved)
 */
export async function sendStudentComplaintStatusUpdatedEmail(
  ctx: ComplaintEmailContext & {
    newStatus: "Contacted" | "In Progress" | "Resolved";
    updateNote: string;
    updatedByName: string;
    updatedByPhone?: string;
    updatedAt: Date;
    universityName?: string;
  }
): Promise<EmailSendResult> {
  const updatedDate = formatReadableDate(ctx.updatedAt);
  const isResolved = ctx.newStatus === "Resolved";
  const subject = `[${ctx.complaintId}] Complaint ${isResolved ? "Resolved" : `Status Updated to ${ctx.newStatus}`} – Rare Global`;

  const text = [
    `Dear ${ctx.studentName},`,
    "",
    `Your complaint (${ctx.complaintId}) has been updated by ${ctx.updatedByName}${ctx.universityName ? ` (${ctx.universityName} Support Desk)` : " (University Support Desk)"}.`,
    "",
    `Complaint ID: ${ctx.complaintId}`,
    `Subject: ${ctx.subject}`,
    `New Status: ${ctx.newStatus}`,
    `Updated By: ${ctx.updatedByName}${ctx.updatedByPhone ? ` (${ctx.updatedByPhone})` : ""}`,
    `Updated On: ${updatedDate}`,
    "",
    "Update Note:",
    ctx.updateNote,
    "",
    isResolved
      ? "If you still need any further assistance regarding this matter, please contact the Rare Global Support Team."
      : "Our team continues to work on resolving your concern and will keep you informed.",
    "",
    "Regards,",
    "Rare Global Student Support Team",
  ].join("\n");

  const accentBg = isResolved ? "#ecfdf5" : "#eff6ff";
  const accentBorder = isResolved ? "#a7f3d0" : "#bfdbfe";
  const leftBorderColor = isResolved ? "#10b981" : "#2563eb";

  const html = buildEmailShell(
    isResolved ? "Your Complaint Has Been Resolved" : `Complaint Status: ${ctx.newStatus}`,
    `Complaint Reference: ${ctx.complaintId}`,
    `
      <p style="margin-top:0;">Dear <strong>${escapeHtml(ctx.studentName)}</strong>,</p>
      <p>There is an update on your complaint from <strong>${escapeHtml(ctx.updatedByName)}</strong>${ctx.universityName ? ` (${escapeHtml(ctx.universityName)} Support Desk)` : " (University Support Desk)"}.</p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:18px 0;background:${accentBg};border:1px solid ${accentBorder};border-radius:10px;">
        <tr>
          <td style="padding:14px 18px;">
            <p style="margin:4px 0;"><strong>Complaint ID:</strong> <span style="color:#002147;font-family:monospace;font-size:15px;">${escapeHtml(ctx.complaintId)}</span></p>
            <p style="margin:4px 0;"><strong>Subject:</strong> ${escapeHtml(ctx.subject)}</p>
            <p style="margin:4px 0;"><strong>New Status:</strong> <strong>${escapeHtml(ctx.newStatus)}</strong></p>
            <p style="margin:4px 0;"><strong>Updated By:</strong> ${escapeHtml(ctx.updatedByName)}${ctx.updatedByPhone ? ` (${escapeHtml(ctx.updatedByPhone)})` : ""}</p>
            <p style="margin:4px 0;"><strong>Updated On:</strong> ${escapeHtml(updatedDate)}</p>
          </td>
        </tr>
      </table>
      <p style="margin-bottom:6px;"><strong>Progress / Resolution Update:</strong></p>
      <div style="padding:12px 16px;background:#ffffff;border-left:4px solid ${leftBorderColor};border-radius:4px;border:1px solid #e2e8f0;white-space:pre-wrap;">${escapeHtml(ctx.updateNote)}</div>
      <p style="margin-top:18px;margin-bottom:0;">${
        isResolved
          ? "Thank you for your patience. Please reach out to Rare Global Support anytime if you need anything else."
          : "Our university support team will continue assisting you until this is completely resolved."
      }</p>
      <p style="margin-bottom:0;">Warm regards,<br/><strong>Rare Global Student Support Team</strong></p>
    `
  );

  return sendMailSafely({
    to: ctx.studentEmail,
    subject,
    text,
    html,
  });
}
