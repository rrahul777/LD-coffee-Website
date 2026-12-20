import { Router } from "express";
import { ensureSeeded } from "../services/seed.js";
import { isSmtpConfigured } from "../services/email.js";
import { Product } from "../models/Product.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    await ensureSeeded();
    const activeProducts = await Product.countDocuments({ isActive: true });
    res.json({
      status: "ok",
      database: "connected",
      activeProducts,
      smtpConfigured: isSmtpConfigured(),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({
      status: "error",
      database: "disconnected",
      error: err instanceof Error ? err.message : "Database check failed",
    });
  }
});

export default router;
