import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import { z } from "zod";
import { isValidArabicCityName } from "../domain/city-names.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { requireRoles } from "../middleware/rbac.middleware.js";
import { requireSystemAdmin } from "../middleware/system-admin.middleware.js";
import { validateBody, validateQuery } from "../middleware/validate.middleware.js";
import { DashboardService } from "../services/dashboard.service.js";
import { CityService } from "../services/city.service.js";
import { NotificationRepository } from "../repositories/notification.repository.js";
import { SlaPolicyService } from "../services/sla-policy.service.js";
import { AppError } from "../errors/AppError.js";

const cityIdQuerySchema = z.object({
  cityId: z.coerce.number().int().positive(),
});

const slaStatsQuerySchema = z.object({
  cityId: z.coerce.number().int().positive(),
  serviceDepartmentId: z.coerce.number().int().positive().optional(),
});

const monthlyOverviewQuerySchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100),
  cityId: z.coerce.number().int().positive(),
});

const createCitySchema = z.union([
  z.object({
    name: z
      .string()
      .trim()
      .min(1)
      .max(120)
      .refine(isValidArabicCityName, { message: "City name must be Arabic only" }),
  }),
  z.object({
    nameAr: z
      .string()
      .trim()
      .min(1)
      .max(120)
      .refine(isValidArabicCityName, { message: "Arabic city name is required" }),
    nameEn: z.string().trim().min(1).max(120),
    code: z.string().trim().min(2).max(32).optional(),
  }),
]);

const slaPolicySchema = z.object({
  highPriorityDays: z.coerce.number().int().min(1).max(365),
  mediumPriorityDays: z.coerce.number().int().min(1).max(365),
  lowPriorityDays: z.coerce.number().int().min(1).max(365),
  testModeEnabled: z.boolean(),
});

export function createSystemRouter(
  dashboardService: DashboardService,
  cityService: CityService,
  notifications: NotificationRepository,
  slaPolicyService: SlaPolicyService
): Router {
  const router = Router();

  router.get(
    "/city-requests",
    authMiddleware,
    requireRoles("ADMIN"),
    requireSystemAdmin,
    async (_req: Request, res: Response, next: NextFunction) => {
      try {
        const list = await cityService.listPendingCityRequests();
        res.json(list);
      } catch (e) {
        next(e);
      }
    }
  );

  router.post(
    "/city-requests/:id/approve",
    authMiddleware,
    requireRoles("ADMIN"),
    requireSystemAdmin,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new AppError(400, "Invalid id");
        const city = await cityService.approveCityRequest(id, req.user!.sub);
        res.status(201).json(city);
      } catch (e) {
        next(e);
      }
    }
  );

  router.post(
    "/city-requests/:id/reject",
    authMiddleware,
    requireRoles("ADMIN"),
    requireSystemAdmin,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new AppError(400, "Invalid id");
        await cityService.rejectCityRequest(id, req.user!.sub);
        res.json({ ok: true });
      } catch (e) {
        next(e);
      }
    }
  );

  router.post(
    "/cities",
    authMiddleware,
    requireRoles("ADMIN"),
    validateBody(createCitySchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const body = req.body as z.infer<typeof createCitySchema>;
        const city = await cityService.createCity(body);
        res.status(201).json(city);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/dashboard",
    authMiddleware,
    requireRoles("ADMIN"),
    validateQuery(cityIdQuerySchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { cityId } = req.validatedQuery as z.infer<typeof cityIdQuerySchema>;
        const data = await dashboardService.getDashboard(cityId);
        res.json(data);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/dashboard/monthly",
    authMiddleware,
    requireRoles("ADMIN"),
    validateQuery(monthlyOverviewQuerySchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { year, cityId } = req.validatedQuery as z.infer<typeof monthlyOverviewQuerySchema>;
        const data = await dashboardService.getMonthlyOverview(year, cityId);
        res.json(data);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/dashboard/department-performance",
    authMiddleware,
    requireRoles("ADMIN"),
    validateQuery(cityIdQuerySchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { cityId } = req.validatedQuery as z.infer<typeof cityIdQuerySchema>;
        const data = await dashboardService.getDepartmentPriorityPerformance(cityId);
        res.json(data);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/sla-policy",
    authMiddleware,
    requireRoles("ADMIN"),
    validateQuery(cityIdQuerySchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { cityId } = req.validatedQuery as z.infer<typeof cityIdQuerySchema>;
        const data = await slaPolicyService.getDto(cityId);
        res.json(data);
      } catch (e) {
        next(e);
      }
    }
  );

  router.patch(
    "/sla-policy",
    authMiddleware,
    requireRoles("ADMIN"),
    validateQuery(cityIdQuerySchema),
    validateBody(slaPolicySchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { cityId } = req.validatedQuery as z.infer<typeof cityIdQuerySchema>;
        const data = await slaPolicyService.update(cityId, req.body as z.infer<typeof slaPolicySchema>);
        res.json(data);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/sla-stats",
    authMiddleware,
    requireRoles("ADMIN"),
    validateQuery(slaStatsQuerySchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { cityId, serviceDepartmentId } = req.validatedQuery as z.infer<typeof slaStatsQuerySchema>;
        const data = await dashboardService.getSlaCityStats(cityId, { serviceDepartmentId });
        res.json(data);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/notifications",
    authMiddleware,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const list = await notifications.listUnreadForUserScoped(
          req.user!.sub,
          req.user!.role,
          req.user!.email ?? ""
        );
        res.json(list);
      } catch (e) {
        next(e);
      }
    }
  );

  router.patch(
    "/notifications/:id/read",
    authMiddleware,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new AppError(400, "Invalid id");
        const result = await notifications.markRead(id, req.user!.sub);
        if (result.count === 0) {
          throw new AppError(404, "Notification not found");
        }
        res.json({ ok: true });
      } catch (e) {
        next(e);
      }
    }
  );

  return router;
}
