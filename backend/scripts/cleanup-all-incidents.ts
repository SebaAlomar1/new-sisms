import { prisma } from "../src/lib/prisma.js";
import fs from "node:fs/promises";
import path from "node:path";

/**
 * Wipe all incidents and related operational data so you can start fresh
 * with new reports. Keeps users, cities, departments, categories, KB, SLA policy.
 */
async function main() {
  const before = await prisma.incident.count();

  // Notifications tied to incidents (FK is SetNull — delete them explicitly)
  const notifications = await prisma.notification.deleteMany({
    where: { incidentId: { not: null } },
  });

  // Cascades: comments, attachments, SLA rows, AI analysis, audit logs
  const incidents = await prisma.incident.deleteMany({});

  // Clear attachment files on disk (best-effort)
  const uploadsRoot = path.join(process.cwd(), "uploads");
  try {
    const entries = await fs.readdir(uploadsRoot, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      // Incident upload folders are typically numeric ids
      if (/^\d+$/.test(entry.name)) {
        await fs.rm(path.join(uploadsRoot, entry.name), { recursive: true, force: true });
      }
    }
  } catch {
    /* uploads dir may not exist */
  }

  const after = await prisma.incident.count();
  console.log(
    `Incidents cleared: deleted ${incidents.count} of ${before} (remaining ${after}). ` +
      `Also removed ${notifications.count} incident notification(s).`
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
