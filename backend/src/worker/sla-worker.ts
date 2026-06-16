/**
 * Standalone SLA escalation worker — run separately from the HTTP API in production.
 * Usage: npm run worker:sla -w backend
 */
import cron from "node-cron";
import { SlaRepository } from "../repositories/sla.repository.js";
import { SlaPolicyRepository } from "../repositories/sla-policy.repository.js";
import { UserRepository } from "../repositories/user.repository.js";
import { AuditLogRepository } from "../repositories/audit-log.repository.js";
import { NotificationRepository } from "../repositories/notification.repository.js";
import { AuditService } from "../services/audit.service.js";
import { NotificationService } from "../services/notification.service.js";
import { SlaPolicyService } from "../services/sla-policy.service.js";
import { NoOpRealTimeEmitter } from "../services/realtime/IRealTimeEmitter.js";
import { SlaEscalationProcessor } from "../jobs/sla-escalation.processor.js";
import { disconnectPrisma } from "../lib/prisma.js";

const policyService = new SlaPolicyService(new SlaPolicyRepository());
const userRepo = new UserRepository();
const processor = new SlaEscalationProcessor(
  new SlaRepository(),
  userRepo,
  new NotificationService(new NotificationRepository(), new NoOpRealTimeEmitter(), userRepo),
  new AuditService(new AuditLogRepository()),
  policyService
);

cron.schedule("* * * * *", () => {
  void processor.runOnce();
});

console.log("Balagh SLA worker started (escalation check every minute)");

process.on("SIGINT", () => {
  void disconnectPrisma().then(() => process.exit(0));
});
process.on("SIGTERM", () => {
  void disconnectPrisma().then(() => process.exit(0));
});
