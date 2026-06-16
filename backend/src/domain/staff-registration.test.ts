import { describe, expect, it, beforeEach, afterEach } from "vitest";
import {
  isAllowedEmployeeNumber,
  isOfficialStaffEmail,
  verifyStaffRegistration,
} from "./staff-registration.js";

describe("staff-registration", () => {
  const prevDomains = process.env.STAFF_REGISTRATION_EMAIL_DOMAINS;
  const prevNumbers = process.env.STAFF_REGISTRATION_EMPLOYEE_NUMBERS;

  beforeEach(() => {
    process.env.STAFF_REGISTRATION_EMAIL_DOMAINS = "sisms.local,gov.sy";
    process.env.STAFF_REGISTRATION_EMPLOYEE_NUMBERS = "EMP-1001,STAFF-2024";
  });

  afterEach(() => {
    process.env.STAFF_REGISTRATION_EMAIL_DOMAINS = prevDomains;
    process.env.STAFF_REGISTRATION_EMPLOYEE_NUMBERS = prevNumbers;
  });

  it("accepts official email domains", () => {
    expect(isOfficialStaffEmail("ahmad@sisms.local")).toBe(true);
    expect(isOfficialStaffEmail("x@mail.gov.sy")).toBe(true);
    expect(isOfficialStaffEmail("citizen@gmail.com")).toBe(false);
  });

  it("accepts allowlisted employee numbers", () => {
    expect(isAllowedEmployeeNumber("emp-1001")).toBe(true);
    expect(isAllowedEmployeeNumber("UNKNOWN-99")).toBe(false);
  });

  it("verifyStaffRegistration passes with official email", () => {
    expect(
      verifyStaffRegistration({
        email: "staff@sisms.local",
        employeeNumber: "ANY-1",
      })
    ).toEqual({ ok: true });
  });

  it("verifyStaffRegistration passes with allowlisted number and personal email", () => {
    expect(
      verifyStaffRegistration({
        email: "ahmad@gmail.com",
        employeeNumber: "STAFF-2024",
      })
    ).toEqual({ ok: true });
  });

  it("verifyStaffRegistration rejects citizen without eligibility", () => {
    expect(
      verifyStaffRegistration({
        email: "citizen@gmail.com",
        employeeNumber: "12345",
      })
    ).toEqual({ ok: false, reason: "not_eligible" });
  });
});
