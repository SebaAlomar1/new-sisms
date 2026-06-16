import { describe, expect, it } from "vitest";

import request from "supertest";

import { createExpressApp } from "./app.js";
import { buildDependencies } from "./bootstrap/container.js";
import { prisma } from "./lib/prisma.js";
import { DEMO_ACCOUNT_ROLES } from "./test/ensureDemoUsers.js";

describe("Auth login", () => {
  const app = createExpressApp(buildDependencies(null));

  for (const { email, role } of DEMO_ACCOUNT_ROLES) {
    it(`POST /api/auth/login accepts ${role} (${email})`, async () => {
      const agent = request.agent(app);

      const res = await agent.post("/api/auth/login").send({ email, password: "Password123!" });

      expect(res.status).toBe(200);
      expect(res.body.user.role).toBe(role);
      expect(res.body.user.email).toBe(email);
      expect(res.body.token).toBeUndefined();
      expect(res.headers["set-cookie"]).toBeDefined();

      const me = await agent.get("/api/users/me");
      expect(me.status).toBe(200);
      expect(me.body.email).toBe(email);
      expect(me.body.role).toBe(role);
    });
  }

  it("rejects unknown email", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "missing@sisms.local", password: "Password123!" });
    expect(res.status).toBe(401);
  });

  it("POST /api/auth/logout clears session cookie", async () => {
    const agent = request.agent(app);
    await agent.post("/api/auth/login").send({ email: "admin@sisms.local", password: "Password123!" });

    const logout = await agent.post("/api/auth/logout");
    expect(logout.status).toBe(204);

    const me = await agent.get("/api/users/me");
    expect(me.status).toBe(401);
  });

  it("maps agency login to the city selected at login (telecom + Aleppo)", async () => {
    const aleppo = await prisma.city.findFirst({ where: { code: "ALEPPO" } });
    expect(aleppo).toBeTruthy();

    const agent = request.agent(app);
    const res = await agent.post("/api/auth/login").send({
      email: "agency-telecom@sisms.local",
      password: "Password123!",
      cityId: aleppo!.id,
    });

    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe("TECHNICIAN");
    expect(res.body.user.email).toBe("agency-telecom-aleppo@sisms.local");

    const me = await agent.get("/api/users/me");
    expect(me.status).toBe(200);
    expect(me.body.email).toBe("agency-telecom-aleppo@sisms.local");
    expect(me.body.cityId).toBe(aleppo!.id);
  });
});

describe("Auth registration", () => {
  const app = createExpressApp(buildDependencies(null));

  it("POST /api/auth/register/citizen creates citizen (EMPLOYEE role)", async () => {
    const email = `citizen-${Date.now()}@example.com`;
    const res = await request(app).post("/api/auth/register/citizen").send({
      fullName: "Test Citizen",
      email,
      password: "Password123!",
    });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe("EMPLOYEE");
    expect(res.body.user.email).toBe(email);
  });

  it("POST /api/auth/register/staff accepts official email", async () => {
    const email = `staff-${Date.now()}@sisms.local`;
    const res = await request(app).post("/api/auth/register/staff").send({
      fullName: "Test Staff",
      email,
      password: "Password123!",
      department: "Operations",
      employeeNumber: "ANY-1",
    });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe("ADMIN");
    expect(res.body.user.email).toBe(email);
  });

  it("POST /api/auth/register/staff rejects citizen without eligibility", async () => {
    const res = await request(app).post("/api/auth/register/staff").send({
      fullName: "Fake Staff",
      email: `fake-${Date.now()}@gmail.com`,
      password: "Password123!",
      department: "Operations",
      employeeNumber: "12345",
    });
    expect(res.status).toBe(403);
  });

  it("POST /api/auth/forgot-password and reset-password flow", async () => {
    const email = `reset-${Date.now()}@sisms.local`;
    await request(app).post("/api/auth/register/citizen").send({
      fullName: "Reset Test",
      email,
      password: "Password123!",
    });

    await request(app).post("/api/auth/forgot-password").send({ email });

    const { prisma } = await import("./lib/prisma.js");
    const user = await prisma.user.findUnique({ where: { email } });
    expect(user).toBeTruthy();
    const tokenRow = await prisma.authToken.findFirst({
      where: { userId: user!.id, type: "RESET_PASSWORD" },
    });
    expect(tokenRow).toBeTruthy();

    // Token is hashed — exercise verify path via service by creating raw token in test
    const { generateAuthTokenRaw, hashAuthToken } = await import(
      "./repositories/auth-token.repository.js"
    );
    const raw = generateAuthTokenRaw();
    await prisma.authToken.update({
      where: { id: tokenRow!.id },
      data: { tokenHash: hashAuthToken(raw) },
    });

    const reset = await request(app)
      .post("/api/auth/reset-password")
      .send({ token: raw, password: "NewPassword123!" });
    expect(reset.status).toBe(200);

    const loginOld = await request(app).post("/api/auth/login").send({
      email,
      password: "Password123!",
    });
    expect(loginOld.status).toBe(401);

    const loginNew = await request(app).post("/api/auth/login").send({
      email,
      password: "NewPassword123!",
    });
    expect(loginNew.status).toBe(200);
  });
});
