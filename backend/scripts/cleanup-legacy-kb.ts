/**
 * Drops legacy KB articles (IT/hardware/network, etc.) and non–10-department
 * categories, then re-seeds the canonical department articles.
 *
 * Run: npm run cleanup:kb   (from backend/)
 */
import "dotenv/config";
import { ensureDemoBootstrap } from "../src/bootstrap/demoData.js";

async function main() {
  await ensureDemoBootstrap();
  console.log("Legacy KB cleanup complete.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
