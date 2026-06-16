import { describe, expect, it } from "vitest";
import {
  homePathForRole,
  homePathForUser,
  resolvePostLoginPath,
  STAFF_APPROVER_EMAIL,
  userCanAccessPath,
} from "./authPaths";

describe("authPaths", () => {
  it("maps citizen to /user", () => {
    expect(homePathForRole("EMPLOYEE")).toBe("/user");
    expect(homePathForUser({ role: "EMPLOYEE", email: "user@sisms.local" })).toBe("/user");
  });

  it("maps staff approver email to /employee", () => {
    expect(homePathForUser({ role: "ADMIN", email: STAFF_APPROVER_EMAIL })).toBe("/employee");
  });

  it("maps other ADMIN staff to /employee", () => {
    expect(homePathForUser({ role: "ADMIN", email: "new.staff@sisms.local" })).toBe("/employee");
  });

  it("maps system admin to /admin", () => {
    expect(homePathForUser({ role: "ADMIN", email: "admin@sisms.local" })).toBe("/admin");
  });

  it("maps technician to /tech", () => {
    expect(homePathForUser({ role: "TECHNICIAN", email: "tech@sisms.local" })).toBe("/tech");
    expect(homePathForUser({ role: "TECHNICIAN", email: "agency-water@sisms.local" })).toBe("/tech");
  });

  it("userCanAccessPath enforces zones", () => {
    const citizen = { role: "EMPLOYEE" as const, email: "user@sisms.local" };
    expect(userCanAccessPath(citizen, "/user/report")).toBe(true);
    expect(userCanAccessPath(citizen, "/employee")).toBe(true); // legacy path → normalized to /user
    expect(userCanAccessPath(citizen, "/admin")).toBe(false);

    const staff = { role: "ADMIN" as const, email: STAFF_APPROVER_EMAIL };
    expect(userCanAccessPath(staff, "/employee/incidents")).toBe(true);
    expect(userCanAccessPath(staff, "/admin")).toBe(false);

    const newStaff = { role: "ADMIN" as const, email: "new.staff@sisms.local" };
    expect(userCanAccessPath(newStaff, "/employee/incidents")).toBe(true);
    expect(userCanAccessPath(newStaff, "/admin")).toBe(false);

    const admin = { role: "ADMIN" as const, email: "admin@sisms.local" };
    expect(userCanAccessPath(admin, "/admin/users")).toBe(true);
    expect(userCanAccessPath(admin, "/employee")).toBe(false);
  });

  it("resolvePostLoginPath ignores cross-role from and legacy /employee for citizens", () => {
    const citizen = { role: "EMPLOYEE" as const, email: "user@sisms.local" };
    expect(resolvePostLoginPath(citizen, "/admin/incidents")).toBe("/user");
    expect(resolvePostLoginPath(citizen, "/employee/report")).toBe("/user/report");
  });
});
