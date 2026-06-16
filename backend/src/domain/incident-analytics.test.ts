import { describe, expect, it } from "vitest";
import {
  canCitizenCancel,
  resolutionAverageWhere,
  RESOLUTION_AVERAGE_STATUSES,
} from "./incident-analytics.js";

describe("incident-analytics", () => {
  it("excludes cancelled from resolution average filter", () => {
    const where = resolutionAverageWhere({ cityId: 1 });
    expect(where.status).toEqual({ in: RESOLUTION_AVERAGE_STATUSES });
    expect(where.endTime).toEqual({ not: null });
    expect(RESOLUTION_AVERAGE_STATUSES).not.toContain("CANCELLED_BY_CITIZEN");
    expect(RESOLUTION_AVERAGE_STATUSES).not.toContain("NEW");
    expect(RESOLUTION_AVERAGE_STATUSES).not.toContain("IN_PROGRESS");
  });

  it("allows citizen cancel on open reports only", () => {
    expect(canCitizenCancel("NEW")).toBe(true);
    expect(canCitizenCancel("IN_PROGRESS")).toBe(true);
    expect(canCitizenCancel("CANCELLED_BY_CITIZEN")).toBe(false);
    expect(canCitizenCancel("CLOSED")).toBe(false);
  });
});
