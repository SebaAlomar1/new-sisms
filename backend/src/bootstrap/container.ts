import type { Server as SocketServer } from "socket.io";
import { UserRepository } from "../repositories/user.repository.js";
import { CategoryRepository } from "../repositories/category.repository.js";
import { IncidentRepository } from "../repositories/incident.repository.js";
import { ServiceDepartmentRepository } from "../repositories/service-department.repository.js";
import { CommentRepository } from "../repositories/comment.repository.js";
import { AttachmentRepository } from "../repositories/attachment.repository.js";
import { KnowledgeBaseRepository } from "../repositories/knowledge-base.repository.js";
import { SlaRepository } from "../repositories/sla.repository.js";
import { SlaPolicyRepository } from "../repositories/sla-policy.repository.js";
import { AiAnalysisRepository } from "../repositories/ai-analysis.repository.js";
import { AuditLogRepository } from "../repositories/audit-log.repository.js";
import { NotificationRepository } from "../repositories/notification.repository.js";
import { AnalyticsRepository } from "../repositories/analytics.repository.js";
import { CityRepository } from "../repositories/city.repository.js";
import { CityRequestRepository } from "../repositories/city-request.repository.js";
import { LocalFileStorage } from "../services/storage/LocalFileStorage.js";
import { createAiProvider } from "../services/ai/createAiProvider.js";
import { getEnv } from "../config/env.js";
import { NoOpRealTimeEmitter } from "../services/realtime/IRealTimeEmitter.js";
import { SocketIoEmitter } from "../services/realtime/SocketIoEmitter.js";
import { AuditService } from "../services/audit.service.js";
import { NotificationService } from "../services/notification.service.js";
import { AuthService } from "../services/auth.service.js";
import { EmailService, resolvePublicAppUrl } from "../services/email.service.js";
import { AuthTokenRepository } from "../repositories/auth-token.repository.js";
import { UserService } from "../services/user.service.js";
import { AiAnalysisService } from "../services/ai-analysis.service.js";
import { SlaService } from "../services/sla.service.js";
import { SlaPolicyService } from "../services/sla-policy.service.js";
import { DashboardService } from "../services/dashboard.service.js";
import { CityService } from "../services/city.service.js";
import { IncidentService } from "../services/incident.service.js";
import { CommentService } from "../services/comment.service.js";
import { AttachmentService } from "../services/attachment.service.js";
import { KnowledgeBaseService } from "../services/knowledge-base.service.js";
import { SlaEscalationProcessor } from "../jobs/sla-escalation.processor.js";
import path from "node:path";

export interface AppDependencies {
  authService: AuthService;
  userService: UserService;
  incidentService: IncidentService;
  serviceDepartmentRepository: ServiceDepartmentRepository;
  auditService: AuditService;
  commentService: CommentService;
  attachmentService: AttachmentService;
  knowledgeBaseService: KnowledgeBaseService;
  dashboardService: DashboardService;
  cityService: CityService;
  notificationRepository: NotificationRepository;
  slaPolicyService: SlaPolicyService;
  slaEscalationProcessor: SlaEscalationProcessor;
}

export function buildDependencies(io: SocketServer | null): AppDependencies {
  const env = getEnv();
  const userRepo = new UserRepository();
  const categoryRepo = new CategoryRepository();
  const incidentRepo = new IncidentRepository();
  const serviceDepartmentRepo = new ServiceDepartmentRepository();
  const commentRepo = new CommentRepository();
  const attachmentRepo = new AttachmentRepository();
  const knowledgeRepo = new KnowledgeBaseRepository();
  const slaRepo = new SlaRepository();
  const slaPolicyRepo = new SlaPolicyRepository();
  const aiRepo = new AiAnalysisRepository();
  const auditLogRepo = new AuditLogRepository();
  const notificationRepo = new NotificationRepository();
  const analyticsRepo = new AnalyticsRepository();
  const cityRepo = new CityRepository();
  const cityRequestRepo = new CityRequestRepository();

  const realtime = io ? new SocketIoEmitter(io) : new NoOpRealTimeEmitter();
  const uploadsRoot = path.join(process.cwd(), "uploads");
  const storage = new LocalFileStorage(uploadsRoot);
  const aiProvider = createAiProvider(env);

  const auditService = new AuditService(auditLogRepo);
  const notificationService = new NotificationService(notificationRepo, realtime, userRepo);
  const mail = new EmailService(resolvePublicAppUrl());
  const authTokenRepo = new AuthTokenRepository();
  const authService = new AuthService(userRepo, authTokenRepo, mail, cityRepo);
  const userService = new UserService(userRepo, cityRepo);
  const slaPolicyService = new SlaPolicyService(slaPolicyRepo);
  const aiAnalysisService = new AiAnalysisService(
    aiRepo,
    categoryRepo,
    incidentRepo,
    knowledgeRepo,
    aiProvider
  );
  const slaService = new SlaService(slaRepo, slaPolicyService);
  const dashboardService = new DashboardService(analyticsRepo, slaPolicyService);
  const cityService = new CityService(cityRepo, cityRequestRepo, userRepo, realtime, slaPolicyService);
  const slaEscalationProcessor = new SlaEscalationProcessor(
    slaRepo,
    userRepo,
    notificationService,
    auditService,
    slaPolicyService
  );
  const attachmentService = new AttachmentService(attachmentRepo, incidentRepo, storage, auditService);
  const commentService = new CommentService(
    commentRepo,
    incidentRepo,
    auditService,
    notificationService,
    realtime
  );
  const knowledgeBaseService = new KnowledgeBaseService(knowledgeRepo, categoryRepo);
  const incidentService = new IncidentService(
    incidentRepo,
    serviceDepartmentRepo,
    commentRepo,
    auditLogRepo,
    aiAnalysisService,
    slaService,
    auditService,
    notificationService,
    realtime,
    userRepo,
    analyticsRepo,
    slaPolicyService
  );

  return {
    authService,
    userService,
    incidentService,
    serviceDepartmentRepository: serviceDepartmentRepo,
    auditService,
    commentService,
    attachmentService,
    knowledgeBaseService,
    dashboardService,
    cityService,
    notificationRepository: notificationRepo,
    slaPolicyService,
    slaEscalationProcessor,
  };
}
