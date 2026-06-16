import { createHash, randomBytes } from "node:crypto";
import type { AuthTokenType } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

export function hashAuthToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

export function generateAuthTokenRaw(): string {
  return randomBytes(32).toString("hex");
}

export class AuthTokenRepository {
  async create(input: {
    userId: string;
    type: AuthTokenType;
    tokenHash: string;
    expiresAt: Date;
  }) {
    await prisma.authToken.deleteMany({
      where: { userId: input.userId, type: input.type, usedAt: null },
    });
    return prisma.authToken.create({ data: input });
  }

  async findValid(type: AuthTokenType, tokenHash: string) {
    return prisma.authToken.findFirst({
      where: {
        type,
        tokenHash,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
      include: { user: true },
    });
  }

  async markUsed(id: string) {
    return prisma.authToken.update({
      where: { id },
      data: { usedAt: new Date() },
    });
  }
}
