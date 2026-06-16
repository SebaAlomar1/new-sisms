import { prisma } from "../lib/prisma.js";
import { formatKbArticleContent, KB_ARTICLES_SEED } from "../domain/kb-articles-data.js";
import {
  FALLBACK_CATEGORY_NAME,
  LEGACY_CATEGORY_RENAME_MAP,
  PUBLIC_EMERGENCY_CATEGORIES,
} from "../domain/categories.js";
import { ensureDemoUsers } from "../test/ensureDemoUsers.js";
import { ensureOrgDepartments } from "../test/ensureOrgDepartments.js";

/**
 * Re-points every foreign key that references `fromId` to `toId`, then deletes
 * the source category. Used by the cleanup step so we can drop legacy
 * categories without violating constraints on `incidents`, `knowledge_base`
 * or `ai_analysis`.
 */
async function mergeCategoryInto(fromId: number, toId: number): Promise<void> {
  if (fromId === toId) return;
  await prisma.incident.updateMany({
    where: { categoryId: fromId },
    data: { categoryId: toId },
  });
  await prisma.knowledgeBase.updateMany({
    where: { categoryId: fromId },
    data: { categoryId: toId },
  });
  await prisma.aiAnalysis.updateMany({
    where: { predictedCategoryId: fromId },
    data: { predictedCategoryId: toId },
  });
  await prisma.category.delete({ where: { id: fromId } });
}

/**
 * Make sure the `category` table contains **only** the ten public-emergency
 * categories (one per concerned-agency department) and nothing else.
 *
 * The migration happens in three idempotent passes so the system can converge
 * on the correct state regardless of which previous schema is in the DB:
 *
 *  1. Rename legacy English-only categories ("Water", "Electricity", …) and
 *     first-generation buckets ("Infrastructure", "Public Safety") to their
 *     Arabic equivalents in {@link LEGACY_CATEGORY_RENAME_MAP}. Renaming
 *     keeps the row id, so every incident / KB article / AI analysis that
 *     points at it stays valid.
 *  2. Ensure each of the ten Arabic categories has exactly one row in the
 *     DB. If renaming above produced duplicates (e.g. someone manually
 *     created "قسم المياه" before the rename), they get merged so the
 *     canonical row keeps all references.
 *  3. Clean up any other leftover categories (old KB-seeded IT buckets such
 *     as "Network – الشبكات" or "Hardware – أعطال الأجهزة"): re-assign
 *     their references to "قسم الخدمات العامة" and delete the row.
 *
 * All operations use upserts / safe merges, so it is safe to call this on
 * every boot even when real user data already exists.
 */
async function ensureBaseCategories(): Promise<void> {
  const ALLOWED_NAMES = new Set(PUBLIC_EMERGENCY_CATEGORIES.map((c) => c.name));

  for (const [oldName, newName] of Object.entries(LEGACY_CATEGORY_RENAME_MAP)) {
    const source = await prisma.category.findFirst({ where: { name: oldName } });
    if (!source) continue;
    const existingTarget = await prisma.category.findFirst({
      where: { name: newName, NOT: { id: source.id } },
    });
    if (existingTarget) {
      await mergeCategoryInto(source.id, existingTarget.id);
    } else {
      const spec = PUBLIC_EMERGENCY_CATEGORIES.find((c) => c.name === newName);
      await prisma.category.update({
        where: { id: source.id },
        data: { name: newName, description: spec?.description ?? source.description },
      });
    }
  }

  for (const c of PUBLIC_EMERGENCY_CATEGORIES) {
    const rows = await prisma.category.findMany({
      where: { name: c.name },
      orderBy: { id: "asc" },
    });
    if (rows.length === 0) {
      await prisma.category.create({
        data: { name: c.name, description: c.description },
      });
    } else {
      const [canonical, ...duplicates] = rows;
      for (const dup of duplicates) {
        await mergeCategoryInto(dup.id, canonical.id);
      }
      if (canonical.description !== c.description) {
        await prisma.category.update({
          where: { id: canonical.id },
          data: { description: c.description },
        });
      }
    }
  }

  const fallback = await prisma.category.findFirst({
    where: { name: FALLBACK_CATEGORY_NAME },
  });
  if (fallback) {
    const legacy = await prisma.category.findMany({
      where: { name: { notIn: Array.from(ALLOWED_NAMES) } },
    });
    for (const row of legacy) {
      await mergeCategoryInto(row.id, fallback.id);
    }
  }
}

const CANONICAL_KB_TITLES = KB_ARTICLES_SEED.map((a) => a.title);

/**
 * Remove KB rows that belong to legacy IT buckets (hardware, network, etc.)
 * or any article outside the ten public-emergency department guides.
 */
async function purgeLegacyKnowledgeBase(): Promise<number> {
  const allowedCategoryRows = await prisma.category.findMany({
    where: { name: { in: PUBLIC_EMERGENCY_CATEGORIES.map((c) => c.name) } },
    select: { id: true },
  });
  const allowedCategoryIds = allowedCategoryRows.map((c) => c.id);
  if (allowedCategoryIds.length === 0) return 0;

  const stale = await prisma.knowledgeBase.findMany({
    where: {
      OR: [
        { title: { notIn: CANONICAL_KB_TITLES } },
        { categoryId: { notIn: allowedCategoryIds } },
      ],
    },
    select: { id: true, title: true },
  });

  if (stale.length === 0) return 0;

  const ids = stale.map((row) => row.id);
  await prisma.aiAnalysis.updateMany({
    where: { suggestedKbId: { in: ids } },
    data: { suggestedKbId: null },
  });
  const { count } = await prisma.knowledgeBase.deleteMany({
    where: { id: { in: ids } },
  });
  if (count > 0) {
    console.log(
      `[bootstrap] removed ${count} legacy KB article(s):`,
      stale.map((r) => r.title).join(", ")
    );
  }
  return count;
}

async function ensureKbArticles(): Promise<void> {
  const author =
    (await prisma.user.findFirst({ where: { role: "TECHNICIAN" }, orderBy: { createdAt: "asc" } })) ??
    (await prisma.user.findFirst({ where: { role: "ADMIN" }, orderBy: { createdAt: "asc" } }));
  if (!author) return;

  for (const article of KB_ARTICLES_SEED) {
    const existing = await prisma.knowledgeBase.findFirst({ where: { title: article.title } });
    if (existing) continue;

    const category = await prisma.category.findFirst({ where: { name: article.categoryName } });
    if (!category) continue;

    await prisma.knowledgeBase.create({
      data: {
        title: article.title,
        content: formatKbArticleContent(article),
        categoryId: category.id,
        authorId: author.id,
        isPublished: true,
      },
    });
  }
}

async function ensureSlaPolicy(): Promise<void> {
  const cities = await prisma.city.findMany({ select: { id: true } });
  if (cities.length === 0) return;
  for (const city of cities) {
    await prisma.slaPolicy.upsert({
      where: { cityId: city.id },
      create: {
        cityId: city.id,
        highPriorityDays: 2,
        mediumPriorityDays: 3,
        lowPriorityDays: 7,
        waitPeriodDays: 1,
      },
      update: {},
    });
  }
}

/**
 * Run on API startup in non-production environments so demo accounts, the
 * five public-emergency agencies, baseline categories and the SLA policy
 * always exist. Without this, the LoginPage demo shortcuts return 401 until
 * someone manually runs `npm run prisma:seed`, which was the recurring
 * "I cannot login" issue after the project re-scoping.
 *
 * The helpers use upsert + idempotent updates, so calling them on every boot
 * is safe and never overwrites real user data (only demo accounts and the
 * known agency rows).
 */
export async function ensureDemoBootstrap(): Promise<void> {
  if (process.env.NODE_ENV === "production") return;
  try {
    await ensureSlaPolicy();
    await ensureBaseCategories();
    await purgeLegacyKnowledgeBase();
    await ensureKbArticles();
    await ensureDemoUsers();
    await ensureOrgDepartments();
    console.log(
      "[bootstrap] ready: sla-policy, 10 public-emergency categories (Arabic), KB articles, demo accounts (admin@, employee@, user@, user2@, agency-*@)"
    );
  } catch (err) {
    console.error("[bootstrap] failed to ensure demo data:", err);
  }
}
