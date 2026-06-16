import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { extractAuthToken } from "../auth/auth-token.js";
import { getEnv } from "../config/env.js";
import type { Role } from "@prisma/client";

interface JwtBody {
  sub: string;
  role: Role;
  email: string;
}

export function optionalAuthMiddleware(req: Request, _res: Response, next: NextFunction): void {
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
    req.user = { sub: payload.sub, role: payload.role, email: payload.email };
  } catch {
    // ignore invalid token for optional routes
  }
  next();
}
