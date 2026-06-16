import type { Role } from "@prisma/client";

declare global {
  namespace Express {
    interface UserPayload {
      sub: string;
      role: Role;
      email: string;
    }

    interface Request {
      user?: UserPayload;
      /** Set by `validateQuery` — do not assign to `req.query` (getter-only in Express). */
      validatedQuery?: unknown;
    }
  }
}

export {};
