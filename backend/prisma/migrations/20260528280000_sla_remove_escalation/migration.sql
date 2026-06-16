-- Remove escalation configuration from per-city SLA settings.

ALTER TABLE "sla_settings" DROP COLUMN IF EXISTS "max_escalation_levels";
ALTER TABLE "sla_settings" DROP COLUMN IF EXISTS "wait_period_days";
