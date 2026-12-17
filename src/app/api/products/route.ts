import { NextResponse, type NextRequest } from "next/server";
import { ensureSeeded } from "@/lib/seed";
import { Product } from "@/models/Product";
import { SiteSettings } from "@/models/SiteSettings";
import { computeEffectiveNprPrice, getEffectiveRates } from "@/lib/currency";
import { getAuthenticatedAdmin, slugify } from "@/lib/security";
import { productSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  await ensureSeeded();
  const includeAll = request.nextUrl.searchParams.get("all") === "true";
  const admin = includeAll ? await getAuthenticatedAdmin() : null;

  const settings = await SiteSettings.findOne({ key: "primary" }).lean();
  const rates = await getEffectiveRates(
    false,
    settings?.exchangeSyncIntervalHours ?? 6
  );

  const filter = admin && includeAll ? {} : { isActive: true };
  const products = await Product.find(filter)
    .sort({ sortOrder: 1, createdAt: 1 })
    .lean();

  const enriched = products.map((p) => ({
    ...p,
    _id: String(p._id),
    effectivePriceNpr: computeEffectiveNprPrice(p, rates),
  }));

  return NextResponse.json({ products: enriched, rates });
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

  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid product payload." },
      { status: 400 }
    );
  }

  await ensureSeeded();
  const data = parsed.data;
  const baseSlug = slugify(data.slug || data.name) || `product-${Date.now()}`;
  const existing = await Product.findOne({ slug: baseSlug });
  const finalSlug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const rates = await getEffectiveRates(false);
  const computedNpr = computeEffectiveNprPrice(data, rates);

  const created = await Product.create({
    ...data,
    slug: finalSlug,
    basePriceNpr: data.autoConvertFromBase ? computedNpr : data.basePriceNpr,
  });

  return NextResponse.json(
    {
      product: {
        ...created.toObject(),
        _id: String(created._id),
        effectivePriceNpr: computeEffectiveNprPrice(created, rates),
      },
    },
    { status: 201 }
  );
}
