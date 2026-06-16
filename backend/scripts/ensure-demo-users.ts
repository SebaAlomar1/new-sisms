import { disconnectPrisma } from "../src/lib/prisma.js";
import { ensureDemoUsers } from "../src/test/ensureDemoUsers.js";

async function main() {
  await ensureDemoUsers();
  console.log("Demo users ready (password: Password123!)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await disconnectPrisma();
  });
