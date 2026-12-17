import { NextResponse, type NextRequest } from "next/server";
import {
  checkRateLimit,
  createCaptchaChallenge,
  getClientIp,
} from "@/lib/security";

export async function GET(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(`captcha:${ip}`, 60, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many CAPTCHA requests. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  const challenge = createCaptchaChallenge();
  return NextResponse.json({
    token: challenge.token,
    svgDataUrl: challenge.svgDataUrl,
    turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || null,
  });
}
