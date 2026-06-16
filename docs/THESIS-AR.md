# أطروحة مشروع بلاغ (Balagh / SISMS)
## منصة إدارة البلاغات والطوارئ العامة — الجانب النظري والعملي الكامل

**المنتج:** SISMS — Smart Incident & Service Management System  
**الاسم التجاري:** بلاغ (Balagh)  
**البنية:** Monorepo (npm workspaces) — `backend/` + `frontend/`  
**قاعدة البيانات:** PostgreSQL 16  
**آخر مراجعة:** 2026-05-29

---

# الفصل الأول: المقدمة والإطار العام

## 1.1 فكرة المشروع

بلاغ منصة ويب حكومية/مؤسسية لـ:
- **تقديم بلاغات** من المواطنين (انقطاع كهرباء، مياه، طرق، إلخ).
- **مراجعة واعتماد** البلاغات من موظفي الاعتماد.
- **تحويل البلاغ** إلى الجهة المختصة (فني/وكالة).
- **متابعة SLA** (اتفاقية مستوى الخدمة) والتصعيد التلقائي.
- **تصنيف ذكي** بالذكاء الاصطناعي.
- **قاعدة معرفة** للخدمة الذاتية.
- **لوحات تحليلية** وإشعارات فورية.

## 1.2 أهداف المشروع

| الهدف | التحقق في النظام |
|-------|------------------|
| رقمنة البلاغات | `POST /api/incidents` + واجهة `/user/report` |
| تتبع الحالة | `IncidentStatus` + Timeline + إشعارات Socket.IO |
| SLA والتصعيد | `SlaPolicy` + `SlaManagement` + worker cron |
| تصنيف AI | `AiAnalysisService` + 3 مزودين |
| RBAC | أدوار Prisma + `ProtectedRoute` + middleware |
| تعدد المدن | `City` + `cityId` على المستخدم والبلاغ |
| ثنائية اللغة | i18next ar/en + RTL |
| التدقيق | `AuditLog` على كل تغيير حالة |

## 1.3 نطاق المشروع (In Scope / Out of Scope)

**ضمن النطاق:**
- تسجيل مواطن/موظف، تسجيل دخول، JWT، استعادة كلمة المرور، تأكيد البريد.
- دورة حياة بلاغ كاملة (16 حالة).
- مرفقات، تعليقات، KB، analytics، audit.
- CI/CD + E2E Playwright.

**خارج النطاق الحالي (follow-up):**
- تطبيق جوال native.
- 2FA / SSO حكومي.
- واجهة إدارة allowlists الموظفين (حاليًا env vars).
- إعادة حساب SLA للبلاغات القديمة عند تغيير السياسة.

---

# الفصل الثاني: الأساس النظري للتقنيات

## 2.1 لماذا Monorepo (npm workspaces)؟

**النظرية:** Monorepo يجمع frontend وbackend في مستودع واحد مع مشاركة scripts وCI.

**التطبيق:**
- الجذر: `D:/SSMIS/package.json` — workspaces: `backend`, `frontend`.
- أوامر موحّدة: `npm run dev:backend`, `dev:frontend`, `build`, `test`, `test:e2e`.

**السبب:** تنسيق الإصدارات، CI واحد، وثائق مشتركة، سهولة للفريق الصغير.

---

## 2.2 Node.js + TypeScript + ESM

**النظرية:** Node.js — runtime غير متزامن لـ I/O (HTTP, DB, WebSocket). TypeScript — typing ثابت يقلل الأخطاء. ESM (`"type": "module"`) — import/export حديث.

**التطبيق:**
- `backend/tsconfig.json` — target ES2022, strict.
- كل ملفات `backend/src/*.ts` تُصدَّر بـ `.js` في imports (متطلب ESM).

**السبب:** ecosystem غني، أداء جيد للـ API، TypeScript يناسب مشروع enterprise.

---

## 2.3 Express 5 (Backend HTTP)

**النظرية:** Express — إطار HTTP minimal يعتمد middleware pipeline: كل طلب يمر بسلسلة `(req, res, next)`.

**التطبيق:**
- `backend/src/app.ts` — إنشاء التطبيق، CORS، JSON parser (حد 2MB)، mount routes.
- `backend/src/index.ts` — تشغيل HTTP + Socket.IO على نفس المنفذ.

**لماذا Express وليس Nest/Fastify؟**
- بساطة، مرونة، مناسب لـ MVCS بدون decorators.
- Socket.IO integration مباشر.

**Middleware chain (ترتيب التنفيذ):**
1. CORS (`config/cors.ts`)
2. `express.json()`
3. Routes (`/api/*`)
4. Error handler (`middleware/error.middleware.ts`)

---

## 2.4 Prisma ORM + PostgreSQL

**النظرية:**
- **PostgreSQL** — RDBMS ACID، JSON support، indexes، relations، مناسب للبيانات العلائقية (مستخدمون، بلاغات، SLA).
- **Prisma** — ORM type-safe: schema → client generated → migrations SQL.

**التطبيق:**
- Schema: `backend/prisma/schema.prisma`
- Client: `backend/src/lib/prisma.ts` (singleton)
- Migrations: `backend/prisma/migrations/` (17+ migration)
- Seed: `backend/prisma/seed.ts`

**لماذا Prisma؟**
- Types تلقائية من Schema.
- Migrations versioned.
- Relations واضحة في schema واحد.

**لماذا PostgreSQL؟**
- Production-grade، Docker جاهز، CI يستخدم postgres:16-alpine.

---

## 2.5 Zod (التحقق من البيانات)

**النظرية:** Schema validation runtime — يتحقق من env وbody/query قبل الوصول للـ service.

**التطبيق:**
- `backend/src/config/env.ts` — `envSchema` لكل متغيرات البيئة.
- Routes — schemas لـ login, register, incident create, status update.

**السبب:** fail-fast عند startup (JWT ضعيف في production) + رسائل خطأ موحّدة للAPI.

---

## 2.6 JWT + bcrypt (المصادقة)

**النظرية:**
- **bcrypt** — hashing one-way لكلمات المرور (cost 10) — مقاوم rainbow tables.
- **JWT** — token موقّع يحمل `{ sub, email, role }` بدون session server-side.

**التطبيق:**
- `auth.service.ts` — hash/compare + sign.
- `auth-cookies.ts` — HttpOnly cookie `sisms_token`.
- `auth.middleware.ts` — verify JWT → `req.user`.
- `auth-token.repository.ts` — tokens reset/verify مخزّنة SHA-256 (ليس plain text).

**لماذا cookie + Bearer؟**
- Cookie: أمان XSS (HttpOnly) للمتصفح.
- Bearer: Socket.IO handshake + API clients.

---

## 2.7 Socket.IO (Real-time)

**النظرية:** WebSocket مع fallback polling — rooms للbroadcast selective.

**التطبيق:**
- Server: `backend/src/socket/socket-server.ts`
- Client: `frontend/src/socket/SocketProvider.tsx`
- Pattern: `IRealTimeEmitter` — abstraction للاختبارات.

**Events:**
| الاتجاه | Event | الغرض |
|---------|-------|-------|
| Client→Server | `joinIncident` | غرفة بلاغ للتحديث الفوري |
| Server→Client | `notification:new` | إشعار جديد |
| Server→Client | `incident:updated` | تغيير حالة/SLA |
| Server→Client | `comment:created` | تعليق جديد |
| Server→Client | `cities:updated` | تحديث قائمة المدن |

**لماذا Socket.IO؟**
- متطلب المشروع: إشعارات فورية + تحديث timeline بدون refresh.

---

## 2.8 React 19 + Vite 6 (Frontend)

**النظرية:**
- **React** — component-based UI، virtual DOM، hooks.
- **Vite** — dev server سريع (ESM native)، HMR، build بـ Rollup.

**التطبيق:**
- Entry: `frontend/index.html` → `main.tsx` → `App.tsx`
- Build output: `frontend/dist`

**Proxy في التطوير** (`vite.config.ts`):
```
/api, /health, /uploads, /socket.io → localhost:4000
```

**السبب:** React ecosystem + Vite أسرع من CRA/webpack للتطوير.

---

## 2.9 Redux Toolkit + TanStack Query

**النظرية — فصل State:**
| النوع | الأداة | أمثلة |
|-------|--------|-------|
| Client/UI state | Redux | auth session, theme, sidebar, selected city |
| Server state | TanStack Query | incidents, dashboard, KB, notifications |

**Redux slices:**
- `authSlice` — user + status (unknown/authenticated/unauthenticated)
- `citySlice` — `sisms_city_id` persisted
- `uiSlice` — theme dark/light, sidebar

**TanStack Query:**
- Cache + invalidation عند mutation أو socket event.
- Hooks: `useIncidents`, `useDashboard`, `useKnowledgeBase`, إلخ.

**لماذا الاثنان معًا؟**
- Redux: state يعيش خارج server (session UI).
- Query: caching/refetch/stale-while-revalidate للAPI — لا تخزين incidents في Redux.

---

## 2.10 Tailwind CSS v4 + Design Tokens

**النظرية:** Utility-first CSS + CSS variables للـ theming.

**التطبيق:**
- `frontend/src/theme/tokens.css` — palette Balagh civic navy.
- `frontend/src/index.css` — `@theme inline` يربط tokens بـ Tailwind.
- `frontend/src/theme/classes.ts` — semantic compositions (`btnPrimary`, `cardPadding`).

**السبب:** consistency، dark mode، RTL، سرعة UI.

---

## 2.11 i18next (الترجمة و RTL)

**النظرية:** i18n — فصل النصوص عن الكود. RTL — `dir="rtl"` للعربية.

**التطبيق:**
- `locales/ar.json`, `en.json`
- `LocaleSync.tsx` — يحدّث `html lang dir`
- Default: العربية (`fallbackLng: "ar"`)
- Fonts: Cairo (AR) + Inter (EN)

---

## 2.12 Recharts (Analytics)

**النظرية:** React chart library declarative.

**التطبيق:**
- `DashboardCharts`, `DepartmentPerformanceChart`, `TechnicianWorkloadChart`
- ألوان من `theme/colors.ts` — متزامنة مع tokens.

---

## 2.13 Vitest + Supertest + Playwright (Testing)

| الأداة | المستوى | الموقع |
|--------|---------|--------|
| Vitest | Unit + Integration | backend + frontend |
| Supertest | HTTP integration | backend `*.integration.test.ts` |
| Playwright | E2E UI | `e2e/critical-flow.spec.ts` |

**CI:** `.github/workflows/ci.yml` — postgres service + migrate + seed + test + build + e2e.

---

## 2.14 node-cron (SLA Worker)

**النظرية:** Scheduled jobs — كل دقيقة فحص SLA.

**التطبيق:**
- In-process: `index.ts` when `SLA_CRON_IN_API=true`
- Standalone: `npm run worker:sla` → `worker/sla-worker.ts`

---

## 2.15 Multer (File Upload)

**النظرية:** multipart/form-data parsing.

**التطبيق:**
- Memory storage → `LocalFileStorage` → `backend/uploads/{incidentId}/`
- Citizens: images only. Staff/tech: any MIME.
- `PROTECT_UPLOADS=true` → download عبر API مصادق.

---

## 2.16 AI Providers (Strategy Pattern)

**النظرية:** Strategy — swap implementation via env.

| Provider | Class | متى |
|----------|-------|-----|
| stub | StubAiProvider | dev/test |
| enhanced | EnhancedRuleBasedAiProvider | production بدون API key |
| gemini | GoogleGeminiAiProvider | production + GOOGLE_AI_API_KEY |

**Factory:** `createAiProvider.ts` reads `AI_PROVIDER`.

---

# الفصل الثالث: المعمارية — نظريًا وعمليًا

## 3.1 معمارية Backend (Layered / MVCS)

```
HTTP Request
    ↓
Routes (Controller)     ← validation Zod, auth middleware
    ↓
Services (Business)     ← orchestration, notifications, AI, SLA
    ↓
Repositories (DAL)    ← Prisma queries only
    ↓
PostgreSQL
```

**Domain layer (pure):** `backend/src/domain/` — rules بدون I/O:
- `incident-status-machine.ts` — transitions
- `incident-access.ts` — من يرى أي بلاغ
- `staff-registration.ts` — eligibility موظف
- `categories.ts` — catalogue تصنيف AI

**Composition Root:** `bootstrap/container.ts` — `buildDependencies(io)` يحقن كل services.

**Design Patterns المستخدمة:**
| Pattern | الملف | السبب |
|---------|-------|-------|
| Repository | `repositories/*.ts` | فصل DB |
| Strategy | `IAiProvider` | AI swappable |
| Factory | `createAiProvider`, `createExpressApp` | wiring |
| State Machine | `incident-status-machine.ts` | حالات بلاغ |
| Adapter | `IRealTimeEmitter`, `IFileStorage` | testability |
| Null Object | `NoOpRealTimeEmitter` | worker/tests |
| DI Manual | `container.ts` | no framework overhead |

## 3.2 معمارية Frontend

```
Browser
    ↓
React Router (AppRouter)
    ↓
ProtectedRoute (RBAC)
    ↓
Layout (User/Staff/Admin/Tech)
    ↓
Pages + Components
    ↓
TanStack Query hooks → Axios → /api (proxy)
    ↓
SocketProvider → realtime invalidation
```

**Provider tree** (`App.tsx`):
Redux Provider → QueryClientProvider → SocketProvider → BrowserRouter → AuthBootstrap → Routes

---

# الفصل الرابع: قاعدة البيانات — التصميم الكامل

## 4.1 مخطط ER (علاقات رئيسية)

```
City 1───* User
City 1───* ServiceDepartment
City 1───* Incident
City 1───1 SlaPolicy

User 1───* Incident (creator)
User 1───* Incident (technician)
User 1───* Comment
User 1───* Notification
User 1───* AuthToken

Incident 1───* Comment
Incident 1───* Attachment
Incident 1───1 SlaManagement
Incident 1───1 AiAnalysis
Incident 1───* AuditLog

Category 1───* Incident
Category 1───* KnowledgeBase

ServiceDepartment *───1 User (defaultTechnician)
```

## 4.2 الجداول بالتفصيل

### `cities` — المدن/المحافظات
| عمود | النوع | الغرض |
|------|-------|-------|
| id | INT PK | معرّف |
| code | STRING UNIQUE | مثل DAMASCUS |
| name_ar, name_en | STRING | عرض ثنائي اللغة |
| is_active | BOOL | إظهار في login/register |

**أين تُستخدم:** login city picker، scoping analytics، SLA per city.

### `users` — المستخدمون
| عمود | النوع | الغرض |
|------|-------|-------|
| id | UUID | PK |
| email | UNIQUE | login |
| password_hash | STRING | bcrypt |
| role | ENUM Role | EMPLOYEE/TECHNICIAN/ADMIN |
| department | STRING | "Citizen" للمواطن |
| city_id | INT? FK | مدينة المستخدم |
| email_verified_at | DATETIME? | gate اختياري |

**Mapping UI:**
- EMPLOYEE → مواطن → `/user`
- ADMIN + admin@sisms.local → مشرف → `/admin`
- ADMIN + غير ذلك → موظف اعتماد → `/employee`
- TECHNICIAN → فني/جهة → `/tech`

### `auth_tokens` — reset/verify
| عمود | الغرض |
|------|-------|
| token_hash | SHA-256 للraw token |
| type | VERIFY_EMAIL / RESET_PASSWORD |
| expires_at | 24h verify, 1h reset |
| used_at | one-time use |

### `service_departments` — الجهات/المديريات
| عمود | الغرض |
|------|-------|
| city_id + code | UNIQUE per city |
| default_technician_id | الفني الافتراضي عند الاعتماد |

### `incidents` — البلاغات (قلب النظام)
| عمود | الغرض |
|------|-------|
| status | IncidentStatus (16 قيمة) |
| priority | LOW/MEDIUM/HIGH |
| creator_id | المواطن |
| technician_id | الفني المعيّن |
| service_department_id | الجهة المسؤولة |
| category_id | تصنيف |
| city_id | مدينة البلاغ |
| resolution_summary | مطلوب عند CLOSED |
| cancel_reason | عند إلغاء المواطن |

**Indexes:** creatorId, technicianId, status, cityId, createdAt — للقوائم والتحليلات.

### `sla_management` — SLA per incident
| عمود | الغرض |
|------|-------|
| due_date | deadline |
| escalation_level | 0..3 |
| warning_sent_at | تنبيه قبل 2 ساعة |
| last_escalated_at | cooldown |

### `sla_settings` — سياسة per city
| عمود | default | الغرض |
|------|---------|-------|
| high_priority_days | 2 | HIGH |
| medium_priority_days | 3 | MEDIUM |
| low_priority_days | 7 | LOW |
| wait_period_days | 1 | بين escalations |

### `ai_analysis` — نتيجة AI
| عمود | الغرض |
|------|-------|
| predicted_category_id | التصنيف |
| confidence_score | Decimal(5,4) |
| is_duplicate_of | بلاغ مكرر |
| suggested_kb_id | مقالة KB مقترحة |

### `knowledge_base` — قاعدة المعرفة
| عمود | الغرض |
|------|-------|
| is_published | public vs draft |
| category_id | ربط بالتصنيف |

### `audit_logs` — سجل تدقيق
| عمود | الغرض |
|------|-------|
| action | STATUS_CHANGE, ESCALATION, … |
| old_value, new_value | diff |

### `notifications` — إشعارات
| عمود | الغرض |
|------|-------|
| type | STATUS_CHANGED, SLA_WARNING, … |
| is_read | bell UI |

### `city_requests` — طلبات مدن جديدة
| عمود | الغرض |
|------|-------|
| status | PENDING/APPROVED/REJECTED |
| created_city_id | عند الموافقة |

## 4.3 Enums

### IncidentStatus (16)
```
NEW → IN_PROGRESS → [operational states] → CLOSED/RESOLVED/COMPLETED
                    → CANCELLED_BY_CITIZEN
                    → UNPROCESSABLE → CLOSED_WITHOUT_SOLUTION
```

### Role
```
EMPLOYEE    = مواطن
ADMIN       = موظف اعتماد أو مشرف (split by email)
TECHNICIAN  = جهة/فني
```

---

# الفصل الخامس: Backend — خطوة بخطوة

## 5.1 Bootstrap (`index.ts`)

1. Load env → `getEnv()` Zod validation.
2. Create HTTP server + attach Socket.IO.
3. `buildDependencies(io)` — wire 20+ services.
4. `createExpressApp(deps)` — mount routes.
5. Optional: `node-cron` every minute → `SlaEscalationProcessor`.
6. Listen PORT (default 4000).

## 5.2 تسجيل مواطن (Citizen Register)

**Route:** `POST /api/auth/register/citizen`  
**Files:** `auth.routes.ts` → `auth.service.ts` → `user.repository.ts`

**Steps:**
1. Validate body (fullName, email, password, cityId?).
2. Check email unique.
3. `bcrypt.hash(password, 10)`.
4. Create User: role=EMPLOYEE, department="Citizen".
5. Generate verify token → `auth_tokens` (hashed).
6. `EmailService.send()` verify link.
7. `jwt.sign` → set HttpOnly cookie.
8. Return user (without password).

**Frontend:** `RegisterCitizenPage` → react-hook-form → API.

## 5.3 تسجيل موظف (Staff Register)

**Route:** `POST /api/auth/register/staff`  
**Domain:** `staff-registration.ts`

**Steps:**
1. Validate employee number + email.
2. Check domain in `STAFF_REGISTRATION_EMAIL_DOMAINS` **OR** number in `STAFF_REGISTRATION_EMPLOYEE_NUMBERS`.
3. Create User: role=ADMIN.
4. Same verify + JWT flow.

## 5.4 Login

**Route:** `POST /api/auth/login`

**Steps:**
1. Find user by email.
2. `bcrypt.compare`.
3. If `REQUIRE_EMAIL_VERIFICATION` && !emailVerifiedAt → 403.
4. Issue JWT cookie.
5. Frontend: `AuthBootstrap` → `GET /api/users/me` → Redux auth.

**City requirement:** LoginPage + `CityDropdown` — city required before submit.

## 5.5 إنشاء بلاغ

**Route:** `POST /api/incidents`  
**Role:** EMPLOYEE  
**Service:** `incident.service.ts`

**Steps:**
1. Validate title, description, location, priority?, cityId from user context.
2. Insert Incident status=NEW.
3. `AiAnalysisService.analyze()` — classify + duplicate check + KB suggestion.
4. `SlaService.createForIncident()` — dueDate from city policy + priority.
5. `AuditService.log(CREATED)`.
6. `NotificationService` → notify admins + socket `incident:created`.
7. Return incident with relations.

**Frontend:** `ReportIncidentPage` → mutation → redirect `/user/incidents/:id`.

## 5.6 اعتماد وتحويل (Approve & Forward)

**Route:** `POST /api/incidents/:id/approve`  
**Role:** ADMIN (staff approver)

**Steps:**
1. Assert incident status=NEW.
2. Validate serviceDepartmentId (same city).
3. Set technician = department.defaultTechnician.
4. status → IN_PROGRESS.
5. Audit + notifications + socket.

**Frontend:** `IncidentDetailPage` — dropdown `#approve-dept` + approve button.

## 5.7 تحديث الحالة (Technician)

**Route:** `PATCH /api/incidents/:id/status`  
**Role:** TECHNICIAN  
**Domain:** `canTransition(from, to)`

**Steps:**
1. Load current status.
2. `canTransition` — reject invalid.
3. If CLOSED → require resolutionSummary ≥ 10 chars.
4. Update status, resolvedAt/endTime if terminal.
5. Audit + notify creator + socket.

## 5.8 إلغاء المواطن

**Route:** `POST /api/incidents/:id/cancel`  
**Role:** EMPLOYEE (creator only, non-terminal)

## 5.9 SLA Escalation (كل دقيقة)

**File:** `jobs/sla-escalation.processor.ts`

**Phase 1 — Warnings:**
- dueDate - 2h reached, warningSentAt null → notify SLA_WARNING.

**Phase 2 — Escalations:**
- past dueDate, level < 3, cooldown elapsed → level++, audit ESCALATION, notify.

**Excluded statuses:** CLOSED, RESOLVED, COMPLETED, CANCELLED, CLOSED_WITHOUT_SOLUTION.

## 5.10 AI Classification

**File:** `services/ai-analysis.service.ts`

1. Load public-emergency categories (`domain/categories.ts`).
2. Check duplicate open incident (same title).
3. Call provider.classify({ title, description }).
4. Find published KB for category.
5. Persist AiAnalysis.

---

# الفصل السادس: Frontend — خطوة بخطوة

## 6.1 Routing (`AppRouter.tsx`)

**Public:** `/`, `/login`, `/register/*`, `/kb`, auth flows.

**Protected:**
| Path prefix | Role | Layout |
|-------------|------|--------|
| `/user` | EMPLOYEE | UserLayout |
| `/employee` | ADMIN staff | StaffLayout |
| `/admin` | ADMIN system | AdminLayout |
| `/tech` | TECHNICIAN | TechnicianLayout |

**ProtectedRoute checks:**
- auth.status !== unauthenticated
- role match
- adminZone (staff vs system)
- pending city request → block

## 6.2 Session Bootstrap

1. App mount → `AuthBootstrap`.
2. `GET /api/users/me` (cookie auto-sent).
3. 200 → dispatch setUser, status=authenticated.
4. 401 → status=unauthenticated.

## 6.3 Citizen Dashboard (`EmployeeHomePage`)

**Data hooks:**
- `useDashboardSummary(cityId)`
- `useIncidentsRecent`
- `DashboardCharts`

**Components:** KPI grid, recent incidents table, charts.

## 6.4 Incident Detail (مشترك لكل الأدوار)

**File:** `pages/incidents/IncidentDetailPage.tsx`

**Props:** `listPath`, `adminIncidentTools`

**Sections:**
- Header + StatusBadge + PriorityIcon
- Routing (department, technician)
- Description + MapBlock
- IncidentAttachments
- Sidebar: SLA panel, quick status
- Timeline + comments
- Role-specific: approve (staff), status change (tech), cancel (citizen)

**Realtime:** `useIncidentRealtime(id)` — join room, invalidate on events.

## 6.5 Admin Pages

| Page | Path | API |
|------|------|-----|
| Users | `/admin/users` | `/api/users` |
| Audit | `/admin/audit` | `/api/audit-logs` |
| SLA | `/admin/sla` | `/api/system/sla-policy` |
| KB Approval | `/admin/kb/approval` | `/api/knowledge-base/drafts` |
| City requests | AdminHome panel | `/api/system/city-requests` |

## 6.6 Realtime Flow

1. Login → SocketProvider connects with credentials.
2. Join `user:{userId}` room automatically.
3. `useRealtimeAlerts` — toast + sound on `notification:new`.
4. Incident detail — `joinIncident` room.
5. On event → `queryClient.invalidateQueries`.

---

# الفصل السابع: الأمان — نظريًا وتطبيقيًا

| التهديد | الحماية | الملف |
|---------|---------|-------|
| Password leak | bcrypt hash | auth.service |
| Session hijack | HttpOnly Secure cookie | auth-cookies |
| Weak JWT prod | Zod min 32 chars | env.ts |
| Brute force login | rateLimit 200/30 per 15min | auth.routes |
| Unauthorized access | JWT middleware + RBAC | auth + rbac middleware |
| IDOR incidents | assertIncidentAccess | incident-access.ts |
| Path traversal uploads | resolveAbsolute | LocalFileStorage |
| Direct file access | PROTECT_UPLOADS API | app.ts |
| CSRF (partial) | SameSite cookie | auth-cookies |
| Info leak 500 | generic message prod | error.middleware |

---

# الفصل الثامن: الاختبار والجودة

## 8.1 Backend Tests

| File | Coverage |
|------|----------|
| auth.integration.test.ts | login, register, reset password |
| incident-assignment.integration.test.ts | full workflow |
| incident-operations.integration.test.ts | priority, audit, analytics |
| incident-cancel.integration.test.ts | cancel + SLA stats |
| system.integration.test.ts | KB, dashboards, cities |
| domain/*.test.ts | status machine, access rules |
| ai/*.test.ts | enhanced + gemini helpers |

## 8.2 Frontend Tests

| File | Coverage |
|------|----------|
| authPaths.test.ts | role routing |
| cityMatch.test.ts | city validation |
| incidentStatusFilters.test.ts | filters |
| getSocketUrl.test.ts | socket URL |

## 8.3 E2E (Playwright)

`e2e/critical-flow.spec.ts`:
- Citizen report → approver forward → agency close
- Registration hub
- Admin SLA save
- Forgot password smoke

---

# الفصل التاسع: النشر (Deployment)

**Docs:** `docs/DEPLOYMENT.md`

1. PostgreSQL migrate: `prisma:deploy`
2. Build: `npm run build`
3. Backend: `node dist/index.js` PORT 4000
4. Frontend: serve `dist/` via nginx
5. Proxy: `/api`, `/socket.io` (WebSocket)
6. Env production checklist:
   - JWT_SECRET 32+
   - APP_PUBLIC_URL
   - CORS_ORIGINS
   - PROTECT_UPLOADS=true
   - SLA_CRON_IN_API=false + separate worker
   - SMTP (for email)
7. Backup: PostgreSQL + `backend/uploads/`

**Docker:** حاليًا postgres only (`docker-compose.yml`).

**CI:** GitHub Actions on push/PR to main.

---

# الفصل العاشر: خريطة التقنيات — أين ولماذا (ملخص سريع)

| التقنية | أين | لماذا |
|---------|-----|-------|
| Node.js | backend runtime | I/O async, ecosystem |
| TypeScript | backend + frontend | type safety |
| Express 5 | backend/src/app.ts | REST API |
| Prisma | backend/prisma | ORM + migrations |
| PostgreSQL | DATABASE_URL | relational data |
| Zod | env + routes | validation |
| bcryptjs | auth.service | password hash |
| jsonwebtoken | auth.service | sessions |
| Socket.IO | index.ts + SocketProvider | realtime |
| node-cron | sla worker | scheduled SLA |
| Multer | incidents.routes | uploads |
| React 19 | frontend | UI |
| Vite 6 | vite.config | build/dev |
| React Router 7 | AppRouter | SPA routing |
| Redux Toolkit | store/ | client state |
| TanStack Query | api/hooks | server cache |
| Axios | api/axios.ts | HTTP |
| Tailwind v4 | index.css | styling |
| i18next | i18n/config | ar/en |
| Recharts | analytics/ | charts |
| Framer Motion | motion/ | animations |
| react-hook-form | login, report | forms |
| Vitest | tests | unit/integration |
| Playwright | e2e/ | end-to-end |
| GitHub Actions | .github/workflows | CI |

---

# الفصل الحادي عشر: دورة حياة البلاغ (Diagram)

```
[مواطن] ──create──► NEW
                        │
              [موظف اعتماد] approve + pick agency
                        ▼
                  IN_PROGRESS ──► assigned technician
                        │
              [فني/جهة] status updates
                        │
        ┌───────────────┼───────────────┐
        ▼               ▼               ▼
   NEEDS_INFO    IN_EXECUTION      WAITING_*
        │               │               │
        └───────────────┴───────────────┘
                        │
                        ▼
              RESOLVED / COMPLETED
                        │
                        ▼
                    CLOSED

[مواطن] cancel (while open) ──► CANCELLED_BY_CITIZEN
[فني] UNPROCESSABLE ──► CLOSED_WITHOUT_SOLUTION
```

**SLA parallel track:**
```
create → dueDate set → warning (-2h) → overdue → escalate (max 3 levels)
```

---

# الفصل الثاني عشر: هيكل الملفات الكامل

```
SSMIS/
├── backend/
│   ├── prisma/schema.prisma, migrations/, seed.ts
│   └── src/
│       ├── index.ts, app.ts
│       ├── bootstrap/container.ts, demoData.ts
│       ├── config/env.ts, cors.ts
│       ├── auth/
│       ├── domain/          ← business rules pure
│       ├── routes/          ← 9 route modules
│       ├── services/        ← use cases
│       ├── repositories/    ← Prisma DAL
│       ├── middleware/
│       ├── jobs/, worker/
│       └── socket/
├── frontend/
│   └── src/
│       ├── api/hooks/       ← TanStack Query
│       ├── components/      ← UI by domain
│       ├── pages/           ← route screens
│       ├── routes/          ← AppRouter
│       ├── store/           ← Redux
│       ├── theme/           ← design system
│       ├── locales/         ← ar/en
│       └── socket/
├── e2e/                     ← Playwright
├── docs/                    ← documentation
├── docker-compose.yml       ← PostgreSQL
└── .github/workflows/ci.yml
```

---

# الفصل الثالث عشر: حسابات Demo

| الدور | Email | Password | المسار |
|-------|-------|----------|--------|
| مواطن | user@sisms.local | Password123! | /user |
| موظف اعتماد | employee@sisms.local | Password123! | /employee |
| مشرف نظام | admin@sisms.local | Password123! | /admin |
| فني | tech@sisms.local | Password123! | /tech |
| جهة كهرباء | agency-electricity@sisms.local | Password123! | /tech |

---

# الفصل الرابع عشر: API Reference (ملخص)

### Auth `/api/auth`
POST register/citizen, register/staff, login, logout, forgot-password, reset-password, verify-email, resend-verification

### Incidents `/api/incidents`
POST /, GET /, GET /recent, GET /:id, POST /:id/cancel, PATCH /:id/status, POST /:id/approve, PATCH /:id/priority, PATCH /:id/assign, comments, attachments

### System `/api/system`
dashboard, sla-policy, sla-stats, notifications, city-requests

### Others
/api/users, /api/cities, /api/departments, /api/knowledge-base, /api/dashboard, /api/audit-logs

---

# الفصل الخامس عشر: الخلاصة والتوصيات

## ما تم إنجازه
منصة full-stack متكاملة: RBAC، multi-city، incident lifecycle، AI، SLA، KB، realtime، i18n، CI/E2E.

## للأطروحة — نقاط المناقشة
1. **Layered architecture** vs microservices — لماذا monolith مناسب للمرحلة.
2. **Strategy pattern** في AI — extensibility.
3. **State machine** للحالات — correctness.
4. **Separation Redux vs Query** — modern React data fetching.
5. **SLA as background job** — reliability vs in-process cron.

## gaps للإنتاج الكامل
- SMTP production wiring
- Observability (logs/metrics)
- Frontend test coverage expansion
- Full Docker stack

---

# ملحق أ: متغيرات البيئة

| Variable | Required | Description |
|----------|----------|-------------|
| DATABASE_URL | Yes | PostgreSQL |
| JWT_SECRET | Yes | min 32 prod |
| PORT | No | 4000 |
| APP_PUBLIC_URL | No | email links |
| CORS_ORIGINS | No | allowed origins |
| AI_PROVIDER | No | stub/enhanced/gemini |
| REQUIRE_EMAIL_VERIFICATION | No | login gate |
| PROTECT_UPLOADS | No | secure attachments |
| SLA_CRON_IN_API | No | false + worker in prod |
| STAFF_REGISTRATION_* | No | staff allowlists |

---

# ملحق ب: مراجع الملفات الأساسية

| الموضوع | الملف |
|---------|-------|
| Schema | backend/prisma/schema.prisma |
| DI | backend/src/bootstrap/container.ts |
| Status machine | backend/src/domain/incident-status-machine.ts |
| Incident service | backend/src/services/incident.service.ts |
| Auth | backend/src/services/auth.service.ts |
| Router | frontend/src/routes/AppRouter.tsx |
| Auth paths | frontend/src/utils/authPaths.ts |
| Design tokens | frontend/src/theme/tokens.css |
| CI | .github/workflows/ci.yml |

---

*هذه الوثيقة مرجع أطروحة شامل — نظري (لماذا كل تقنية) + عملي (أين وكيف خطوة بخطوة + قاعدة البيانات). للنسخ في Word: استورد Markdown أو انسخ الأقسام حسب فصول الأطروحة (مقدمة، إطار نظري، تحليل، تصميم، تنفيذ، اختبار، خلاصة).*
