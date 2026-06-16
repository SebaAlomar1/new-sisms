import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import { z } from "zod";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { requireRoles } from "../middleware/rbac.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";
import { UserService } from "../services/user.service.js";

const technicianCreateSchema = z.object({
  fullName: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  department: z.string().min(1),
});

const updateRoleSchema = z.object({
  role: z.enum(["EMPLOYEE", "TECHNICIAN", "ADMIN"]),
});

const updateSessionCitySchema = z.object({
  cityId: z.coerce.number().int().positive(),
});

export function createUsersRouter(userService: UserService): Router {
  const router = Router();

  router.get("/me", authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const profile = await userService.getProfile(req.user!.sub);
      res.json(profile);
    } catch (e) {
      next(e);
    }
  });

  router.patch(
    "/me/city",
    authMiddleware,
    requireRoles("EMPLOYEE", "TECHNICIAN", "ADMIN"),
    validateBody(updateSessionCitySchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const result = await userService.updateSessionCity(req.user!.sub, req.body.cityId);
        res.json(result);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/technicians",
    authMiddleware,
    requireRoles("ADMIN"),
    async (_req: Request, res: Response, next: NextFunction) => {
      try {
        const list = await userService.listTechnicians();
        res.json(list);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/",
    authMiddleware,
    requireRoles("ADMIN"),
    async (_req: Request, res: Response, next: NextFunction) => {
      try {
        const list = await userService.listAllUsers();
        res.json(list);
      } catch (e) {
        next(e);
      }
    }
  );

  router.delete(
    "/:id",
    authMiddleware,
    requireRoles("ADMIN"),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const userId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        await userService.deleteUser(req.user!.sub, userId);
        res.status(204).send();
      } catch (e) {
        next(e);
      }
    }
  );

  router.patch(
    "/:id/role",
    authMiddleware,
    requireRoles("ADMIN"),
    validateBody(updateRoleSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const userId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const updated = await userService.updateUserRole(req.user!.sub, userId, req.body.role);
        res.json(updated);
      } catch (e) {
        next(e);
      }
    }
  );

  router.post(
    "/technicians",
    authMiddleware,
    requireRoles("ADMIN"),
    validateBody(technicianCreateSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const created = await userService.createTechnician(req.body);
        res.status(201).json({
          id: created.id,
          email: created.email,
          fullName: created.fullName,
          role: created.role,
        });
      } catch (e) {
        next(e);
      }
    }
  );

  return router;
}
