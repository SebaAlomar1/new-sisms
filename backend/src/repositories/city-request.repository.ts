import type { CityRequestStatus } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

export type CityRequestRow = {
  id: number;
  requestedCityName: string;
  status: CityRequestStatus;
  createdAt: Date;
  requester: { id: string; fullName: string; email: string };
};

export class CityRequestRepository {
  async create(requesterId: string, requestedCityName: string) {
    return prisma.cityRequest.create({
      data: { requesterId, requestedCityName },
      include: {
        requester: { select: { id: true, fullName: true, email: true } },
      },
    });
  }

  async listPending(): Promise<CityRequestRow[]> {
    return prisma.cityRequest.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "desc" },
      include: {
        requester: { select: { id: true, fullName: true, email: true } },
      },
    });
  }

  async findPendingById(id: number) {
    return prisma.cityRequest.findFirst({
      where: { id, status: "PENDING" },
      include: {
        requester: { select: { id: true, fullName: true, email: true } },
      },
    });
  }

  async findPendingByRequesterId(requesterId: string) {
    return prisma.cityRequest.findFirst({
      where: { requesterId, status: "PENDING" },
      orderBy: { createdAt: "desc" },
    });
  }

  async findLatestByRequesterId(requesterId: string) {
    return prisma.cityRequest.findFirst({
      where: { requesterId },
      orderBy: { createdAt: "desc" },
    });
  }

  async markApproved(id: number, adminId: string, createdCityId: number) {
    return prisma.cityRequest.update({
      where: { id },
      data: {
        status: "APPROVED",
        resolvedAt: new Date(),
        resolvedById: adminId,
        createdCityId,
      },
    });
  }

  async markRejected(id: number, adminId: string) {
    return prisma.cityRequest.update({
      where: { id },
      data: {
        status: "REJECTED",
        resolvedAt: new Date(),
        resolvedById: adminId,
      },
    });
  }
}
