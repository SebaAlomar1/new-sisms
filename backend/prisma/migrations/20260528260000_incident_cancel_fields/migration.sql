-- Cancellation metadata on incidents.

ALTER TABLE "incidents" ADD COLUMN IF NOT EXISTS "cancelled_at" TIMESTAMP(3);
ALTER TABLE "incidents" ADD COLUMN IF NOT EXISTS "cancel_reason" TEXT;

UPDATE "incidents"
SET
  "cancelled_at" = COALESCE("cancelled_at", "updated_at"),
  "cancel_reason" = COALESCE("cancel_reason", 'Cancelled by reporter')
WHERE "status" = 'CANCELLED_BY_CITIZEN' AND "cancelled_at" IS NULL;

UPDATE "incidents"
SET "end_time" = NULL
WHERE "status" = 'CANCELLED_BY_CITIZEN';
