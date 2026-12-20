import { z } from "zod";

export const weightTierSchema = z.object({
  label: z.string().min(1).max(40),
  grams: z.number().min(1).max(100000),
  priceNpr: z.number().min(0),
  sku: z.string().max(60).optional().default(""),
  isPopular: z.boolean().optional().default(false),
});

export const machineSpecSchema = z.object({
  label: z.string().min(1).max(80),
  value: z.string().min(1).max(240),
});

export const productSchema = z.object({
  name: z.string().min(2).max(160),
  slug: z.string().max(100).optional(),
  brand: z.string().max(100).optional().default("LD Coffee Works"),
  modelNumber: z.string().max(60).optional().default(""),
  category: z.string().min(2).max(60),
  categoryLabel: z.string().min(2).max(80),
  subtitle: z.string().max(220).optional().default(""),
  description: z.string().min(5).max(3000),
  origin: z.string().max(120).optional().default("Nepal High-Altitude"),
  roastLevel: z.string().max(80).optional().default(""),
  notes: z.array(z.string().max(60)).optional().default([]),
  grindOptions: z.array(z.string().max(60)).optional().default([]),
  imageUrl: z.string().min(1).max(350),
  imageWebpUrl: z.string().max(350).optional().default(""),
  imageAvifUrl: z.string().max(350).optional().default(""),
  aspectRatio: z.enum(["square", "portrait", "landscape"]).optional().default("square"),
  baseCurrency: z.enum(["NPR", "USD", "EUR", "INR"]).optional().default("NPR"),
  baseForeignAmount: z.number().nullable().optional().default(null),
  autoConvertFromBase: z.boolean().optional().default(false),
  basePriceNpr: z.number().min(0),
  priceOverrideNpr: z.number().min(0).nullable().optional().default(null),
  pricePrefix: z.string().max(40).optional().default(""),
  priceNote: z.string().max(240).optional().default(""),
  weightTiers: z.array(weightTierSchema).optional().default([]),
  bulkThresholdQty: z.number().min(1).max(1000).optional().default(5),
  bulkMessage: z.string().max(400).optional().default(""),
  machineSpecs: z.array(machineSpecSchema).optional().default([]),
  warrantyText: z.string().max(240).optional().default(""),
  badge: z.string().max(60).optional().default(""),
  featured: z.boolean().optional().default(false),
  inStock: z.boolean().optional().default(true),
  sortOrder: z.number().optional().default(0),
  isActive: z.boolean().optional().default(true),
});
