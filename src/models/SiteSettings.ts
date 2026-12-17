import mongoose, { Schema, type Document, type Model } from "mongoose";

export type SupportedCurrency = "NPR" | "USD" | "EUR" | "INR";

export interface ISiteSettings extends Document {
  key: string;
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
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, required: true, unique: true, default: "primary" },
    companyName: { type: String, required: true, default: "LD International Pvt. Ltd." },
    brandName: { type: String, required: true, default: "LD Coffee Works" },
    tagline: {
      type: String,
      required: true,
      default: "Commercial Coffee Beans & Precision Brewing Systems in Nepal",
    },
    heroEyebrow: {
      type: String,
      required: true,
      default: "LD INTERNATIONAL PVT. LTD. • COMMERCIAL & RETAIL COFFEE SUPPLY",
    },
    heroTitle: {
      type: String,
      required: true,
      default: "From Himalayan Harvest to Commercial Mastery",
    },
    heroSubtitle: {
      type: String,
      required: true,
      default:
        "Freshly roasted 100% Arabica coffee bean packets and precision-engineered commercial espresso machines—supplied across Nepal for hospitality, offices, and connoisseurs.",
    },
    heroEnable3D: { type: Boolean, default: true },
    heroAutoRotateCup: { type: Boolean, default: true },
    heroAnimationSpeed: { type: Number, default: 1, min: 0.4, max: 2.5 },
    logoUrl: { type: String, default: "/media/logo-transparent.png" },
    logoLightUrl: { type: String, default: "/media/logo-light.png" },
    logoCupDecalUrl: { type: String, default: "/media/logo-cup-decal.png" },
    faviconUrl: { type: String, default: "/media/favicon.png" },
    seoTitle: {
      type: String,
      default: "LD International Pvt. Ltd. | LD Coffee Works — Beans & Commercial Machines Nepal",
    },
    seoDescription: {
      type: String,
      default:
        "Commercial and retail supplier of Golden Yak 100% Arabica coffee beans and industrial coffee machines in Nepal. Direct wholesale & hospitality support.",
    },
    seoKeywords: {
      type: String,
      default:
        "LD International, LD Coffee Works, Nepal coffee beans supplier, commercial espresso machine Nepal, Golden Yak Arabica coffee, wholesale coffee Nepal",
    },
    whatsappNumber: { type: String, default: "+9779864672797" },
    whatsappDisplay: { type: String, default: "+977 9864672797" },
    facebookUrl: {
      type: String,
      default:
        "https://www.facebook.com/ldcoffeeworks?mibextid=wwXIfr&rdid=WJ47B93K5KJRJIj5&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1EUZvEkuaS%2F%3Fmibextid%3DwwXIfr#",
    },
    messengerUrl: { type: String, default: "https://m.me/ldcoffeeworks" },
    instagramUrl: { type: String, default: "https://www.instagram.com/ldcoffeeworks" },
    supportEmail: { type: String, default: "ldcoffeeworks@gmail.com" },
    address: { type: String, default: "Kathmandu, Nepal" },
    businessHours: { type: String, default: "Sun – Fri: 9:00 AM – 6:00 PM NPT" },
    bulkBannerTitle: {
      type: String,
      default: "Wholesale & HoReCa Commercial Supply",
    },
    bulkBannerDescription: {
      type: String,
      default:
        "Ordering 5kg+ of roasted coffee beans or equipping a hotel, restaurant, office, or franchise? Contact our commercial desk directly for tiered wholesale pricing and installation support.",
    },
    bulkDefaultMinKg: { type: Number, default: 5 },
    defaultCurrency: {
      type: String,
      enum: ["NPR", "USD", "EUR", "INR"],
      default: "NPR",
    },
    autoExchangeUpdate: { type: Boolean, default: true },
    exchangeSyncIntervalHours: { type: Number, default: 6, min: 1, max: 168 },
    autoEnhanceUploads: { type: Boolean, default: true },
    autoRemoveBgDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const SiteSettings: Model<ISiteSettings> =
  mongoose.models.SiteSettings ||
  mongoose.model<ISiteSettings>("SiteSettings", SiteSettingsSchema);
