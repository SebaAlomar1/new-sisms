import { describe, expect, it } from "vitest";
import { INCIDENT_STATUS_FILTER_OPTIONS } from "./incidentStatusFilters";

describe("INCIDENT_STATUS_FILTER_OPTIONS", () => {
  it("includes all 16 incident statuses", () => {
    expect(INCIDENT_STATUS_FILTER_OPTIONS).toHaveLength(16);
    const values = INCIDENT_STATUS_FILTER_OPTIONS.map((o) => o.value);
    expect(new Set(values).size).toBe(16);
  });

  it("has i18n keys for every option", () => {
    for (const opt of INCIDENT_STATUS_FILTER_OPTIONS) {
      expect(opt.key).toMatch(/^incidents\.status/);
    }
  });
});
