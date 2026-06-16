-- Restore wait_period_days for internal escalation timing (not exposed in SLA settings UI).

ALTER TABLE "sla_settings" ADD COLUMN IF NOT EXISTS "wait_period_days" INTEGER;

UPDATE "sla_settings"
SET "wait_period_days" = 1
WHERE "wait_period_days" IS NULL;

ALTER TABLE "sla_settings" ALTER COLUMN "wait_period_days" SET NOT NULL;
ALTER TABLE "sla_settings" ALTER COLUMN "wait_period_days" SET DEFAULT 1;
