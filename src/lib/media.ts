import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
import { detectImageMimeFromMagicBytes, slugify } from "@/lib/security";

export interface ProcessedMediaResult {
  imageUrl: string;
  imageWebpUrl: string;
  imageAvifUrl: string;
  aspectRatio: "square" | "portrait" | "landscape";
  width: number;
  height: number;
  backgroundRemoved: boolean;
  enhanced: boolean;
}

const UPLOADS_ROOT = path.join(process.cwd(), "uploads");

async function removeBackgroundWithFloodFill(inputBuffer: Buffer): Promise<Buffer> {
  const { data, info } = await sharp(inputBuffer)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const rgba = new Uint8ClampedArray(data);

  // Sample 4 corners to estimate studio backdrop RGB
  const sampleOffsets = [
    0,
    (width - 1) * channels,
    (height - 1) * width * channels,
    ((height - 1) * width + (width - 1)) * channels,
  ];
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  for (const off of sampleOffsets) {
    bgR += rgba[off];
    bgG += rgba[off + 1];
    bgB += rgba[off + 2];
  }
  bgR /= 4;
  bgG /= 4;
  bgB /= 4;

  const tolerance = 24;
  const visited = new Uint8Array(width * height);
  const bgMask = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const pushIfBg = (x: number, y: number) => {
    const idx = y * width + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    const p = idx * channels;
    const dr = rgba[p] - bgR;
    const dg = rgba[p + 1] - bgG;
    const db = rgba[p + 2] - bgB;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);
    if (dist <= tolerance) {
      bgMask[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    pushIfBg(x, 0);
    pushIfBg(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    pushIfBg(0, y);
    pushIfBg(width - 1, y);
  }

  while (head < tail) {
    const curr = queue[head++];
    const cx = curr % width;
    const cy = Math.floor(curr / width);
    if (cx > 0) pushIfBg(cx - 1, cy);
    if (cx < width - 1) pushIfBg(cx + 1, cy);
    if (cy > 0) pushIfBg(cx, cy - 1);
    if (cy < height - 1) pushIfBg(cx, cy + 1);
  }

  for (let i = 0; i < width * height; i++) {
    if (bgMask[i]) {
      rgba[i * channels + 3] = 0;
    }
  }

  return sharp(Buffer.from(rgba), {
    raw: { width, height, channels: 4 },
  })
    .trim({ threshold: 10 })
    .png()
    .toBuffer();
}

async function tryRemoveBackground(inputBuffer: Buffer): Promise<Buffer> {
  try {
    const { removeBackground } = await import("@imgly/background-removal-node");
    const pngInput = await sharp(inputBuffer).png().toBuffer();
    const blob = new Blob([new Uint8Array(pngInput)], { type: "image/png" });
    const outBlob = await removeBackground(blob, {
      output: { format: "image/png" },
    });
    const arrayBuffer = await outBlob.arrayBuffer();
    return Buffer.from(arrayBuffer);
  } catch {
    // Graceful deterministic fallback to sharp flood-fill studio transparency
    return removeBackgroundWithFloodFill(inputBuffer);
  }
}

/**
 * Automatically validates, enhances sharpness/contrast/color balance,
 * optionally removes background to transparent, detects aspect ratio,
 * and saves responsive PNG + WebP + AVIF variants under /uploads.
 */
export async function processAndStoreUploadedImage(
  rawBuffer: Buffer,
  options: {
    folder: "products" | "brand" | "hero";
    baseName: string;
    enhance?: boolean;
    removeBg?: boolean;
  }
): Promise<ProcessedMediaResult> {
  const detectedMime = detectImageMimeFromMagicBytes(rawBuffer);
  if (!detectedMime) {
    throw new Error(
      "Unsupported or corrupted image file. Only JPEG, PNG, WebP, GIF, and AVIF are permitted."
    );
  }

  const { folder, baseName, enhance = true, removeBg = false } = options;
  const targetDir = path.join(UPLOADS_ROOT, folder);
  await fs.mkdir(targetDir, { recursive: true });

  // Auto-orient and normalize max dimension while preserving crisp resolution
  let workingBuffer = await sharp(rawBuffer)
    .rotate()
    .resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true })
    .png()
    .toBuffer();

  let bgRemovedSuccess = false;
  if (removeBg) {
    workingBuffer = await tryRemoveBackground(workingBuffer);
    bgRemovedSuccess = true;
  }

  let pipeline = sharp(workingBuffer);
  if (enhance) {
    pipeline = pipeline
      .modulate({ saturation: 1.07, brightness: 1.01 })
      .sharpen({ sigma: 0.9, m1: 0.7, m2: 1.3 });
  }

  const enhancedPng = await pipeline.png({ compressionLevel: 9 }).toBuffer();
  const metadata = await sharp(enhancedPng).metadata();
  const width = metadata.width || 1000;
  const height = metadata.height || 1000;

  let aspectRatio: "square" | "portrait" | "landscape" = "square";
  const ratio = width / height;
  if (ratio > 1.18) aspectRatio = "landscape";
  else if (ratio < 0.85) aspectRatio = "portrait";

  const safeSlug = slugify(baseName) || "asset";
  const uniqueId = `${safeSlug}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;

  const pngFile = `${uniqueId}.png`;
  const webpFile = `${uniqueId}.webp`;
  const avifFile = `${uniqueId}.avif`;

  await fs.writeFile(path.join(targetDir, pngFile), enhancedPng);
  await sharp(enhancedPng)
    .webp({ quality: 92, alphaQuality: 98 })
    .toFile(path.join(targetDir, webpFile));
  await sharp(enhancedPng)
    .avif({ quality: 78 })
    .toFile(path.join(targetDir, avifFile));

  return {
    imageUrl: `/api/media/${folder}/${pngFile}`,
    imageWebpUrl: `/api/media/${folder}/${webpFile}`,
    imageAvifUrl: `/api/media/${folder}/${avifFile}`,
    aspectRatio,
    width,
    height,
    backgroundRemoved: bgRemovedSuccess,
    enhanced: enhance,
  };
}
