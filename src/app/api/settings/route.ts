import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { ensureSeeded } from "@/lib/seed";
import { SiteSettings } from "@/models/SiteSettings";
import { getAuthenticatedAdmin } from "@/lib/security";

const settingsUpdateSchema = z.object({
  companyName: z.string().min(2).max(160).optional(),
  brandName: z.string().min(2).max(120).optional(),
  tagline: z.string().min(2).max(240).optional(),
  heroEyebrow: z.string().max(180).optional(),
  heroTitle: z.string().min(2).max(180).optional(),
  heroSubtitle: z.string().min(2).max(600).optional(),
  heroEnable3D: z.boolean().optional(),
  heroAutoRotateCup: z.boolean().optional(),
  heroAnimationSpeed: z.number().min(0.4).max(2.5).optional(),
  logoUrl: z.string().min(1).max(300).optional(),
  logoLightUrl: z.string().max(300).optional(),
  logoCupDecalUrl: z.string().max(300).optional(),
  faviconUrl: z.string().max(300).optional(),
  seoTitle: z.string().max(180).optional(),
  seoDescription: z.string().max(360).optional(),
  seoKeywords: z.string().max(400).optional(),
  whatsappNumber: z.string().min(5).max(40).optional(),
  whatsappDisplay: z.string().min(5).max(40).optional(),
  facebookUrl: z.string().max(500).optional(),
  messengerUrl: z.string().max(500).optional(),
  instagramUrl: z.string().max(500).optional(),
  supportEmail: z.string().email().optional(),
  address: z.string().max(240).optional(),
  businessHours: z.string().max(160).optional(),
  bulkBannerTitle: z.string().max(180).optional(),
  bulkBannerDescription: z.string().max(600).optional(),
  bulkDefaultMinKg: z.number().min(1).max(500).optional(),
  defaultCurrency: z.enum(["NPR", "USD", "EUR", "INR"]).optional(),
  autoExchangeUpdate: z.boolean().optional(),
  exchangeSyncIntervalHours: z.number().min(1).max(168).optional(),
  autoEnhanceUploads: z.boolean().optional(),
  autoRemoveBgDefault: z.boolean().optional(),
});

export async function GET() {
  await ensureSeeded();
  const settings = await SiteSettings.findOne({ key: "primary" }).lean();
  return NextResponse.json({ settings });
}

export async function PUT(request: NextRequest) {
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

  const parsed = settingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid settings fields." },
      { status: 400 }
    );
  }

  await ensureSeeded();
  const updated = await SiteSettings.findOneAndUpdate(
    { key: "primary" },
    { $set: parsed.data },
    { new: true, upsert: true }
  ).lean();

  return NextResponse.json({ settings: updated });
}
