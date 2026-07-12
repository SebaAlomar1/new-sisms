-- AlterTable
ALTER TABLE "sla_settings" ADD COLUMN IF NOT EXISTS "test_mode_enabled" BOOLEAN NOT NULL DEFAULT false;
