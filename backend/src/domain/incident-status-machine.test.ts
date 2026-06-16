import { describe, expect, it } from "vitest";
import { canTransition } from "./incident-status-machine.js";

describe("incident status machine (public emergency flow)", () => {
  it("allows NEW → IN_PROGRESS (approver forwards to agency)", () => {
    expect(canTransition("NEW", "IN_PROGRESS")).toBe(true);
  });

  it("allows IN_PROGRESS → CLOSED (agency closes with summary)", () => {
    expect(canTransition("IN_PROGRESS", "CLOSED")).toBe(true);
  });

  it("rejects skipping approval (NEW → CLOSED)", () => {
    expect(canTransition("NEW", "CLOSED")).toBe(false);
  });

  it("rejects rolling back a closed report", () => {
    expect(canTransition("CLOSED", "IN_PROGRESS")).toBe(false);
    expect(canTransition("CLOSED", "NEW")).toBe(false);
  });

  it("keeps legacy RESOLVED → CLOSED transition for backward compatibility", () => {
    expect(canTransition("RESOLVED", "CLOSED")).toBe(true);
  });

  it("supports new extended lifecycle statuses", () => {
    expect(canTransition("IN_PROGRESS", "PENDING_ROUTING")).toBe(false);
    expect(canTransition("IN_PROGRESS", "WAITING_PARTS")).toBe(true);
    expect(canTransition("IN_EXECUTION", "COMPLETED")).toBe(true);
    expect(canTransition("UNPROCESSABLE", "CLOSED_WITHOUT_SOLUTION")).toBe(true);
  });
});
