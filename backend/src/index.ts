import { createServer } from "node:http";
import express from "express";
import { Server } from "socket.io";
import cron from "node-cron";
import { createExpressApp } from "./app.js";
import { buildDependencies } from "./bootstrap/container.js";
import { ensureDemoBootstrap } from "./bootstrap/demoData.js";
import { getEnv } from "./config/env.js";
import { resolveCorsOrigins } from "./config/cors.js";
import { registerSocketServer } from "./socket/socket-server.js";

function main() {
  const env = getEnv();
  const corsOrigin = resolveCorsOrigins(env);

  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: corsOrigin, credentials: true },
  });

  const deps = buildDependencies(io);
  createExpressApp(deps, app);
  registerSocketServer(io);

  if (env.SLA_CRON_IN_API) {
    cron.schedule("* * * * *", () => {
      void deps.slaEscalationProcessor.runOnce();
    });
    console.log("SLA worker enabled in API (warnings + escalations every minute)");
  } else {
    console.log("SLA escalation cron disabled in API (use worker:sla)");
  }

  httpServer.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code === "EADDRINUSE") {
      console.error(
        `Port ${env.PORT} is already in use. Stop the other process or set PORT in .env.\n` +
          `  Windows: netstat -ano | findstr :${env.PORT}  then  taskkill /PID <pid> /F`
      );
      process.exit(1);
    }
    throw err;
  });

  httpServer.listen(env.PORT, () => {
    console.log(`Balagh API listening on port ${env.PORT}`);
    void ensureDemoBootstrap();
  });
}

main();
