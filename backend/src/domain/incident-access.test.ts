import { describe, expect, it } from "vitest";

import {

  adminIncidentWhere,

  adminReportingWhere,

  reportingIncidentStatusFilter,

  technicianCanAccessIncident,

  technicianIncidentWhere,

} from "./incident-access.js";



describe("technician incident access", () => {

  it("lists only incidents assigned to the technician", () => {

    const where = technicianIncidentWhere("tech-uuid");

    expect(where.technicianId).toBe("tech-uuid");

    expect(where.OR).toBeUndefined();

  });



  it("admin list is not limited to unassigned only", () => {

    const where = adminIncidentWhere();

    expect(where.technicianId).toBeUndefined();

    expect(where.OR).toBeUndefined();

  });



  it("reporting filter includes cancelled and closed statuses", () => {

    const filter = reportingIncidentStatusFilter();

    expect(filter.in).toContain("CANCELLED_BY_CITIZEN");

    expect(filter.in).toContain("CLOSED");

    expect(filter.in).toContain("NEW");

  });



  it("admin reporting scope is city-bound", () => {

    const where = adminReportingWhere(3);

    expect(where.cityId).toBe(3);

    expect(where.status).toBeDefined();

  });



  it("allows access when assigned to user", () => {

    expect(technicianCanAccessIncident({ technicianId: "a" }, "a")).toBe(true);

  });



  it("denies access when unassigned", () => {

    expect(technicianCanAccessIncident({ technicianId: null }, "a")).toBe(false);

  });



  it("denies access when assigned to another technician", () => {

    expect(technicianCanAccessIncident({ technicianId: "b" }, "a")).toBe(false);

  });

});


