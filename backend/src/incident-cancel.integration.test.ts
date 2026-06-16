import { describe, expect, it } from "vitest";
import request from "supertest";
import type { Agent } from "supertest";
import { createExpressApp } from "./app.js";
import { buildDependencies } from "./bootstrap/container.js";
import { prisma } from "./lib/prisma.js";

async function loginAgent(
  app: ReturnType<typeof createExpressApp>,
  email: string
): Promise<Agent> {
  const agent = request.agent(app);
  const res = await agent.post("/api/auth/login").send({ email, password: "Password123!" });
  expect(res.status).toBe(200);
  return agent;
}

describe("Incident cancel and SLA stats", () => {
  const app = createExpressApp(buildDependencies(null));

  it("citizen can cancel a report; cancelled incidents are excluded from SLA averages", async () => {
    const citizen = await loginAgent(app, "user@sisms.local");
    const admin = await loginAgent(app, "admin@sisms.local");
    const damascus = await prisma.city.findFirst({ where: { code: "DAMASCUS" } });
    expect(damascus).toBeTruthy();

    const createRes = await citizen.post("/api/incidents").send({
      title: "Cancel stats test",
      description: "Testing cancellation and averages exclusion",
      location: "Damascus test zone",
      cityId: damascus!.id,
    });
    expect(createRes.status).toBe(201);
    const incidentId = createRes.body.incident.id as number;

    const statsBefore = await admin
      .get("/api/system/sla-stats")
      .query({ cityId: damascus!.id });
    expect(statsBefore.status).toBe(200);
    const countBefore = statsBefore.body.resolutionCount as number;

    const cancelRes = await citizen.post(`/api/incidents/${incidentId}/cancel`).send({
      cancelReason: "No longer needed",
    });
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.incident.status).toBe("CANCELLED_BY_CITIZEN");
    expect(cancelRes.body.incident.cancelReason).toBe("No longer needed");
    expect(cancelRes.body.incident.cancelledAt).toBeTruthy();
    expect(cancelRes.body.incident.endTime).toBeFalsy();

    const statsAfter = await admin
      .get("/api/system/sla-stats")
      .query({ cityId: damascus!.id });
    expect(statsAfter.status).toBe(200);
    expect(statsAfter.body.resolutionCount).toBe(countBefore);

    const slaPolicy = await admin
      .get("/api/system/sla-policy")
      .query({ cityId: damascus!.id });
    expect(slaPolicy.status).toBe(200);
    expect(slaPolicy.body.cityId).toBe(damascus!.id);
    expect(slaPolicy.body.highPriorityDays).toBeGreaterThan(0);
  });
});
