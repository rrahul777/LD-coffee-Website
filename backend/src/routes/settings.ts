import { Router } from "express";
import { z } from "zod";
import { ensureSeeded } from "../services/seed.js";
import { SiteSettings } from "../models/SiteSettings.js";
import { isSmtpConfigured, sendSmtpTestEmail } from "../services/email.js";
import { requireAdmin } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/async-handler.js";
import { invalidateStorefrontCache } from "../services/storefront-cache.js";

const router = Router();

const settingsUpdateSchema = z.object({
  companyName: z.string().min(2).max(160).optional(),
  brandName: z.string().min(2).max(120).optional(),
  tagline: z.string().min(2).max(240).optional(),
  heroEyebrow: z.string().max(180).optional(),
  heroTitle: z.string().min(2).max(180).optional(),
  heroSubtitle: z.string().min(2).max(600).optional(),
  heroEnable3D: z.boolean().optional(),
  heroAutoRotateCup: z.boolean().optional(),
  heroAnimationSpeed: z.number().min(0.4).max(2.5).optional(),
  logoUrl: z.string().min(1).max(300).optional(),
  logoLightUrl: z.string().max(300).optional(),
  logoCupDecalUrl: z.string().max(300).optional(),
  faviconUrl: z.string().max(300).optional(),
  seoTitle: z.string().max(180).optional(),
  seoDescription: z.string().max(360).optional(),
  seoKeywords: z.string().max(400).optional(),
  whatsappNumber: z.string().min(5).max(40).optional(),
  whatsappDisplay: z.string().min(5).max(40).optional(),
  facebookUrl: z.string().max(500).optional(),
  messengerUrl: z.string().max(500).optional(),
  instagramUrl: z.string().max(500).optional(),
  supportEmail: z.string().email().optional(),
  address: z.string().max(240).optional(),
  businessHours: z.string().max(160).optional(),
  bulkBannerTitle: z.string().max(180).optional(),
  bulkBannerDescription: z.string().max(600).optional(),
  bulkDefaultMinKg: z.number().min(1).max(500).optional(),
  defaultCurrency: z.enum(["NPR", "USD", "EUR", "INR"]).optional(),
  autoExchangeUpdate: z.boolean().optional(),
  exchangeSyncIntervalHours: z.number().min(1).max(168).optional(),
  autoEnhanceUploads: z.boolean().optional(),
  autoRemoveBgDefault: z.boolean().optional(),
});

router.get("/", asyncHandler(async (_req, res) => {
  await ensureSeeded();
  const settings = await SiteSettings.findOne({ key: "primary" }).lean();
  res.json({ settings, smtpConfigured: isSmtpConfigured() });
}));

router.put("/", requireAdmin, asyncHandler(async (req, res) => {
  const parsed = settingsUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || "Invalid settings fields.",
    });
    return;
  }

  await ensureSeeded();
  const updated = await SiteSettings.findOneAndUpdate(
    { key: "primary" },
    { $set: parsed.data },
    { new: true, upsert: true }
  ).lean();
  invalidateStorefrontCache();

  res.json({ settings: updated, smtpConfigured: isSmtpConfigured() });
}));

router.post("/test-email", requireAdmin, asyncHandler(async (_req, res) => {
  await ensureSeeded();
  const settings = await SiteSettings.findOne({ key: "primary" });
  if (!settings) {
    res.status(500).json({ ok: false, message: "Site settings not initialized." });
    return;
  }

  const result = await sendSmtpTestEmail(settings);
  res.status(result.ok ? 200 : 400).json(result);
}));

export default router;
