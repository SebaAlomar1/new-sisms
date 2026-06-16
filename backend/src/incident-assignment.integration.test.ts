import { describe, expect, it } from "vitest";
import request from "supertest";

import { createExpressApp } from "./app.js";
import { buildDependencies } from "./bootstrap/container.js";
import { prisma } from "./lib/prisma.js";

import { AUTH_COOKIE_NAME } from "./auth/auth-token.js";

async function login(app: ReturnType<typeof createExpressApp>, email: string): Promise<string> {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email, password: "Password123!" });
  expect(res.status).toBe(200);
  const setCookie = res.headers["set-cookie"];
  const cookies = Array.isArray(setCookie) ? setCookie : setCookie ? [setCookie] : [];
  const authCookie = cookies.find((row) => row.startsWith(`${AUTH_COOKIE_NAME}=`));
  expect(authCookie).toBeTruthy();
  const token = authCookie!.slice(`${AUTH_COOKIE_NAME}=`.length).split(";")[0]!;
  return decodeURIComponent(token);
}

describe("Public-emergency workflow: pending → approved → closed", () => {
  const app = createExpressApp(buildDependencies(null));

  it("citizen submits, approver forwards, agency closes; row hidden from active admin queue after close", async () => {
    const citizen = await prisma.user.findUnique({ where: { email: "user@sisms.local" } });
    const approver = await prisma.user.findUnique({ where: { email: "employee@sisms.local" } });
    const damascus = await prisma.city.findFirst({ where: { code: "DAMASCUS" } });
    const electricityDept = await prisma.serviceDepartment.findFirst({
      where: { code: "ELECTRICITY", cityId: damascus!.id },
    });
    const agency = await prisma.user.findUnique({ where: { email: "agency-electricity@sisms.local" } });
    const category = await prisma.category.findFirst();

    expect(citizen).toBeTruthy();
    expect(approver).toBeTruthy();
    expect(electricityDept?.defaultTechnicianId).toBeTruthy();
    expect(agency).toBeTruthy();
    expect(category).toBeTruthy();

    const citizenToken = await login(app, "user@sisms.local");
    const approverToken = await login(app, "employee@sisms.local");
    const agencyToken = await login(app, "agency-electricity@sisms.local");

    // 1. Citizen creates → PENDING (NEW), no technician AND no department yet.
    //    Citizens no longer choose a department; the approver picks it later.
    const createRes = await request(app)
      .post("/api/incidents")
      .set("Authorization", `Bearer ${citizenToken}`)
      .send({
        title: `Power outage test ${Date.now()}`,
        description: "Power has been out in the neighbourhood for over an hour.",
        location: "District 7",
        cityId: damascus!.id,
      });
    expect(createRes.status).toBe(201);
    const incidentId = createRes.body.incident.id as number;
    expect(createRes.body.incident.status).toBe("NEW");
    expect(createRes.body.incident.technicianId).toBeNull();
    expect(createRes.body.incident.serviceDepartmentId).toBeNull();

    // 2. Citizen can see their own pending report.
    const citizenList = await request(app)
      .get("/api/incidents")
      .set("Authorization", `Bearer ${citizenToken}`);
    expect(citizenList.status).toBe(200);
    expect((citizenList.body as { id: number }[]).map((r) => r.id)).toContain(incidentId);

    // 3. Approve without picking a department → 400 (department now required).
    const noDeptApprove = await request(app)
      .post(`/api/incidents/${incidentId}/approve`)
      .set("Authorization", `Bearer ${approverToken}`)
      .send({});
    expect(noDeptApprove.status).toBe(400);

    // 4. Approver picks the electricity department → IN_PROGRESS, agency assigned.
    const approveRes = await request(app)
      .post(`/api/incidents/${incidentId}/approve`)
      .set("Authorization", `Bearer ${approverToken}`)
      .send({ serviceDepartmentId: electricityDept!.id });
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.status).toBe("IN_PROGRESS");
    expect(approveRes.body.technicianId).toBe(agency!.id);
    expect(approveRes.body.serviceDepartmentId).toBe(electricityDept!.id);

    // Agency queue is scoped by assignment, not the dashboard city filter.
    const wrongCity = await prisma.city.findFirst({
      where: { code: { not: "DAMASCUS" }, isActive: true },
    });
    const agencyRecent = await request(app)
      .get("/api/incidents/recent")
      .query(wrongCity ? { limit: 50, cityId: wrongCity.id } : { limit: 50 })
      .set("Authorization", `Bearer ${agencyToken}`);
    expect(agencyRecent.status).toBe(200);
    expect((agencyRecent.body as { id: number }[]).map((r) => r.id)).toContain(incidentId);

    // 5. Agency closes the report with a resolution summary.
    const closeRes = await request(app)
      .patch(`/api/incidents/${incidentId}/status`)
      .set("Authorization", `Bearer ${agencyToken}`)
      .send({
        status: "CLOSED",
        resolutionSummary: "تم إصلاح خط النقل واستعادة التيار للحي.",
      });
    expect(closeRes.status).toBe(200);
    expect(closeRes.body.status).toBe("CLOSED");
    expect(closeRes.body.resolvedAt).toBeTruthy();

    // 6. Closed report disappears from the approver's active queue …
    const approverListAfter = await request(app)
      .get("/api/incidents")
      .set("Authorization", `Bearer ${approverToken}`);
    expect(approverListAfter.status).toBe(200);
    expect((approverListAfter.body as { id: number }[]).find((r) => r.id === incidentId)).toBeUndefined();

    // 7. … but the citizen can still find it via paginated list with status=CLOSED.
    const closedRes = await request(app)
      .get("/api/incidents")
      .query({ page: 1, pageSize: 50, status: "CLOSED" })
      .set("Authorization", `Bearer ${citizenToken}`);
    expect(closedRes.status).toBe(200);
    const closedRow = (closedRes.body as { items: { id: number; resolvedAt: string | null }[] }).items.find(
      (r) => r.id === incidentId
    );
    expect(closedRow).toBeTruthy();
    expect(closedRow!.resolvedAt).toBeTruthy();

    // Approver cannot use the status endpoint — that's the agency's job.
    const approverStatusAttempt = await request(app)
      .patch(`/api/incidents/${incidentId}/status`)
      .set("Authorization", `Bearer ${approverToken}`)
      .send({ status: "IN_PROGRESS" });
    expect(approverStatusAttempt.status).toBe(403);

    await prisma.slaManagement.deleteMany({ where: { incidentId } });
    await prisma.auditLog.deleteMany({ where: { incidentId } });
    await prisma.aiAnalysis.deleteMany({ where: { incidentId } });
    await prisma.incident.delete({ where: { id: incidentId } });
  });
});
