-- CreateTable
CREATE TABLE "sla_policy" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "hours_high" INTEGER NOT NULL DEFAULT 24,
    "hours_medium" INTEGER NOT NULL DEFAULT 72,
    "hours_low" INTEGER NOT NULL DEFAULT 168,
    "max_escalation_levels" INTEGER NOT NULL DEFAULT 3,
    "cooldown_hours" INTEGER NOT NULL DEFAULT 24,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sla_policy_pkey" PRIMARY KEY ("id")
);

INSERT INTO "sla_policy" ("id", "hours_high", "hours_medium", "hours_low", "max_escalation_levels", "cooldown_hours", "updated_at")
VALUES (1, 24, 72, 168, 3, 24, CURRENT_TIMESTAMP);
