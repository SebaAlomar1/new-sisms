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



describe("System smoke", () => {

  const app = createExpressApp(buildDependencies(null));



  it("citizen can list their reports and search knowledge base", async () => {

    const agent = await loginAgent(app, "user@sisms.local");

    const incidents = await agent.get("/api/incidents");

    expect(incidents.status).toBe(200);

    expect(Array.isArray(incidents.body)).toBe(true);



    const kb = await request(app).get("/api/knowledge-base/search").query({ q: "انترنت" });

    expect(kb.status).toBe(200);

    expect(Array.isArray(kb.body)).toBe(true);

    const overview = await request(app).get("/api/knowledge-base/overview");

    expect(overview.status).toBe(200);

    expect(overview.body.stats.articleCount).toBeGreaterThan(0);

    expect(Array.isArray(overview.body.articles)).toBe(true);

    expect(Array.isArray(overview.body.categories)).toBe(true);

  });



  it("agency (technician) can list incidents and kb categories", async () => {

    const agent = await loginAgent(app, "agency-electricity-damascus@sisms.local");

    const incidents = await agent.get("/api/incidents");

    expect(incidents.status).toBe(200);



    const cats = await agent.get("/api/knowledge-base/categories");

    expect(cats.status).toBe(200);

    expect(Array.isArray(cats.body)).toBe(true);

  });



  it("admin can list kb drafts and notifications", async () => {

    const agent = await loginAgent(app, "admin@sisms.local");

    const drafts = await agent.get("/api/knowledge-base/drafts");

    expect(drafts.status).toBe(200);

    expect(Array.isArray(drafts.body)).toBe(true);



    const notes = await agent.get("/api/system/notifications");

    expect(notes.status).toBe(200);

    expect(Array.isArray(notes.body)).toBe(true);

  });



  it("GET /api/users/me returns profile for logged-in user", async () => {

    const agent = await loginAgent(app, "admin@sisms.local");

    const me = await agent.get("/api/users/me");

    expect(me.status).toBe(200);

    expect(me.body.email).toBe("admin@sisms.local");

    expect(me.body.role).toBe("ADMIN");

  });



  it("GET /api/incidents?page=1 returns paged payload for admin", async () => {

    const agent = await loginAgent(app, "admin@sisms.local");

    const res = await agent.get("/api/incidents").query({ page: 1, pageSize: 5 });

    expect(res.status).toBe(200);

    expect(res.body).toMatchObject({

      page: 1,

      pageSize: 5,

    });

    expect(Array.isArray(res.body.items)).toBe(true);

    expect(typeof res.body.total).toBe("number");

    if (res.body.items.length > 0) {

      expect(res.body.items[0]).toHaveProperty("id");

      expect(res.body.items[0]).toHaveProperty("title");

    }

  });



  it("GET /api/incidents/recent returns a bounded list for dashboards", async () => {

    const agent = await loginAgent(app, "admin@sisms.local");

    const res = await agent.get("/api/incidents/recent").query({ limit: 3 });

    expect(res.status).toBe(200);

    expect(Array.isArray(res.body)).toBe(true);

    expect(res.body.length).toBeLessThanOrEqual(3);

  });



  it("GET /api/cities lists predefined governorates", async () => {

    const res = await request(app).get("/api/cities");

    expect(res.status).toBe(200);

    expect(Array.isArray(res.body)).toBe(true);

    expect(res.body.length).toBeGreaterThanOrEqual(8);

    const namesAr = (res.body as { nameAr: string }[]).map((c) => c.nameAr);

    expect(namesAr).toEqual(
      expect.arrayContaining([
        "إدلب",
        "حلب",
        "دمشق",
        "حمص",
        "حماة",
        "اللاذقية",
        "طرطوس",
        "دير الزور",
      ])
    );

  });



  it("admin can add a new city with directorates", async () => {

    const agent = await loginAgent(app, "admin@sisms.local");

    const suffix = Date.now();
    const createRes = await agent.post("/api/system/cities").send({
      nameAr: "سويداء",
      nameEn: `As Suwayda ${suffix}`,
    });

    expect(createRes.status).toBe(201);

    expect(createRes.body).toMatchObject({ nameAr: "سويداء", nameEn: `As Suwayda ${suffix}` });

    const listRes = await request(app).get("/api/cities");

    const namesAr = (listRes.body as { id: number; nameAr: string }[]).map((c) => c.nameAr);

    expect(namesAr).toContain("سويداء");

    await prisma.city.updateMany({ where: { nameAr: "سويداء" }, data: { isActive: false } });

  });



  it("GET /api/system/dashboard/monthly returns monthly buckets for admin", async () => {

    const agent = await loginAgent(app, "admin@sisms.local");

    const year = new Date().getFullYear();

    const damascus = await prisma.city.findFirst({ where: { code: "DAMASCUS" } });

    const res = await agent.get("/api/system/dashboard/monthly").query({ year, cityId: damascus!.id });

    expect(res.status).toBe(200);

    expect(Array.isArray(res.body)).toBe(true);

    expect(res.body).toHaveLength(12);

    expect(res.body[0]).toMatchObject({

      key: "jan",

      monthIndex: 0,

      reported: expect.any(Number),

      resolved: expect.any(Number),

    });

  });



  it("citizen paged list supports search and sort", async () => {

    const agent = await loginAgent(app, "user@sisms.local");

    const res = await agent.get("/api/incidents").query({ page: 1, pageSize: 10, sort: "oldest" });

    expect(res.status).toBe(200);

    expect(res.body).toMatchObject({ page: 1, pageSize: 10 });

    expect(Array.isArray(res.body.items)).toBe(true);

  });



  it("agency paged list returns items for technician", async () => {

    const agent = await loginAgent(app, "agency-electricity-damascus@sisms.local");

    const res = await agent.get("/api/incidents").query({ page: 1, pageSize: 5 });

    expect(res.status).toBe(200);

    expect(Array.isArray(res.body.items)).toBe(true);

    expect(typeof res.body.total).toBe("number");

  });



  it("does not create a duplicate city request when the city already exists", async () => {

    const letters = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي";
    const suffix = Date.now();
    const requestedName = `بلدة ${letters[suffix % letters.length]!}${letters[Math.floor(suffix / 29) % letters.length]!}${letters[Math.floor(suffix / 841) % letters.length]!}`;

    const testUser = await prisma.user.findUnique({ where: { email: "user@sisms.local" } });

    expect(testUser).not.toBeNull();

    const stalePending = await prisma.cityRequest.findMany({

      where: { requesterId: testUser!.id, status: "PENDING" },

      select: { id: true },

    });

    if (stalePending.length > 0) {

      const admin = await loginAgent(app, "admin@sisms.local");

      for (const row of stalePending) {

        await admin.post(`/api/system/city-requests/${row.id}/reject`);

      }

    }

    const employee = await loginAgent(app, "user@sisms.local");

    const first = await employee.post("/api/cities/missing-request").send({ requestedCityName: requestedName });

    expect(first.status).toBe(200);

    expect(first.body).toMatchObject({ requestedCityName: requestedName });

    expect(first.body.resolvedCityId).toBeUndefined();



    const admin = await loginAgent(app, "admin@sisms.local");

    const pendingBefore = await admin.get("/api/system/city-requests");

    const requestId = (pendingBefore.body as { id: number; requestedCityName: string }[]).find(

      (row) => row.requestedCityName === requestedName

    )?.id;

    expect(requestId).toBeDefined();



    const approveRes = await admin.post(`/api/system/city-requests/${requestId}/approve`);

    expect(approveRes.status).toBe(201);



    const second = await employee.post("/api/cities/missing-request").send({ requestedCityName: requestedName });

    expect(second.status).toBe(200);

    expect(second.body).toMatchObject({

      resolvedCityId: approveRes.body.id,

      requestedCityName: requestedName,

    });

    expect(second.body.id).toBeUndefined();



    const pendingAfter = await admin.get("/api/system/city-requests");

    const duplicate = (pendingAfter.body as { requestedCityName: string }[]).filter(

      (row) => row.requestedCityName === requestedName

    );

    expect(duplicate).toHaveLength(0);

    await prisma.city.updateMany({
      where: { nameAr: requestedName },
      data: { isActive: false },
    });

  });

});

