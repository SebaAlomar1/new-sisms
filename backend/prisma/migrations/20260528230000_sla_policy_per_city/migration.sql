-- Per-city SLA policies (one row per city).

ALTER TABLE "sla_policy" ADD COLUMN IF NOT EXISTS "city_id" INTEGER;

INSERT INTO "sla_policy" (
  "hours_high",
  "hours_medium",
  "hours_low",
  "max_escalation_levels",
  "cooldown_hours",
  "updated_at",
  "city_id"
)
SELECT
  COALESCE(sp."hours_high", 24),
  COALESCE(sp."hours_medium", 72),
  COALESCE(sp."hours_low", 168),
  COALESCE(sp."max_escalation_levels", 3),
  COALESCE(sp."cooldown_hours", 24),
  CURRENT_TIMESTAMP,
  c."id"
FROM "cities" c
LEFT JOIN LATERAL (
  SELECT * FROM "sla_policy" ORDER BY "id" ASC LIMIT 1
) sp ON true
WHERE NOT EXISTS (
  SELECT 1 FROM "sla_policy" existing WHERE existing."city_id" = c."id"
);

DELETE FROM "sla_policy" WHERE "city_id" IS NULL;

ALTER TABLE "sla_policy" ALTER COLUMN "city_id" SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "sla_policy_city_id_key" ON "sla_policy"("city_id");

ALTER TABLE "sla_policy"
  ADD CONSTRAINT "sla_policy_city_id_fkey"
  FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "sla_policy" ALTER COLUMN "id" DROP DEFAULT;
