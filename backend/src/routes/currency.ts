import { Router } from "express";
import { z } from "zod";
import { ensureSeeded } from "../services/seed.js";
import { ExchangeRate } from "../models/ExchangeRate.js";
import { Product } from "../models/Product.js";
import { SiteSettings } from "../models/SiteSettings.js";
import { computeEffectiveNprPrice, getEffectiveRates } from "../services/currency.js";
import { requireAdmin } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/async-handler.js";
import { invalidateStorefrontCache } from "../services/storefront-cache.js";

const router = Router();

const currencyActionSchema = z.object({
  action: z.enum(["sync", "override", "recalculate-products"]),
  manualOverrides: z
    .object({
      USD: z.number().positive().nullable().optional(),
      EUR: z.number().positive().nullable().optional(),
      INR: z.number().positive().nullable().optional(),
    })
    .optional(),
});

router.get("/", asyncHandler(async (_req, res) => {
  await ensureSeeded();
  const settings = await SiteSettings.findOne({ key: "primary" }).lean();
  const rates = await getEffectiveRates(
    false,
    settings?.exchangeSyncIntervalHours ?? 6
  );
  res.json({ rates });
}));

router.post("/", requireAdmin, asyncHandler(async (req, res) => {
  const parsed = currencyActionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || "Invalid request.",
    });
    return;
  }

  await ensureSeeded();
  const settings = await SiteSettings.findOne({ key: "primary" }).lean();
  const interval = settings?.exchangeSyncIntervalHours ?? 6;

  if (parsed.data.action === "override" && parsed.data.manualOverrides) {
    await ExchangeRate.findOneAndUpdate(
      { key: "default" },
      {
        $set: {
          "manualOverrides.USD": parsed.data.manualOverrides.USD ?? null,
          "manualOverrides.EUR": parsed.data.manualOverrides.EUR ?? null,
          "manualOverrides.INR": parsed.data.manualOverrides.INR ?? null,
        },
      }
    );
  }

  const rates = await getEffectiveRates(parsed.data.action === "sync", interval);

  if (
    parsed.data.action === "sync" ||
    parsed.data.action === "recalculate-products" ||
    parsed.data.action === "override"
  ) {
    const autoProducts = await Product.find({ autoConvertFromBase: true });
    for (const prod of autoProducts) {
      const nextNpr = computeEffectiveNprPrice(prod, rates);
      if (prod.basePriceNpr !== nextNpr) {
        prod.basePriceNpr = nextNpr;
        await prod.save();
      }
    }
    invalidateStorefrontCache();
  }

  res.json({ rates });
}));

export default router;
