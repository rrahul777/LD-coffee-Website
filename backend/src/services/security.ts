import crypto from "node:crypto";
import type { Request } from "express";
import { env } from "../config/env.js";

export function buildCookieOptions(maxAgeSeconds = 12 * 3600) {
  const isProdHttps =
    env.nodeEnv === "production" && env.frontendUrl.startsWith("https://");

  return {
    httpOnly: true,
    sameSite: "strict" as const,
    secure: isProdHttps,
    path: "/",
    maxAge: maxAgeSeconds * 1000,
  };
}

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();
const usedCaptchaNonces = new Map<string, number>();

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  if (rateLimitStore.size > 5000) {
    for (const [k, v] of rateLimitStore.entries()) {
      if (v.resetAt <= now) rateLimitStore.delete(k);
    }
  }

  const entry = rateLimitStore.get(key);
  if (!entry || entry.resetAt <= now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1, retryAfterSeconds: 0 };
  }

  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  entry.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - entry.count),
    retryAfterSeconds: 0,
  };
}

export function getClientIp(req: Request): string {
  const xff = req.headers["x-forwarded-for"];
  if (typeof xff === "string" && xff.trim()) {
    return xff.split(",")[0].trim();
  }
  const realIp = req.headers["x-real-ip"];
  if (typeof realIp === "string" && realIp.trim()) {
    return realIp.trim();
  }
  return req.ip || "127.0.0.1";
}

function hmacSha256(data: string): string {
  return crypto
    .createHmac("sha256", env.captchaSecret)
    .update(data)
    .digest("hex");
}

export function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const UPPER_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWER_CHARS = "abcdefghjkmnpqrstuvwxyz";
const DIGIT_CHARS = "23456789";
const ALL_CAPTCHA_CHARS = `${UPPER_CHARS}${LOWER_CHARS}${DIGIT_CHARS}`;

function pickChar(pool: string): string {
  return pool[crypto.randomInt(0, pool.length)] ?? "A";
}

export function createCaptchaChallenge(): {
  token: string;
  svgDataUrl: string;
  questionText: string;
} {
  // Guarantee mix of uppercase, lowercase, and numbers, then shuffle cleanly
  const rawChars = [
    pickChar(UPPER_CHARS),
    pickChar(LOWER_CHARS),
    pickChar(DIGIT_CHARS),
    pickChar(ALL_CAPTCHA_CHARS),
    pickChar(ALL_CAPTCHA_CHARS),
    pickChar(ALL_CAPTCHA_CHARS),
  ];
  for (let i = rawChars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    const tmp = rawChars[i];
    rawChars[i] = rawChars[j];
    rawChars[j] = tmp;
  }
  const answer = rawChars.join("");

  const nonce = crypto.randomBytes(12).toString("hex");
  const expiresAt = Date.now() + 5 * 60 * 1000;
  const payloadStr = `${nonce}.${expiresAt}.${answer}`;
  const sig = hmacSha256(payloadStr);
  const token = Buffer.from(`${nonce}.${expiresAt}.${sig}`).toString("base64url");

  const questionText = answer;
  const chars = answer.split("");
  const noiseLines = Array.from({ length: 7 })
    .map(() => {
      const x1 = crypto.randomInt(0, 220);
      const y1 = crypto.randomInt(0, 64);
      const x2 = crypto.randomInt(0, 220);
      const y2 = crypto.randomInt(0, 64);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#C89B54" stroke-opacity="0.30" stroke-width="1.2"/>`;
    })
    .join("");

  const wavePath1 = `<path d="M 8 ${crypto.randomInt(20, 44)} Q 110 ${crypto.randomInt(12, 52)} 212 ${crypto.randomInt(20, 44)}" fill="none" stroke="#EAC18E" stroke-opacity="0.32" stroke-width="1.3"/>`;
  const wavePath2 = `<path d="M 8 ${crypto.randomInt(18, 46)} Q 110 ${crypto.randomInt(14, 50)} 212 ${crypto.randomInt(18, 46)}" fill="none" stroke="#FAF7F2" stroke-opacity="0.18" stroke-width="1.0"/>`;

  const noiseDots = Array.from({ length: 20 })
    .map(() => {
      const cx = crypto.randomInt(6, 214);
      const cy = crypto.randomInt(6, 58);
      const r = (crypto.randomInt(9, 19) / 10).toFixed(1);
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#F5EFE6" fill-opacity="0.22"/>`;
    })
    .join("");

  const palette = ["#FAF7F2", "#EAC18E", "#F3E0CE"];
  const charElements = chars
    .map((ch, idx) => {
      const x = 18 + idx * 32 + crypto.randomInt(-2, 3);
      const y = 41 + crypto.randomInt(-5, 6);
      const rot = crypto.randomInt(-18, 19);
      const size = crypto.randomInt(22, 27);
      const color = palette[idx % palette.length];
      return `<text x="${x}" y="${y}" fill="${color}" font-family="Georgia, 'Times New Roman', serif" font-size="${size}" font-weight="700" transform="rotate(${rot} ${x} ${y})">${escapeHtml(ch)}</text>`;
    })
    .join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="64" viewBox="0 0 220 64">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1A110C"/>
        <stop offset="100%" stop-color="#331E13"/>
      </linearGradient>
    </defs>
    <rect width="220" height="64" rx="10" fill="url(#bg)" stroke="#EAC18E" stroke-opacity="0.45"/>
    ${noiseLines}
    ${wavePath1}
    ${noiseDots}
    ${charElements}
    ${wavePath2}
  </svg>`;

  const svgDataUrl = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  return { token, svgDataUrl, questionText };
}

export async function verifyCaptchaChallenge(
  token: string,
  userAnswer: string,
  turnstileToken?: string
): Promise<{ valid: boolean; reason?: string }> {
  if (env.turnstileSecretKey && turnstileToken) {
    try {
      const formData = new URLSearchParams();
      formData.append("secret", env.turnstileSecretKey);
      formData.append("response", turnstileToken);
      const resp = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        { method: "POST", body: formData }
      );
      const data = (await resp.json()) as { success?: boolean };
      if (data.success) return { valid: true };
      return { valid: false, reason: "Turnstile CAPTCHA verification failed." };
    } catch {
      return { valid: false, reason: "Unable to verify Turnstile CAPTCHA." };
    }
  }

  if (!token || !userAnswer.trim()) {
    return { valid: false, reason: "CAPTCHA challenge and answer are required." };
  }

  let decoded = "";
  try {
    decoded = Buffer.from(token, "base64url").toString("utf8");
  } catch {
    return { valid: false, reason: "Malformed CAPTCHA token." };
  }

  const parts = decoded.split(".");
  if (parts.length !== 3) {
    return { valid: false, reason: "Invalid CAPTCHA format." };
  }

  const [nonce, expiresStr, providedSig] = parts;
  const expiresAt = Number(expiresStr);
  if (!nonce || !Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    return { valid: false, reason: "CAPTCHA expired. Please refresh and try again." };
  }

  const now = Date.now();
  for (const [k, exp] of usedCaptchaNonces.entries()) {
    if (exp <= now) usedCaptchaNonces.delete(k);
  }
  if (usedCaptchaNonces.has(nonce)) {
    return { valid: false, reason: "CAPTCHA already used. Please refresh." };
  }

  const normalizedAnswer = userAnswer.trim().replace(/\s+/g, "");
  if (!/^[A-Za-z0-9]{4,10}$/.test(normalizedAnswer)) {
    return {
      valid: false,
      reason: "Please enter the exact letters and numbers shown in the CAPTCHA.",
    };
  }

  const expectedSig = hmacSha256(`${nonce}.${expiresStr}.${normalizedAnswer}`);
  const aBuf = Buffer.from(providedSig, "hex");
  const bBuf = Buffer.from(expectedSig, "hex");
  if (aBuf.length !== bBuf.length || !crypto.timingSafeEqual(aBuf, bBuf)) {
    return { valid: false, reason: "Incorrect CAPTCHA answer. Please try again." };
  }

  usedCaptchaNonces.set(nonce, expiresAt);
  return { valid: true };
}

export function detectImageMimeFromMagicBytes(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "image/png";
  }
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) {
    return "image/gif";
  }
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  if (
    buf.subarray(4, 8).toString("ascii") === "ftyp" &&
    buf.subarray(8, 12).toString("ascii").includes("avif")
  ) {
    return "image/avif";
  }
  return null;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
