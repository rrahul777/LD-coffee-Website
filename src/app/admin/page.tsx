import { redirect } from "next/navigation";
import { ensureSeeded } from "@/lib/seed";
import { getAuthenticatedAdmin } from "@/lib/security";
import { SiteSettings } from "@/models/SiteSettings";
import { Product } from "@/models/Product";
import { Inquiry } from "@/models/Inquiry";
import { computeEffectiveNprPrice, getEffectiveRates } from "@/lib/currency";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import type {
  InquiryDTO,
  ProductDTO,
  RatesDTO,
  SiteSettingsDTO,
} from "@/types/coffee";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  await ensureSeeded();

  const settingsDoc = await SiteSettings.findOne({ key: "primary" }).lean();
  const ratesSnapshot = await getEffectiveRates(
    false,
    settingsDoc?.exchangeSyncIntervalHours ?? 6
  );

  const productDocs = await Product.find({})
    .sort({ sortOrder: 1, createdAt: 1 })
    .lean();

  const inquiryDocs = await Inquiry.find({}).sort({ createdAt: -1 }).lean();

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
    businessHours: settingsDoc?.businessHours || "",
    bulkBannerTitle: settingsDoc?.bulkBannerTitle || "",
    bulkBannerDescription: settingsDoc?.bulkBannerDescription || "",
    bulkDefaultMinKg: settingsDoc?.bulkDefaultMinKg ?? 5,
    defaultCurrency: settingsDoc?.defaultCurrency || "NPR",
    autoExchangeUpdate: settingsDoc?.autoExchangeUpdate ?? true,
    exchangeSyncIntervalHours: settingsDoc?.exchangeSyncIntervalHours ?? 6,
    autoEnhanceUploads: settingsDoc?.autoEnhanceUploads ?? true,
    autoRemoveBgDefault: settingsDoc?.autoRemoveBgDefault ?? false,
  };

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

  const inquiries: InquiryDTO[] = inquiryDocs.map((inq) => ({
    _id: String(inq._id),
    customerName: inq.customerName,
    customerEmail: inq.customerEmail,
    customerPhone: inq.customerPhone || "",
    companyName: inq.companyName || "",
    inquiryType: inq.inquiryType,
    productId: inq.productId || "",
    productName: inq.productName || "",
    selectedWeight: inq.selectedWeight || "",
    selectedGrind: inq.selectedGrind || "",
    quantity: inq.quantity ?? 1,
    message: inq.message,
    status: inq.status,
    adminReply: inq.adminReply || "",
    repliedAt: inq.repliedAt ? inq.repliedAt.toISOString() : null,
    emailSentToTeam: Boolean(inq.emailSentToTeam),
    autoReplySentToCustomer: Boolean(inq.autoReplySentToCustomer),
    emailPreviewHtml: inq.emailPreviewHtml || "",
    createdAt: inq.createdAt.toISOString(),
  }));

  const rates: RatesDTO = ratesSnapshot;

  return (
    <AdminDashboardClient
      adminUser={admin}
      initialSettings={settings}
      initialProducts={products}
      initialRates={rates}
      initialInquiries={inquiries}
      smtpConfigured={Boolean(process.env.SMTP_USER && process.env.SMTP_PASS)}
    />
  );
}
