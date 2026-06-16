import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

/**
 * Demo accounts (password: Password123!) — one account per actor in the workflow.
 *
 * Email → Role → Frontend home:
 *   admin@sisms.local     → ADMIN       → /admin
 *   employee@sisms.local  → ADMIN       → /employee (موظف الاعتماد)
 *   user@sisms.local      → EMPLOYEE    → /user (المواطن)
 *   tech@sisms.local      → TECHNICIAN  → /tech
 *   agency-*@sisms.local  → TECHNICIAN  → /tech
 */
export const DEMO_ACCOUNT_ROLES: {
  fullName: string;
  email: string;
  role: Role;
  department: string;
}[] = [
  { fullName: "System Admin", email: "admin@sisms.local", role: Role.ADMIN, department: "Operations" },
  {
    fullName: "موظف المعالجة — أحمد",
    email: "employee@sisms.local",
    role: Role.ADMIN,
    department: "غرفة العمليات",
  },
  {
    fullName: "Citizen — User",
    email: "user@sisms.local",
    role: Role.EMPLOYEE,
    department: "Citizen",
  },
  {
    fullName: "مستخدم تجريبي — سارة",
    email: "user2@sisms.local",
    role: Role.EMPLOYEE,
    department: "Citizen",
  },
  {
    fullName: "فني الدعم — Tech",
    email: "tech@sisms.local",
    role: Role.TECHNICIAN,
    department: "الدعم الفني",
  },
];

/** @deprecated use DEMO_ACCOUNT_ROLES */
const DEMO_USERS = DEMO_ACCOUNT_ROLES;

export async function ensureDemoUsers(): Promise<void> {
  const passwordHash = await bcrypt.hash("Password123!", 10);
  for (const u of DEMO_USERS) {
    const email = u.email.trim().toLowerCase();
    await prisma.user.upsert({
      where: { email },
      create: {
        fullName: u.fullName,
        email,
        passwordHash,
        role: u.role,
        department: u.department,
        emailVerifiedAt: new Date(),
      },
      update: {
        fullName: u.fullName,
        passwordHash,
        role: u.role,
        department: u.department,
        emailVerifiedAt: new Date(),
      },
    });
  }
}

/** Verify demo emails map to expected roles (for tests). */
export async function assertDemoAccountRoles(): Promise<void> {
  for (const expected of DEMO_ACCOUNT_ROLES) {
    const row = await prisma.user.findUnique({ where: { email: expected.email } });
    if (!row) throw new Error(`Missing demo account: ${expected.email}`);
    if (row.role !== expected.role) {
      throw new Error(`Wrong role for ${expected.email}: expected ${expected.role}, got ${row.role}`);
    }
  }
}
