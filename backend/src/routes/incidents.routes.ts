import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { IncidentStatus, IncidentPriority } from "@prisma/client";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { requireRoles } from "../middleware/rbac.middleware.js";
import { validateBody, validateQuery } from "../middleware/validate.middleware.js";
import { IncidentService } from "../services/incident.service.js";
import { CommentService } from "../services/comment.service.js";
import { AttachmentService } from "../services/attachment.service.js";
import { UserService } from "../services/user.service.js";
import { AppError } from "../errors/AppError.js";
import { getEnv } from "../config/env.js";

// Citizens only provide the report content + location. The employee/approver
// is the one who chooses the appropriate agency at approval time.
const createIncidentSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  location: z.string().min(1),
  cityId: z.coerce.number().int().positive(),
});

const listQuerySchema = z.object({
  status: z.nativeEnum(IncidentStatus).optional(),
  statusGroup: z.enum(["resolved", "pending", "open"]).optional(),
  priority: z.nativeEnum(IncidentPriority).optional(),
  categoryId: z.coerce.number().int().optional(),
  serviceDepartmentId: z.coerce.number().int().positive().optional(),
  search: z.string().trim().min(1).optional(),
  sort: z.enum(["newest", "oldest", "priority"]).optional(),
  cityId: z.coerce.number().int().positive().optional(),
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(100).optional(),
});

const recentQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(8),
  cityId: z.coerce.number().int().positive().optional(),
});

const statusSchema = z
  .object({
    status: z.nativeEnum(IncidentStatus),
    resolutionSummary: z.string().min(10).optional(),
    /** Test Mode only: synthetic resolution duration in whole days (1–30). */
    testResolutionDays: z.coerce.number().int().min(1).max(30).optional(),
    /** Test Mode only: explicit close timestamp (ISO). Mutually exclusive with testResolutionDays. */
    testClosedAt: z.string().min(1).optional(),
  })
  .refine((v) => !(v.testResolutionDays != null && v.testClosedAt != null), {
    message: "Provide either testResolutionDays or testClosedAt, not both",
  });

const assignSchema = z.object({
  technicianId: z.string().uuid(),
});

// The approver must explicitly pick the responsible agency. There is no
// citizen-supplied default to fall back to anymore.
const approveSchema = z.object({
  serviceDepartmentId: z.coerce.number().int().positive(),
});

const cancelSchema = z.object({
  cancelReason: z.string().trim().min(3).max(500).optional(),
});

const prioritySchema = z.object({
  priority: z.nativeEnum(IncidentPriority),
});

const commentSchema = z.object({
  text: z.string().min(1),
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: getEnv().UPLOAD_MAX_BYTES },
});

export function createIncidentsRouter(
  incidentService: IncidentService,
  commentService: CommentService,
  attachmentService: AttachmentService,
  userService: UserService
): Router {
  const router = Router();

  router.post(
    "/",
    authMiddleware,
    requireRoles("EMPLOYEE"),
    validateBody(createIncidentSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const result = await incidentService.createForEmployee(req.user!.sub, req.body);
        res.status(201).json(result);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/",
    authMiddleware,
    requireRoles("EMPLOYEE", "TECHNICIAN", "ADMIN"),
    validateQuery(listQuerySchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const query = req.validatedQuery as z.infer<typeof listQuerySchema>;
        if (query.page != null) {
          const pageSize = query.pageSize ?? 20;
          const paged = await incidentService.listPageForUser(req.user!.sub, req.user!.role, {
            status: query.status,
            statusGroup: query.statusGroup,
            priority: query.priority,
            categoryId: query.categoryId,
            serviceDepartmentId: query.serviceDepartmentId,
            search: query.search,
            sort: query.sort,
            cityId: query.cityId,
            page: query.page,
            pageSize,
          });
          res.json(paged);
          return;
        }
        const list = await incidentService.listForUser(req.user!.sub, req.user!.role, query);
        res.json(list);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/recent",
    authMiddleware,
    requireRoles("EMPLOYEE", "TECHNICIAN", "ADMIN"),
    validateQuery(recentQuerySchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const q = req.validatedQuery as z.infer<typeof recentQuerySchema>;
        const list = await incidentService.listRecentForUser(
          req.user!.sub,
          req.user!.role,
          q.limit,
          q.cityId
        );
        res.json(list);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/:id",
    authMiddleware,
    requireRoles("EMPLOYEE", "TECHNICIAN", "ADMIN"),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new Error("Invalid id");
        const detail = await incidentService.getDetailForUser(id, req.user!.sub, req.user!.role);
        res.json(detail);
      } catch (e) {
        next(e);
      }
    }
  );

  router.post(
    "/:id/cancel",
    authMiddleware,
    requireRoles("EMPLOYEE"),
    validateBody(cancelSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new Error("Invalid id");
        const detail = await incidentService.cancelByCitizen(
          id,
          req.user!.sub,
          req.body.cancelReason
        );
        res.json(detail);
      } catch (e) {
        next(e);
      }
    }
  );

  router.patch(
    "/:id/status",
    authMiddleware,
    requireRoles("TECHNICIAN"),
    validateBody(statusSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new Error("Invalid id");
        const updated = await incidentService.updateStatus(
          id,
          req.user!.sub,
          req.user!.role,
          req.body.status,
          {
            resolutionSummary: req.body.resolutionSummary,
            testResolutionDays: req.body.testResolutionDays,
            testClosedAt: req.body.testClosedAt,
          }
        );
        res.json(updated);
      } catch (e) {
        next(e);
      }
    }
  );

  // Approver (DB: ADMIN = "موظف") approves a pending citizen report and
  // forwards it to the responsible agency.
  router.post(
    "/:id/approve",
    authMiddleware,
    requireRoles("ADMIN"),
    validateBody(approveSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new AppError(400, "Invalid id");
        const updated = await incidentService.approveAndForward(id, req.user!.sub, {
          serviceDepartmentId: req.body.serviceDepartmentId,
        });
        res.json(updated);
      } catch (e) {
        next(e);
      }
    }
  );

  router.patch(
    "/:id/priority",
    authMiddleware,
    requireRoles("ADMIN", "EMPLOYEE"),
    validateBody(prioritySchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new AppError(400, "Invalid id");
        const updated = await incidentService.updatePriority(
          id,
          req.user!.sub,
          req.user!.role,
          req.body.priority
        );
        res.json(updated);
      } catch (e) {
        next(e);
      }
    }
  );

  router.patch(
    "/:id/assign",
    authMiddleware,
    requireRoles("ADMIN"),
    validateBody(assignSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new Error("Invalid id");
        await userService.ensureTechnician(req.body.technicianId);
        const updated = await incidentService.assignTechnician(id, req.user!.sub, req.body.technicianId);
        res.json(updated);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/:id/comments",
    authMiddleware,
    requireRoles("EMPLOYEE", "TECHNICIAN", "ADMIN"),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new Error("Invalid id");
        const comments = await commentService.list(id, req.user!.sub, req.user!.role);
        res.json(comments);
      } catch (e) {
        next(e);
      }
    }
  );

  router.post(
    "/:id/comments",
    authMiddleware,
    requireRoles("EMPLOYEE", "TECHNICIAN", "ADMIN"),
    validateBody(commentSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new Error("Invalid id");
        const comment = await commentService.add(id, req.user!.sub, req.user!.role, req.body.text);
        res.status(201).json(comment);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/:id/attachments",
    authMiddleware,
    requireRoles("EMPLOYEE", "TECHNICIAN", "ADMIN"),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new AppError(400, "Invalid id");
        const rows = await attachmentService.list(id, req.user!.sub, req.user!.role);
        res.json(rows);
      } catch (e) {
        next(e);
      }
    }
  );

  router.post(
    "/:id/attachments",
    authMiddleware,
    requireRoles("EMPLOYEE", "TECHNICIAN", "ADMIN"),
    upload.single("file"),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new AppError(400, "Invalid id");
        const row = await attachmentService.add(id, req.user!.sub, req.user!.role, req.file);
        res.status(201).json(row);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/:incidentId/attachments/:attachmentId/file",
    authMiddleware,
    requireRoles("EMPLOYEE", "TECHNICIAN", "ADMIN"),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const attachmentId = Number(req.params.attachmentId);
        if (Number.isNaN(attachmentId)) throw new AppError(400, "Invalid attachment id");
        const file = await attachmentService.download(
          attachmentId,
          req.user!.sub,
          req.user!.role
        );
        res.setHeader("Content-Type", file.mime);
        res.setHeader("Cache-Control", "private, max-age=3600");
        res.send(file.buffer);
      } catch (e) {
        next(e);
      }
    }
  );

  return router;
}
