import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { ensureSeeded } from "@/lib/seed";
import { Inquiry } from "@/models/Inquiry";
import { SiteSettings } from "@/models/SiteSettings";
import { sendAdminReplyEmail } from "@/lib/email";
import { getAuthenticatedAdmin } from "@/lib/security";

const updateInquirySchema = z.object({
  status: z.enum(["new", "in-progress", "resolved"]).optional(),
  adminReply: z.string().max(4000).optional(),
  sendEmail: z.boolean().optional().default(false),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid inquiry ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = updateInquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid inquiry update." },
      { status: 400 }
    );
  }

  await ensureSeeded();
  const inquiry = await Inquiry.findById(id);
  if (!inquiry) {
    return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
  }

  if (parsed.data.status) {
    inquiry.status = parsed.data.status;
  }

  let replyEmailSent = false;
  if (parsed.data.adminReply && parsed.data.adminReply.trim()) {
    inquiry.adminReply = parsed.data.adminReply.trim();
    inquiry.repliedAt = new Date();
    if (!parsed.data.status) inquiry.status = "in-progress";

    if (parsed.data.sendEmail) {
      const settings = await SiteSettings.findOne({ key: "primary" });
      if (settings) {
        const res = await sendAdminReplyEmail({
          settings,
          details: {
            customerName: inquiry.customerName,
            customerEmail: inquiry.customerEmail,
            customerPhone: inquiry.customerPhone,
            companyName: inquiry.companyName,
            inquiryType: inquiry.inquiryType,
            productName: inquiry.productName,
            selectedWeight: inquiry.selectedWeight,
            selectedGrind: inquiry.selectedGrind,
            quantity: inquiry.quantity,
            message: inquiry.message,
          },
          replyText: inquiry.adminReply,
        });
        replyEmailSent = res.sent;
        inquiry.emailPreviewHtml = res.previewHtml;
      }
    }
  }

  await inquiry.save();

  return NextResponse.json({
    inquiry: { ...inquiry.toObject(), _id: String(inquiry._id) },
    replyEmailSent,
  });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid inquiry ID." }, { status: 400 });
  }

  await ensureSeeded();
  const deleted = await Inquiry.findByIdAndDelete(id);
  if (!deleted) {
    return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, id });
}
