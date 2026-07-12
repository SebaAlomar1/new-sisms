import type { IncidentPriority } from "@prisma/client";
import { AppError } from "../errors/AppError.js";
import { SlaPolicyRepository, type SlaPolicyRecord } from "../repositories/sla-policy.repository.js";

export type SlaPolicyDto = {
  cityId: number;
  highPriorityDays: number;
  mediumPriorityDays: number;
  lowPriorityDays: number;
  testModeEnabled: boolean;
  updatedAt: string;
};

export class SlaPolicyService {
  private cache = new Map<number, { policy: SlaPolicyRecord; at: number }>();
  private readonly cacheTtlMs = 30_000;

  constructor(private readonly repo: SlaPolicyRepository) {}

  async getPolicy(cityId: number): Promise<SlaPolicyRecord> {
    const now = Date.now();
    const hit = this.cache.get(cityId);
    if (hit && now - hit.at < this.cacheTtlMs) {
      return hit.policy;
    }
    const policy = await this.repo.getOrCreate(cityId);
    this.cache.set(cityId, { policy, at: now });
    return policy;
  }

  invalidateCache(cityId?: number): void {
    if (cityId != null) {
      this.cache.delete(cityId);
      return;
    }
    this.cache.clear();
  }

  async ensureForCity(cityId: number): Promise<SlaPolicyRecord> {
    return this.getPolicy(cityId);
  }

  async getDto(cityId: number): Promise<SlaPolicyDto> {
    const p = await this.getPolicy(cityId);
    return toDto(p);
  }

  async isTestModeEnabled(cityId: number): Promise<boolean> {
    const policy = await this.getPolicy(cityId);
    return policy.testModeEnabled;
  }

  async update(
    cityId: number,
    input: Omit<SlaPolicyDto, "updatedAt" | "cityId">
  ): Promise<SlaPolicyDto> {
    if (input.highPriorityDays < 1 || input.mediumPriorityDays < 1 || input.lowPriorityDays < 1) {
      throw new AppError(400, "Resolution days must be at least 1");
    }
    const updated = await this.repo.update(cityId, {
      highPriorityDays: input.highPriorityDays,
      mediumPriorityDays: input.mediumPriorityDays,
      lowPriorityDays: input.lowPriorityDays,
      testModeEnabled: input.testModeEnabled,
    });
    this.invalidateCache(cityId);
    return toDto(updated);
  }

  async daysForPriority(cityId: number, priority: IncidentPriority): Promise<number> {
    const policy = await this.getPolicy(cityId);
    return this.repo.daysForPriority(policy, priority);
  }

  async waitPeriodDays(cityId: number): Promise<number> {
    const policy = await this.getPolicy(cityId);
    return policy.waitPeriodDays;
  }
}

function toDto(p: SlaPolicyRecord): SlaPolicyDto {
  return {
    cityId: p.cityId,
    highPriorityDays: p.highPriorityDays,
    mediumPriorityDays: p.mediumPriorityDays,
    lowPriorityDays: p.lowPriorityDays,
    testModeEnabled: p.testModeEnabled,
    updatedAt: p.updatedAt.toISOString(),
  };
}
