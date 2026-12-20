import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const BACKEND_ROOT = path.resolve(__dirname, "..", "..");
export const PROJECT_ROOT = path.resolve(BACKEND_ROOT, "..");

dotenv.config({ path: path.join(BACKEND_ROOT, ".env") });

const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
const extraCorsOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || "development",
  frontendUrl,
  corsOrigins: Array.from(
    new Set([
      frontendUrl,
      ...extraCorsOrigins,
      "http://127.0.0.1:3000",
      "http://localhost:3000",
    ])
  ),
  mongodbUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/ld_coffee_works",
  jwtSecret:
    process.env.JWT_SECRET ||
    "dev-fallback-jwt-secret-change-in-production-ld-coffee-2026",
  captchaSecret:
    process.env.CAPTCHA_SECRET ||
    "dev-fallback-captcha-secret-change-in-production-ld-coffee-2026",
  adminEmail: (process.env.ADMIN_EMAIL || "admin@ldcoffeeworks.com").trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || "LdCoffee@2026!",
  adminName: process.env.ADMIN_NAME || "LD Coffee Administrator",
  smtpHost: process.env.SMTP_HOST || "smtp.gmail.com",
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpSecure: process.env.SMTP_SECURE === "true",
  smtpUser: (process.env.SMTP_USER || "").trim(),
  smtpPass: (process.env.SMTP_PASS || "").trim(),
  smtpFromName:
    process.env.SMTP_FROM_NAME || "LD International Pvt. Ltd. (LD Coffee Works)",
  smtpFromEmail: (process.env.SMTP_FROM_EMAIL || "ldcoffeeworks@gmail.com").trim(),
  supportInboxEmail: (
    process.env.SUPPORT_INBOX_EMAIL || "ldcoffeeworks@gmail.com"
  ).trim(),
  turnstileSecretKey: (process.env.TURNSTILE_SECRET_KEY || "").trim(),
  exchangeRateApiUrl:
    process.env.EXCHANGE_RATE_API_URL || "https://open.er-api.com/v6/latest/NPR",
};
