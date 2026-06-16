import type { Response } from "express";
import { getEnv } from "../config/env.js";
import { AUTH_COOKIE_NAME, jwtExpiresInToMs } from "./auth-token.js";

function cookieOptions() {
  const env = getEnv();
  const isProd = env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: (isProd ? "strict" : "lax") as "strict" | "lax",
    maxAge: jwtExpiresInToMs(env.JWT_EXPIRES_IN),
    path: "/",
  };
}

export function setAuthCookie(res: Response, token: string): void {
  res.cookie(AUTH_COOKIE_NAME, token, cookieOptions());
}

export function clearAuthCookie(res: Response): void {
  const env = getEnv();
  const isProd = env.NODE_ENV === "production";
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: (isProd ? "strict" : "lax") as "strict" | "lax",
    path: "/",
  });
}
