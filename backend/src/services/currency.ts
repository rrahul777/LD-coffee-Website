import { env } from "../config/env.js";
import { ExchangeRate } from "../models/ExchangeRate.js";
import type { SupportedCurrency } from "../models/SiteSettings.js";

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
  INR: 1.6,
};

export async function fetchLiveExchangeRates(): Promise<{
  nprPerUnit: { NPR: number; USD: number; EUR: number; INR: number };
  source: string;
}> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(env.exchangeRateApiUrl, {
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (res.ok) {
      const json = (await res.json()) as {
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
    // Fall through
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch("https://api.frankfurter.app/latest?from=INR&to=USD,EUR", {
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (res.ok) {
      const json = (await res.json()) as { rates?: { USD?: number; EUR?: number } };
      if (json.rates?.USD && json.rates?.EUR) {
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
    // Fall through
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
