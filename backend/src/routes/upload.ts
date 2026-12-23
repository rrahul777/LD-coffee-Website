import { Router } from "express";
import multer from "multer";
import { ensureSeeded } from "../services/seed.js";
import { SiteSettings } from "../models/SiteSettings.js";
import { processAndStoreUploadedImage } from "../services/media.js";
import { checkRateLimit, getClientIp } from "../services/security.js";
import { requireAdmin } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/async-handler.js";
import { invalidateStorefrontCache } from "../services/storefront-cache.js";

const router = Router();
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES },
});

router.post("/", requireAdmin, upload.single("file"), asyncHandler(async (req, res) => {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`upload:${ip}`, 30, 60 * 1000);
  if (!limit.allowed) {
    res.status(429).json({
      error: "Upload rate limit reached. Please wait a moment.",
    });
    return;
  }

  const file = req.file;
  if (!file || !file.buffer || file.buffer.length === 0) {
    res.status(400).json({ error: "No image file provided." });
    return;
  }

  await ensureSeeded();
  const settings = await SiteSettings.findOne({ key: "primary" }).lean();

  const folderRaw = String(req.body?.folder || "products");
  const folder =
    folderRaw === "brand" || folderRaw === "hero" ? folderRaw : "products";

  const enhanceParam = req.body?.enhance;
  const removeBgParam = req.body?.removeBg;
  const baseName = String(
    req.body?.baseName || file.originalname.replace(/\.[^.]+$/, "")
  );

  const enhance =
    enhanceParam !== undefined
      ? enhanceParam === "true"
      : settings?.autoEnhanceUploads ?? true;

  const removeBg =
    removeBgParam !== undefined
      ? removeBgParam === "true"
      : settings?.autoRemoveBgDefault ?? false;

  try {
    const processed = await processAndStoreUploadedImage(file.buffer, {
      folder,
      baseName,
      enhance,
      removeBg,
    });

    if (folder === "brand" && req.body?.setAsLogo === "true") {
      await SiteSettings.findOneAndUpdate(
        { key: "primary" },
        {
          $set: {
            logoUrl: processed.imageUrl,
            logoCupDecalUrl: processed.imageUrl,
          },
        }
      );
      invalidateStorefrontCache();
    }

    res.status(201).json({ media: processed });
  } catch (err) {
    res.status(400).json({
      error:
        err instanceof Error ? err.message : "Failed to process uploaded image.",
    });
  }
}));

export default router;
