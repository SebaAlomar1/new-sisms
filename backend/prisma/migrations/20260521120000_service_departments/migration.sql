-- CreateTable
CREATE TABLE "service_departments" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "name_ar" TEXT NOT NULL,
    "name_en" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "default_technician_id" UUID,

    CONSTRAINT "service_departments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "service_departments_code_key" ON "service_departments"("code");

-- CreateIndex
CREATE UNIQUE INDEX "service_departments_default_technician_id_key" ON "service_departments"("default_technician_id");

-- AlterTable
ALTER TABLE "incidents" ADD COLUMN "service_department_id" INTEGER,
ADD COLUMN "resolution_summary" TEXT;

-- CreateIndex
CREATE INDEX "incidents_service_department_id_idx" ON "incidents"("service_department_id");

-- AddForeignKey
ALTER TABLE "service_departments" ADD CONSTRAINT "service_departments_default_technician_id_fkey" FOREIGN KEY ("default_technician_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "incidents" ADD CONSTRAINT "incidents_service_department_id_fkey" FOREIGN KEY ("service_department_id") REFERENCES "service_departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
