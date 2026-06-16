# SISMS — Master architecture and development roadmap

**Source of truth:** [docs/1-requirements-and-actors.md](1-requirements-and-actors.md), [docs/2-database-schema.md](2-database-schema.md), [docs/3-architecture.md](3-architecture.md), [docs/4-api-and-ui-guidelines.md](4-api-and-ui-guidelines.md).

**Naming note:** Specifications describe **SISMS** (Smart Incident & Service Management System). This roadmap follows that scope.

---

## Appendix A — Visitor vs database roles (decision)

| Concept | Decision |
|--------|----------|
| `POST /api/auth/register` “Employee or Visitor” | **Employee:** creates a `users` row with `role = EMPLOYEE`. **Visitor:** does **not** create a user; visitors use **anonymous** access to `GET /api/knowledge-base/search` only (published articles). No fourth enum value in PostgreSQL. |
| Rationale | Keeps [docs/2-database-schema.md](2-database-schema.md) enum (`EMPLOYEE`, `TECHNICIAN`, `ADMIN`) authoritative; avoids “visitor accounts” with no incident permissions. |
| Technician accounts | Created only by **ADMIN** via `POST /api/users/technicians` (not public register). |

---

## 1. Architecture synthesis

### 1.1 Business capabilities (from requirements)

- Incident lifecycle from creation through resolution with timeline/history.
- Knowledge base (self-service) with media support (conceptually; schema stores `attachments_url` on articles).
- AI-assisted classification, priority, duplicate detection, KB suggestions (internal “actor”).
- SLA tracking, due dates, escalation.
- Dashboards/reporting for volume, resolution time, performance.
- Security: authentication, RBAC, audit logging.
- Real-time: status updates, in-ticket chat, notifications.

### 1.2 Data model (PostgreSQL / Prisma)

Core entities: `users` (UUID, `role` enum), `categories`, `incidents` (status/priority enums, FKs to creator/technician/category), `comments`, `attachments`, `knowledge_base`, `sla_management`, `ai_analysis`, `audit_logs`, `notifications`.

### 1.3 Backend MVCS (strict layering)

| Layer | Responsibility | Forbidden |
|--------|------------------|-----------|
| **Model** | Prisma schema + generated types | — |
| **Repository** | Prisma queries only (DAL) | Business rules, HTTP |
| **Service** | Business rules, orchestration (AI, SLA, notifications, audit) | Direct HTTP concerns |
| **Controller** | Parse/validate request, call service, map to HTTP response | Business logic |
| **Routes** | Wire HTTP verbs/paths to controllers + middleware | Business logic |

**SOLID mapping**

- **SRP:** One service per bounded context (`IncidentService`, `SlaService`, `AiAnalysisService`, `NotificationService`, `KnowledgeBaseService`, `AuthService`).
- **OCP / DIP:** Interfaces for AI provider and file storage; stub/mock in tests.
- **ISP:** Repositories grouped by aggregate (`IncidentRepository`, `UserRepository`, etc.).
- **Liskov:** Provider implementations honor shared contracts + tests.

### 1.4 Frontend architecture

- **React Router:** Role-based layouts (`EmployeeLayout`, `TechnicianLayout`, `AdminLayout`) and protected routes.
- **Redux Toolkit:** `authSlice`, `uiSlice`.
- **React Query:** Server state; custom hooks for incidents, KB, notifications, dashboard.
- **Socket.io client:** Chat + push notifications.
- **Structure:** `components/`, `components/ui/`, `pages/`, `layouts/`, `store/`, `api/`, `hooks/`, `routes/`, `utils/` — primitives then `DataTable`, `StatusBadge`, `PriorityIcon`, `TimelineView`, `RoleGuard`.

### 1.5 Cross-cutting concerns

- **RBAC:** JWT claims; Express middleware; `RoleGuard` + route guards on frontend.
- **Audit:** Mutations on incidents, assignments, status, KB publish — `audit_logs` (incident-scoped per schema).
- **Notifications:** `NotificationService` from domain services.
- **SLA:** `SlaService` + background job for breaches.
- **AI:** `AiAnalysisService` on incident create; controller delegates only.

```mermaid
flowchart LR
  subgraph client [ReactClient]
    Router[ReactRouter]
    RQ[ReactQuery]
    Redux[ReduxToolkit]
    SocketC[SocketClient]
  end
  subgraph api [ExpressAPI]
    Routes[Routes]
    MW[AuthRBAC_MW]
    Ctrl[Controllers]
    Svc[Services]
    Repo[Repositories]
    Prisma[PrismaClient]
  end
  subgraph rt [Realtime]
    SocketS[SocketIO_Server]
  end
  subgraph data [PostgreSQL]
    DB[(DB)]
  end
  client -->|REST_JWT| api
  client --> SocketC
  SocketS --> SocketC
  Routes --> MW --> Ctrl --> Svc --> Repo --> Prisma --> DB
  Svc --> SocketS
```

---

## 2. Milestones (high level)

| ID | Milestone | Outcome |
|----|-----------|---------|
| M0 | Project foundation | Monorepo, env contracts, lint/format, CI skeleton |
| M1 | Database | Prisma schema, migrations, seed |
| M2 | Auth + RBAC | JWT, middleware, frontend auth + protected routes |
| M3 | Incidents core | MVCS, role-scoped queries |
| M4 | Interactions | Comments, attachments, notifications, audit |
| M5 | AI module | `AiAnalysisService` + persistence |
| M6 | SLA + jobs | `sla_management`, worker, escalation |
| M7 | Knowledge base | Drafts, publish, search |
| M8 | Real-time | Socket.io rooms |
| M9 | Admin analytics | Dashboard KPIs + UI |
| M10 | Hardening | Rate limits, error model |
| M11 | Testing | Unit + integration + minimal E2E |
| M12 | Deployment | Migrate deploy, runbooks |

---

## 3. Phased roadmap — ordered implementation

### Phase 0 — Discovery and standards

- API error shape, pagination, env vars (JWT, DB, uploads, AI, CORS).
- Visitor decision: see **Appendix A**.

### Phase 1 — MVCS skeleton (backend)

- Express: `routes` → `controllers` → `services` → `repositories` → Prisma.
- Middleware: JSON, logging, error handler; `GET /health`.

### Phase 2 — Database

- Prisma models per schema; indexes on incidents, notifications, audit_logs, sla_management.
- Seeds: categories, admin, technician, employee (dev).

### Phase 3 — Authentication and users

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/users/me`.
- `GET /api/users/technicians`, `POST /api/users/technicians` (admin).

### Phase 4 — RBAC

- Middleware matrix; frontend `RoleGuard` and route guards.

### Phase 5 — Incidents

- Repositories with scopes; `IncidentService`; filters; status machine; assign.

### Phase 6 — Interactions

- Comments, attachments, notifications.

### Phase 7 — AI

- `AiAnalysisService` with pluggable stub.

### Phase 8 — SLA

- `SlaService`; cron/worker; escalation + audit.

### Phase 9 — Knowledge base

- Articles, publish, search (published for employees; public search for visitors).

### Phase 10 — System

- Dashboard KPIs; notifications list + mark read.

### Phase 11 — Real-time

- Socket.io JWT auth; incident rooms; invalidate React Query on events.

### Phase 12 — Frontend UX

- Three layouts; `TimelineView`; responsive tables.

### Phase 13 — Testing

- Service unit tests with mocks; API integration tests.

### Phase 14 — Deployment

- CI builds; `prisma migrate deploy`; worker notes in [docs/DEPLOYMENT.md](../DEPLOYMENT.md) at repo root.

---

## 4. Task breakdown (epics)

**Epic A — Platform:** repo scripts, `.env.example`, CI.

**Epic B — Data:** Prisma + migrations + seed.

**Epic C — Auth:** `AuthService`, JWT, controllers.

**Epic D — RBAC:** `requireRoles`.

**Epic E — Incidents:** repository + service + FE lists/detail.

**Epic F — Interactions:** comments, uploads, notifications.

**Epic G — AI:** analysis service + repository.

**Epic H — SLA:** service + cron.

**Epic I — KB:** articles + search + publish.

**Epic J — Real-time:** Socket.io server + client provider.

**Epic K — Admin analytics:** dashboard service + page.

**Epic L — Quality & release:** tests + deployment doc.

---

## 5. Professional implementation order (summary)

1. Standards + skeleton → 2. Prisma/DB → 3. Auth → 4. RBAC → 5. Incidents → 6. Interactions → 7. AI → 8. SLA → 9. KB → 10. Dashboard → 11. Socket.io → 12. UX polish → 13. Tests → 14. Deploy.

---

## 6. After each implementation phase

Pause for review before the next phase when working incrementally with stakeholders.
