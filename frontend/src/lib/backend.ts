import { cache } from "react";
import { cookies } from "next/headers";
import type {
  InquiryDTO,
  ProductDTO,
  RatesDTO,
  SiteSettingsDTO,
} from "@/types/coffee";
import type { AdminSessionPayload } from "@/lib/jwt";

export const BACKEND_URL =
  process.env.BACKEND_URL || "http://127.0.0.1:5000";

export const fetchStorefrontBootstrap = cache(async (): Promise<{
  settings: SiteSettingsDTO;
  products: ProductDTO[];
  rates: RatesDTO;
}> => {
  const res = await fetch(`${BACKEND_URL}/api/storefront`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch storefront from backend (${res.status})`);
  }
  return (await res.json()) as {
    settings: SiteSettingsDTO;
    products: ProductDTO[];
    rates: RatesDTO;
  };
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

  const res = await fetch(`${BACKEND_URL}/api/admin-bootstrap`, {
    headers: cookieHeader ? { Cookie: cookieHeader } : undefined,
    cache: "no-store",
  });

  if (res.status === 401) return null;
  if (!res.ok) {
    throw new Error(`Failed to fetch admin bootstrap (${res.status})`);
  }
  return (await res.json()) as {
    adminUser: AdminSessionPayload;
    settings: SiteSettingsDTO;
    products: ProductDTO[];
    rates: RatesDTO;
    inquiries: InquiryDTO[];
    smtpConfigured: boolean;
  };
}
