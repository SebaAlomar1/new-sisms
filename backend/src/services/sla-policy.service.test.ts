import { describe, expect, it } from "vitest";
import { SlaPolicyRepository } from "../repositories/sla-policy.repository.js";

describe("SlaPolicyRepository", () => {
  it("maps priority to days from policy record", () => {
    const repo = new SlaPolicyRepository();
    const policy = {
      id: 1,
      cityId: 3,
      highPriorityDays: 2,
      mediumPriorityDays: 3,
      lowPriorityDays: 7,
      waitPeriodDays: 1,
      testModeEnabled: false,
      updatedAt: new Date(),
    };
    expect(repo.daysForPriority(policy, "HIGH")).toBe(2);
    expect(repo.daysForPriority(policy, "MEDIUM")).toBe(3);
    expect(repo.daysForPriority(policy, "LOW")).toBe(7);
  });
});
