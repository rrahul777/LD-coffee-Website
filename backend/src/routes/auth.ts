import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { env } from "../config/env.js";
import { ensureSeeded } from "../services/seed.js";
import { AdminUser } from "../models/AdminUser.js";
import { ADMIN_COOKIE_NAME, signAdminToken } from "../services/jwt.js";
import {
  buildCookieOptions,
  checkRateLimit,
  createCaptchaChallenge,
  getClientIp,
  verifyCaptchaChallenge,
} from "../services/security.js";
import { requireAdmin, type AuthenticatedRequest } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/async-handler.js";

const router = Router();

const loginSchema = z.object({
  email: z.string().email("Valid email address is required."),
  password: z.string().min(6, "Password is required."),
  captchaToken: z.string().optional().default(""),
  captchaAnswer: z.string().optional().default(""),
  turnstileToken: z.string().optional(),
});

router.get("/captcha", (req, res) => {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`captcha:${ip}`, 60, 60 * 1000);
  if (!limit.allowed) {
    res
      .status(429)
      .setHeader("Retry-After", String(limit.retryAfterSeconds))
      .json({ error: "Too many CAPTCHA requests. Please wait a moment." });
    return;
  }

  const challenge = createCaptchaChallenge();
  res.json({
    token: challenge.token,
    svgDataUrl: challenge.svgDataUrl,
    turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || null,
  });
});

router.post("/login", asyncHandler(async (req, res) => {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`login:${ip}`, 15, 15 * 60 * 1000);
  if (!limit.allowed) {
    res
      .status(429)
      .setHeader("Retry-After", String(limit.retryAfterSeconds))
      .json({
        error: `Too many login attempts. Please wait ${limit.retryAfterSeconds} seconds.`,
      });
    return;
  }

  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || "Invalid credentials format.",
    });
    return;
  }

  const { email, password, captchaToken, captchaAnswer, turnstileToken } =
    parsed.data;

  const captchaCheck = await verifyCaptchaChallenge(
    captchaToken,
    captchaAnswer,
    turnstileToken
  );
  if (!captchaCheck.valid) {
    res.status(400).json({
      error: captchaCheck.reason || "CAPTCHA verification failed.",
    });
    return;
  }

  await ensureSeeded();

  const admin = await AdminUser.findOne({ email: email.trim().toLowerCase() });
  if (!admin) {
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }

  const passwordValid = await bcrypt.compare(password, admin.passwordHash);
  if (!passwordValid) {
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = await signAdminToken({
    sub: String(admin._id),
    email: admin.email,
    name: admin.name,
    role: admin.role,
  });

  res.cookie(ADMIN_COOKIE_NAME, token, buildCookieOptions(12 * 3600));
  res.json({
    ok: true,
    user: {
      email: admin.email,
      name: admin.name,
      role: admin.role,
    },
  });
}));

router.post("/logout", (_req, res) => {
  res.cookie(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: env.nodeEnv === "production" && env.frontendUrl.startsWith("https://"),
    path: "/",
    maxAge: 0,
  });
  res.json({ ok: true });
});

router.get("/me", requireAdmin, (req: AuthenticatedRequest, res) => {
  res.json({ user: req.admin });
});

export default router;
