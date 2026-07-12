import bcrypt from "bcryptjs";
import type { City } from "@prisma/client";
import { Role } from "@prisma/client";
import { agencyEmail, deptEmailSlug } from "../domain/agency-accounts.js";
import { assertValidArabicCityName, isJunkCityRecord, resolveCityCode } from "../domain/city-names.js";
import { ORG_DEPARTMENTS_SEED } from "../domain/org-departments.js";
import { AppError } from "../errors/AppError.js";
import { prisma } from "../lib/prisma.js";
import type { CityRepository } from "../repositories/city.repository.js";
import type { CityRequestRepository } from "../repositories/city-request.repository.js";
import type { UserRepository } from "../repositories/user.repository.js";
import type { SlaPolicyService } from "./sla-policy.service.js";
import type { IRealTimeEmitter } from "./realtime/IRealTimeEmitter.js";

/** Create agency accounts + service departments for one city. */
export async function ensureDepartmentsForCity(city: Pick<City, "id" | "code" | "nameAr">): Promise<void> {
  const passwordHash = await bcrypt.hash("Password123!", 10);

  for (const dept of ORG_DEPARTMENTS_SEED) {
    const canonicalEmail = agencyEmail(dept.code, city.code);
    const longEmail = `agency-${deptEmailSlug(dept.code)}-${city.code.toLowerCase()}@sisms.local`;

    if (canonicalEmail !== longEmail) {
      const legacyRow = await prisma.user.findUnique({ where: { email: longEmail } });
      if (legacyRow) {
        const conflict = await prisma.user.findUnique({ where: { email: canonicalEmail } });
        if (!conflict) {
          await prisma.user.update({
            where: { id: legacyRow.id },
            data: { email: canonicalEmail },
          });
        }
      }
    }

    const agencyUser = await prisma.user.upsert({
      where: { email: canonicalEmail },
      create: {
        fullName: `${dept.nameAr} — ${city.nameAr}`,
        email: canonicalEmail,
        passwordHash,
        role: Role.TECHNICIAN,
        department: dept.technician.department,
        cityId: city.id,
      },
      update: {
        fullName: `${dept.nameAr} — ${city.nameAr}`,
        passwordHash,
        role: Role.TECHNICIAN,
        department: dept.technician.department,
        cityId: city.id,
      },
    });
    await prisma.serviceDepartment.upsert({
      where: { cityId_code: { cityId: city.id, code: dept.code } },
      create: {
        code: dept.code,
        nameAr: dept.nameAr,
        nameEn: dept.nameEn,
        sortOrder: dept.sortOrder,
        isActive: true,
        cityId: city.id,
        defaultTechnicianId: agencyUser.id,
      },
      update: {
        nameAr: dept.nameAr,
        nameEn: dept.nameEn,
        sortOrder: dept.sortOrder,
        isActive: true,
        defaultTechnicianId: agencyUser.id,
      },
    });
  }
}

export type CityRequestDto = {
  id: number;
  requestedCityName: string;
  createdAt: string;
  requester: { id: string; fullName: string; email: string };
};

export type MissingCityReportResult =
  | CityRequestDto
  | { resolvedCityId: number; requestedCityName: string };

function toCityRequestDto(row: {
  id: number;
  requestedCityName: string;
  createdAt: Date;
  requester: { id: string; fullName: string; email: string };
}): CityRequestDto {
  return {
    id: row.id,
    requestedCityName: row.requestedCityName,
    createdAt: row.createdAt.toISOString(),
    requester: row.requester,
  };
}

export type MyCityRequestStatusDto = {
  status: "none" | "pending" | "approved" | "rejected";
  requestId?: number;
  requestedCityName?: string;
  createdCityId?: number;
  createdAt?: string;
};

export class CityService {
  constructor(
    private readonly cities: CityRepository,
    private readonly cityRequests: CityRequestRepository,
    private readonly users: UserRepository,
    private readonly realtime: IRealTimeEmitter,
    private readonly slaPolicy: SlaPolicyService
  ) {}

  async hasPendingCityRequest(userId: string): Promise<boolean> {
    const row = await this.cityRequests.findPendingByRequesterId(userId);
    return row != null;
  }

  async getMyCityRequestStatus(userId: string, role: Role): Promise<MyCityRequestStatusDto> {
    if (role === "ADMIN") {
      return { status: "none" };
    }
    const latest = await this.cityRequests.findLatestByRequesterId(userId);
    if (!latest) {
      return { status: "none" };
    }
    if (latest.status === "PENDING") {
      return {
        status: "pending",
        requestId: latest.id,
        requestedCityName: latest.requestedCityName,
        createdAt: latest.createdAt.toISOString(),
      };
    }
    if (latest.status === "APPROVED") {
      return {
        status: "approved",
        requestId: latest.id,
        requestedCityName: latest.requestedCityName,
        createdCityId: latest.createdCityId ?? undefined,
        createdAt: latest.createdAt.toISOString(),
      };
    }
    return {
      status: "rejected",
      requestId: latest.id,
      requestedCityName: latest.requestedCityName,
      createdAt: latest.createdAt.toISOString(),
    };
  }

  async listActive() {
    return this.cities.listActive();
  }

  async listPendingCityRequests(): Promise<CityRequestDto[]> {
    const rows = await this.cityRequests.listPending();
    return rows.map(toCityRequestDto);
  }

  async reportMissingCity(userId: string, requestedCityName: string): Promise<MissingCityReportResult> {
    const user = await this.users.findById(userId);
    if (!user) {
      throw new AppError(404, "User not found");
    }
    const name = requestedCityName.trim();
    if (!name) {
      throw new AppError(400, "Requested city name is required");
    }
    try {
      assertValidArabicCityName(name);
    } catch {
      throw new AppError(400, "Requested city name must be in Arabic");
    }

    const matchedCity = await this.cities.findActiveByRequestedName(name);
    if (matchedCity) {
      await this.users.setCityIdIfUnset(userId, matchedCity.id);
      return { resolvedCityId: matchedCity.id, requestedCityName: name };
    }

    const existing = await this.cityRequests.findPendingByRequesterId(userId);
    if (existing) {
      const dto = toCityRequestDto({
        ...existing,
        requester: { id: user.id, fullName: user.fullName, email: user.email },
      });
      return dto;
    }

    const row = await this.cityRequests.create(userId, name);
    const dto = toCityRequestDto(row);
    const adminIds = await this.users.listSystemAdminIds();
    const payload = { cityRequest: dto, sound: true };
    for (const adminId of adminIds) {
      this.realtime.emitToUser(adminId, "city-request:new", payload);
    }
    return dto;
  }

  async approveCityRequest(requestId: number, adminId: string) {
    const pending = await this.cityRequests.findPendingById(requestId);
    if (!pending) {
      throw new AppError(404, "City request not found");
    }

    const city = await this.createCity({ name: pending.requestedCityName });
    await this.cityRequests.markApproved(requestId, adminId, city.id);

    this.realtime.emitToUser(pending.requesterId, "city-request:approved", {
      requestId,
      cityId: city.id,
      requestedCityName: pending.requestedCityName,
    });

    const adminIds = await this.users.listSystemAdminIds();
    for (const id of adminIds) {
      this.realtime.emitToUser(id, "city-request:resolved", { requestId, action: "approved", cityId: city.id });
      this.realtime.emitToUser(id, "cities:updated", { cityId: city.id });
    }

    return city;
  }

  async rejectCityRequest(requestId: number, adminId: string): Promise<void> {
    const pending = await this.cityRequests.findPendingById(requestId);
    if (!pending) {
      throw new AppError(404, "City request not found");
    }
    await this.cityRequests.markRejected(requestId, adminId);

    this.realtime.emitToUser(pending.requesterId, "city-request:rejected", {
      requestId,
      requestedCityName: pending.requestedCityName,
    });

    const adminIds = await this.users.listSystemAdminIds();
    for (const id of adminIds) {
      this.realtime.emitToUser(id, "city-request:resolved", { requestId, action: "rejected" });
    }
  }

  async createCity(input: { nameAr?: string; nameEn?: string; code?: string; name?: string }) {
    const rawAr = (input.nameAr ?? input.name ?? "").trim();
    let nameAr: string;
    try {
      nameAr = assertValidArabicCityName(rawAr);
    } catch {
      throw new AppError(400, "City Arabic name is required and must use Arabic letters only");
    }

    const nameEn = (input.nameEn ?? input.name ?? nameAr).trim();
    if (!nameEn) {
      throw new AppError(400, "City English name is required");
    }
    if (isJunkCityRecord({ code: input.code ?? "", nameAr, nameEn })) {
      throw new AppError(400, "City name is not allowed");
    }

    const code = resolveCityCode(nameAr, nameEn, input.code);

    const existingCode = await this.cities.findByCode(code);
    if (existingCode) {
      throw new AppError(409, "A city with this code already exists");
    }

    const duplicateName = await this.cities.findActiveByRequestedName(nameAr);
    if (duplicateName) {
      throw new AppError(409, "A city with this name already exists");
    }

    const sortOrder = (await this.cities.maxSortOrder()) + 1;
    const city = await this.cities.create({ code, nameAr, nameEn, sortOrder });
    await ensureDepartmentsForCity(city);
    await this.slaPolicy.ensureForCity(city.id);
    return city;
  }
}
