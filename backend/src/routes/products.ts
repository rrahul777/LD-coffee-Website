import { Router } from "express";
import mongoose from "mongoose";
import { ensureSeeded } from "../services/seed.js";
import { Product } from "../models/Product.js";
import { SiteSettings } from "../models/SiteSettings.js";
import { computeEffectiveNprPrice, getEffectiveRates } from "../services/currency.js";
import { getAdminFromRequest, requireAdmin } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/async-handler.js";
import { slugify } from "../services/security.js";
import { productSchema } from "../services/validation.js";
import { invalidateStorefrontCache } from "../services/storefront-cache.js";

const router = Router();

router.get("/", asyncHandler(async (req, res) => {
  await ensureSeeded();
  const includeAll = req.query.all === "true";
  const admin = includeAll ? await getAdminFromRequest(req) : null;

  const settings = await SiteSettings.findOne({ key: "primary" }).lean();
  const rates = await getEffectiveRates(
    false,
    settings?.exchangeSyncIntervalHours ?? 6
  );

  const filter = admin && includeAll ? {} : { isActive: true };
  const products = await Product.find(filter)
    .sort({ sortOrder: 1, createdAt: 1 })
    .lean();

  const enriched = products.map((p) => ({
    ...p,
    _id: String(p._id),
    effectivePriceNpr: computeEffectiveNprPrice(p, rates),
  }));

  res.json({ products: enriched, rates });
}));

router.post("/", requireAdmin, asyncHandler(async (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || "Invalid product payload.",
    });
    return;
  }

  await ensureSeeded();
  const data = parsed.data;
  const baseSlug = slugify(data.slug || data.name) || `product-${Date.now()}`;
  const existing = await Product.findOne({ slug: baseSlug });
  const finalSlug = existing
    ? `${baseSlug}-${Date.now().toString().slice(-4)}`
    : baseSlug;

  const rates = await getEffectiveRates(false);
  const computedNpr = computeEffectiveNprPrice(data, rates);

  const created = await Product.create({
    ...data,
    slug: finalSlug,
    basePriceNpr: data.autoConvertFromBase ? computedNpr : data.basePriceNpr,
  });
  invalidateStorefrontCache();

  res.status(201).json({
    product: {
      ...created.toObject(),
      _id: String(created._id),
      effectivePriceNpr: computeEffectiveNprPrice(created, rates),
    },
  });
}));

router.put("/:id", requireAdmin, asyncHandler(async (req, res) => {
  const id = String(req.params.id || "");
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ error: "Invalid product ID." });
    return;
  }

  const parsed = productSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || "Invalid update fields.",
    });
    return;
  }

  await ensureSeeded();
  const updated = await Product.findByIdAndUpdate(
    id,
    { $set: parsed.data },
    { new: true }
  ).lean();

  if (!updated) {
    res.status(404).json({ error: "Product not found." });
    return;
  }
  invalidateStorefrontCache();

  const rates = await getEffectiveRates(false);
  res.json({
    product: {
      ...updated,
      _id: String(updated._id),
      effectivePriceNpr: computeEffectiveNprPrice(updated, rates),
    },
  });
}));

router.delete("/:id", requireAdmin, asyncHandler(async (req, res) => {
  const id = String(req.params.id || "");
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ error: "Invalid product ID." });
    return;
  }

  await ensureSeeded();
  const deleted = await Product.findByIdAndDelete(id);
  if (!deleted) {
    res.status(404).json({ error: "Product not found." });
    return;
  }
  invalidateStorefrontCache();

  res.json({ ok: true, id });
}));

export default router;
