import { cache } from "react";
import { cookies } from "next/headers";
import type {
  InquiryDTO,
  ProductDTO,
  RatesDTO,
  SiteSettingsDTO,
} from "@/types/coffee";
import type { AdminSessionPayload } from "@/lib/jwt";

export const BACKEND_URL = (
  process.env.BACKEND_URL || "http://127.0.0.1:5000"
).replace(/\/+$/, "");

const TRANSIENT_GET_RETRY_DELAYS_MS = [350, 750, 1400];

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableGetRequest(init?: RequestInit): boolean {
  return !init?.method || init.method.toUpperCase() === "GET";
}

async function fetchBackendJson<T>(
  path: string,
  init?: RequestInit
): Promise<{ status: number; data: T | null }> {
  const url = `${BACKEND_URL}${path}`;
  const allowRetry = isRetryableGetRequest(init);
  const maxAttempts = allowRetry ? TRANSIENT_GET_RETRY_DELAYS_MS.length + 1 : 1;

  let res: Response | null = null;
  let lastError: unknown = null;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const candidate = await fetch(url, {
        ...init,
        cache: "no-store",
      });

      // Retry transient 502/503/504 on idempotent GETs while backend boots or restarts
      if (
        allowRetry &&
        (candidate.status === 502 ||
          candidate.status === 503 ||
          candidate.status === 504) &&
        attempt < maxAttempts - 1
      ) {
        await sleep(TRANSIENT_GET_RETRY_DELAYS_MS[attempt]);
        continue;
      }

      res = candidate;
      break;
    } catch (err) {
      lastError = err;
      if (allowRetry && attempt < maxAttempts - 1) {
        await sleep(TRANSIENT_GET_RETRY_DELAYS_MS[attempt]);
        continue;
      }
    }
  }

  if (!res) {
    const reason =
      lastError instanceof Error ? lastError.message : "Network connection failed";
    throw new Error(
      `Cannot connect to backend at ${url} (${reason}). Ensure the backend server is running.`
    );
  }

  if (res.status === 401) {
    return { status: 401, data: null };
  }

  if (!res.ok) {
    const hint =
      res.status === 404
        ? ` Another server may be occupying the port at ${BACKEND_URL}, or the backend is not running.`
        : "";
    throw new Error(
      `Failed to fetch ${path} from backend ${BACKEND_URL} (${res.status}).${hint}`
    );
  }

  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error(
      `Unexpected response from ${url} (expected JSON, received ${contentType || "unknown"}).`
    );
  }

  return { status: res.status, data: (await res.json()) as T };
}

export const fetchStorefrontBootstrap = cache(async (): Promise<{
  settings: SiteSettingsDTO;
  products: ProductDTO[];
  rates: RatesDTO;
}> => {
  const { data } = await fetchBackendJson<{
    settings: SiteSettingsDTO;
    products: ProductDTO[];
    rates: RatesDTO;
  }>("/api/storefront");

  if (!data) {
    throw new Error("Storefront bootstrap returned empty response.");
  }
  return data;
});

export async function fetchAdminBootstrap(): Promise<{
  adminUser: AdminSessionPayload;
  settings: SiteSettingsDTO;
  products: ProductDTO[];
  rates: RatesDTO;
  inquiries: InquiryDTO[];
  smtpConfigured: boolean;
} | null> {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");

  const { status, data } = await fetchBackendJson<{
    adminUser: AdminSessionPayload;
    settings: SiteSettingsDTO;
    products: ProductDTO[];
    rates: RatesDTO;
    inquiries: InquiryDTO[];
    smtpConfigured: boolean;
  }>("/api/admin-bootstrap", {
    headers: cookieHeader ? { Cookie: cookieHeader } : undefined,
  });

  if (status === 401) return null;
  if (!data) {
    throw new Error("Admin bootstrap returned empty response.");
  }
  return data;
}
