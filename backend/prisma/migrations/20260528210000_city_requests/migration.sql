-- CreateEnum
CREATE TYPE "CityRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "city_requests" (
    "id" SERIAL NOT NULL,
    "requester_id" UUID NOT NULL,
    "requested_city_name" TEXT NOT NULL,
    "status" "CityRequestStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolved_at" TIMESTAMP(3),
    "resolved_by_id" UUID,
    "created_city_id" INTEGER,

    CONSTRAINT "city_requests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "city_requests_status_created_at_idx" ON "city_requests"("status", "created_at" DESC);

-- AddForeignKey
ALTER TABLE "city_requests" ADD CONSTRAINT "city_requests_requester_id_fkey" FOREIGN KEY ("requester_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "city_requests" ADD CONSTRAINT "city_requests_resolved_by_id_fkey" FOREIGN KEY ("resolved_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "city_requests" ADD CONSTRAINT "city_requests_created_city_id_fkey" FOREIGN KEY ("created_city_id") REFERENCES "cities"("id") ON DELETE SET NULL ON UPDATE CASCADE;
