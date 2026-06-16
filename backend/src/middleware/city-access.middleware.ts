import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { Role } from "@prisma/client";
import { extractAuthToken } from "../auth/auth-token.js";
import { getEnv } from "../config/env.js";
import { AppError } from "../errors/AppError.js";
import type { CityService } from "../services/city.service.js";

interface JwtBody {
  sub: string;
  role: Role;
}

const GUARDED_PREFIXES = [
  "/api/incidents",
  "/api/dashboard",
  "/api/knowledge-base",
  "/api/departments",
  "/api/audit-logs",
  "/api/system/dashboard",
];

/** Block non-admin API access while a city-addition request is pending. */
export function createCityAccessGuard(cityService: CityService) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    if (!GUARDED_PREFIXES.some((p) => req.path.startsWith(p))) {
      next();
      return;
    }

    const token = extractAuthToken({
      cookieHeader: req.headers.cookie,
      authorizationHeader: req.headers.authorization,
    });
    if (!token) {
      next();
      return;
    }

    try {
      const payload = jwt.verify(token, getEnv().JWT_SECRET) as JwtBody;
      if (payload.role === "ADMIN") {
        next();
        return;
      }

      const pending = await cityService.hasPendingCityRequest(payload.sub);
      if (pending) {
        throw new AppError(403, "City approval pending");
      }
      next();
    } catch (e) {
      if (e instanceof AppError) {
        next(e);
        return;
      }
      next();
    }
  };
}
