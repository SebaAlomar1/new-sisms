import type { Role } from "@prisma/client";
import { AppError } from "../errors/AppError.js";
import bcrypt from "bcryptjs";
import { UserRepository } from "../repositories/user.repository.js";
import { CityRepository } from "../repositories/city.repository.js";

export class UserService {
  constructor(
    private readonly users: UserRepository,
    private readonly cities: CityRepository
  ) {}

  async getProfile(userId: string) {
    const user = await this.users.findById(userId);
    if (!user) {
      throw new AppError(404, "User not found");
    }
    const { passwordHash: _pw, ...rest } = user;
    void _pw;
    return rest;
  }

  /** Persist the city chosen at login (or synced from profile) for incident scoping. */
  async updateSessionCity(userId: string, cityId: number) {
    const city = await this.cities.findById(cityId);
    if (!city || !city.isActive) {
      throw new AppError(400, "Invalid city");
    }
    await this.users.setCityId(userId, cityId);
    return { cityId };
  }

  async listTechnicians() {
    return this.users.listByRole("TECHNICIAN");
  }

  async createTechnician(input: {
    fullName: string;
    email: string;
    password: string;
    department: string;
  }) {
    const email = input.email.trim().toLowerCase();
    const existing = await this.users.findByEmail(email);
    if (existing) {
      throw new AppError(409, "Email already in use");
    }
    const passwordHash = await bcrypt.hash(input.password, 10);
    return this.users.create({
      fullName: input.fullName,
      email,
      passwordHash,
      role: "TECHNICIAN",
      department: input.department,
    });
  }

  async ensureTechnician(id: string): Promise<void> {
    const u = await this.users.findById(id);
    if (!u || u.role !== "TECHNICIAN") {
      throw new AppError(400, "Invalid technician");
    }
  }

  async listAllUsers() {
    return this.users.listAll();
  }

  async updateUserRole(actorId: string, targetUserId: string, role: Role) {
    const allowed: Role[] = ["EMPLOYEE", "TECHNICIAN", "ADMIN"];
    if (!allowed.includes(role)) {
      throw new AppError(400, "Invalid role");
    }
    const target = await this.users.findById(targetUserId);
    if (!target) {
      throw new AppError(404, "User not found");
    }
    if (actorId === targetUserId && target.role === "ADMIN" && role !== "ADMIN") {
      throw new AppError(400, "Cannot change your own administrator role");
    }
    if (target.role === "ADMIN" && role !== "ADMIN") {
      const adminCount = await this.users.countByRole("ADMIN");
      if (adminCount <= 1) {
        throw new AppError(400, "Cannot remove the last administrator");
      }
    }
    return this.users.updateRole(targetUserId, role);
  }

  async deleteUser(actorId: string, targetUserId: string) {
    if (actorId === targetUserId) {
      throw new AppError(400, "Cannot delete your own account");
    }
    const target = await this.users.findById(targetUserId);
    if (!target) {
      throw new AppError(404, "User not found");
    }
    if (target.role === "ADMIN") {
      const adminCount = await this.users.countByRole("ADMIN");
      if (adminCount <= 1) {
        throw new AppError(400, "Cannot delete the last administrator");
      }
    }
    await this.users.deleteById(targetUserId);
  }
}

export function assertRole(userRole: Role, allowed: Role[]): void {
  if (!allowed.includes(userRole)) {
    throw new AppError(403, "Forbidden");
  }
}
