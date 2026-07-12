import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import type { Role, User } from "@prisma/client";
import { AppError } from "../errors/AppError.js";
import { getEnv } from "../config/env.js";
import {
  isAgencyLoginEmail,
  resolveAgencyEmailForCity,
  resolveAgencyLoginEmail,
} from "../domain/agency-accounts.js";
import { isDisplayableCity } from "../domain/city-names.js";
import { verifyStaffRegistration } from "../domain/staff-registration.js";
import { CityRepository } from "../repositories/city.repository.js";
import { UserRepository } from "../repositories/user.repository.js";
import {
  AuthTokenRepository,
  generateAuthTokenRaw,
  hashAuthToken,
} from "../repositories/auth-token.repository.js";
import { EmailService } from "../services/email.service.js";

const VERIFY_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_TTL_MS = 60 * 60 * 1000;

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly authTokens: AuthTokenRepository,
    private readonly mail: EmailService,
    private readonly cities: CityRepository
  ) {}

  /** Citizen / reporter self-registration (DB role EMPLOYEE). */
  async registerCitizen(input: {
    fullName: string;
    email: string;
    password: string;
    cityId?: number;
  }) {
    const email = input.email.trim().toLowerCase();
    const existing = await this.users.findByEmail(email);
    if (existing) {
      throw new AppError(409, "Email already registered");
    }
    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await this.users.create({
      fullName: input.fullName,
      email,
      passwordHash,
      role: "EMPLOYEE",
      department: "Citizen",
      ...(input.cityId != null ? { city: { connect: { id: input.cityId } } } : {}),
    });
    await this.sendVerificationEmail(user);
    return this.issueToken(user);
  }

  /** Approved staff self-registration (DB role ADMIN — staff approver zone). */
  async registerStaff(input: {
    fullName: string;
    email: string;
    password: string;
    department: string;
    employeeNumber: string;
  }) {
    const check = verifyStaffRegistration({
      email: input.email,
      employeeNumber: input.employeeNumber,
    });
    if (!check.ok) {
      if (check.reason === "missing_number") {
        throw new AppError(400, "Employee number is required");
      }
      throw new AppError(
        403,
        "Staff registration requires an official email or an approved employee number"
      );
    }

    const email = input.email.trim().toLowerCase();
    const existing = await this.users.findByEmail(email);
    if (existing) {
      throw new AppError(409, "Email already registered");
    }
    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await this.users.create({
      fullName: input.fullName,
      email,
      passwordHash,
      role: "ADMIN",
      department: input.department.trim(),
    });
    await this.sendVerificationEmail(user);
    return this.issueToken(user);
  }

  /** @deprecated use registerCitizen */
  async registerEmployee(input: {
    fullName: string;
    email: string;
    password: string;
    department: string;
    cityId?: number;
  }) {
    return this.registerCitizen({
      fullName: input.fullName,
      email: input.email,
      password: input.password,
      cityId: input.cityId,
    });
  }

  async login(email: string, password: string, cityId?: number) {
    let loginEmail = resolveAgencyLoginEmail(email);
    let agencyCityRemapped = false;

    if (cityId != null && isAgencyLoginEmail(email)) {
      const city = await this.cities.findById(cityId);
      if (!city?.isActive || !isDisplayableCity(city)) {
        throw new AppError(400, "Invalid or inactive city");
      }
      loginEmail = resolveAgencyEmailForCity(email, city.code);
      agencyCityRemapped = true;
    }

    const user = await this.users.findByEmail(loginEmail);
    if (!user) {
      throw new AppError(401, "Invalid credentials");
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      throw new AppError(401, "Invalid credentials");
    }
    const env = getEnv();
    if (env.REQUIRE_EMAIL_VERIFICATION && !user.emailVerifiedAt) {
      throw new AppError(403, "Email not verified");
    }

    if (cityId != null && user.role === "TECHNICIAN") {
      // Agency accounts: only persist city after a successful city-scoped remap.
      if (isAgencyLoginEmail(email) && !agencyCityRemapped) {
        throw new AppError(400, "City is required for agency login");
      }
      const city = await this.cities.findById(cityId);
      if (!city?.isActive || !isDisplayableCity(city)) {
        throw new AppError(400, "Invalid or inactive city");
      }
      await this.users.setCityId(user.id, cityId);
    }

    return this.issueToken(user);
  }

  async requestPasswordReset(email: string) {
    const normalized = email.trim().toLowerCase();
    const user = await this.users.findByEmail(normalized);
    if (!user) {
      return { ok: true as const };
    }
    const raw = generateAuthTokenRaw();
    await this.authTokens.create({
      userId: user.id,
      type: "RESET_PASSWORD",
      tokenHash: hashAuthToken(raw),
      expiresAt: new Date(Date.now() + RESET_TTL_MS),
    });
    await this.mail.send({
      to: user.email,
      subject: "Reset your SISMS password",
      text: "Use the link below to reset your password. It expires in one hour.",
      link: this.mail.resetPasswordLink(raw),
    });
    return { ok: true as const };
  }

  async resetPassword(token: string, password: string) {
    const row = await this.authTokens.findValid("RESET_PASSWORD", hashAuthToken(token));
    if (!row) {
      throw new AppError(400, "Invalid or expired reset token");
    }
    const passwordHash = await bcrypt.hash(password, 10);
    await this.users.updatePassword(row.userId, passwordHash);
    await this.authTokens.markUsed(row.id);
    return { ok: true as const };
  }

  async verifyEmail(token: string) {
    const row = await this.authTokens.findValid("VERIFY_EMAIL", hashAuthToken(token));
    if (!row) {
      throw new AppError(400, "Invalid or expired verification token");
    }
    await this.users.markEmailVerified(row.userId);
    await this.authTokens.markUsed(row.id);
    return { ok: true as const, email: row.user.email };
  }

  async resendVerificationEmail(userId: string) {
    const user = await this.users.findById(userId);
    if (!user) throw new AppError(404, "User not found");
    if (user.emailVerifiedAt) {
      return { ok: true as const, alreadyVerified: true as const };
    }
    await this.sendVerificationEmail(user);
    return { ok: true as const };
  }

  private async sendVerificationEmail(user: Pick<User, "id" | "email">) {
    const raw = generateAuthTokenRaw();
    await this.authTokens.create({
      userId: user.id,
      type: "VERIFY_EMAIL",
      tokenHash: hashAuthToken(raw),
      expiresAt: new Date(Date.now() + VERIFY_TTL_MS),
    });
    await this.mail.send({
      to: user.email,
      subject: "Verify your SISMS email",
      text: "Please confirm your email address to secure your account.",
      link: this.mail.verifyEmailLink(raw),
    });
  }

  private issueToken(user: { id: string; email: string; role: Role }) {
    const env = getEnv();
    const options = { expiresIn: env.JWT_EXPIRES_IN } as SignOptions;
    const token = jwt.sign(
      { sub: user.id, email: user.email, role: user.role },
      env.JWT_SECRET,
      options
    );
    return {
      token,
      user: { id: user.id, email: user.email, role: user.role },
    };
  }
}
