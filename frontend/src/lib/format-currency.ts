import type { RatesDTO, SupportedCurrency } from "@/types/coffee";

const DEFAULT_RATES: Pick<RatesDTO, "NPR" | "USD" | "EUR" | "INR"> = {
  NPR: 1,
  USD: 135.5,
  EUR: 143.2,
  INR: 1.6,
};

export function formatClientPrice(
  amountNpr: number,
  currency: SupportedCurrency = "NPR",
  rates: Pick<RatesDTO, "NPR" | "USD" | "EUR" | "INR"> = DEFAULT_RATES,
  useNepaliSymbol = false
): string {
  const safeNpr = Number.isFinite(amountNpr) ? Math.max(0, amountNpr) : 0;

  if (currency === "NPR") {
    const formatted = Math.round(safeNpr).toLocaleString("en-IN");
    return useNepaliSymbol ? `रू ${formatted}` : `NPR ${formatted}`;
  }

  const rate = rates[currency] || DEFAULT_RATES[currency] || 1;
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

export function formatClientNepaliSymbol(amountNpr: number): string {
  const safeNpr = Number.isFinite(amountNpr) ? Math.max(0, Math.round(amountNpr)) : 0;
  return `रू ${safeNpr.toLocaleString("en-IN")}`;
}
