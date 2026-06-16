-- Create cities table and link directorates + incidents to a governorate/city.

CREATE TABLE "cities" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "name_ar" TEXT NOT NULL,
    "name_en" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "cities_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "cities_code_key" ON "cities"("code");

INSERT INTO "cities" ("code", "name_ar", "name_en", "sort_order", "is_active") VALUES
  ('ALEPPO', 'حلب', 'Aleppo', 1, true),
  ('DAMASCUS', 'دمشق', 'Damascus', 2, true),
  ('IDLIB', 'إدلب', 'Idlib', 3, true);

ALTER TABLE "service_departments" ADD COLUMN "city_id" INTEGER;

UPDATE "service_departments"
SET "city_id" = (SELECT "id" FROM "cities" WHERE "code" = 'DAMASCUS' LIMIT 1)
WHERE "city_id" IS NULL;

ALTER TABLE "service_departments" ALTER COLUMN "city_id" SET NOT NULL;

ALTER TABLE "incidents" ADD COLUMN "city_id" INTEGER;

UPDATE "incidents"
SET "city_id" = (SELECT "id" FROM "cities" WHERE "code" = 'DAMASCUS' LIMIT 1)
WHERE "city_id" IS NULL;

ALTER TABLE "incidents" ALTER COLUMN "city_id" SET NOT NULL;

DROP INDEX IF EXISTS "service_departments_code_key";

CREATE UNIQUE INDEX "service_departments_city_id_code_key" ON "service_departments"("city_id", "code");
CREATE INDEX "service_departments_city_id_idx" ON "service_departments"("city_id");
CREATE INDEX "incidents_city_id_idx" ON "incidents"("city_id");

ALTER TABLE "service_departments" ADD CONSTRAINT "service_departments_city_id_fkey"
  FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "incidents" ADD CONSTRAINT "incidents_city_id_fkey"
  FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
