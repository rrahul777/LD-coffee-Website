import { Router } from "express";
import { ensureSeeded } from "../services/seed.js";
import { SiteSettings } from "../models/SiteSettings.js";
import { Product } from "../models/Product.js";
import { Inquiry } from "../models/Inquiry.js";
import { computeEffectiveNprPrice, getEffectiveRates } from "../services/currency.js";
import { isSmtpConfigured } from "../services/email.js";
import { requireAdmin, type AuthenticatedRequest } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/async-handler.js";
import { getCachedStorefront } from "../services/storefront-cache.js";

const router = Router();

function serializeSettings(settingsDoc: Record<string, unknown> | null) {
  return {
    companyName: (settingsDoc?.companyName as string) || "LD International Pvt. Ltd.",
    brandName: (settingsDoc?.brandName as string) || "LD Coffee Works",
    tagline: (settingsDoc?.tagline as string) || "",
    heroEyebrow: (settingsDoc?.heroEyebrow as string) || "",
    heroTitle: (settingsDoc?.heroTitle as string) || "",
    heroSubtitle: (settingsDoc?.heroSubtitle as string) || "",
    heroEnable3D: settingsDoc?.heroEnable3D ?? true,
    heroAutoRotateCup: settingsDoc?.heroAutoRotateCup ?? true,
    heroAnimationSpeed: (settingsDoc?.heroAnimationSpeed as number) ?? 1,
    logoUrl: (settingsDoc?.logoUrl as string) || "/media/logo-transparent.png",
    logoLightUrl: (settingsDoc?.logoLightUrl as string) || "/media/logo-light.png",
    logoCupDecalUrl: (settingsDoc?.logoCupDecalUrl as string) || "/media/logo-cup-decal.png",
    faviconUrl: (settingsDoc?.faviconUrl as string) || "/media/favicon.png",
    seoTitle: (settingsDoc?.seoTitle as string) || "",
    seoDescription: (settingsDoc?.seoDescription as string) || "",
    seoKeywords: (settingsDoc?.seoKeywords as string) || "",
    whatsappNumber: (settingsDoc?.whatsappNumber as string) || "+9779864672797",
    whatsappDisplay: (settingsDoc?.whatsappDisplay as string) || "+977 9864672797",
    facebookUrl: (settingsDoc?.facebookUrl as string) || "",
    messengerUrl: (settingsDoc?.messengerUrl as string) || "",
    instagramUrl: (settingsDoc?.instagramUrl as string) || "",
    supportEmail: (settingsDoc?.supportEmail as string) || "ldcoffeeworks@gmail.com",
    address: (settingsDoc?.address as string) || "Kathmandu, Nepal",
    businessHours:
      (settingsDoc?.businessHours as string) || "Sun – Fri: 9:00 AM – 6:00 PM NPT",
    bulkBannerTitle:
      (settingsDoc?.bulkBannerTitle as string) || "Wholesale & HoReCa Commercial Supply",
    bulkBannerDescription: (settingsDoc?.bulkBannerDescription as string) || "",
    bulkDefaultMinKg: (settingsDoc?.bulkDefaultMinKg as number) ?? 5,
    defaultCurrency: (settingsDoc?.defaultCurrency as string) || "NPR",
    autoExchangeUpdate: settingsDoc?.autoExchangeUpdate ?? true,
    exchangeSyncIntervalHours:
      (settingsDoc?.exchangeSyncIntervalHours as number) ?? 6,
    autoEnhanceUploads: settingsDoc?.autoEnhanceUploads ?? true,
    autoRemoveBgDefault: settingsDoc?.autoRemoveBgDefault ?? false,
  };
}

router.get("/storefront", asyncHandler(async (_req, res) => {
  const payload = await getCachedStorefront(async () => {
    await ensureSeeded();
    const settingsDoc = await SiteSettings.findOne({ key: "primary" }).lean();
    const rates = await getEffectiveRates(
      false,
      settingsDoc?.exchangeSyncIntervalHours ?? 6
    );
    const productDocs = await Product.find({ isActive: true })
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    const products = productDocs.map((p) => ({
      ...p,
      _id: String(p._id),
      effectivePriceNpr: computeEffectiveNprPrice(p, rates),
    }));

    return {
      settings: serializeSettings(settingsDoc as Record<string, unknown> | null),
      products,
      rates,
    };
  });

  res.json(payload);
}));

router.get("/admin-bootstrap", requireAdmin, asyncHandler(async (req: AuthenticatedRequest, res) => {
  await ensureSeeded();
  const settingsDoc = await SiteSettings.findOne({ key: "primary" }).lean();
  const rates = await getEffectiveRates(
    false,
    settingsDoc?.exchangeSyncIntervalHours ?? 6
  );
  const productDocs = await Product.find({})
    .sort({ sortOrder: 1, createdAt: 1 })
    .lean();
  const inquiryDocs = await Inquiry.find({}).sort({ createdAt: -1 }).lean();

  res.json({
    adminUser: req.admin,
    settings: serializeSettings(settingsDoc as Record<string, unknown> | null),
    rates,
    smtpConfigured: isSmtpConfigured(),
    products: productDocs.map((p) => ({
      ...p,
      _id: String(p._id),
      effectivePriceNpr: computeEffectiveNprPrice(p, rates),
    })),
    inquiries: inquiryDocs.map((inq) => ({
      ...inq,
      _id: String(inq._id),
      repliedAt: inq.repliedAt ? inq.repliedAt.toISOString() : null,
      createdAt: inq.createdAt.toISOString(),
    })),
  });
}));

export default router;
