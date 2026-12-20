import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { SupportedCurrency } from "./SiteSettings.js";

export interface IWeightTier {
  label: string;
  grams: number;
  priceNpr: number;
  sku: string;
  isPopular?: boolean;
}

export interface IMachineSpec {
  label: string;
  value: string;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  brand: string;
  modelNumber: string;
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
  pricePrefix: string;
  priceNote: string;
  weightTiers: IWeightTier[];
  bulkThresholdQty: number;
  bulkMessage: string;
  machineSpecs: IMachineSpec[];
  warrantyText: string;
  badge: string;
  featured: boolean;
  inStock: boolean;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const WeightTierSchema = new Schema<IWeightTier>(
  {
    label: { type: String, required: true },
    grams: { type: Number, required: true, min: 1 },
    priceNpr: { type: Number, required: true, min: 0 },
    sku: { type: String, default: "" },
    isPopular: { type: Boolean, default: false },
  },
  { _id: false }
);

const MachineSpecSchema = new Schema<IMachineSpec>(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    brand: { type: String, default: "LD Coffee Works", trim: true },
    modelNumber: { type: String, default: "", trim: true },
    category: { type: String, required: true, trim: true, lowercase: true, index: true },
    categoryLabel: { type: String, required: true, trim: true },
    subtitle: { type: String, default: "" },
    description: { type: String, required: true },
    origin: { type: String, default: "Nepal High-Altitude" },
    roastLevel: { type: String, default: "" },
    notes: { type: [String], default: [] },
    grindOptions: { type: [String], default: [] },
    imageUrl: { type: String, required: true },
    imageWebpUrl: { type: String, default: "" },
    imageAvifUrl: { type: String, default: "" },
    aspectRatio: {
      type: String,
      enum: ["square", "portrait", "landscape"],
      default: "square",
    },
    baseCurrency: {
      type: String,
      enum: ["NPR", "USD", "EUR", "INR"],
      default: "NPR",
    },
    baseForeignAmount: { type: Number, default: null },
    autoConvertFromBase: { type: Boolean, default: false },
    basePriceNpr: { type: Number, required: true, min: 0 },
    priceOverrideNpr: { type: Number, default: null },
    pricePrefix: { type: String, default: "" },
    priceNote: { type: String, default: "" },
    weightTiers: { type: [WeightTierSchema], default: [] },
    bulkThresholdQty: { type: Number, default: 5, min: 1 },
    bulkMessage: {
      type: String,
      default:
        "Bulk & Wholesale Orders (5+ packets or commercial contract): Contact our trade desk for custom pricing.",
    },
    machineSpecs: { type: [MachineSpecSchema], default: [] },
    warrantyText: { type: String, default: "" },
    badge: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    inStock: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);
