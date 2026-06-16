import { describe, expect, it } from "vitest";
import request from "supertest";
import { createExpressApp } from "./app.js";
import { buildDependencies } from "./bootstrap/container.js";

describe("Express app", () => {
  const app = createExpressApp(buildDependencies(null));

  it("GET /health returns ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("GET /api/incidents without auth returns 401", async () => {
    const res = await request(app).get("/api/incidents");
    expect(res.status).toBe(401);
  });

  it("GET /api/system/sla-policy without auth returns 401", async () => {
    const res = await request(app).get("/api/system/sla-policy");
    expect(res.status).toBe(401);
  });
});
