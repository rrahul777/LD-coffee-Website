import { ensureSeeded } from "../src/services/seed.js";

async function main() {
  await ensureSeeded();
  console.log("Database seed completed successfully.");
  process.exit(0);
}

main().catch((err) => {
  console.error("Database seed failed:", err);
  process.exit(1);
});
