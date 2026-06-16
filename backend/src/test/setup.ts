import { afterAll, beforeAll } from "vitest";
import { disconnectPrisma } from "../lib/prisma.js";
import { ensureTestEnv } from "./env.js";
import { ensureDemoUsers } from "./ensureDemoUsers.js";
import { ensureOrgDepartments } from "./ensureOrgDepartments.js";

ensureTestEnv();

beforeAll(async () => {
  await ensureDemoUsers();
  await ensureOrgDepartments();
});

afterAll(async () => {
  await disconnectPrisma();
});
