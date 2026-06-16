import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const tables = await prisma.$queryRaw<
    { table_name: string }[]
  >`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY table_name`;

  console.log("PUBLIC TABLES:", tables.map((t) => t.table_name).join(", "));

  const counts = await Promise.all([
    prisma.user.count().then((n) => ["users", n] as const),
    prisma.category.count().then((n) => ["categories", n] as const),
    prisma.incident.count().then((n) => ["incidents", n] as const),
    prisma.comment.count().then((n) => ["comments", n] as const),
    prisma.attachment.count().then((n) => ["attachments", n] as const),
    prisma.knowledgeBase.count().then((n) => ["knowledge_base", n] as const),
    prisma.slaManagement.count().then((n) => ["sla_management", n] as const),
    prisma.aiAnalysis.count().then((n) => ["ai_analysis", n] as const),
    prisma.auditLog.count().then((n) => ["audit_logs", n] as const),
    prisma.notification.count().then((n) => ["notifications", n] as const),
  ]);

  console.log("ROW COUNTS (sanity):", Object.fromEntries(counts));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
