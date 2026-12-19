import { EmailSendResult, escapeHtml, sendMailSafely } from "./smtp";

/**
 * Portal Password Reset Email (all portals: Super Admin, Employee, Official Partner, Student, India Support, Country/Uni)
 */
export async function sendPasswordResetEmail(params: {
  to: string;
  recipientName: string;
  portalTitle: string;
  resetUrl: string;
  expiresMinutes?: number;
}): Promise<EmailSendResult> {
  const expiresMinutes = params.expiresMinutes ?? 30;
  const subject = `Reset Your Password – ${params.portalTitle} | Rare Global`;

  const text = [
    `Hello ${params.recipientName},`,
    "",
    `We received a request to reset your password for ${params.portalTitle}.`,
    "",
    "Click the link below to set a new password:",
    params.resetUrl,
    "",
    `This link is valid for ${expiresMinutes} minutes and can only be used once.`,
    "If you did not request a password reset, you can safely ignore this email.",
    "",
    "Regards,",
    "Rare Global Portal Security",
  ].join("\n");

  const html = `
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
                      RARE GLOBAL • ACCOUNT RECOVERY
                    </div>
                    <h1 style="margin:0;font-size:20px;line-height:1.3;font-weight:700;color:#ffffff;">
                      Reset Your Password
                    </h1>
                    <p style="margin:6px 0 0;font-size:13px;color:#cbd5e1;">
                      ${escapeHtml(params.portalTitle)}
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:26px 28px;font-size:14px;line-height:1.6;color:#334155;">
                    <p style="margin-top:0;">Hello <strong>${escapeHtml(params.recipientName)}</strong>,</p>
                    <p>We received a request to reset the password for your <strong>${escapeHtml(params.portalTitle)}</strong> account. Click the button below to choose a new password:</p>
                    <table role="presentation" cellspacing="0" cellpadding="0" style="margin:22px 0;">
                      <tr>
                        <td align="center" style="border-radius:10px;background:#0071e3;">
                          <a href="${escapeHtml(params.resetUrl)}" target="_blank" style="display:inline-block;padding:13px 26px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:10px;">
                            Reset Password Now
                          </a>
                        </td>
                      </tr>
                    </table>
                    <p style="font-size:12px;color:#64748b;margin-bottom:8px;">
                      Or copy and paste this link into your browser:
                    </p>
                    <p style="font-size:12px;word-break:break-all;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 12px;color:#0f172a;font-family:monospace;">
                      ${escapeHtml(params.resetUrl)}
                    </p>
                    <p style="font-size:12px;color:#64748b;margin-top:16px;margin-bottom:0;">
                      This link expires in <strong>${expiresMinutes} minutes</strong> and can only be used once. If you did not request this, you can safely ignore this email.
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="background:#f8fafc;padding:16px 28px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
                    Automated security notification from Rare Global Portal.
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;

  return sendMailSafely({
    to: params.to,
    subject,
    text,
    html,
  });
}
