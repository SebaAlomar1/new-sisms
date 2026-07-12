import { describe, expect, it } from "vitest";
import {
  averageDaysFromRows,
  canCitizenCancel,
  compareActualToSlaDays,
  durationDaysFromRow,
  resolutionAverageWhere,
  RESOLUTION_AVERAGE_STATUSES,
  similarResolutionBasis,
  similarResolutionWhere,
  slidingWindowSeries,
  SIMILAR_RESOLUTION_WINDOW,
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

  it("computes duration and averages in days", () => {
    const start = new Date("2026-01-01T00:00:00.000Z");
    const end = new Date("2026-01-03T12:00:00.000Z");
    expect(durationDaysFromRow({ startTime: start, endTime: end, createdAt: start, resolvedAt: end })).toBe(2.5);
    expect(
      averageDaysFromRows([
        { startTime: start, endTime: end, createdAt: start, resolvedAt: end },
        {
          startTime: start,
          endTime: new Date("2026-01-02T00:00:00.000Z"),
          createdAt: start,
          resolvedAt: null,
        },
      ])
    ).toBe(1.75);
  });

  it("compares actual average to official SLA without mutating policy", () => {
    expect(compareActualToSlaDays(4, 3)).toBe("worse");
    expect(compareActualToSlaDays(2, 3)).toBe("better");
    expect(compareActualToSlaDays(3, 3)).toBe("on_track");
    expect(compareActualToSlaDays(null, 3)).toBeNull();
  });

  it("prefers department then category for similarity", () => {
    expect(similarResolutionBasis({ serviceDepartmentId: 9, categoryId: 2 })).toBe("department");
    expect(similarResolutionBasis({ serviceDepartmentId: null, categoryId: 2 })).toBe("category");
    expect(similarResolutionBasis({})).toBe("priority");

    const dept = similarResolutionWhere({
      cityId: 1,
      priority: "HIGH",
      serviceDepartmentId: 4,
      categoryId: 2,
      excludeIncidentId: 99,
    });
    expect(dept.similarity).toBe("department");
    expect(dept.where).toMatchObject({
      cityId: 1,
      priority: "HIGH",
      serviceDepartmentId: 4,
      id: { not: 99 },
    });
  });

  it("builds a sliding window series (newest in, oldest out)", () => {
    expect(SIMILAR_RESOLUTION_WINDOW).toBe(5);
    const series = slidingWindowSeries([1, 2, 3, 4, 5, 10], 5);
    expect(series).toHaveLength(6);
    expect(series[0]).toEqual({ index: 0, expectedDays: 1, sampleCount: 1 });
    expect(series[4]).toEqual({ index: 4, expectedDays: 3, sampleCount: 5 });
    // after 10 enters, 1 drops: (2+3+4+5+10)/5 = 4.8
    expect(series[5]).toEqual({ index: 5, expectedDays: 4.8, sampleCount: 5 });
  });

  it("drops the oldest closure when a 6th sample enters (4,6,5,3,2 → +1 = 3.4)", () => {
    const series = slidingWindowSeries([4, 6, 5, 3, 2, 1], 5);
    expect(series[4]).toEqual({ index: 4, expectedDays: 4, sampleCount: 5 });
    // (6+5+3+2+1)/5 = 3.4 — the initial 4 drops out
    expect(series[5]).toEqual({ index: 5, expectedDays: 3.4, sampleCount: 5 });
  });
});
