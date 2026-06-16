import { prisma } from "../src/lib/prisma.js";
import { cleanupTestCities, deactivateDuplicateCities, ensureCities } from "../src/test/ensureCities.js";

/** Deactivate junk / duplicate / test cities and re-sync official governorates. */
async function main() {
  await cleanupTestCities();
  const removed = await deactivateDuplicateCities();
  await ensureCities();
  const active = await prisma.city.count({ where: { isActive: true } });
  console.log(`City cleanup complete. Active cities: ${active}${removed ? ` (${removed} duplicates deactivated)` : ""}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
