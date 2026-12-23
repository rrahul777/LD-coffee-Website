import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { ensureSeeded } from "../services/seed.js";
import { Inquiry } from "../models/Inquiry.js";
import { SiteSettings } from "../models/SiteSettings.js";
import { dispatchInquiryEmails, sendAdminReplyEmail } from "../services/email.js";
import { checkRateLimit, getClientIp } from "../services/security.js";
import { requireAdmin } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/async-handler.js";

const router = Router();

const createInquirySchema = z.object({
  customerName: z.string().min(2, "Your name is required.").max(120),
  customerEmail: z.string().email("Please enter a valid email address."),
  customerPhone: z.string().max(40).optional().default(""),
  companyName: z.string().max(140).optional().default(""),
  inquiryType: z
    .enum(["general", "bulk-beans", "machine-quote", "support"])
    .optional()
    .default("general"),
  productId: z.string().max(80).optional().default(""),
  productName: z.string().max(160).optional().default(""),
  selectedWeight: z.string().max(40).optional().default(""),
  selectedGrind: z.string().max(60).optional().default(""),
  quantity: z.number().int().min(1).max(10000).optional().default(1),
  message: z.string().min(5, "Please provide brief details about your inquiry.").max(2500),
  website: z.string().max(160).optional().default(""),
});

const updateInquirySchema = z.object({
  status: z.enum(["new", "in-progress", "resolved"]).optional(),
  adminReply: z.string().max(4000).optional(),
  sendEmail: z.boolean().optional().default(false),
});

router.get("/", requireAdmin, asyncHandler(async (req, res) => {
  await ensureSeeded();
  const status = typeof req.query.status === "string" ? req.query.status : undefined;
  const type = typeof req.query.type === "string" ? req.query.type : undefined;

  const filter: Record<string, string> = {};
  if (status && status !== "all") filter.status = status;
  if (type && type !== "all") filter.inquiryType = type;

  const inquiries = await Inquiry.find(filter).sort({ createdAt: -1 }).lean();
  res.json({
    inquiries: inquiries.map((inq) => ({
      ...inq,
      _id: String(inq._id),
      repliedAt: inq.repliedAt ? inq.repliedAt.toISOString() : null,
      createdAt: inq.createdAt.toISOString(),
    })),
  });
}));

router.post("/", asyncHandler(async (req, res) => {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`inquiry:${ip}`, 10, 10 * 60 * 1000);
  if (!limit.allowed) {
    res
      .status(429)
      .setHeader("Retry-After", String(limit.retryAfterSeconds))
      .json({
        error: `Too many inquiries submitted. Please try again in ${limit.retryAfterSeconds}s or contact WhatsApp.`,
      });
    return;
  }

  const parsed = createInquirySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || "Please check all inquiry fields.",
    });
    return;
  }
  if (parsed.data.website.trim().length > 0) {
    res.status(400).json({ error: "Automated submission blocked." });
    return;
  }

  await ensureSeeded();
  const settings = await SiteSettings.findOne({ key: "primary" });
  if (!settings) {
    res.status(500).json({ error: "Site settings not initialized." });
    return;
  }

  const data = parsed.data;
  const emailResult = await dispatchInquiryEmails({
    settings,
    details: data,
  });

  const saved = await Inquiry.create({
    ...data,
    emailSentToTeam: emailResult.emailSentToTeam,
    autoReplySentToCustomer: emailResult.autoReplySentToCustomer,
    emailPreviewHtml: emailResult.previewHtml,
  });

  res.status(201).json({
    ok: true,
    inquiryId: String(saved._id),
    emailSentToTeam: emailResult.emailSentToTeam,
    autoReplySentToCustomer: emailResult.autoReplySentToCustomer,
    smtpConfigured: emailResult.smtpConfigured,
  });
}));

router.patch("/:id", requireAdmin, asyncHandler(async (req, res) => {
  const id = String(req.params.id || "");
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ error: "Invalid inquiry ID." });
    return;
  }

  const parsed = updateInquirySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || "Invalid inquiry update.",
    });
    return;
  }

  await ensureSeeded();
  const inquiry = await Inquiry.findById(id);
  if (!inquiry) {
    res.status(404).json({ error: "Inquiry not found." });
    return;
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
        const result = await sendAdminReplyEmail({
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
        replyEmailSent = result.sent;
        inquiry.emailPreviewHtml = result.previewHtml;
      }
    }
  }

  await inquiry.save();

  res.json({
    inquiry: {
      ...inquiry.toObject(),
      _id: String(inquiry._id),
      repliedAt: inquiry.repliedAt ? inquiry.repliedAt.toISOString() : null,
      createdAt: inquiry.createdAt.toISOString(),
    },
    replyEmailSent,
  });
}));

router.delete("/:id", requireAdmin, asyncHandler(async (req, res) => {
  const id = String(req.params.id || "");
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ error: "Invalid inquiry ID." });
    return;
  }

  await ensureSeeded();
  const deleted = await Inquiry.findByIdAndDelete(id);
  if (!deleted) {
    res.status(404).json({ error: "Inquiry not found." });
    return;
  }

  res.json({ ok: true, id });
}));

export default router;
