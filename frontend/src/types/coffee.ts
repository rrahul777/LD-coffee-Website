export type SupportedCurrency = "NPR" | "USD" | "EUR" | "INR";

export interface SiteSettingsDTO {
  companyName: string;
  brandName: string;
  tagline: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroEnable3D: boolean;
  heroAutoRotateCup: boolean;
  heroAnimationSpeed: number;
  logoUrl: string;
  logoLightUrl: string;
  logoCupDecalUrl: string;
  faviconUrl: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  facebookUrl: string;
  messengerUrl: string;
  instagramUrl: string;
  supportEmail: string;
  address: string;
  businessHours: string;
  bulkBannerTitle: string;
  bulkBannerDescription: string;
  bulkDefaultMinKg: number;
  defaultCurrency: SupportedCurrency;
  autoExchangeUpdate: boolean;
  exchangeSyncIntervalHours: number;
  autoEnhanceUploads: boolean;
  autoRemoveBgDefault: boolean;
}

export interface WeightTierDTO {
  label: string;
  grams: number;
  priceNpr: number;
  sku: string;
  isPopular?: boolean;
}

export interface MachineSpecDTO {
  label: string;
  value: string;
}

export interface ProductDTO {
  _id: string;
  name: string;
  slug: string;
  brand?: string;
  modelNumber?: string;
  category: string;
  categoryLabel: string;
  subtitle: string;
  description: string;
  origin: string;
  roastLevel: string;
  notes: string[];
  grindOptions: string[];
  imageUrl: string;
  imageWebpUrl: string;
  imageAvifUrl: string;
  aspectRatio: "square" | "portrait" | "landscape";
  baseCurrency: SupportedCurrency;
  baseForeignAmount: number | null;
  autoConvertFromBase: boolean;
  basePriceNpr: number;
  priceOverrideNpr: number | null;
  effectivePriceNpr: number;
  pricePrefix?: string;
  priceNote?: string;
  weightTiers: WeightTierDTO[];
  bulkThresholdQty: number;
  bulkMessage: string;
  machineSpecs: MachineSpecDTO[];
  warrantyText: string;
  badge: string;
  featured: boolean;
  inStock: boolean;
  sortOrder: number;
  isActive: boolean;
}

export interface RatesDTO {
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

export interface InquiryDTO {
  _id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  companyName: string;
  inquiryType: "general" | "bulk-beans" | "machine-quote" | "support";
  productId: string;
  productName: string;
  selectedWeight: string;
  selectedGrind: string;
  quantity: number;
  message: string;
  status: "new" | "in-progress" | "resolved";
  adminReply: string;
  repliedAt: string | null;
  emailSentToTeam: boolean;
  autoReplySentToCustomer: boolean;
  emailPreviewHtml: string;
  createdAt: string;
}

export interface SupportModalContext {
  productName?: string;
  selectedWeight?: string;
  selectedGrind?: string;
  quantity?: number;
  inquiryType?: "general" | "bulk-beans" | "machine-quote" | "support";
  prefillMessage?: string;
}
