import crypto from "node:crypto";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

const JWT_SECRET_RAW =
  process.env.JWT_SECRET ||
  "dev-fallback-jwt-secret-change-in-production-ld-coffee-2026";
const CAPTCHA_SECRET_RAW =
  process.env.CAPTCHA_SECRET ||
  "dev-fallback-captcha-secret-change-in-production-ld-coffee-2026";

const JWT_KEY = new TextEncoder().encode(JWT_SECRET_RAW);
export const ADMIN_COOKIE_NAME = "ld_admin_session";

export interface AdminSessionPayload {
  sub: string;
  email: string;
  name: string;
  role: "superadmin" | "admin";
}

export async function signAdminToken(payload: AdminSessionPayload): Promise<string> {
  return new SignJWT({
    email: payload.email,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(JWT_KEY);
}

export async function verifyAdminToken(
  token: string
): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_KEY);
    if (!payload.sub || typeof payload.email !== "string") return null;
    return {
      sub: payload.sub,
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : "Admin",
      role: payload.role === "admin" ? "admin" : "superadmin",
    };
  } catch {
    return null;
  }
}

export async function getAuthenticatedAdmin(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

export function buildCookieOptions(maxAgeSeconds = 12 * 3600) {
  const isProdHttps =
    process.env.NODE_ENV === "production" &&
    (process.env.NEXT_PUBLIC_SITE_URL || "").startsWith("https://");

  return {
    httpOnly: true,
    sameSite: "strict" as const,
    secure: isProdHttps,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

// --- In-memory Rate Limiter & CAPTCHA Nonce Store ---
declare global {
  var _rateLimitMap: Map<string, { count: number; resetAt: number }> | undefined;
  var _usedCaptchaNonces: Map<string, number> | undefined;
}

const rateLimitStore = global._rateLimitMap ?? new Map<string, { count: number; resetAt: number }>();
global._rateLimitMap = rateLimitStore;

const usedCaptchaNonces = global._usedCaptchaNonces ?? new Map<string, number>();
global._usedCaptchaNonces = usedCaptchaNonces;

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  // Periodic pruning when map grows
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

export function getClientIp(headers: Headers): string {
  const xff = headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  const realIp = headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "127.0.0.1";
}

// --- Self-Contained Cryptographic SVG Math CAPTCHA ---
function hmacSha256(data: string): string {
  return crypto
    .createHmac("sha256", CAPTCHA_SECRET_RAW)
    .update(data)
    .digest("hex");
}

export function createCaptchaChallenge(): {
  token: string;
  svgDataUrl: string;
  questionText: string;
} {
  const opIndex = crypto.randomInt(0, 3);
  let a = 0;
  let b = 0;
  let op = "+";
  let answer = 0;

  if (opIndex === 0) {
    a = crypto.randomInt(4, 29);
    b = crypto.randomInt(2, 19);
    op = "+";
    answer = a + b;
  } else if (opIndex === 1) {
    a = crypto.randomInt(15, 38);
    b = crypto.randomInt(2, a - 1);
    op = "-";
    answer = a - b;
  } else {
    a = crypto.randomInt(3, 9);
    b = crypto.randomInt(2, 9);
    op = "×";
    answer = a * b;
  }

  const nonce = crypto.randomBytes(12).toString("hex");
  const expiresAt = Date.now() + 5 * 60 * 1000;
  const payloadStr = `${nonce}.${expiresAt}.${answer}`;
  const sig = hmacSha256(payloadStr);
  const token = Buffer.from(`${nonce}.${expiresAt}.${sig}`).toString("base64url");

  const questionText = `${a} ${op} ${b} = ?`;

  // Generate noisy, coffee-themed cryptographic SVG
  const chars = questionText.split("");
  const noiseLines = Array.from({ length: 6 })
    .map(() => {
      const x1 = crypto.randomInt(0, 220);
      const y1 = crypto.randomInt(0, 64);
      const x2 = crypto.randomInt(0, 220);
      const y2 = crypto.randomInt(0, 64);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#C89B54" stroke-opacity="0.35" stroke-width="1.3"/>`;
    })
    .join("");

  const noiseDots = Array.from({ length: 18 })
    .map(() => {
      const cx = crypto.randomInt(6, 214);
      const cy = crypto.randomInt(6, 58);
      const r = (crypto.randomInt(10, 22) / 10).toFixed(1);
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#F5EFE6" fill-opacity="0.22"/>`;
    })
    .join("");

  const charElements = chars
    .map((ch, idx) => {
      const x = 18 + idx * 17 + crypto.randomInt(-2, 3);
      const y = 40 + crypto.randomInt(-4, 5);
      const rot = crypto.randomInt(-11, 12);
      const color = ch === "=" || ch === "?" ? "#C89B54" : "#FAF7F2";
      return `<text x="${x}" y="${y}" fill="${color}" font-family="Georgia, serif" font-size="22" font-weight="700" transform="rotate(${rot} ${x} ${y})">${escapeHtml(ch)}</text>`;
    })
    .join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="64" viewBox="0 0 220 64">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1A110C"/>
        <stop offset="100%" stop-color="#2D1D14"/>
      </linearGradient>
    </defs>
    <rect width="220" height="64" rx="10" fill="url(#bg)" stroke="#C89B54" stroke-opacity="0.45"/>
    ${noiseLines}
    ${noiseDots}
    ${charElements}
  </svg>`;

  const svgDataUrl = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  return { token, svgDataUrl, questionText };
}

export async function verifyCaptchaChallenge(
  token: string,
  userAnswer: string,
  turnstileToken?: string
): Promise<{ valid: boolean; reason?: string }> {
  // Optional Cloudflare Turnstile verification if configured in production
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
  if (turnstileSecret && turnstileToken) {
    try {
      const formData = new URLSearchParams();
      formData.append("secret", turnstileSecret);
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

  // Prune expired used nonces
  const now = Date.now();
  for (const [k, exp] of usedCaptchaNonces.entries()) {
    if (exp <= now) usedCaptchaNonces.delete(k);
  }
  if (usedCaptchaNonces.has(nonce)) {
    return { valid: false, reason: "CAPTCHA already used. Please refresh." };
  }

  const parsedAns = Number.parseInt(userAnswer.trim(), 10);
  if (!Number.isFinite(parsedAns)) {
    return { valid: false, reason: "Please enter a valid number for the CAPTCHA." };
  }

  const expectedSig = hmacSha256(`${nonce}.${expiresStr}.${parsedAns}`);
  const aBuf = Buffer.from(providedSig, "hex");
  const bBuf = Buffer.from(expectedSig, "hex");
  if (aBuf.length !== bBuf.length || !crypto.timingSafeEqual(aBuf, bBuf)) {
    return { valid: false, reason: "Incorrect CAPTCHA answer. Please try again." };
  }

  usedCaptchaNonces.set(nonce, expiresAt);
  return { valid: true };
}

export function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Validates image binary signatures using magic bytes (JPEG, PNG, WebP, GIF, AVIF).
 */
export function detectImageMimeFromMagicBytes(buf: Buffer): string | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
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
  // GIF: GIF87a / GIF89a
  if (
    buf[0] === 0x47 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x38
  ) {
    return "image/gif";
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  // AVIF: ....ftypavif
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
