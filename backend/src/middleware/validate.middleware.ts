import type { Request, Response, NextFunction } from "express";
import { ZodError, z } from "zod";

/** Express defines `req.query` as a getter-only property; never assign to it. */
function queryForParse(req: Request): Record<string, unknown> {
  const raw = req.query;
  if (raw == null || typeof raw !== "object") return {};
  const out: Record<string, unknown> = { ...(raw as Record<string, unknown>) };
  for (const [k, v] of Object.entries(out)) {
    if (v === "" || v === undefined) {
      delete out[k];
      continue;
    }
    if (Array.isArray(v)) {
      const filtered = v.filter((x) => x !== "" && x !== undefined);
      if (filtered.length === 0) {
        delete out[k];
      } else {
        out[k] = filtered.length === 1 ? filtered[0] : filtered;
      }
    }
  }
  return out;
}

export function validateBody<T extends z.ZodTypeAny>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (e) {
      next(e instanceof ZodError ? e : e);
    }
  };
}

export function validateQuery<T extends z.ZodTypeAny>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      req.validatedQuery = schema.parse(queryForParse(req)) as z.infer<T>;
      next();
    } catch (e) {
      next(e instanceof ZodError ? e : e);
    }
  };
}
