import type { Metadata } from "next";
import { ensureSeeded } from "@/lib/seed";
import { SiteSettings } from "@/models/SiteSettings";
import { Product } from "@/models/Product";
import { computeEffectiveNprPrice, getEffectiveRates } from "@/lib/currency";
import { StorefrontClient } from "@/components/StorefrontClient";
import type { ProductDTO, RatesDTO, SiteSettingsDTO } from "@/types/coffee";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  await ensureSeeded();
  const settings = await SiteSettings.findOne({ key: "primary" }).lean();
  return {
    title:
      settings?.seoTitle ||
      "LD International Pvt. Ltd. | LD Coffee Works — Beans & Machines Nepal",
    description:
      settings?.seoDescription ||
      "Commercial and retail supplier of Golden Yak 100% Arabica coffee beans and industrial coffee machines in Nepal.",
    keywords: settings?.seoKeywords,
    icons: {
      icon: settings?.faviconUrl || "/media/favicon.png",
      apple: "/media/apple-touch-icon.png",
    },
  };
}

export default async function HomePage() {
  await ensureSeeded();

  const settingsDoc = await SiteSettings.findOne({ key: "primary" }).lean();
  const ratesSnapshot = await getEffectiveRates(
    false,
    settingsDoc?.exchangeSyncIntervalHours ?? 6
  );

  const productDocs = await Product.find({ isActive: true })
    .sort({ sortOrder: 1, createdAt: 1 })
    .lean();

  const settings: SiteSettingsDTO = {
    companyName: settingsDoc?.companyName || "LD International Pvt. Ltd.",
    brandName: settingsDoc?.brandName || "LD Coffee Works",
    tagline: settingsDoc?.tagline || "",
    heroEyebrow: settingsDoc?.heroEyebrow || "",
    heroTitle: settingsDoc?.heroTitle || "",
    heroSubtitle: settingsDoc?.heroSubtitle || "",
    heroEnable3D: settingsDoc?.heroEnable3D ?? true,
    heroAutoRotateCup: settingsDoc?.heroAutoRotateCup ?? true,
    heroAnimationSpeed: settingsDoc?.heroAnimationSpeed ?? 1,
    logoUrl: settingsDoc?.logoUrl || "/media/logo-transparent.png",
    logoLightUrl: settingsDoc?.logoLightUrl || "/media/logo-light.png",
    logoCupDecalUrl: settingsDoc?.logoCupDecalUrl || "/media/logo-cup-decal.png",
    faviconUrl: settingsDoc?.faviconUrl || "/media/favicon.png",
    seoTitle: settingsDoc?.seoTitle || "",
    seoDescription: settingsDoc?.seoDescription || "",
    seoKeywords: settingsDoc?.seoKeywords || "",
    whatsappNumber: settingsDoc?.whatsappNumber || "+9779864672797",
    whatsappDisplay: settingsDoc?.whatsappDisplay || "+977 9864672797",
    facebookUrl: settingsDoc?.facebookUrl || "",
    messengerUrl: settingsDoc?.messengerUrl || "",
    instagramUrl: settingsDoc?.instagramUrl || "",
    supportEmail: settingsDoc?.supportEmail || "ldcoffeeworks@gmail.com",
    address: settingsDoc?.address || "Kathmandu, Nepal",
    businessHours: settingsDoc?.businessHours || "Sun – Fri: 9:00 AM – 6:00 PM NPT",
    bulkBannerTitle: settingsDoc?.bulkBannerTitle || "Wholesale & HoReCa Commercial Supply",
    bulkBannerDescription: settingsDoc?.bulkBannerDescription || "",
    bulkDefaultMinKg: settingsDoc?.bulkDefaultMinKg ?? 5,
    defaultCurrency: settingsDoc?.defaultCurrency || "NPR",
    autoExchangeUpdate: settingsDoc?.autoExchangeUpdate ?? true,
    exchangeSyncIntervalHours: settingsDoc?.exchangeSyncIntervalHours ?? 6,
    autoEnhanceUploads: settingsDoc?.autoEnhanceUploads ?? true,
    autoRemoveBgDefault: settingsDoc?.autoRemoveBgDefault ?? false,
  };

  const rates: RatesDTO = ratesSnapshot;

  const products: ProductDTO[] = productDocs.map((p) => ({
    _id: String(p._id),
    name: p.name,
    slug: p.slug,
    category: p.category,
    categoryLabel: p.categoryLabel,
    subtitle: p.subtitle || "",
    description: p.description,
    origin: p.origin || "",
    roastLevel: p.roastLevel || "",
    notes: p.notes || [],
    grindOptions: p.grindOptions || [],
    imageUrl: p.imageUrl,
    imageWebpUrl: p.imageWebpUrl || "",
    imageAvifUrl: p.imageAvifUrl || "",
    aspectRatio: p.aspectRatio || "square",
    baseCurrency: p.baseCurrency || "NPR",
    baseForeignAmount: p.baseForeignAmount ?? null,
    autoConvertFromBase: Boolean(p.autoConvertFromBase),
    basePriceNpr: p.basePriceNpr,
    priceOverrideNpr: p.priceOverrideNpr ?? null,
    effectivePriceNpr: computeEffectiveNprPrice(p, ratesSnapshot),
    weightTiers: (p.weightTiers || []).map((t) => ({
      label: t.label,
      grams: t.grams,
      priceNpr: t.priceNpr,
      sku: t.sku || "",
      isPopular: Boolean(t.isPopular),
    })),
    bulkThresholdQty: p.bulkThresholdQty ?? 5,
    bulkMessage: p.bulkMessage || "",
    machineSpecs: (p.machineSpecs || []).map((s) => ({
      label: s.label,
      value: s.value,
    })),
    warrantyText: p.warrantyText || "",
    badge: p.badge || "",
    featured: Boolean(p.featured),
    inStock: p.inStock ?? true,
    sortOrder: p.sortOrder ?? 0,
    isActive: p.isActive ?? true,
  }));

  return (
    <StorefrontClient settings={settings} products={products} rates={rates} />
  );
}
