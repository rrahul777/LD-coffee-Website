import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { ensureSeeded } from "./services/seed.js";
import { checkRateLimit, getClientIp } from "./services/security.js";
import healthRoutes from "./routes/health.js";
import authRoutes from "./routes/auth.js";
import storefrontRoutes from "./routes/storefront.js";
import productsRoutes from "./routes/products.js";
import settingsRoutes from "./routes/settings.js";
import currencyRoutes from "./routes/currency.js";
import inquiriesRoutes from "./routes/inquiries.js";
import uploadRoutes from "./routes/upload.js";
import mediaRoutes from "./routes/media.js";

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(
  cors({
    origin: env.corsOrigins,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: "2mb" }));

app.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Cross-Origin-Resource-Policy", "same-site");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

  // Global per-IP rate limit across all API routes to block automated flood/bot traffic
  const ip = getClientIp(req);
  const limit = checkRateLimit(`api:${ip}`, 180, 60 * 1000);
  res.setHeader("X-RateLimit-Limit", "180");
  res.setHeader("X-RateLimit-Remaining", String(limit.remaining));
  if (!limit.allowed) {
    res
      .status(429)
      .setHeader("Retry-After", String(limit.retryAfterSeconds))
      .json({
        error: `Too many requests. Please wait ${limit.retryAfterSeconds} seconds.`,
      });
    return;
  }

  next();
});

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api", storefrontRoutes);
app.use("/api/products", productsRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/currency", currencyRoutes);
app.use("/api/inquiries", inquiriesRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/media", mediaRoutes);

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error("Unhandled backend error:", err);
    res.status(500).json({ error: err.message || "Internal server error." });
  }
);

async function bootstrap() {
  try {
    await ensureSeeded();
    console.log("MongoDB connected and seed verified.");
  } catch (err) {
    console.error("Initial DB seed warning:", err);
  }

  app.listen(env.port, () => {
    console.log(`LD Coffee Works backend running on http://127.0.0.1:${env.port}`);
  });
}

void bootstrap();
