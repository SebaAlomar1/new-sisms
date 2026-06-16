import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import { z } from "zod";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { requireRoles } from "../middleware/rbac.middleware.js";
import { optionalAuthMiddleware } from "../middleware/optional-auth.middleware.js";
import { validateBody, validateQuery } from "../middleware/validate.middleware.js";
import { KnowledgeBaseService } from "../services/knowledge-base.service.js";

const searchQuerySchema = z.object({
  q: z.string().min(1),
});

const suggestQuerySchema = z.object({
  q: z.string().min(1).max(120),
});

const articleSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  categoryId: z.coerce.number().int(),
  attachmentsUrl: z.string().optional().nullable(),
});

export function createKnowledgeBaseRouter(kbService: KnowledgeBaseService): Router {
  const router = Router();

  router.get(
    "/categories",
    authMiddleware,
    requireRoles("TECHNICIAN", "ADMIN"),
    async (_req: Request, res: Response, next: NextFunction) => {
      try {
        const rows = await kbService.listCategories();
        res.json(rows);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/drafts",
    authMiddleware,
    requireRoles("ADMIN"),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const rows = await kbService.listUnpublishedDrafts(req.user!.role);
        res.json(rows);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/overview",
    optionalAuthMiddleware,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const raw = req.query.categoryId;
        const categoryId =
          raw !== undefined && raw !== "" ? Number(raw) : undefined;
        if (categoryId !== undefined && Number.isNaN(categoryId)) {
          throw new Error("Invalid categoryId");
        }
        const overview = await kbService.publishedOverview(categoryId);
        res.json(overview);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/suggestions",
    optionalAuthMiddleware,
    validateQuery(suggestQuerySchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { q } = req.validatedQuery as z.infer<typeof suggestQuerySchema>;
        const results = await kbService.suggestPublished(q);
        res.json(results);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/search",
    optionalAuthMiddleware,
    validateQuery(searchQuerySchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { q } = req.validatedQuery as z.infer<typeof searchQuerySchema>;
        const results = await kbService.searchPublished(q);
        res.json(results);
      } catch (e) {
        next(e);
      }
    }
  );

  router.post(
    "/articles",
    authMiddleware,
    requireRoles("TECHNICIAN", "ADMIN"),
    validateBody(articleSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const article = await kbService.createDraft(req.user!.sub, req.user!.role, req.body);
        res.status(201).json(article);
      } catch (e) {
        next(e);
      }
    }
  );

  router.patch(
    "/articles/:id",
    authMiddleware,
    requireRoles("ADMIN"),
    validateBody(articleSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new Error("Invalid id");
        const updated = await kbService.updateDraft(id, req.user!.role, req.body);
        res.json(updated);
      } catch (e) {
        next(e);
      }
    }
  );

  router.delete(
    "/articles/:id",
    authMiddleware,
    requireRoles("ADMIN"),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new Error("Invalid id");
        await kbService.deleteDraft(id, req.user!.role);
        res.status(204).send();
      } catch (e) {
        next(e);
      }
    }
  );

  router.patch(
    "/articles/:id/publish",
    authMiddleware,
    requireRoles("ADMIN"),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new Error("Invalid id");
        const updated = await kbService.publish(id, req.user!.sub, req.user!.role);
        res.json(updated);
      } catch (e) {
        next(e);
      }
    }
  );

  return router;
}
