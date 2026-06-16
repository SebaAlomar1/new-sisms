import { disconnectPrisma } from "../src/lib/prisma.js";
import { ensureOrgDepartments } from "../src/test/ensureOrgDepartments.js";
import { ensureDemoUsers } from "../src/test/ensureDemoUsers.js";
import { ORG_DEPARTMENTS_SEED } from "../src/domain/org-departments.js";

async function main() {
  await ensureDemoUsers();
  await ensureOrgDepartments();

  console.log("✅ Public-emergency seed ready.");
  console.log("Password for ALL demo accounts: Password123!");
  console.log("");
  console.log("👤 المستخدم / المواطن (Citizen → /employee):");
  console.log("   - user@sisms.local");
  console.log("   - user2@sisms.local");
  console.log("");
  console.log("🧑‍💼 الموظف / المشرف (Approver → /admin):");
  console.log("   - employee@sisms.local");
  console.log("   - admin@sisms.local");
  console.log("");
  console.log("🔧 الدعم الفني (Technician → /tech):");
  console.log("   - tech@sisms.local");
  console.log("");
  console.log("🏛  الجهات المعنية (Agency → /tech):");
  for (const d of ORG_DEPARTMENTS_SEED) {
    console.log(`   - ${d.nameAr.padEnd(22)} ${d.technician.email}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await disconnectPrisma();
  });
