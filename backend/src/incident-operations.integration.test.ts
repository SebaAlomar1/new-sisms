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

describe("Incident operations — directorates, priority, cancel, analytics", () => {
  const app = createExpressApp(buildDependencies(null));

  it("every active directorate belongs to an active city (FK integrity)", async () => {
    const orphan = await prisma.serviceDepartment.findFirst({
      where: {
        isActive: true,
        OR: [{ cityId: { lte: 0 } }, { city: { isActive: false } }],
      },
      select: { id: true, code: true, cityId: true },
    });
    expect(orphan).toBeNull();

    const cities = await prisma.city.findMany({ where: { isActive: true }, select: { id: true } });
    for (const city of cities) {
      const depts = await prisma.serviceDepartment.count({ where: { cityId: city.id, isActive: true } });
      expect(depts).toBeGreaterThan(0);
    }
  });

  it("approver cannot forward to a directorate from another city", async () => {
    const citizen = await loginAgent(app, "user@sisms.local");
    const approver = await loginAgent(app, "employee@sisms.local");
    const damascus = await prisma.city.findFirst({ where: { code: "DAMASCUS" } });
    const idlib = await prisma.city.findFirst({ where: { code: "IDLIB" } });
    expect(damascus).toBeTruthy();
    expect(idlib).toBeTruthy();

    const createRes = await citizen.post("/api/incidents").send({
      title: "Cross-city dept test",
      description: "Should reject wrong city directorate",
      location: "Damascus",
      cityId: damascus!.id,
    });
    expect(createRes.status).toBe(201);
    const incidentId = createRes.body.incident.id as number;

    const idlibDept = await prisma.serviceDepartment.findFirst({
      where: { cityId: idlib!.id, isActive: true },
    });
    expect(idlibDept).toBeTruthy();

    const badApprove = await approver.post(`/api/incidents/${incidentId}/approve`).send({
      serviceDepartmentId: idlibDept!.id,
    });
    expect(badApprove.status).toBe(400);
  });

  it("citizen can change priority while NEW; audit log records the change", async () => {
    const citizen = await loginAgent(app, "user2@sisms.local");
    const damascus = await prisma.city.findFirst({ where: { code: "DAMASCUS" } });

    const createRes = await citizen.post("/api/incidents").send({
      title: "Priority override test",
      description: "Testing citizen priority edit after AI",
      location: "Damascus zone",
      cityId: damascus!.id,
    });
    expect(createRes.status).toBe(201);
    const incidentId = createRes.body.incident.id as number;
    expect(createRes.body.incident.status).toBe("NEW");

    const patchRes = await citizen.patch(`/api/incidents/${incidentId}/priority`).send({
      priority: "HIGH",
    });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.incident.priority).toBe("HIGH");

    const detail = await citizen.get(`/api/incidents/${incidentId}`);
    const audit = (detail.body.timeline as { type: string; payload: { action: string } }[]).find(
      (row) => row.type === "AUDIT" && row.payload.action === "PRIORITY_CHANGE"
    );
    expect(audit).toBeTruthy();
  });

  it("cancelled incidents appear in dashboard status breakdown", async () => {
    const citizen = await loginAgent(app, "user@sisms.local");
    const admin = await loginAgent(app, "admin@sisms.local");
    const damascus = await prisma.city.findFirst({ where: { code: "DAMASCUS" } });

    const createRes = await citizen.post("/api/incidents").send({
      title: "Dashboard cancel visibility",
      description: "Cancelled should appear in byStatus",
      location: "Damascus",
      cityId: damascus!.id,
    });
    expect(createRes.status).toBe(201);
    const incidentId = createRes.body.incident.id as number;

    await citizen.post(`/api/incidents/${incidentId}/cancel`).send({ cancelReason: "Test cancel" });

    const dash = await admin.get("/api/system/dashboard").query({ cityId: damascus!.id });
    expect(dash.status).toBe(200);
    const cancelledRow = (dash.body.byStatus as { status: string; count: number }[]).find(
      (row) => row.status === "CANCELLED_BY_CITIZEN"
    );
    expect(cancelledRow?.count ?? 0).toBeGreaterThan(0);
  });

  it("returns department resolution averages by priority for a city", async () => {
    const admin = await loginAgent(app, "admin@sisms.local");
    const damascus = await prisma.city.findFirst({ where: { code: "DAMASCUS" } });

    const res = await admin
      .get("/api/system/dashboard/department-performance")
      .query({ cityId: damascus!.id });
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    if (res.body.length > 0) {
      const row = res.body[0];
      expect(row).toMatchObject({
        departmentId: expect.any(Number),
        code: expect.any(String),
        byPriority: {
          HIGH: { count: expect.any(Number) },
          MEDIUM: { count: expect.any(Number) },
          LOW: { count: expect.any(Number) },
        },
      });
      expect(row.departmentId).toBeGreaterThan(0);
    }
  });

  it("staff approver can read department performance for their city", async () => {
    const approver = await loginAgent(app, "employee@sisms.local");
    const damascus = await prisma.city.findFirst({ where: { code: "DAMASCUS" } });

    const res = await approver
      .get("/api/system/dashboard/department-performance")
      .query({ cityId: damascus!.id });
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("staff approver can change priority before forwarding; open incidents are excluded from averages", async () => {
    const citizen = await loginAgent(app, "user@sisms.local");
    const approver = await loginAgent(app, "employee@sisms.local");
    const damascus = await prisma.city.findFirst({ where: { code: "DAMASCUS" } });

    const createRes = await citizen.post("/api/incidents").send({
      title: "Staff priority edit test",
      description: "Open incident should not affect closed-only averages",
      location: "Damascus",
      cityId: damascus!.id,
    });
    expect(createRes.status).toBe(201);
    const incidentId = createRes.body.incident.id as number;

    const before = await approver
      .get("/api/system/dashboard/department-performance")
      .query({ cityId: damascus!.id });
    const sumCounts = (rows: { byPriority: Record<string, { count: number }> }[]) =>
      rows.reduce(
        (sum, row) =>
          sum + row.byPriority.HIGH.count + row.byPriority.MEDIUM.count + row.byPriority.LOW.count,
        0
      );
    const totalBefore = sumCounts(before.body);

    const patchRes = await approver.patch(`/api/incidents/${incidentId}/priority`).send({
      priority: "LOW",
    });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.incident.priority).toBe("LOW");

    const afterOpen = await approver
      .get("/api/system/dashboard/department-performance")
      .query({ cityId: damascus!.id });
    expect(sumCounts(afterOpen.body)).toBe(totalBefore);
  });
});
