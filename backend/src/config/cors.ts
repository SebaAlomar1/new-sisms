import type { Env } from "./env.js";

const DEV_DEFAULT_ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173"];

export function resolveCorsOrigins(env: Env): string[] | true {
  const fromEnv = env.CORS_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean);
  if (fromEnv.includes("*")) return true;
  if (env.NODE_ENV === "development") {
    return [...new Set([...fromEnv, ...DEV_DEFAULT_ORIGINS])];
  }
  return fromEnv.length > 0 ? fromEnv : DEV_DEFAULT_ORIGINS;
}
