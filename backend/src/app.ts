import cors from "cors";
import express, { type Express } from "express";
import path from "node:path";
import { getEnv, uploadsAreProtected } from "./config/env.js";
import { resolveCorsOrigins } from "./config/cors.js";
import { createCityAccessGuard } from "./middleware/city-access.middleware.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import type { AppDependencies } from "./bootstrap/container.js";
import { createAuthRouter } from "./routes/auth.routes.js";
import { createUsersRouter } from "./routes/users.routes.js";
import { createIncidentsRouter } from "./routes/incidents.routes.js";
import { createKnowledgeBaseRouter } from "./routes/knowledge-base.routes.js";
import { createSystemRouter } from "./routes/system.routes.js";
import { createDashboardRouter } from "./routes/dashboard.routes.js";
import { createDepartmentsRouter } from "./routes/departments.routes.js";
import { createCitiesRouter } from "./routes/cities.routes.js";
import { createAuditRouter } from "./routes/audit.routes.js";

export function createExpressApp(deps: AppDependencies, existingApp?: Express): Express {
  const app = existingApp ?? express();
  const env = getEnv();
  const corsOrigins = resolveCorsOrigins(env);

  if (env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
  }

  app.use(
    cors({
      origin: corsOrigins === true ? true : corsOrigins,
      credentials: true,
    })
  );
  app.use(express.json({ limit: "2mb" }));
  app.use(createCityAccessGuard(deps.cityService));

  app.get("/health", (_req, res) => {
    if (process.env.MAINTENANCE_MODE === "true") {
      res.status(503).json({ status: "maintenance" });
      return;
    }
    res.json({ status: "ok" });
  });

  if (!uploadsAreProtected(env)) {
    app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
  }

  app.use("/api/auth", createAuthRouter(deps.authService));
  app.use("/api/users", createUsersRouter(deps.userService));
  app.use(
    "/api/incidents",
    createIncidentsRouter(
      deps.incidentService,
      deps.commentService,
      deps.attachmentService,
      deps.userService
    )
  );
  app.use("/api/knowledge-base", createKnowledgeBaseRouter(deps.knowledgeBaseService));
  app.use("/api/dashboard", createDashboardRouter(deps.dashboardService));
  app.use("/api/cities", createCitiesRouter(deps.cityService));
  app.use("/api/departments", createDepartmentsRouter(deps.serviceDepartmentRepository));
  app.use("/api/audit-logs", createAuditRouter(deps.auditService));
  app.use(
    "/api/system",
    createSystemRouter(deps.dashboardService, deps.cityService, deps.notificationRepository, deps.slaPolicyService)
  );

  app.use(errorMiddleware);
  return app;
}
