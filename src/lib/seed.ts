import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { SiteSettings } from "@/models/SiteSettings";
import { Product } from "@/models/Product";
import { ExchangeRate } from "@/models/ExchangeRate";
import { AdminUser } from "@/models/AdminUser";
import { FALLBACK_NPR_PER_UNIT } from "@/lib/currency";

let seededPromise: Promise<void> | null = null;

async function runSeed(): Promise<void> {
  await connectDB();

  // 1. Site Settings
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
        "Freshly roasted Golden Yak 100% Arabica coffee bean packets and precision-engineered commercial coffee machines—supplied nationwide across Nepal for hospitality, offices, and connoisseurs.",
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

  // 2. Exchange Rates
  const existingRates = await ExchangeRate.findOne({ key: "default" });
  if (!existingRates) {
    await ExchangeRate.create({
      key: "default",
      base: "NPR",
      nprPerUnit: { ...FALLBACK_NPR_PER_UNIT },
      manualOverrides: { USD: null, EUR: null, INR: null },
      source: "initial-seed",
      lastSyncedAt: new Date(),
      nextSyncAt: new Date(), // Triggers immediate live sync on first read
    });
  }

  // 3. Seed Initial Catalog from images-LD-coffee (if empty)
  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    await Product.insertMany([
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
        aspectRatio: "square",
        baseCurrency: "NPR",
        basePriceNpr: 950,
        weightTiers: [
          { label: "250g", grams: 250, priceNpr: 950, sku: "GY-WB-250", isPopular: false },
          { label: "500g", grams: 500, priceNpr: 1800, sku: "GY-WB-500", isPopular: true },
          { label: "1kg", grams: 1000, priceNpr: 3400, sku: "GY-WB-1000", isPopular: false },
        ],
        bulkThresholdQty: 5,
        bulkMessage:
          "Wholesale / HoReCa Bulk Supply (5+ packets or recurring monthly café/hotel supply): Contact Support for custom wholesale NPR pricing.",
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
        aspectRatio: "square",
        baseCurrency: "NPR",
        basePriceNpr: 980,
        weightTiers: [
          { label: "250g", grams: 250, priceNpr: 980, sku: "GY-GB-250", isPopular: false },
          { label: "500g", grams: 500, priceNpr: 1850, sku: "GY-GB-500", isPopular: true },
          { label: "1kg", grams: 1000, priceNpr: 3500, sku: "GY-GB-1000", isPopular: false },
        ],
        bulkThresholdQty: 5,
        bulkMessage:
          "Corporate & Hospitality Bulk Orders (5+ kg): Contact Support for bespoke grind calibration and wholesale rates.",
        badge: "Ready to Brew",
        featured: true,
        inStock: true,
        sortOrder: 2,
        isActive: true,
      },
      {
        name: "LD Signature Commercial Coffee Brewer",
        slug: "ld-signature-commercial-coffee-brewer",
        category: "machines",
        categoryLabel: "Coffee Machines & Equipment",
        subtitle: "Flagship Commercial Espresso & Capsule Extraction System",
        description:
          "Engineered exclusively with the brushed gold LD emblem in obsidian gloss and chrome trim, the LD Signature Commercial Coffee Brewer delivers rapid, repeatable extraction for five-star hospitality suites, executive lounges, showrooms, and high-throughput commercial counters across Nepal.",
        origin: "LD Commercial Engineering",
        roastLevel: "",
        notes: [],
        grindOptions: [],
        imageUrl: "/media/ld-commercial-brewer.png",
        imageWebpUrl: "/media/ld-commercial-brewer.webp",
        imageAvifUrl: "/media/ld-commercial-brewer.avif",
        aspectRatio: "square",
        baseCurrency: "NPR",
        basePriceNpr: 1700000,
        weightTiers: [],
        bulkThresholdQty: 2,
        bulkMessage:
          "Multi-unit hospitality deployment, site installation & preventive maintenance contracts available via Support.",
        machineSpecs: [
          { label: "Pump Architecture", value: "High-Stability Commercial Extraction System" },
          { label: "Water Reservoir", value: "Transparent High-Capacity Removable Tank (MAX/MIN)" },
          { label: "Control Interface", value: "Top Illuminated Capacitive Touch Matrix" },
          { label: "Chassis Finish", value: "Obsidian Gloss Body with Brushed Chrome & Gold LD Emblem" },
          { label: "Power Supply", value: "220–240V AC ~ 50Hz (Nepal Grid Ready)" },
        ],
        warrantyText: "2-Year Comprehensive Commercial Parts & On-Site Technician Support in Nepal",
        badge: "Flagship Machine",
        featured: true,
        inStock: true,
        sortOrder: 3,
        isActive: true,
      },
      {
        name: "LD Barista Pro 4-Mode Milk Frother & Steamer",
        slug: "ld-barista-pro-milk-frother",
        category: "machines",
        categoryLabel: "Coffee Machines & Equipment",
        subtitle: "Precision Hot & Cold Foam Texturing Unit (Capp • Latte • Cold • Choco)",
        description:
          "Compact commercial-grade stainless steel milk texturer and hot chocolate mixer featuring a crisp one-touch rotary dial for Cappuccino microfoam, velvety Latte milk, Chilled Cold Foam, and rich Hot Chocolate—finished in hygienic brushed steel and matte ceramic white.",
        origin: "LD Barista Hardware Series",
        roastLevel: "",
        notes: [],
        grindOptions: [],
        imageUrl: "/media/ld-barista-frother.png",
        imageWebpUrl: "/media/ld-barista-frother.webp",
        imageAvifUrl: "/media/ld-barista-frother.avif",
        aspectRatio: "square",
        baseCurrency: "NPR",
        basePriceNpr: 24500,
        weightTiers: [],
        bulkThresholdQty: 3,
        bulkMessage:
          "Bundle with the LD Signature Brewer or order 3+ units for office & hotel room packages via Support.",
        machineSpecs: [
          { label: "Beverage Modes", value: "Capp (Dense Foam) • Latte • Cold Foam • Choco" },
          { label: "Pitcher Material", value: "Food-Grade 304 Brushed Stainless Steel with Cool-Touch Handle" },
          { label: "Interface", value: "Illuminated Chrome Rotary Mode Selector" },
          { label: "Thermal Safety", value: "Auto-Shutoff & Precision Temperature Cut-Off" },
        ],
        warrantyText: "1-Year LD International Nepal Replacement & Service Warranty",
        badge: "Barista Companion",
        featured: true,
        inStock: true,
        sortOrder: 4,
        isActive: true,
      },
    ]);
  }

  // 4. Default Admin User
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@ldcoffeeworks.com")
    .trim()
    .toLowerCase();
  const existingAdmin = await AdminUser.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const rawPassword = process.env.ADMIN_PASSWORD || "LdCoffee@2026!";
    const passwordHash = await bcrypt.hash(rawPassword, 12);
    await AdminUser.create({
      email: adminEmail,
      name: process.env.ADMIN_NAME || "LD Coffee Administrator",
      passwordHash,
      role: "superadmin",
    });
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
