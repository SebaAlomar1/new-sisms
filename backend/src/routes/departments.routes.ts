import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import { z } from "zod";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { requireRoles } from "../middleware/rbac.middleware.js";
import { validateQuery } from "../middleware/validate.middleware.js";
import type { ServiceDepartmentRepository } from "../repositories/service-department.repository.js";

const listQuerySchema = z.object({
  cityId: z.coerce.number().int().positive().optional(),
});

export function createDepartmentsRouter(departments: ServiceDepartmentRepository): Router {
  const router = Router();

  router.get(
    "/",
    authMiddleware,
    requireRoles("EMPLOYEE", "TECHNICIAN", "ADMIN"),
    validateQuery(listQuerySchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const query = req.validatedQuery as z.infer<typeof listQuerySchema>;
        const list = await departments.listActive(query.cityId);
        res.json(list);
      } catch (e) {
        next(e);
      }
    }
  );

  return router;
}
