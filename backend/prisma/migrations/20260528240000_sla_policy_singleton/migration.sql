-- Revert per-city SLA policies to org-wide singleton (id = 1).

DELETE FROM "sla_policy" a
USING "sla_policy" b
WHERE a."id" > b."id";

UPDATE "sla_policy" SET "id" = 1;

ALTER TABLE "sla_policy" DROP CONSTRAINT IF EXISTS "sla_policy_city_id_fkey";
DROP INDEX IF EXISTS "sla_policy_city_id_key";
ALTER TABLE "sla_policy" DROP COLUMN IF EXISTS "city_id";

ALTER TABLE "sla_policy" ALTER COLUMN "id" SET DEFAULT 1;

INSERT INTO "sla_policy" (
  "id",
  "hours_high",
  "hours_medium",
  "hours_low",
  "max_escalation_levels",
  "cooldown_hours",
  "updated_at"
)
SELECT 1, 24, 72, 168, 3, 24, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM "sla_policy" WHERE "id" = 1);
