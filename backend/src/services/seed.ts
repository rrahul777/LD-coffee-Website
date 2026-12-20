import bcrypt from "bcryptjs";
import { env } from "../config/env.js";
import { connectDB } from "../db/connect.js";
import { SiteSettings } from "../models/SiteSettings.js";
import { Product } from "../models/Product.js";
import { ExchangeRate } from "../models/ExchangeRate.js";
import { AdminUser } from "../models/AdminUser.js";
import { FALLBACK_NPR_PER_UNIT } from "./currency.js";
import { invalidateStorefrontCache } from "./storefront-cache.js";

let seededPromise: Promise<void> | null = null;

const INITIAL_PRODUCTS = [
  {
    name: "Golden Yak — 100% Arabica (Whole Beans)",
    slug: "golden-yak-arabica-whole-beans",
    category: "beans",
    categoryLabel: "Coffee Beans (Packets)",
    subtitle: "Freshly Roasted • Medium Roast • Mild Acidity • Smooth Body",
    description:
      "Our signature Golden Yak 100% Arabica whole coffee beans are roasted in controlled batches for balanced sweetness, gentle acidity, and velvety crema. Packaged in matte-black valve-sealed pouches to lock in aroma for commercial espresso grinders, hotels, offices, and home brewers across Nepal.",
    origin: "Himalayan Highlands, Nepal",
    roastLevel: "Medium Roast",
    notes: ["Toasted Almond", "Caramel Sweetness", "Clean Cocoa Finish"],
    grindOptions: ["Whole Beans"],
    imageUrl: "/media/golden-yak-beans.png",
    imageWebpUrl: "/media/golden-yak-beans.webp",
    imageAvifUrl: "/media/golden-yak-beans.avif",
    aspectRatio: "square" as const,
    baseCurrency: "NPR" as const,
    basePriceNpr: 950,
    weightTiers: [
      { label: "250g", grams: 250, priceNpr: 950, sku: "GY-WB-250", isPopular: false },
      { label: "500g", grams: 500, priceNpr: 1800, sku: "GY-WB-500", isPopular: true },
      { label: "1kg", grams: 1000, priceNpr: 3400, sku: "GY-WB-1000", isPopular: false },
    ],
    bulkThresholdQty: 5,
    bulkMessage:
      "Wholesale / HoReCa Bulk Supply (5+ packets or recurring monthly café/hotel supply): Request custom wholesale NPR pricing.",
    badge: "Signature Roast",
    featured: true,
    inStock: true,
    sortOrder: 1,
    isActive: true,
  },
  {
    name: "Golden Yak — 100% Arabica (Ground Beans)",
    slug: "golden-yak-arabica-ground-beans",
    category: "beans",
    categoryLabel: "Coffee Beans (Packets)",
    subtitle: "Freshly Ground • Medium Roast • Mild Acidity • Smooth Body",
    description:
      "Precision-milled Golden Yak 100% Arabica roasted coffee calibrated for instant commercial or office brewing. Ideal for drip brewers, Moka pots, French press, and pour-over service without needing an on-site grinder.",
    origin: "Himalayan Highlands, Nepal",
    roastLevel: "Medium Roast",
    notes: ["Roasted Hazelnut", "Smooth Body", "Velvety Chocolate"],
    grindOptions: ["Espresso Fine", "Drip / Pour-Over", "French Press Coarse"],
    imageUrl: "/media/golden-yak-beans.png",
    imageWebpUrl: "/media/golden-yak-beans.webp",
    imageAvifUrl: "/media/golden-yak-beans.avif",
    aspectRatio: "square" as const,
    baseCurrency: "NPR" as const,
    basePriceNpr: 980,
    weightTiers: [
      { label: "250g", grams: 250, priceNpr: 980, sku: "GY-GB-250", isPopular: false },
      { label: "500g", grams: 500, priceNpr: 1850, sku: "GY-GB-500", isPopular: true },
      { label: "1kg", grams: 1000, priceNpr: 3500, sku: "GY-GB-1000", isPopular: false },
    ],
    bulkThresholdQty: 5,
    bulkMessage:
      "Corporate & Hospitality Bulk Orders (5+ kg): Request bespoke grind calibration and wholesale rates.",
    badge: "Ready to Brew",
    featured: true,
    inStock: true,
    sortOrder: 2,
    isActive: true,
  },
  {
    name: "Golden Yak — Aluminium Coffee Capsules",
    slug: "golden-yak-aluminium-coffee-capsules",
    category: "capsules",
    categoryLabel: "Coffee Capsules",
    subtitle: "15 Pieces Pack • Hermetic Aluminium Pods • Rich Golden Crema",
    description:
      "Nitrogen-flushed Golden Yak 100% Arabica aluminium coffee capsules engineered for clean, one-touch espresso extraction with thick golden crema and zero mess. Supplied in 15-piece packs for executive offices, hotel suites, and home capsule brewers across Nepal.",
    origin: "Himalayan Highlands, Nepal",
    roastLevel: "Medium-Dark Espresso Roast",
    notes: ["Golden Crema", "Toasted Caramel", "Silky Cocoa"],
    grindOptions: ["15 Capsules Box (Aluminium)"],
    imageUrl: "/media/golden-yak-capsules.png",
    imageWebpUrl: "/media/golden-yak-capsules.webp",
    imageAvifUrl: "/media/golden-yak-capsules.avif",
    aspectRatio: "square" as const,
    baseCurrency: "NPR" as const,
    basePriceNpr: 1000,
    weightTiers: [
      { label: "15 pcs", grams: 85, priceNpr: 1000, sku: "GY-CAP-15", isPopular: true },
      { label: "30 pcs", grams: 170, priceNpr: 2000, sku: "GY-CAP-30", isPopular: false },
      { label: "60 pcs", grams: 340, priceNpr: 4000, sku: "GY-CAP-60", isPopular: false },
    ],
    bulkThresholdQty: 5,
    bulkMessage:
      "Hospitality & Office Capsule Supply (5+ packs / 75+ pcs): Request recurring corporate refill pricing.",
    badge: "15 Pcs Pack",
    featured: true,
    inStock: true,
    sortOrder: 3,
    isActive: true,
  },
  {
    name: "Commercial Beans (Happy Day)",
    slug: "commercial-beans-happy-day",
    brand: "LD Coffee Works",
    modelNumber: "Happy Day Series",
    category: "beans",
    categoryLabel: "Coffee Beans (Packets)",
    subtitle: "Whole Beans & Ground Coffee • Commercial Roasted Blend",
    description:
      "Happy Day Roasted Coffee Beans by LD Coffee Works—crafted for cafés, offices, restaurants, and daily commercial espresso service in Nepal. Available in both Whole Beans and Ground Coffee across 250g, 500g, and 1kg packs.",
    origin: "Nepal Commercial Roast",
    roastLevel: "Medium Commercial Roast",
    notes: ["Whole Beans", "Ground Coffee", "Balanced Everyday Crema"],
    grindOptions: [],
    imageUrl: "/media/happy-day-commercial-beans.png",
    imageWebpUrl: "/media/happy-day-commercial-beans.webp",
    imageAvifUrl: "/media/happy-day-commercial-beans.avif",
    aspectRatio: "square" as const,
    baseCurrency: "NPR" as const,
    basePriceNpr: 650,
    weightTiers: [
      { label: "250g", grams: 250, priceNpr: 650, sku: "HD-CB-250", isPopular: false },
      { label: "500g", grams: 500, priceNpr: 1250, sku: "HD-CB-500", isPopular: true },
      { label: "1kg", grams: 1000, priceNpr: 2000, sku: "HD-CB-1000", isPopular: false },
    ],
    bulkThresholdQty: 5,
    bulkMessage:
      "Commercial & HoReCa Bulk Supply (5+ kg or monthly café/office contracts): Request custom wholesale NPR pricing.",
    badge: "Happy Day Commercial",
    featured: true,
    inStock: true,
    sortOrder: 4,
    isActive: true,
  },
  {
    name: "LD Signature Commercial Coffee Brewer",
    slug: "ld-signature-commercial-coffee-brewer",
    brand: "La San Marco • LD Coffee Works",
    modelNumber: "Commercial Series",
    category: "machines",
    categoryLabel: "Coffee Machines & Equipment",
    subtitle: "Commercial Espresso & Brewer System • High-Stability Extraction",
    description:
      "Engineered in obsidian gloss and chrome trim, this commercial coffee brewer delivers reliable espresso extraction and steady thermal performance for cafés, hotels, and high-traffic office lounges across Nepal.",
    origin: "La San Marco • LD Commercial Engineering",
    roastLevel: "",
    notes: [],
    grindOptions: [],
    imageUrl: "/media/ld-commercial-brewer.png",
    imageWebpUrl: "/media/ld-commercial-brewer.webp",
    imageAvifUrl: "/media/ld-commercial-brewer.avif",
    aspectRatio: "square" as const,
    baseCurrency: "NPR" as const,
    basePriceNpr: 25000,
    pricePrefix: "",
    priceNote: "",
    weightTiers: [],
    bulkThresholdQty: 2,
    bulkMessage:
      "Multi-unit hospitality deployment and preventive maintenance support available.",
    machineSpecs: [
      { label: "Brand Partner", value: "La San Marco • LD Coffee Works" },
      { label: "Pump Architecture", value: "High-Stability Commercial Extraction System" },
      { label: "Water Reservoir", value: "Transparent High-Capacity Removable Tank (MAX/MIN)" },
      { label: "Control Interface", value: "Top Illuminated Capacitive Touch Matrix" },
      { label: "Chassis Finish", value: "Obsidian Gloss Body with Brushed Chrome Trim" },
      { label: "Power Supply", value: "220–240V AC ~ 50Hz (Nepal Grid Ready)" },
    ],
    warrantyText: "2-Year Comprehensive Commercial Parts & On-Site Technician Service in Nepal",
    badge: "Commercial Brewer",
    featured: true,
    inStock: true,
    sortOrder: 5,
    isActive: true,
  },
  {
    name: "LD Multi-Brew 3-in-1 Coffee Machine",
    slug: "ld-multi-brew-3in1-espresso-machine",
    brand: "La Cimbali • LD Coffee Works",
    modelNumber: "3-in-1 Brewer",
    category: "machines",
    categoryLabel: "Coffee Machines & Equipment",
    subtitle: "3-in-1 Capsule & Ground Espresso Brewer • Integrated Milk Frother",
    description:
      "Versatile multi-system coffee machine built for Golden Yak aluminium capsules and freshly ground Arabica coffee. Includes interchangeable capsule & ground brew drawers, a precision scoop tamper, and an integrated detachable milk frother reservoir for instant cappuccinos and lattes.",
    origin: "La Cimbali • LD Commercial & Lounge Series",
    roastLevel: "",
    notes: [],
    grindOptions: [],
    imageUrl: "/media/ld-multi-brew-machine.png",
    imageWebpUrl: "/media/ld-multi-brew-machine.webp",
    imageAvifUrl: "/media/ld-multi-brew-machine.avif",
    aspectRatio: "square" as const,
    baseCurrency: "NPR" as const,
    basePriceNpr: 35000,
    pricePrefix: "",
    priceNote: "",
    weightTiers: [],
    bulkThresholdQty: 2,
    bulkMessage:
      "Bundle with Golden Yak Aluminium Capsules & Whole/Ground Beans for complete office or hotel setups.",
    machineSpecs: [
      { label: "Brand Partner", value: "La Cimbali • LD Coffee Works" },
      { label: "Brewing Modes", value: "Aluminium Capsules & Ground Coffee (2 Interchangeable Pods)" },
      { label: "Milk Frother", value: "Integrated Detachable Automatic Milk Tank & Steam Nozzle" },
      { label: "Included Kit", value: "Capsule Adapter • Ground Espresso Adapter • Measuring Scoop" },
      { label: "Body Finish", value: "Matte Obsidian & Brushed Stainless Steel" },
      { label: "Power Supply", value: "220–240V AC ~ 50Hz (Nepal Standard)" },
    ],
    warrantyText: "1-Year LD International Nepal Warranty & Technical Support",
    badge: "3-in-1 Brewer",
    featured: true,
    inStock: true,
    sortOrder: 6,
    isActive: true,
  },
  {
    name: "Automated Espresso Machine with Milk Dispenser",
    slug: "ldc-m01-automated-espresso-machine",
    brand: "LD Coffee Works",
    modelNumber: "LDC-M01",
    category: "machines",
    categoryLabel: "Coffee Machines & Equipment",
    subtitle: "From Espresso to Cappuccino — All in One Machine",
    description:
      "Experience the perfect blend of bold espresso and silky milk foam with the LD Coffee Works Espresso Machine with Milk Frother. Designed for those who love variety, this machine lets you craft café-style beverages effortlessly right at home or in the workplace. From creamy cappuccinos to smooth lattes and rich flat whites, every cup is a celebration of taste and texture.",
    origin: "LD Coffee Works • Kathmandu, Nepal",
    roastLevel: "",
    notes: [
      "Espresso",
      "Cappuccino",
      "Latte",
      "Flat White",
      "Macchiato",
      "Hot Milk & Milk Foam",
    ],
    grindOptions: [],
    imageUrl: "/media/ldc-m01-espresso-machine.png",
    imageWebpUrl: "/media/ldc-m01-espresso-machine.webp",
    imageAvifUrl: "/media/ldc-m01-espresso-machine.avif",
    aspectRatio: "square" as const,
    baseCurrency: "NPR" as const,
    basePriceNpr: 35000,
    pricePrefix: "",
    priceNote: "",
    weightTiers: [],
    bulkThresholdQty: 2,
    bulkMessage:
      "Ideal for home kitchens, offices, cafés, kiosks, and co-working spaces. Request multi-unit pricing below.",
    machineSpecs: [
      { label: "Model Number", value: "LDC-M01" },
      {
        label: "Barista-Style Espresso",
        value: "Precision brewing system extracts rich, aromatic espresso with thick, velvety crema",
      },
      {
        label: "Built-in Milk Frother",
        value: "Smooth, creamy foam for cappuccinos, lattes, and macchiatos",
      },
      {
        label: "Pump Performance",
        value: "High-pressure pump ensures stable extraction and consistent results under frequent use",
      },
      {
        label: "Ideal Applications",
        value: "Home kitchens, offices, cafés, kiosks, and co-working spaces",
      },
      {
        label: "Design & Durability",
        value: "Compact premium finish with robust internal components built for long-term use",
      },
    ],
    warrantyText: "LD Coffee Works Nepal Support • Bishalnagar, Kathmandu",
    badge: "Model LDC-M01",
    featured: true,
    inStock: true,
    sortOrder: 7,
    isActive: true,
  },
  {
    name: "4-in-1 Smart Milk Frother",
    slug: "ld-barista-pro-milk-frother",
    brand: "LD Coffee Works",
    modelNumber: "LDC-B01",
    category: "machines",
    categoryLabel: "Coffee Machines & Equipment",
    subtitle: "Hot & Cold Foam, Warm Milk, Hot Chocolate",
    description:
      "Elevate your daily coffee ritual with the LD Coffee Works 4-in-1 Milk Frother. Designed to deliver café-quality foam at the touch of a button, this versatile frother effortlessly prepares hot dense foam, hot airy foam, warm milk, and rich cold foam for cappuccinos, lattes, iced coffees, hot chocolate, matcha, and specialty drinks.",
    origin: "LD Coffee Works • Kathmandu, Nepal",
    roastLevel: "",
    notes: [
      "Cappuccinos",
      "Lattes",
      "Flat Whites",
      "Iced Coffees",
      "Hot Chocolate",
      "Matcha & Specialty Drinks",
    ],
    grindOptions: [],
    imageUrl: "/media/ld-barista-frother.png",
    imageWebpUrl: "/media/ld-barista-frother.webp",
    imageAvifUrl: "/media/ld-barista-frother.avif",
    aspectRatio: "square" as const,
    baseCurrency: "NPR" as const,
    basePriceNpr: 5000,
    weightTiers: [],
    bulkThresholdQty: 3,
    bulkMessage:
      "Ideal for home kitchens, offices, and compact coffee bars. Request bundle pricing below.",
    machineSpecs: [
      { label: "Model Number", value: "LDC-B01" },
      {
        label: "4-in-1 Functionality",
        value: "Hot dense foam, hot airy foam, warm milk, and cold foam",
      },
      {
        label: "One-Touch Operation",
        value: "Simple, intuitive interface with LED indicators",
      },
      {
        label: "Whisper-Quiet & Fast",
        value: "Prepares rich, velvety foam in seconds with minimal noise",
      },
      {
        label: "Non-Stick Interior",
        value: "Easy-to-clean stainless steel body with detachable whisk",
      },
      {
        label: "Auto Shut-Off & Safe Design",
        value: "Built-in temperature control prevents overheating",
      },
      {
        label: "Ideal For",
        value: "Compact modern design for home kitchens, offices, and coffee bars",
      },
    ],
    warrantyText: "LD Coffee Works Nepal Support • Bishalnagar, Kathmandu",
    badge: "Model LDC-B01",
    featured: true,
    inStock: true,
    sortOrder: 8,
    isActive: true,
  },
];

async function runSeed(): Promise<void> {
  await connectDB();

  const existingSettings = await SiteSettings.findOne({ key: "primary" });
  if (!existingSettings) {
    await SiteSettings.create({
      key: "primary",
      companyName: "LD International Pvt. Ltd.",
      brandName: "LD Coffee Works",
      tagline: "Commercial Coffee Beans & Precision Brewing Systems in Nepal",
      heroEyebrow: "LD INTERNATIONAL PVT. LTD. • COMMERCIAL & RETAIL SUPPLY",
      heroTitle: "From Himalayan Harvest to Commercial Mastery",
      heroSubtitle:
        "Freshly roasted Golden Yak 100% Arabica coffee beans, aluminium capsules, and commercial coffee machines—supplied nationwide across Nepal.",
      heroEnable3D: true,
      heroAutoRotateCup: true,
      heroAnimationSpeed: 1,
      logoUrl: "/media/logo-transparent.png",
      logoLightUrl: "/media/logo-light.png",
      logoCupDecalUrl: "/media/logo-cup-decal.png",
      faviconUrl: "/media/favicon.png",
      whatsappNumber: "+9779864672797",
      whatsappDisplay: "+977 9864672797",
      facebookUrl:
        "https://www.facebook.com/ldcoffeeworks?mibextid=wwXIfr&rdid=WJ47B93K5KJRJIj5&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1EUZvEkuaS%2F%3Fmibextid%3DwwXIfr#",
      messengerUrl: "https://m.me/ldcoffeeworks",
      instagramUrl: "https://www.instagram.com/ldcoffeeworks",
      supportEmail: "ldcoffeeworks@gmail.com",
      address: "Kathmandu, Nepal",
      businessHours: "Sun – Fri: 9:00 AM – 6:00 PM NPT",
    });
  }

  const existingRates = await ExchangeRate.findOne({ key: "default" });
  if (!existingRates) {
    await ExchangeRate.create({
      key: "default",
      base: "NPR",
      nprPerUnit: { ...FALLBACK_NPR_PER_UNIT },
      manualOverrides: { USD: null, EUR: null, INR: null },
      source: "initial-seed",
      lastSyncedAt: new Date(),
      nextSyncAt: new Date(),
    });
  }

  // Ensure every core product exists cleanly by slug and sync latest catalog prices/brands/PDF specs
  for (const prod of INITIAL_PRODUCTS) {
    const existing = await Product.findOne({ slug: prod.slug });
    if (!existing) {
      await Product.create(prod);
    } else {
      let dirty = false;

      if (
        prod.slug === "commercial-beans-happy-day" &&
        (existing.weightTiers?.find((t) => t.grams === 1000)?.priceNpr !==
          2000 ||
          (existing.grindOptions?.length ?? 0) > 0)
      ) {
        existing.weightTiers = prod.weightTiers;
        existing.grindOptions = prod.grindOptions;
        dirty = true;
      } else if (
        prod.slug === "ld-signature-commercial-coffee-brewer" &&
        (existing.basePriceNpr !== 25000 ||
          existing.pricePrefix === "Up to" ||
          existing.brand !== prod.brand)
      ) {
        existing.brand = prod.brand || "La San Marco • LD Coffee Works";
        existing.modelNumber = prod.modelNumber || "Commercial Series";
        existing.subtitle = prod.subtitle;
        existing.description = prod.description;
        existing.origin = prod.origin;
        existing.basePriceNpr = 25000;
        existing.pricePrefix = "";
        existing.priceNote = "";
        existing.badge = prod.badge;
        existing.machineSpecs = prod.machineSpecs ?? [];
        existing.sortOrder = prod.sortOrder;
        dirty = true;
      } else if (
        prod.slug === "ld-multi-brew-3in1-espresso-machine" &&
        (existing.basePriceNpr === 48500 || existing.brand !== prod.brand)
      ) {
        existing.brand = prod.brand || "La Cimbali • LD Coffee Works";
        existing.modelNumber = prod.modelNumber || "3-in-1 Brewer";
        existing.name = prod.name;
        existing.subtitle = prod.subtitle;
        existing.origin = prod.origin;
        existing.basePriceNpr = 35000;
        existing.machineSpecs = prod.machineSpecs ?? [];
        existing.sortOrder = prod.sortOrder;
        dirty = true;
      } else if (
        prod.slug === "ldc-m01-automated-espresso-machine" &&
        existing.sortOrder !== prod.sortOrder
      ) {
        existing.sortOrder = prod.sortOrder;
        dirty = true;
      } else if (
        prod.slug === "ld-barista-pro-milk-frother" &&
        (existing.basePriceNpr === 24500 ||
          existing.name !== prod.name ||
          existing.sortOrder !== prod.sortOrder)
      ) {
        existing.brand = ("brand" in prod && prod.brand) || "LD Coffee Works";
        existing.modelNumber = ("modelNumber" in prod && prod.modelNumber) || "";
        existing.name = prod.name;
        existing.subtitle = prod.subtitle;
        existing.description = prod.description;
        existing.origin = prod.origin;
        existing.notes = prod.notes ?? [];
        existing.machineSpecs = prod.machineSpecs ?? [];
        existing.warrantyText =
          ("warrantyText" in prod && prod.warrantyText) || "";
        existing.badge = prod.badge;
        existing.basePriceNpr = 5000;
        existing.sortOrder = prod.sortOrder;
        dirty = true;
      }

      if (dirty) {
        await existing.save();
      }
    }
  }
  invalidateStorefrontCache();

  // Replace legacy seeded default admin if owner email changed, and keep credentials synced in dev seed
  if (env.adminEmail !== "admin@ldcoffeeworks.com") {
    await AdminUser.deleteOne({ email: "admin@ldcoffeeworks.com" });
  }

  const existingAdmin = await AdminUser.findOne({ email: env.adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(env.adminPassword, 12);
    await AdminUser.findOneAndUpdate(
      { email: env.adminEmail },
      {
        $setOnInsert: {
          email: env.adminEmail,
          name: env.adminName,
          passwordHash,
          role: "superadmin",
        },
      },
      { upsert: true, new: true }
    );
  } else {
    const matches = await bcrypt.compare(env.adminPassword, existingAdmin.passwordHash);
    if (!matches) {
      existingAdmin.passwordHash = await bcrypt.hash(env.adminPassword, 12);
      existingAdmin.name = env.adminName;
      await existingAdmin.save();
    }
  }
}

export async function ensureSeeded(): Promise<void> {
  if (!seededPromise) {
    seededPromise = runSeed().catch((err) => {
      seededPromise = null;
      throw err;
    });
  }
  return seededPromise;
}
