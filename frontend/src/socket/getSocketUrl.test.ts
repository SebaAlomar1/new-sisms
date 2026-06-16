import { describe, expect, it } from "vitest";
import { getSocketUrl } from "./getSocketUrl";

describe("getSocketUrl", () => {
  it("returns empty string when window is undefined", () => {
    expect(getSocketUrl()).toBe("");
  });
});
