import { z } from "zod";

const INSECURE_JWT_SECRETS = new Set([
  "change-me-in-production-use-long-random-string",
  "ci-jwt-secret-minimum-length",
  "change-me",
  "secret",
]);

export function assertProductionJwtSecret(secret: string, nodeEnv: string): void {
  if (nodeEnv !== "production") return;
  if (secret.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters in production");
  }
  if (INSECURE_JWT_SECRETS.has(secret)) {
    throw new Error("JWT_SECRET must not use a default placeholder in production");
  }
}

export const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(10),
  JWT_EXPIRES_IN: z.string().default("7d"),
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  CORS_ORIGINS: z.string().default("http://localhost:5173,http://127.0.0.1:5173"),
  APP_PUBLIC_URL: z.string().optional(),
  AI_PROVIDER: z.enum(["stub", "enhanced", "gemini"]).default("stub"),
  GOOGLE_AI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default("gemini-2.0-flash"),
  SLA_CRON_IN_API: z
    .enum(["true", "false"])
    .default("true")
    .transform((v) => v === "true"),
  REQUIRE_EMAIL_VERIFICATION: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),
  PROTECT_UPLOADS: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
  STAFF_REGISTRATION_EMAIL_DOMAINS: z.string().optional(),
  STAFF_REGISTRATION_EMPLOYEE_NUMBERS: z.string().optional(),
  UPLOAD_MAX_BYTES: z.coerce.number().int().positive().default(25 * 1024 * 1024),
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | null = null;

export function getEnv(): Env {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const msg = parsed.error.flatten().fieldErrors;
    throw new Error(`Invalid environment: ${JSON.stringify(msg)}`);
  }
  assertProductionJwtSecret(parsed.data.JWT_SECRET, parsed.data.NODE_ENV);
  cached = parsed.data;
  return cached;
}

export function uploadsAreProtected(env: Env = getEnv()): boolean {
  if (env.PROTECT_UPLOADS != null) return env.PROTECT_UPLOADS;
  return env.NODE_ENV === "production";
}
