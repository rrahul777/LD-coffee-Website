import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { ensureSeeded } from "@/lib/seed";
import { ExchangeRate } from "@/models/ExchangeRate";
import { Product } from "@/models/Product";
import { SiteSettings } from "@/models/SiteSettings";
import { computeEffectiveNprPrice, getEffectiveRates } from "@/lib/currency";
import { getAuthenticatedAdmin } from "@/lib/security";

const currencyActionSchema = z.object({
  action: z.enum(["sync", "override", "recalculate-products"]),
  manualOverrides: z
    .object({
      USD: z.number().positive().nullable().optional(),
      EUR: z.number().positive().nullable().optional(),
      INR: z.number().positive().nullable().optional(),
    })
    .optional(),
});

export async function GET() {
  await ensureSeeded();
  const settings = await SiteSettings.findOne({ key: "primary" }).lean();
  const rates = await getEffectiveRates(
    false,
    settings?.exchangeSyncIntervalHours ?? 6
  );
  return NextResponse.json({ rates });
}

export async function POST(request: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = currencyActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid request." },
      { status: 400 }
    );
  }

  await ensureSeeded();
  const settings = await SiteSettings.findOne({ key: "primary" }).lean();
  const interval = settings?.exchangeSyncIntervalHours ?? 6;

  if (parsed.data.action === "override" && parsed.data.manualOverrides) {
    await ExchangeRate.findOneAndUpdate(
      { key: "default" },
      {
        $set: {
          "manualOverrides.USD": parsed.data.manualOverrides.USD ?? null,
          "manualOverrides.EUR": parsed.data.manualOverrides.EUR ?? null,
          "manualOverrides.INR": parsed.data.manualOverrides.INR ?? null,
        },
      }
    );
  }

  const rates = await getEffectiveRates(parsed.data.action === "sync", interval);

  // Sync NPR prices on products configured for autoConvertFromBase
  if (
    parsed.data.action === "sync" ||
    parsed.data.action === "recalculate-products" ||
    parsed.data.action === "override"
  ) {
    const autoProducts = await Product.find({ autoConvertFromBase: true });
    for (const prod of autoProducts) {
      const nextNpr = computeEffectiveNprPrice(prod, rates);
      if (prod.basePriceNpr !== nextNpr) {
        prod.basePriceNpr = nextNpr;
        await prod.save();
      }
    }
  }

  return NextResponse.json({ rates });
}
