import { describe, expect, it } from "vitest";
import {
  agencyEmail,
  parseAgencyLoginEmail,
  resolveAgencyEmailForCity,
  resolveAgencyLoginEmail,
} from "./agency-accounts.js";

describe("agency-accounts", () => {
  it("maps short Damascus telecom email to Aleppo variant when city is selected", () => {
    expect(resolveAgencyEmailForCity("agency-telecom@sisms.local", "ALEPPO")).toBe(
      "agency-telecom-aleppo@sisms.local"
    );
  });

  it("keeps short email for Damascus", () => {
    expect(resolveAgencyEmailForCity("agency-telecom@sisms.local", "DAMASCUS")).toBe(
      "agency-telecom@sisms.local"
    );
  });

  it("rewrites embedded city suffix when another city is selected at login", () => {
    expect(resolveAgencyEmailForCity("agency-telecom-aleppo@sisms.local", "HOMS")).toBe(
      "agency-telecom-homs@sisms.local"
    );
  });

  it("handles multi-word department slugs", () => {
    expect(resolveAgencyEmailForCity("agency-public-services@sisms.local", "ALEPPO")).toBe(
      "agency-public-services-aleppo@sisms.local"
    );
    expect(agencyEmail("PUBLIC_SERVICES", "ALEPPO")).toBe("agency-public-services-aleppo@sisms.local");
  });

  it("normalizes legacy Damascus long-form before city resolution", () => {
    expect(resolveAgencyLoginEmail("agency-water-damascus@sisms.local")).toBe("agency-water@sisms.local");
    expect(parseAgencyLoginEmail("agency-water-damascus@sisms.local")).toEqual({ deptSlug: "water" });
  });

  it("returns null for non-agency emails", () => {
    expect(parseAgencyLoginEmail("user@sisms.local")).toBeNull();
  });
});
