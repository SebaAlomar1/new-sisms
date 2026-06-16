/** Test defaults — override via environment in CI. */
export function ensureTestEnv(): void {
  process.env.NODE_ENV ??= "test";
  process.env.DATABASE_URL ??= "postgresql://sisms:sisms@localhost:5432/sisms";
  process.env.JWT_SECRET ??= "test-jwt-secret-minimum-length";
  process.env.JWT_EXPIRES_IN ??= "1h";
  process.env.CORS_ORIGINS ??= "http://localhost:5173";
  process.env.AI_PROVIDER ??= "stub";
}
