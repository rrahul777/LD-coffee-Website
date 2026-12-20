import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..", "..");
const MEDIA_DIR = path.join(PROJECT_ROOT, "frontend", "public", "media");

async function main() {
  await fs.mkdir(MEDIA_DIR, { recursive: true });

  // Compact 3x Retina UI logos for Navbar, Footer, Intro, & Support headers
  await sharp(path.join(MEDIA_DIR, "logo-light.png"))
    .resize({ width: 360, withoutEnlargement: true })
    .webp({ quality: 88, alphaQuality: 95 })
    .toFile(path.join(MEDIA_DIR, "logo-light-ui.webp"));

  await sharp(path.join(MEDIA_DIR, "logo-transparent.png"))
    .resize({ width: 360, withoutEnlargement: true })
    .webp({ quality: 88, alphaQuality: 95 })
    .toFile(path.join(MEDIA_DIR, "logo-transparent-ui.webp"));

  // Compact 2x/3x Retina Hero chapter strip thumbnails (56x44 displayed)
  await sharp(path.join(MEDIA_DIR, "journey-harvest.jpg"))
    .resize({ width: 168, height: 132, fit: "cover" })
    .webp({ quality: 82 })
    .toFile(path.join(MEDIA_DIR, "thumb-journey-harvest.webp"));

  await sharp(path.join(MEDIA_DIR, "golden-yak-beans.webp"))
    .resize({ width: 168, height: 132, fit: "contain", background: { r: 22, g: 14, b: 10, alpha: 1 } })
    .webp({ quality: 84 })
    .toFile(path.join(MEDIA_DIR, "thumb-golden-yak-beans.webp"));

  await sharp(path.join(MEDIA_DIR, "ld-multi-brew-machine.webp"))
    .resize({ width: 168, height: 132, fit: "contain", background: { r: 22, g: 14, b: 10, alpha: 1 } })
    .webp({ quality: 84 })
    .toFile(path.join(MEDIA_DIR, "thumb-ld-multi-brew.webp"));

  // Journey orbital stage WebP conversions (560x560 max display on desktop Retina)
  await sharp(path.join(MEDIA_DIR, "journey-harvest.jpg"))
    .resize({ width: 560, height: 560, fit: "cover" })
    .webp({ quality: 84 })
    .toFile(path.join(MEDIA_DIR, "journey-harvest.webp"));

  await sharp(path.join(MEDIA_DIR, "journey-roast.jpg"))
    .resize({ width: 560, height: 560, fit: "cover" })
    .webp({ quality: 84 })
    .toFile(path.join(MEDIA_DIR, "journey-roast.webp"));

  const files = [
    "logo-light-ui.webp",
    "logo-transparent-ui.webp",
    "thumb-journey-harvest.webp",
    "thumb-golden-yak-beans.webp",
    "thumb-ld-multi-brew.webp",
    "journey-harvest.webp",
    "journey-roast.webp",
  ];
  for (const name of files) {
    const stat = await fs.stat(path.join(MEDIA_DIR, name));
    console.log(`${name}: ${stat.size} bytes`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
