import { describe, expect, it } from "vitest";
import { shouldDeliverNotificationToUser } from "./notification-audience.js";

describe("notification-audience", () => {
  const incident = { creatorId: "citizen-1", technicianId: "agency-1" };

  it("delivers assignment only to the assigned agency", () => {
    expect(
      shouldDeliverNotificationToUser("agency-1", "TECHNICIAN", "agency-telecom@sisms.local", {
        type: "ASSIGNED",
        incident,
      })
    ).toBe(true);
    expect(
      shouldDeliverNotificationToUser("agency-2", "TECHNICIAN", "agency-water@sisms.local", {
        type: "ASSIGNED",
        incident,
      })
    ).toBe(false);
  });

  it("routes new incident alerts to staff approvers only", () => {
    expect(
      shouldDeliverNotificationToUser("staff-1", "ADMIN", "employee@sisms.local", {
        type: "INCIDENT_CREATED",
        incident,
      })
    ).toBe(true);
    expect(
      shouldDeliverNotificationToUser("admin-1", "ADMIN", "admin@sisms.local", {
        type: "INCIDENT_CREATED",
        incident,
      })
    ).toBe(false);
  });

  it("hides approver-only alerts from citizens", () => {
    expect(
      shouldDeliverNotificationToUser("citizen-1", "EMPLOYEE", "user@sisms.local", {
        type: "INCIDENT_CREATED",
        incident,
      })
    ).toBe(false);
    expect(
      shouldDeliverNotificationToUser("citizen-1", "EMPLOYEE", "user@sisms.local", {
        type: "STATUS_CHANGED",
        incident,
      })
    ).toBe(true);
  });
});
