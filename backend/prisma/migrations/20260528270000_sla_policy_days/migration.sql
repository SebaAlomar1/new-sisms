-- SLA policy: resolution targets and wait period stored in days.

ALTER TABLE "sla_settings" ADD COLUMN IF NOT EXISTS "high_priority_days" INTEGER;
ALTER TABLE "sla_settings" ADD COLUMN IF NOT EXISTS "medium_priority_days" INTEGER;
ALTER TABLE "sla_settings" ADD COLUMN IF NOT EXISTS "low_priority_days" INTEGER;
ALTER TABLE "sla_settings" ADD COLUMN IF NOT EXISTS "wait_period_days" INTEGER;

UPDATE "sla_settings"
SET
  "high_priority_days" = GREATEST(1, CEIL(COALESCE("hours_high", 24)::numeric / 24)),
  "medium_priority_days" = GREATEST(1, CEIL(COALESCE("hours_medium", 72)::numeric / 24)),
  "low_priority_days" = GREATEST(1, CEIL(COALESCE("hours_low", 168)::numeric / 24)),
  "wait_period_days" = GREATEST(1, CEIL(COALESCE("cooldown_hours", 24)::numeric / 24))
WHERE "high_priority_days" IS NULL;

ALTER TABLE "sla_settings" ALTER COLUMN "high_priority_days" SET NOT NULL;
ALTER TABLE "sla_settings" ALTER COLUMN "high_priority_days" SET DEFAULT 2;
ALTER TABLE "sla_settings" ALTER COLUMN "medium_priority_days" SET NOT NULL;
ALTER TABLE "sla_settings" ALTER COLUMN "medium_priority_days" SET DEFAULT 3;
ALTER TABLE "sla_settings" ALTER COLUMN "low_priority_days" SET NOT NULL;
ALTER TABLE "sla_settings" ALTER COLUMN "low_priority_days" SET DEFAULT 7;
ALTER TABLE "sla_settings" ALTER COLUMN "wait_period_days" SET NOT NULL;
ALTER TABLE "sla_settings" ALTER COLUMN "wait_period_days" SET DEFAULT 1;

ALTER TABLE "sla_settings" DROP COLUMN IF EXISTS "hours_high";
ALTER TABLE "sla_settings" DROP COLUMN IF EXISTS "hours_medium";
ALTER TABLE "sla_settings" DROP COLUMN IF EXISTS "hours_low";
ALTER TABLE "sla_settings" DROP COLUMN IF EXISTS "cooldown_hours";
