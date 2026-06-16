import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import { z } from "zod";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { requireRoles } from "../middleware/rbac.middleware.js";
import { validateQuery } from "../middleware/validate.middleware.js";
import type { AuditService } from "../services/audit.service.js";

const listQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
  incidentId: z.coerce.number().int().optional(),
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(100).optional(),
});

export function createAuditRouter(auditService: AuditService): Router {
  const router = Router();

  router.get(
    "/",
    authMiddleware,
    requireRoles("ADMIN"),
    validateQuery(listQuerySchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const q = req.validatedQuery as z.infer<typeof listQuerySchema>;
        if (q.page != null) {
          const pageSize = q.pageSize ?? 25;
          const paged = await auditService.listPageForAdmin({
            page: q.page,
            pageSize,
            incidentId: q.incidentId,
          });
          res.json(paged);
          return;
        }
        const rows = await auditService.listForAdmin({
          limit: q.limit,
          offset: q.offset,
          incidentId: q.incidentId,
        });
        res.json(rows);
      } catch (e) {
        next(e);
      }
    }
  );

  return router;
}
