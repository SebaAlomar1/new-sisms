-- Extend notification types for new incidents and SLA approaching deadline
ALTER TYPE "NotificationType" ADD VALUE IF NOT EXISTS 'INCIDENT_CREATED';
ALTER TYPE "NotificationType" ADD VALUE IF NOT EXISTS 'SLA_WARNING';

-- Track one-time SLA warning before due date
ALTER TABLE "sla_management" ADD COLUMN IF NOT EXISTS "warning_sent_at" TIMESTAMP(3);
