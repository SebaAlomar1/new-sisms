import { describe, expect, it } from "vitest";
import { assertProductionJwtSecret } from "./env.js";

describe("env production JWT guard", () => {
  it("rejects short secrets in production", () => {
    expect(() => assertProductionJwtSecret("short", "production")).toThrow(/32/);
  });

  it("rejects placeholder secrets in production", () => {
    expect(() =>
      assertProductionJwtSecret("change-me-in-production-use-long-random-string", "production")
    ).toThrow(/placeholder/);
  });

  it("allows dev secrets", () => {
    expect(() => assertProductionJwtSecret("dev", "development")).not.toThrow();
  });
});
