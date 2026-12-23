import fs from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";
import { BACKEND_ROOT, PROJECT_ROOT, env } from "../config/env.js";
import { escapeHtml } from "./security.js";
import type { ISiteSettings } from "../models/SiteSettings.js";

export interface EmailInquiryDetails {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  companyName?: string;
  inquiryType: string;
  productName?: string;
  selectedWeight?: string;
  selectedGrind?: string;
  quantity?: number;
  message: string;
}

async function resolveLogoFilePath(logoUrl?: string): Promise<string> {
  if (logoUrl && logoUrl.startsWith("/api/media/")) {
    const rel = logoUrl.replace("/api/media/", "");
    const candidate = path.join(BACKEND_ROOT, "uploads", rel);
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      // Fall through
    }
  }
  if (logoUrl && logoUrl.startsWith("/media/")) {
    const frontendMediaCandidate = path.join(
      PROJECT_ROOT,
      "frontend",
      "public",
      logoUrl.slice(1)
    );
    try {
      await fs.access(frontendMediaCandidate);
      return frontendMediaCandidate;
    } catch {
      const legacyCandidate = path.join(PROJECT_ROOT, "public", logoUrl.slice(1));
      try {
        await fs.access(legacyCandidate);
        return legacyCandidate;
      } catch {
        // Fall through
      }
    }
  }

  const primaryDefault = path.join(
    PROJECT_ROOT,
    "frontend",
    "public",
    "media",
    "logo-transparent.png"
  );
  try {
    await fs.access(primaryDefault);
    return primaryDefault;
  } catch {
    return path.join(PROJECT_ROOT, "public", "media", "logo-transparent.png");
  }
}

async function getLogoDataUri(logoPath: string): Promise<string> {
  try {
    const buf = await fs.readFile(logoPath);
    return `data:image/png;base64,${buf.toString("base64")}`;
  } catch {
    return "";
  }
}

export function isSmtpConfigured(): boolean {
  return Boolean(env.smtpUser && env.smtpPass);
}

function getSmtpTransporter() {
  if (!isSmtpConfigured()) {
    return null;
  }

  return nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpSecure,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
    auth: { user: env.smtpUser, pass: env.smtpPass },
  });
}

export function buildBrandedEmailHtml(params: {
  settings: Pick<
    ISiteSettings,
    | "companyName"
    | "brandName"
    | "supportEmail"
    | "whatsappDisplay"
    | "address"
    | "facebookUrl"
    | "instagramUrl"
  >;
  logoSrc: string;
  heading: string;
  subHeading: string;
  introParagraph: string;
  details: EmailInquiryDetails;
  adminReplyText?: string;
  isCustomerCopy?: boolean;
}): string {
  const {
    settings,
    logoSrc,
    heading,
    subHeading,
    introParagraph,
    details,
    adminReplyText,
    isCustomerCopy = false,
  } = params;

  const productRow = details.productName
    ? `<tr>
        <td style="padding:10px 14px;border-bottom:1px solid #ECE4D8;color:#6E5A49;font-size:13px;font-weight:600;">Product</td>
        <td style="padding:10px 14px;border-bottom:1px solid #ECE4D8;color:#1A110C;font-size:14px;font-weight:700;">
          ${escapeHtml(details.productName)}
          ${details.selectedWeight ? ` — ${escapeHtml(details.selectedWeight)}` : ""}
          ${details.selectedGrind ? ` (${escapeHtml(details.selectedGrind)})` : ""}
          ${details.quantity && details.quantity > 1 ? ` × ${details.quantity}` : ""}
        </td>
      </tr>`
    : "";

  const adminReplyBlock = adminReplyText
    ? `<div style="margin:22px 0;padding:18px 20px;background:#FAF5EC;border-left:4px solid #C89B54;border-radius:8px;">
        <p style="margin:0 0 8px 0;font-size:12px;text-transform:uppercase;letter-spacing:1.2px;color:#8A6228;font-weight:700;">Response from LD Coffee Works</p>
        <p style="margin:0;font-size:15px;line-height:1.6;color:#1A110C;white-space:pre-line;">${escapeHtml(adminReplyText)}</p>
      </div>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(heading)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F3EDE3;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#1A110C;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F3EDE3;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E5D9C7;box-shadow:0 12px 32px rgba(26,17,12,0.08);">
          <tr>
            <td align="center" style="background:linear-gradient(135deg,#FAF6EF 0%,#F2E9DA 100%);padding:28px 24px 22px;border-bottom:2px solid #C89B54;">
              ${
                logoSrc
                  ? `<img src="${logoSrc}" alt="${escapeHtml(settings.brandName)}" style="max-height:68px;width:auto;display:block;margin:0 auto 12px;" />`
                  : ""
              }
              <p style="margin:0;font-size:11px;letter-spacing:2.4px;text-transform:uppercase;color:#8A6228;font-weight:700;">
                ${escapeHtml(settings.companyName)}
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#1A110C;padding:22px 28px;">
              <p style="margin:0 0 4px 0;font-size:11px;letter-spacing:1.8px;text-transform:uppercase;color:#D4A853;font-weight:700;">
                ${escapeHtml(subHeading)}
              </p>
              <h1 style="margin:0;font-size:22px;line-height:1.3;color:#FAF7F2;font-family:Georgia,'Times New Roman',serif;font-weight:600;">
                ${escapeHtml(heading)}
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <p style="margin:0 0 20px 0;font-size:15px;line-height:1.65;color:#3D2C20;">
                ${escapeHtml(introParagraph)}
              </p>

              ${adminReplyBlock}

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #ECE4D8;border-radius:10px;overflow:hidden;background-color:#FDFBF8;">
                <tr>
                  <td style="padding:10px 14px;border-bottom:1px solid #ECE4D8;color:#6E5A49;font-size:13px;font-weight:600;width:34%;">Contact Name</td>
                  <td style="padding:10px 14px;border-bottom:1px solid #ECE4D8;color:#1A110C;font-size:14px;">${escapeHtml(details.customerName)}</td>
                </tr>
                <tr>
                  <td style="padding:10px 14px;border-bottom:1px solid #ECE4D8;color:#6E5A49;font-size:13px;font-weight:600;">Email</td>
                  <td style="padding:10px 14px;border-bottom:1px solid #ECE4D8;color:#1A110C;font-size:14px;">${escapeHtml(details.customerEmail)}</td>
                </tr>
                ${
                  details.customerPhone
                    ? `<tr>
                  <td style="padding:10px 14px;border-bottom:1px solid #ECE4D8;color:#6E5A49;font-size:13px;font-weight:600;">Phone / WhatsApp</td>
                  <td style="padding:10px 14px;border-bottom:1px solid #ECE4D8;color:#1A110C;font-size:14px;">${escapeHtml(details.customerPhone)}</td>
                </tr>`
                    : ""
                }
                ${
                  details.companyName
                    ? `<tr>
                  <td style="padding:10px 14px;border-bottom:1px solid #ECE4D8;color:#6E5A49;font-size:13px;font-weight:600;">Business / Organization</td>
                  <td style="padding:10px 14px;border-bottom:1px solid #ECE4D8;color:#1A110C;font-size:14px;">${escapeHtml(details.companyName)}</td>
                </tr>`
                    : ""
                }
                <tr>
                  <td style="padding:10px 14px;border-bottom:1px solid #ECE4D8;color:#6E5A49;font-size:13px;font-weight:600;">Inquiry Category</td>
                  <td style="padding:10px 14px;border-bottom:1px solid #ECE4D8;color:#1A110C;font-size:14px;text-transform:capitalize;">${escapeHtml(details.inquiryType.replace("-", " "))}</td>
                </tr>
                ${productRow}
                <tr>
                  <td style="padding:12px 14px;color:#6E5A49;font-size:13px;font-weight:600;vertical-align:top;">Message</td>
                  <td style="padding:12px 14px;color:#1A110C;font-size:14px;line-height:1.55;white-space:pre-line;">${escapeHtml(details.message)}</td>
                </tr>
              </table>

              ${
                isCustomerCopy
                  ? `<div style="margin-top:22px;padding:16px;background-color:#FAF6EF;border-radius:10px;border:1px solid #E5D9C7;font-size:13px;line-height:1.55;color:#4B382A;">
                      Need urgent commercial pricing or machine consultation? Reach our team directly on WhatsApp at <strong>${escapeHtml(settings.whatsappDisplay)}</strong> or reply directly to <strong>${escapeHtml(settings.supportEmail)}</strong>.
                    </div>`
                  : ""
              }
            </td>
          </tr>
          <tr>
            <td style="background-color:#120C08;padding:20px 28px;text-align:center;color:#CBBBA8;font-size:12px;line-height:1.6;">
              <strong style="color:#FAF7F2;">${escapeHtml(settings.companyName)}</strong> (${escapeHtml(settings.brandName)})<br/>
              ${escapeHtml(settings.address)} &bull; ${escapeHtml(settings.supportEmail)} &bull; ${escapeHtml(settings.whatsappDisplay)}<br/>
              <a href="${escapeHtml(settings.facebookUrl)}" style="color:#D4A853;text-decoration:none;margin:0 6px;">Facebook</a> &bull;
              <a href="${escapeHtml(settings.instagramUrl)}" style="color:#D4A853;text-decoration:none;margin:0 6px;">Instagram</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function dispatchInquiryEmails(params: {
  settings: ISiteSettings;
  details: EmailInquiryDetails;
}): Promise<{
  emailSentToTeam: boolean;
  autoReplySentToCustomer: boolean;
  previewHtml: string;
  smtpConfigured: boolean;
}> {
  const { settings, details } = params;
  const logoPath = await resolveLogoFilePath(settings.logoUrl);
  const logoDataUri = await getLogoDataUri(logoPath);

  const previewHtml = buildBrandedEmailHtml({
    settings,
    logoSrc: logoDataUri,
    heading: `Customer Confirmation — ${details.inquiryType.replace("-", " ").toUpperCase()}`,
    subHeading: "AUTOMATED ORDER & INQUIRY CONFIRMATION",
    introParagraph: `Dear ${details.customerName}, thank you for contacting ${settings.companyName} (${settings.brandName}). Our commercial coffee & machine specialists have received your inquiry and will respond shortly.`,
    details,
    isCustomerCopy: true,
  });

  const transporter = getSmtpTransporter();
  if (!transporter) {
    return {
      emailSentToTeam: false,
      autoReplySentToCustomer: false,
      previewHtml,
      smtpConfigured: false,
    };
  }

  const fromName = env.smtpFromName || `${settings.companyName} (${settings.brandName})`;
  const fromEmail = env.smtpFromEmail || env.smtpUser || settings.supportEmail;
  const teamInbox = settings.supportEmail || env.supportInboxEmail;

  const teamHtml = buildBrandedEmailHtml({
    settings,
    logoSrc: "cid:ld-coffee-logo",
    heading: `New Website Inquiry from ${details.customerName}`,
    subHeading: `${details.inquiryType.toUpperCase()} • ${settings.brandName}`,
    introParagraph: `A visitor submitted a new inquiry on the ${settings.companyName} website. Details are summarized below:`,
    details,
    isCustomerCopy: false,
  });

  const customerHtml = buildBrandedEmailHtml({
    settings,
    logoSrc: "cid:ld-coffee-logo",
    heading: `We Received Your Inquiry — ${settings.brandName}`,
    subHeading: "INQUIRY CONFIRMATION",
    introParagraph: `Dear ${details.customerName}, thank you for reaching out to ${settings.companyName}. Below is a copy of your request for your records.`,
    details,
    isCustomerCopy: true,
  });

  const logoAttachment = {
    filename: "ld-coffee-works-logo.png",
    path: logoPath,
    cid: "ld-coffee-logo",
  };

  let emailSentToTeam = false;
  let autoReplySentToCustomer = false;

  try {
    await transporter.sendMail({
      from: { name: fromName, address: fromEmail },
      to: teamInbox,
      replyTo: details.customerEmail,
      subject: `[${settings.brandName}] ${details.inquiryType.toUpperCase()}: ${details.productName || details.customerName}`,
      html: teamHtml,
      attachments: [logoAttachment],
    });
    emailSentToTeam = true;
  } catch (err) {
    console.error("Failed sending team notification email:", err);
  }

  try {
    await transporter.sendMail({
      from: { name: fromName, address: fromEmail },
      to: details.customerEmail,
      replyTo: teamInbox,
      subject: `Thank you for contacting ${settings.companyName} (${settings.brandName})`,
      html: customerHtml,
      attachments: [logoAttachment],
    });
    autoReplySentToCustomer = true;
  } catch (err) {
    console.error("Failed sending customer confirmation email:", err);
  }

  return {
    emailSentToTeam,
    autoReplySentToCustomer,
    previewHtml,
    smtpConfigured: true,
  };
}

export async function sendAdminReplyEmail(params: {
  settings: ISiteSettings;
  details: EmailInquiryDetails;
  replyText: string;
}): Promise<{ sent: boolean; previewHtml: string }> {
  const { settings, details, replyText } = params;
  const logoPath = await resolveLogoFilePath(settings.logoUrl);
  const logoDataUri = await getLogoDataUri(logoPath);

  const previewHtml = buildBrandedEmailHtml({
    settings,
    logoSrc: logoDataUri,
    heading: `Reply Regarding Your ${settings.brandName} Inquiry`,
    subHeading: "COMMERCIAL & SALES RESPONSE",
    introParagraph: `Dear ${details.customerName}, thank you for your patience. Here is our response regarding your request:`,
    details,
    adminReplyText: replyText,
    isCustomerCopy: true,
  });

  const transporter = getSmtpTransporter();
  if (!transporter) {
    return { sent: false, previewHtml };
  }

  const fromName = env.smtpFromName || `${settings.companyName} (${settings.brandName})`;
  const fromEmail = env.smtpFromEmail || env.smtpUser || settings.supportEmail;
  const teamInbox = settings.supportEmail || env.supportInboxEmail;

  const html = buildBrandedEmailHtml({
    settings,
    logoSrc: "cid:ld-coffee-logo",
    heading: `Reply Regarding Your ${settings.brandName} Inquiry`,
    subHeading: "COMMERCIAL & SALES RESPONSE",
    introParagraph: `Dear ${details.customerName}, thank you for contacting ${settings.companyName}. Here is the response from our team:`,
    details,
    adminReplyText: replyText,
    isCustomerCopy: true,
  });

  try {
    await transporter.sendMail({
      from: { name: fromName, address: fromEmail },
      to: details.customerEmail,
      replyTo: teamInbox,
      subject: `Re: ${details.productName || "Your Coffee Inquiry"} — ${settings.companyName}`,
      html,
      attachments: [
        {
          filename: "ld-coffee-works-logo.png",
          path: logoPath,
          cid: "ld-coffee-logo",
        },
      ],
    });
    return { sent: true, previewHtml };
  } catch (err) {
    console.error("Admin reply email failed:", err);
    return { sent: false, previewHtml };
  }
}

export async function sendSmtpTestEmail(settings: ISiteSettings): Promise<{
  ok: boolean;
  message: string;
}> {
  const transporter = getSmtpTransporter();
  if (!transporter) {
    return {
      ok: false,
      message:
        "SMTP_USER and SMTP_PASS are not configured yet in backend/.env. Add your Gmail address and 16-character Gmail App Password, then restart the backend.",
    };
  }

  const targetInbox = settings.supportEmail || env.supportInboxEmail;
  const fromName = env.smtpFromName || `${settings.companyName} (${settings.brandName})`;
  const fromEmail = env.smtpFromEmail || env.smtpUser || targetInbox;

  try {
    await transporter.verify();
    const logoPath = await resolveLogoFilePath(settings.logoUrl);
    const html = buildBrandedEmailHtml({
      settings,
      logoSrc: "cid:ld-coffee-logo",
      heading: "SMTP Email Delivery Test Passed",
      subHeading: "LIVE INBOX VERIFICATION",
      introParagraph: `Your ${settings.brandName} website backend is successfully connected to Gmail SMTP and ready to deliver all customer inquiries directly to ${targetInbox}.`,
      details: {
        customerName: "Admin Verification Check",
        customerEmail: targetInbox,
        inquiryType: "general",
        message: "Automated SMTP test sent from LD Coffee Works Admin Dashboard.",
      },
      isCustomerCopy: false,
    });

    await transporter.sendMail({
      from: { name: fromName, address: fromEmail },
      to: targetInbox,
      subject: `[${settings.brandName}] SMTP Email Delivery Test Successful`,
      html,
      attachments: [
        {
          filename: "ld-coffee-works-logo.png",
          path: logoPath,
          cid: "ld-coffee-logo",
        },
      ],
    });

    return {
      ok: true,
      message: `Test email sent successfully to ${targetInbox}.`,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error
          ? `SMTP verification failed: ${err.message}`
          : "SMTP verification failed.",
    };
  }
}
