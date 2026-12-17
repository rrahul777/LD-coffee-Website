import { NextResponse, type NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { ensureSeeded } from "@/lib/seed";
import { AdminUser } from "@/models/AdminUser";
import {
  ADMIN_COOKIE_NAME,
  buildCookieOptions,
  checkRateLimit,
  getClientIp,
  signAdminToken,
  verifyCaptchaChallenge,
} from "@/lib/security";

const loginSchema = z.object({
  email: z.string().email("Valid email address is required."),
  password: z.string().min(6, "Password is required."),
  captchaToken: z.string().optional().default(""),
  captchaAnswer: z.string().optional().default(""),
  turnstileToken: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(`login:${ip}`, 15, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many login attempts. Please wait ${limit.retryAfterSeconds} seconds.`,
      },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid credentials format." },
      { status: 400 }
    );
  }

  const { email, password, captchaToken, captchaAnswer, turnstileToken } =
    parsed.data;

  const captchaCheck = await verifyCaptchaChallenge(
    captchaToken,
    captchaAnswer,
    turnstileToken
  );
  if (!captchaCheck.valid) {
    return NextResponse.json(
      { error: captchaCheck.reason || "CAPTCHA verification failed." },
      { status: 400 }
    );
  }

  await ensureSeeded();

  const admin = await AdminUser.findOne({ email: email.trim().toLowerCase() });
  if (!admin) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const passwordValid = await bcrypt.compare(password, admin.passwordHash);
  if (!passwordValid) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = await signAdminToken({
    sub: String(admin._id),
    email: admin.email,
    name: admin.name,
    role: admin.role,
  });

  const response = NextResponse.json({
    ok: true,
    user: {
      email: admin.email,
      name: admin.name,
      role: admin.role,
    },
  });

  response.cookies.set(ADMIN_COOKIE_NAME, token, buildCookieOptions(12 * 3600));
  return response;
}
