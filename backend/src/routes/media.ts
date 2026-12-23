import fs from "node:fs/promises";
import path from "node:path";
import { Router } from "express";
import { UPLOADS_ROOT } from "../services/media.js";
import { asyncHandler } from "../middleware/async-handler.js";

const router = Router();

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
};

router.get("*", asyncHandler(async (req, res) => {
  const rawParts = req.path.split("/").filter(Boolean);
  if (rawParts.length === 0) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  let safeParts: string[];
  try {
    safeParts = rawParts.map((part) => path.basename(decodeURIComponent(part)));
  } catch {
    res.status(400).json({ error: "Invalid media path" });
    return;
  }
  const resolved = path.resolve(UPLOADS_ROOT, ...safeParts);
  const rootWithSep = path.resolve(UPLOADS_ROOT) + path.sep;
  if (!resolved.startsWith(rootWithSep)) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const ext = path.extname(resolved).toLowerCase();
  const contentType = MIME_BY_EXT[ext];
  if (!contentType) {
    res.status(404).json({ error: "Unsupported media type" });
    return;
  }

  try {
    const fileBuf = await fs.readFile(resolved);
    res
      .status(200)
      .setHeader("Content-Type", contentType)
      .setHeader("Cache-Control", "public, max-age=31536000, immutable")
      .setHeader("X-Content-Type-Options", "nosniff")
      .send(fileBuf);
  } catch {
    res.status(404).json({ error: "Media file not found" });
  }
}));

export default router;
