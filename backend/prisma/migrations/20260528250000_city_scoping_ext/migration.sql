-- Extend city scoping: region, user city, incident times, per-city sla_settings.

ALTER TABLE "cities" ADD COLUMN IF NOT EXISTS "region" TEXT;

ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "city_id" INTEGER;

UPDATE "users" u
SET "city_id" = sub."city_id"
FROM (
  SELECT DISTINCT ON (i."creator_id") i."creator_id", i."city_id"
  FROM "incidents" i
  ORDER BY i."creator_id", i."created_at" DESC
) sub
WHERE u."id" = sub."creator_id" AND u."city_id" IS NULL;

CREATE INDEX IF NOT EXISTS "users_city_id_idx" ON "users"("city_id");

ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "users_city_id_fkey";
ALTER TABLE "users"
  ADD CONSTRAINT "users_city_id_fkey"
  FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "incidents" ADD COLUMN IF NOT EXISTS "start_time" TIMESTAMP(3);
ALTER TABLE "incidents" ADD COLUMN IF NOT EXISTS "end_time" TIMESTAMP(3);

UPDATE "incidents" SET "start_time" = "created_at" WHERE "start_time" IS NULL;
UPDATE "incidents"
SET "end_time" = "resolved_at"
WHERE "end_time" IS NULL AND "resolved_at" IS NOT NULL;

ALTER TABLE "incidents" ALTER COLUMN "start_time" SET NOT NULL;
ALTER TABLE "incidents" ALTER COLUMN "start_time" SET DEFAULT CURRENT_TIMESTAMP;

DO $$
BEGIN
  IF to_regclass('public.sla_policy') IS NOT NULL AND to_regclass('public.sla_settings') IS NULL THEN
    ALTER TABLE "sla_policy" RENAME TO "sla_settings";
  END IF;
END $$;

ALTER TABLE "sla_settings" ADD COLUMN IF NOT EXISTS "city_id" INTEGER;

ALTER TABLE "sla_settings" ALTER COLUMN "id" DROP DEFAULT;

CREATE SEQUENCE IF NOT EXISTS "sla_settings_id_seq";
SELECT setval(
  'sla_settings_id_seq',
  COALESCE((SELECT MAX("id") FROM "sla_settings"), 0) + 1,
  false
);
ALTER TABLE "sla_settings" ALTER COLUMN "id" SET DEFAULT nextval('sla_settings_id_seq');
ALTER SEQUENCE "sla_settings_id_seq" OWNED BY "sla_settings"."id";

UPDATE "sla_settings"
SET "city_id" = (SELECT "id" FROM "cities" ORDER BY "id" ASC LIMIT 1)
WHERE "city_id" IS NULL;

INSERT INTO "sla_settings" (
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
  SELECT * FROM "sla_settings" ORDER BY "id" ASC LIMIT 1
) sp ON true
WHERE NOT EXISTS (
  SELECT 1 FROM "sla_settings" existing WHERE existing."city_id" = c."id"
);

DELETE FROM "sla_settings" WHERE "city_id" IS NULL;

ALTER TABLE "sla_settings" ALTER COLUMN "city_id" SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "sla_settings_city_id_key" ON "sla_settings"("city_id");

ALTER TABLE "sla_settings" DROP CONSTRAINT IF EXISTS "sla_settings_city_id_fkey";
ALTER TABLE "sla_settings"
  ADD CONSTRAINT "sla_settings_city_id_fkey"
  FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE CASCADE ON UPDATE CASCADE;
