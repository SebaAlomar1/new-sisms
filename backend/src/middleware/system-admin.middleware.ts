import type { NextFunction, Request, Response } from "express";
import { isSystemAdmin } from "../domain/admin-zones.js";
import { AppError } from "../errors/AppError.js";

export function requireSystemAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }
  if (!isSystemAdmin({ role: req.user.role, email: req.user.email })) {
    throw new AppError(403, "Forbidden");
  }
  next();
}
