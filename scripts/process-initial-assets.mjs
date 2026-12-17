import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { removeBackground } from "@imgly/background-removal-node";

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "images-LD-coffee");
const OUT_DIR = path.join(ROOT, "public", "media");

const ASSETS = {
  logo: "WhatsApp Image 2026-12-17 at 11.11.35 AM.jpeg",
  brewer: "WhatsApp Image 2026-12-17 at 11.11.35 AM (1).jpeg",
  frother: "WhatsApp Image 2026-12-17 at 11.11.36 AM.jpeg",
  beans: "WhatsApp Image 2026-12-17 at 11.11.36 AM (1).jpeg",
};

/**
 * Removes near-white background from the logo while preserving textured dark strokes
 * and brushed gold gradients cleanly without white edge halos.
 */
async function processLogo(srcPath) {
  const meta = await sharp(srcPath).metadata();
  const targetWidth = Math.max(1500, (meta.width || 500) * 3);

  const { data, info } = await sharp(srcPath)
    .resize({ width: targetWidth, kernel: sharp.kernel.lanczos3 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const rgba = new Uint8ClampedArray(data);
  const splitX = Math.round(width * 0.34); // Left ~34% contains the gold LD monogram

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * channels;
      const r = rgba[idx];
      const g = rgba[idx + 1];
      const b = rgba[idx + 2];

      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const sat = max - min;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      if (x < splitX) {
        // Gold LD Monogram: remove neutral white backdrop & de-halo edge pixels toward warm gold
        if (lum > 236 && sat < 28) {
          rgba[idx + 3] = 0;
        } else if (lum > 195 && sat < 38) {
          const factor = Math.max(0, Math.min(1, (236 - lum) / 41));
          rgba[idx + 3] = Math.round(factor * 255);
          rgba[idx] = Math.round(r * 0.86);
          rgba[idx + 1] = Math.round(g * 0.72);
          rgba[idx + 2] = Math.round(b * 0.42);
        }
      } else {
        // Textured charcoal COFFEE WORKS lettering: crisp transparent background & clean neutral edges
        if (lum > 224) {
          rgba[idx + 3] = 0;
        } else if (lum > 175) {
          const factor = Math.max(0, Math.min(1, (224 - lum) / 49));
          rgba[idx + 3] = Math.round(factor * 255);
          // De-halo bright edge pixels toward dark charcoal
          rgba[idx] = Math.round(r * 0.5);
          rgba[idx + 1] = Math.round(g * 0.48);
          rgba[idx + 2] = Math.round(b * 0.46);
        }
      }
    }
  }

  const trimmedBuffer = await sharp(Buffer.from(rgba), {
    raw: { width, height, channels: 4 },
  })
    .trim({ threshold: 8 })
    .sharpen({ sigma: 0.9, m1: 0.8, m2: 1.4 })
    .png({ compressionLevel: 9 })
    .toBuffer();

  const paddedLogo = sharp(trimmedBuffer).extend({
    top: 40,
    bottom: 40,
    left: 48,
    right: 48,
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  });

  await paddedLogo.clone().png({ compressionLevel: 9 }).toFile(path.join(OUT_DIR, "logo-transparent.png"));
  await paddedLogo.clone().webp({ quality: 95, alphaQuality: 100 }).toFile(path.join(OUT_DIR, "logo-transparent.webp"));

  // Square 1024x1024 texture version specifically centered for 3D cup UV / Decal mapping
  await sharp(trimmedBuffer)
    .resize(900, 900, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .extend({
      top: 62,
      bottom: 62,
      left: 62,
      right: 62,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png({ compressionLevel: 9 })
    .toFile(path.join(OUT_DIR, "logo-cup-decal.png"));

  // Light-text variant for dark espresso backgrounds
  const { data: trimData, info: trimInfo } = await sharp(trimmedBuffer)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const lightVariant = new Uint8ClampedArray(trimData);
  const trimSplitX = Math.round(trimInfo.width * 0.34);
  for (let y = 0; y < trimInfo.height; y++) {
    for (let x = 0; x < trimInfo.width; x++) {
      const idx = (y * trimInfo.width + x) * 4;
      const a = lightVariant[idx + 3];
      if (a === 0) continue;
      if (x > trimSplitX) {
        lightVariant[idx] = 245;
        lightVariant[idx + 1] = 237;
        lightVariant[idx + 2] = 224;
      }
    }
  }

  const lightLogo = sharp(Buffer.from(lightVariant), {
    raw: { width: trimInfo.width, height: trimInfo.height, channels: 4 },
  }).extend({
    top: 40,
    bottom: 40,
    left: 48,
    right: 48,
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  });

  await lightLogo.clone().png({ compressionLevel: 9 }).toFile(path.join(OUT_DIR, "logo-light.png"));
  await lightLogo.clone().webp({ quality: 95, alphaQuality: 100 }).toFile(path.join(OUT_DIR, "logo-light.webp"));

  // Extract left gold LD monogram and flatten onto deep espresso #120C08 for crisp favicon
  const monogramWidth = Math.round(trimInfo.width * 0.34);
  const monogramResized = await sharp(trimmedBuffer)
    .extract({ left: 0, top: 0, width: monogramWidth, height: trimInfo.height })
    .trim({ threshold: 5 })
    .resize(200, 200, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  const faviconBuf = await sharp({
    create: {
      width: 256,
      height: 256,
      channels: 4,
      background: { r: 18, g: 12, b: 8, alpha: 1 },
    },
  })
    .composite([{ input: monogramResized, gravity: "center" }])
    .png()
    .toBuffer();

  await sharp(faviconBuf).toFile(path.join(OUT_DIR, "favicon.png"));
  await sharp(faviconBuf).resize(180, 180).png().toFile(path.join(OUT_DIR, "apple-touch-icon.png"));
}

/**
 * AI-assisted subject segmentation via @imgly/background-removal-node + Sharp studio enhancement.
 */
async function processProductImage(srcPath, slug, options = {}) {
  const { upscaleWidth = 1280, keepStudioBackdrop = false } = options;

  const normalizedPng = await sharp(srcPath)
    .rotate()
    .resize({ width: upscaleWidth, withoutEnlargement: false, kernel: sharp.kernel.lanczos3 })
    .png()
    .toBuffer();

  let workingBuffer = normalizedPng;

  if (!keepStudioBackdrop) {
    try {
      const blob = new Blob([new Uint8Array(normalizedPng)], { type: "image/png" });
      const resultBlob = await removeBackground(blob, {
        output: { format: "image/png" },
      });
      const arrayBuf = await resultBlob.arrayBuffer();
      workingBuffer = Buffer.from(arrayBuf);
      console.log(`  ✓ AI background removal succeeded for ${slug}`);
    } catch (err) {
      console.warn(`  ! Fallback to studio enhance for ${slug}:`, err?.message || err);
    }
  }

  const enhancedTrimmed = await sharp(workingBuffer)
    .trim({ threshold: 10 })
    .modulate({ saturation: 1.08, brightness: 1.01 })
    .sharpen({ sigma: 0.9, m1: 0.7, m2: 1.3 })
    .png({ compressionLevel: 9 })
    .toBuffer();

  const finalSquare = sharp(enhancedTrimmed).resize(1080, 1080, {
    fit: "contain",
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  });

  await finalSquare.clone().webp({ quality: 92, alphaQuality: 98 }).toFile(path.join(OUT_DIR, `${slug}.webp`));
  await finalSquare.clone().avif({ quality: 78 }).toFile(path.join(OUT_DIR, `${slug}.avif`));
  await finalSquare.clone().png({ compressionLevel: 9 }).toFile(path.join(OUT_DIR, `${slug}.png`));
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  console.log("Processing LD Coffee Works logo...");
  await processLogo(path.join(SRC_DIR, ASSETS.logo));

  console.log("Processing Golden Yak 100% Arabica Coffee Beans packet...");
  await processProductImage(path.join(SRC_DIR, ASSETS.beans), "golden-yak-beans");

  console.log("Processing LD Signature Commercial Coffee Brewer...");
  await processProductImage(path.join(SRC_DIR, ASSETS.brewer), "ld-commercial-brewer");

  console.log("Processing LD Barista Pro Milk Frother...");
  await processProductImage(path.join(SRC_DIR, ASSETS.frother), "ld-barista-frother");

  const outFiles = await fs.readdir(OUT_DIR);
  console.log("Processed assets saved to public/media:", outFiles);
}

main().catch((err) => {
  console.error("Asset processing failed:", err);
  process.exit(1);
});
