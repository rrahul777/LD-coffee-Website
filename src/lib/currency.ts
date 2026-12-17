import { ExchangeRate } from "@/models/ExchangeRate";
import type { SupportedCurrency } from "@/models/SiteSettings";

export interface RatesSnapshot {
  NPR: number;
  USD: number;
  EUR: number;
  INR: number;
  source: string;
  lastSyncedAt: string;
  manualOverrides: {
    USD: number | null;
    EUR: number | null;
    INR: number | null;
  };
}

export const FALLBACK_NPR_PER_UNIT = {
  NPR: 1,
  USD: 135.5,
  EUR: 143.2,
  INR: 1.6, // Fixed Nepal Rastra Bank peg
};

/**
 * Formats Nepali Rupees properly using Indian/Nepali digit grouping (e.g., NPR 17,00,000)
 * or converts cleanly to USD / EUR / INR using live rates.
 */
export function formatPrice(
  amountNpr: number,
  currency: SupportedCurrency = "NPR",
  rates: Pick<RatesSnapshot, "NPR" | "USD" | "EUR" | "INR"> = FALLBACK_NPR_PER_UNIT,
  useNepaliSymbol = false
): string {
  const safeNpr = Number.isFinite(amountNpr) ? Math.max(0, amountNpr) : 0;

  if (currency === "NPR") {
    const formatted = Math.round(safeNpr).toLocaleString("en-IN");
    return useNepaliSymbol ? `रू ${formatted}` : `NPR ${formatted}`;
  }

  const rate = rates[currency] || FALLBACK_NPR_PER_UNIT[currency] || 1;
  const converted = safeNpr / rate;

  if (currency === "INR") {
    return `INR ${Math.round(converted).toLocaleString("en-IN")}`;
  }
  if (currency === "USD") {
    return `$${converted.toLocaleString("en-US", {
      minimumFractionDigits: converted >= 100 ? 0 : 2,
      maximumFractionDigits: converted >= 100 ? 0 : 2,
    })}`;
  }
  return `€${converted.toLocaleString("en-US", {
    minimumFractionDigits: converted >= 100 ? 0 : 2,
    maximumFractionDigits: converted >= 100 ? 0 : 2,
  })}`;
}

export function formatNepaliAlt(amountNpr: number): string {
  const safeNpr = Number.isFinite(amountNpr) ? Math.max(0, Math.round(amountNpr)) : 0;
  return `रू ${safeNpr.toLocaleString("en-IN")}`;
}

/**
 * Fetches live NPR exchange rates from open.er-api.com (zero API key required),
 * with Frankfurter (INR-pegged) fallback and offline safeguard.
 */
export async function fetchLiveExchangeRates(): Promise<{
  nprPerUnit: { NPR: number; USD: number; EUR: number; INR: number };
  source: string;
}> {
  const primaryUrl =
    process.env.EXCHANGE_RATE_API_URL || "https://open.er-api.com/v6/latest/NPR";

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(primaryUrl, {
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timer);

    if (res.ok) {
      const json = (await res.json()) as {
        result?: string;
        rates?: Record<string, number>;
      };
      if (json.rates?.USD && json.rates?.EUR) {
        const usdPerNpr = json.rates.USD;
        const eurPerNpr = json.rates.EUR;
        const inrPerNpr = json.rates.INR || 1 / 1.6;
        return {
          nprPerUnit: {
            NPR: 1,
            USD: Number((1 / usdPerNpr).toFixed(2)),
            EUR: Number((1 / eurPerNpr).toFixed(2)),
            INR: Number((1 / inrPerNpr).toFixed(3)),
          },
          source: "open.er-api.com",
        };
      }
    }
  } catch {
    // Fall through to secondary API
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch("https://api.frankfurter.app/latest?from=INR&to=USD,EUR", {
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timer);

    if (res.ok) {
      const json = (await res.json()) as { rates?: { USD?: number; EUR?: number } };
      if (json.rates?.USD && json.rates?.EUR) {
        // 1 INR = 1.60 NPR official peg
        const usdPerNpr = json.rates.USD / 1.6;
        const eurPerNpr = json.rates.EUR / 1.6;
        return {
          nprPerUnit: {
            NPR: 1,
            USD: Number((1 / usdPerNpr).toFixed(2)),
            EUR: Number((1 / eurPerNpr).toFixed(2)),
            INR: 1.6,
          },
          source: "frankfurter.app (NRB INR Peg)",
        };
      }
    }
  } catch {
    // Fall through to safe offline defaults
  }

  return {
    nprPerUnit: { ...FALLBACK_NPR_PER_UNIT },
    source: "offline-fallback",
  };
}

export async function getEffectiveRates(
  forceRefresh = false,
  intervalHours = 6
): Promise<RatesSnapshot> {
  let doc = await ExchangeRate.findOne({ key: "default" });
  if (!doc) {
    doc = await ExchangeRate.create({
      key: "default",
      base: "NPR",
      nprPerUnit: { ...FALLBACK_NPR_PER_UNIT },
      manualOverrides: { USD: null, EUR: null, INR: null },
      source: "fallback",
      lastSyncedAt: new Date(),
      nextSyncAt: new Date(Date.now() + intervalHours * 3600 * 1000),
    });
  }

  const now = new Date();
  if (forceRefresh || doc.nextSyncAt <= now) {
    const live = await fetchLiveExchangeRates();
    if (live.source !== "offline-fallback" || forceRefresh) {
      doc.nprPerUnit = live.nprPerUnit;
      doc.source = live.source;
      doc.lastSyncedAt = now;
      doc.nextSyncAt = new Date(now.getTime() + intervalHours * 3600 * 1000);
      await doc.save();
    } else {
      doc.nextSyncAt = new Date(now.getTime() + 30 * 60 * 1000);
      await doc.save();
    }
  }

  return {
    NPR: 1,
    USD: doc.manualOverrides?.USD || doc.nprPerUnit.USD || FALLBACK_NPR_PER_UNIT.USD,
    EUR: doc.manualOverrides?.EUR || doc.nprPerUnit.EUR || FALLBACK_NPR_PER_UNIT.EUR,
    INR: doc.manualOverrides?.INR || doc.nprPerUnit.INR || FALLBACK_NPR_PER_UNIT.INR,
    source: doc.source,
    lastSyncedAt: doc.lastSyncedAt.toISOString(),
    manualOverrides: {
      USD: doc.manualOverrides?.USD ?? null,
      EUR: doc.manualOverrides?.EUR ?? null,
      INR: doc.manualOverrides?.INR ?? null,
    },
  };
}

export function computeEffectiveNprPrice(
  product: {
    baseCurrency?: SupportedCurrency;
    baseForeignAmount?: number | null;
    autoConvertFromBase?: boolean;
    basePriceNpr: number;
    priceOverrideNpr?: number | null;
  },
  rates: Pick<RatesSnapshot, "NPR" | "USD" | "EUR" | "INR">
): number {
  if (product.priceOverrideNpr !== null && product.priceOverrideNpr !== undefined) {
    return Math.round(product.priceOverrideNpr);
  }
  if (
    product.autoConvertFromBase &&
    product.baseCurrency &&
    product.baseCurrency !== "NPR" &&
    product.baseForeignAmount &&
    product.baseForeignAmount > 0
  ) {
    const rate = rates[product.baseCurrency] || FALLBACK_NPR_PER_UNIT[product.baseCurrency];
    return Math.round(product.baseForeignAmount * rate);
  }
  return Math.round(product.basePriceNpr);
}
