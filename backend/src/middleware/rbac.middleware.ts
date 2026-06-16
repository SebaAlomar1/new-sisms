import type { NextFunction, Request, Response } from "express";
import type { Role } from "@prisma/client";
import { AppError } from "../errors/AppError.js";

export function requireRoles(...allowed: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new AppError(401, "Unauthorized");
    }
    if (!allowed.includes(req.user.role)) {
      throw new AppError(403, "Forbidden");
    }
    next();
  };
}
