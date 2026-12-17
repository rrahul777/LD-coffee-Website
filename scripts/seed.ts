import fs from "node:fs";
import path from "node:path";

// Load .env.local when run standalone via tsx
const envPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

async function main() {
  const { ensureSeeded } = await import("../src/lib/seed");
  await ensureSeeded();
  console.log("Database seed completed successfully.");
  process.exit(0);
}

main().catch((err) => {
  console.error("Database seed failed:", err);
  process.exit(1);
});
