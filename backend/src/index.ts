import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import multer from "multer";
import mongoose from "mongoose";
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
    err: Error & { status?: number; statusCode?: number },
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    if (err instanceof multer.MulterError) {
      const status = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
      res.status(status).json({ error: err.message || "File upload error." });
      return;
    }
    const status =
      typeof err.statusCode === "number" && err.statusCode >= 400 && err.statusCode < 600
        ? err.statusCode
        : typeof err.status === "number" && err.status >= 400 && err.status < 600
          ? err.status
          : 500;
    if (status >= 500) {
      console.error("Unhandled backend error:", err);
    }
    res.status(status).json({
      error: status >= 500 ? "Internal server error." : err.message || "Bad request.",
    });
  }
);

async function bootstrap() {
  const server = app.listen(env.port, () => {
    console.log(`LD Coffee Works backend running on http://127.0.0.1:${env.port}`);

    // Run seed after binding port so early API requests coalesce onto ensureSeeded() instead of failing with ECONNREFUSED
    void ensureSeeded()
      .then(() => {
        console.log("MongoDB connected and seed verified.");
      })
      .catch((err) => {
        console.error("Initial DB seed warning:", err);
      });
  });

  server.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code === "EADDRINUSE") {
      console.error(
        `\n[ERROR] Port ${env.port} is already in use by another process.\n` +
          `Stop the other process using port ${env.port} or change PORT in backend/.env and BACKEND_URL in frontend/.env.local.\n`
      );
    } else {
      console.error("Backend server failed to start:", err);
    }
    process.exit(1);
  });

  let shuttingDown = false;
  const gracefulShutdown = (signal: NodeJS.Signals) => {
    if (shuttingDown) return;
    shuttingDown = true;

    const forceExitTimer = setTimeout(() => {
      process.exit(signal === "SIGUSR2" ? 0 : 1);
    }, 1500);
    forceExitTimer.unref();

    server.closeAllConnections?.();
    server.close(async () => {
      try {
        if (mongoose.connection.readyState !== 0) {
          await mongoose.disconnect();
        }
      } catch {
        // Ignore disconnect errors on shutdown
      } finally {
        clearTimeout(forceExitTimer);
        if (signal === "SIGUSR2" && process.platform !== "win32") {
          process.kill(process.pid, "SIGUSR2");
        } else {
          process.exit(0);
        }
      }
    });
  };

  process.on("SIGINT", () => gracefulShutdown("SIGINT"));
  process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
  process.once("SIGUSR2", () => gracefulShutdown("SIGUSR2"));
}

void bootstrap();
