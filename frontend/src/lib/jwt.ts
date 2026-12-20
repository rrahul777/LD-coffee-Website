import { SignJWT, jwtVerify } from "jose";

const JWT_SECRET_RAW =
  process.env.JWT_SECRET ||
  "dev-fallback-jwt-secret-change-in-production-ld-coffee-2026";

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
