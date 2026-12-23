import dns from "node:dns";
import mongoose from "mongoose";
import { env } from "../config/env.js";

let cachedConn: typeof mongoose | null = null;
let pendingPromise: Promise<typeof mongoose> | null = null;

export async function connectDB(): Promise<typeof mongoose> {
  if (cachedConn && mongoose.connection.readyState === 1) {
    return cachedConn;
  }
  if (
    mongoose.connection.readyState === 0 ||
    mongoose.connection.readyState === 3
  ) {
    cachedConn = null;
    pendingPromise = null;
  }

  // On some Windows networks Node c-ares defaults to 127.0.0.1 for SRV queries; ensure reliable public DNS fallback for Atlas SRV
  if (env.mongodbUri.startsWith("mongodb+srv://")) {
    const servers = dns.getServers();
    if (
      servers.length === 0 ||
      servers.every((s) => s === "127.0.0.1" || s === "::1")
    ) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    }
  }

  if (!pendingPromise) {
    pendingPromise = mongoose.connect(env.mongodbUri, {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    });
  }

  try {
    cachedConn = await pendingPromise;
  } catch (err) {
    pendingPromise = null;
    throw err;
  }

  return cachedConn;
}
