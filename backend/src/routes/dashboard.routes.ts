import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { requireRoles } from "../middleware/rbac.middleware.js";
import { validateQuery } from "../middleware/validate.middleware.js";
import { DashboardService } from "../services/dashboard.service.js";
import { z } from "zod";

const summaryQuerySchema = z.object({
  cityId: z.coerce.number().int().positive().optional(),
});

export function createDashboardRouter(dashboardService: DashboardService): Router {
  const router = Router();

  router.get(
    "/summary",
    authMiddleware,
    requireRoles("EMPLOYEE", "TECHNICIAN"),
    validateQuery(summaryQuerySchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const userId = req.user!.sub;
        const role = req.user!.role;
        const { cityId } = req.validatedQuery as z.infer<typeof summaryQuerySchema>;
        const data = await dashboardService.getRoleSummary(userId, role, cityId);
        res.json(data);
      } catch (e) {
        next(e);
      }
    }
  );

  return router;
}
