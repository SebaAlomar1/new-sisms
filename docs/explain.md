# بلاغ (Balagh) — وثيقة مشروع التخرج

> **الغرض من هذه الوثيقة:** شرح منظم لمشروع التخرج يربط الفكرة بالتنفيذ الفعلي في الكود، ويُعدّ المرجع الأساسي لمناقشة اللجنة.  
> **آخر تحديث:** يعكس الحالة الفعلية للمستودع (Frontend + Backend + PostgreSQL).  
> **المستودع:** Monorepo في الجذر — `frontend/` و `backend/` و `e2e/`.

---

## فهرس المحتويات

1. [الملخص التنفيذي](#1-الملخص-التنفيذي)
2. [فكرة المشروع](#2-فكرة-المشروع)
3. [تحليل النظام: المستخدمون والأدوار والوظائف](#3-تحليل-النظام-المستخدمون-والأدوار-والوظائف)
4. [المعمارية وفائدتها](#4-المعمارية-وفائدتها)
5. [سير عمل النظام خطوة بخطوة](#5-سير-عمل-النظام-خطوة-بخطوة)
6. [قاعدة البيانات](#6-قاعدة-البيانات)
7. [الواجهة الخلفية (Backend)](#7-الواجهة-الخلفية-backend)
8. [الواجهة الأمامية (Frontend)](#8-الواجهة-الأمامية-frontend)
9. [التقنيات المستخدمة ومبررات الاختيار](#9-التقنيات-المستخدمة-ومبررات-الاختيار)
10. [الربط بين المتطلب والتنفيذ](#10-الربط-بين-المتطلب-والتنفيذ)
11. [نقاط المناقشة أمام لجنة التخرج](#11-نقاط-المناقشة-أمام-لجنة-التخرج)
12. [التشغيل والحسابات التجريبية](#12-التشغيل-والحسابات-التجريبية)

---

## 1. الملخص التنفيذي

### 1.1 ما هو المشروع؟

**بلاغ (Balagh)** منصة ويب لاستقبال **بلاغات الحوادث والطوارئ العامة**، وتمريرها عبر مسار منظم: مواطن يُبلّغ → موظف اعتماد يراجع ويوجّه → جهة معنية تنفّذ وتغلق — مع تتبع الحالة، واتفاقيات مستوى الخدمة (SLA)، سجل تدقيق (Audit)، تحليلات إدارية، ومركز معرفة.

### 1.2 المشكلة التي يعالجها

| التحدي | كيف يعالجه النظام |
|--------|-------------------|
| تشتت البلاغات بين الجهات | قناة موحّدة + توجيه صريح لقسم خدمة (`ServiceDepartment`) |
| غياب التتبع | حالات بلاغ واضحة (16 حالة) + خط زمني + إشعارات |
| ضعف الشفافية | `AuditLog` لكل إجراء مهم |
| تأخر الاستجابة | SLA بمواعيد نهائية + تحذير + تصعيد تلقائي |
| تكرار الأسئلة | مركز معرفة (KB) + تصنيف ذكي بالذكاء الاصطناعي |

### 1.3 نطاق المستودع

| المسار | الوصف |
|--------|--------|
| `frontend/` | تطبيق React (SPA) — المنفذ `5173` في التطوير |
| `backend/` | API Express + Prisma — المنفذ `4000` |
| `e2e/` | اختبارات Playwright |
| `docs/explain.md` | هذه الوثيقة |

---

## 2. فكرة المشروع

### 2.1 السيناريو الأساسي (مبسّط)

1. **مواطن** يسجّل بلاغاً (عنوان، وصف، موقع، صورة اختيارية).
2. النظام يُصنّف البلاغ تلقائياً (فئة + أولوية) ويُنشئ موعد SLA.
3. البلاغ يبقى بحالة **`NEW`** (بانتظار الاعتماد) دون تعيين جهة.
4. **موظف الاعتماد** (`ADMIN` في قاعدة البيانات) يراجع البلاغ ويختار **الجهة المعنية** (مثلاً: قسم المياه).
5. النظام يُعيّن حساب الجهة الافتراضي ويحوّل الحالة إلى **`IN_PROGRESS`**.
6. **الجهة المعنية** (`TECHNICIAN`) تنفّذ الميداني، تحدّث الحالة، وتُغلق مع ملخص الحل.
7. المواطن يتابع التحديثات عبر الواجهة والإشعارات الفورية.

### 2.2 الجهات العشرة في النظام

مصدرها: `backend/src/domain/org-departments.ts`

| الرمز | القسم (عربي) |
|-------|--------------|
| `WATER` | قسم المياه |
| `ELECTRICITY` | قسم الكهرباء |
| `HEALTH` | قسم الصحة والإسعاف |
| `FIRE` | قسم الحرائق |
| `ROADS` | قسم الطرق والمواصلات |
| `TELECOM` | قسم الاتصالات |
| `ENVIRONMENT` | قسم البيئة والتلوث |
| `SAFETY` | قسم الأمن والسلامة |
| `DISASTER` | قسم الطقس والكوارث الطبيعية |
| `PUBLIC_SERVICES` | قسم الخدمات العامة |

كل قسم مرتبط بحساب فني افتراضي (`defaultTechnicianId`) يستقبل البلاغات الموجّهة إليه.

### 2.3 تنبيه مهم: أسماء الأدوار في الكود

في قاعدة البيانات والكود تُستخدم أسماء إنجليزية تاريخية. **يجب توضيحها للجنة:**

| قيمة `Role` في Prisma | المعنى في مشروع التخرج | المسار بعد الدخول |
|----------------------|------------------------|-------------------|
| `EMPLOYEE` | المواطن / المُبلِّغ | `/employee` |
| `ADMIN` | موظف الاعتماد والتوجيه + الإدارة | `/admin` |
| `TECHNICIAN` | الجهة المعنية (حساب القسم) | `/tech` |

> **للمناقشة:** `EMPLOYEE` لا يعني «موظف حكومة» بل **المستخدم المُبلِّغ**. موظف الاعتماد مخزّن كـ `ADMIN`.

### 2.4 الفرق بين التصنيف والقسم

| المفهوم | الجدول | الغرض |
|---------|--------|--------|
| **التصنيف (Category)** | `categories` | يحدده الذكاء الاصطناعي عند الإنشاء (نوع المشكلة: مياه، كهرباء…) |
| **قسم الخدمة (ServiceDepartment)** | `service_departments` | يختاره موظف الاعتماد عند التوجيه (إلى أي جهة تُرسل) |

غالباً يتطابقان منطقياً (10 تصنيفات طوارئ = 10 أقسام)، لكنهما يخدمان مرحلتين مختلفتين في سير العمل.

---

## 3. تحليل النظام: المستخدمون والأدوار والوظائف

### 3.1 التحكم بالصلاحيات (RBAC)

| المكوّن | الملف | الوظيفة |
|---------|-------|---------|
| تعريف الأدوار | `backend/prisma/schema.prisma` — `enum Role` | EMPLOYEE, TECHNICIAN, ADMIN |
| فلاتر الاستعلام | `backend/src/domain/incident-access.ts` | من يرى أي بلاغات |
| حماية المسارات | `backend/src/middleware/rbac.middleware.ts` — `requireRoles()` | رفض 403 إن لم يكن الدور مسموحاً |
| المصادقة | `backend/src/middleware/auth.middleware.ts` | JWT في الطلب |

**قواعد الوصول للبلاغات:**

| الدور | ما يراه |
|-------|---------|
| `EMPLOYEE` | بلاغاته التي أنشأها فقط |
| `ADMIN` | كل البلاغات غير المغلقة نهائياً (`adminIncidentWhere`) |
| `TECHNICIAN` | البلاغات المعيّنة له فقط (`technicianId = userId`) |

### 3.2 الوظائف حسب الدور

| الدور | الوظائف الرئيسية | الصفحات / المكوّنات |
|-------|------------------|---------------------|
| **EMPLOYEE** | إنشاء بلاغ، متابعة، تعليقات، مرفقات، KB | `ReportIncidentPage`, `EmployeeHomePage`, `IncidentsListPage` |
| **ADMIN** | اعتماد وتوجيه، إدارة مستخدمين، KB، تدقيق، SLA، تحليلات | `AdminHomePage`, `IncidentDetailPage` (أدوات اعتماد), `AdminUsersPage`, `AdminAuditLogsPage`, `AdminSlaSettingsPage` |
| **TECHNICIAN** | معالجة المعيّن، تحديث حالة، إغلاق، مسودات KB | `TechnicianHomePage`, `IncidentDetailPage`, `TechnicianKbDraftPage` |
| **عام (زائر)** | الصفحة الرئيسية، KB عامة، تسجيل/دخول | `HomePage`, `KnowledgeSearchPage`, `LoginPage` |

### 3.3 حالات الاستخدام (Use Cases)

| # | الحالة | الممثل | النتيجة |
|---|--------|--------|---------|
| UC-01 | تسجيل بلاغ جديد | EMPLOYEE | بلاغ `NEW` + AI + SLA + إشعار للإدارة |
| UC-02 | اعتماد وتوجيه بلاغ | ADMIN | `IN_PROGRESS` + تعيين جهة + فني |
| UC-03 | تحديث حالة ميدانية | TECHNICIAN | انتقال مسموح حسب آلة الحالات |
| UC-04 | إغلاق بلاغ | TECHNICIAN | `CLOSED`/`COMPLETED` + `resolutionSummary` |
| UC-05 | إضافة تعليق | الجميع (حسب الوصول) | سجل في `comments` |
| UC-06 | رفع مرفق | EMPLOYEE (صور فقط) / TECHNICIAN / ADMIN | ملف في `uploads/` + `attachments` |
| UC-07 | مراجعة سجل التدقيق | ADMIN | قراءة `audit_logs` |
| UC-08 | عرض تحليلات | ADMIN / EMPLOYEE / TECHNICIAN | لوحات KPI ومخططات حسب النطاق |

### 3.4 خريطة المسارات (Frontend)

مصدرها: `frontend/src/routes/AppRouter.tsx`

```
/                    → الصفحة الرئيسية
/login, /register    → المصادقة
/kb                  → مركز المعرفة (عام)
/employee            → لوحة المواطن
/employee/report     → إنشاء بلاغ
/employee/incidents  → قائمة بلاغاتي
/admin               → لوحة الإدارة
/admin/incidents     → كل البلاغات
/admin/users         → إدارة المستخدمين
/admin/audit         → سجل التدقيق
/admin/sla           → إعدادات SLA
/tech                → لوحة الجهة
/tech/incidents      → بلاغات معيّنة لي
```

---

## 4. المعمارية وفائدتها

### 4.1 نظرة عامة

```mermaid
flowchart TB
  subgraph client [طبقة_العرض]
    ReactSPA["React SPA — Vite"]
    Redux["Redux — auth/theme"]
    Query["TanStack Query — API cache"]
  end
  subgraph api [طبقة_الخدمات]
    Express["Express Routes"]
    Services["Services — منطق الأعمال"]
    Domain["Domain — قواعد ثابتة"]
  end
  subgraph data [طبقة_البيانات]
    Repos["Repositories"]
    Prisma["Prisma ORM"]
    PG[("PostgreSQL")]
  end
  subgraph cross [خدمات_مساندة]
    Socket["Socket.IO — تحديث فوري"]
    Cron["node-cron — SLA"]
    AI["AI Provider"]
    Storage["Local File Storage"]
  end
  ReactSPA --> Express
  ReactSPA --> Socket
  Express --> Services
  Services --> Domain
  Services --> Repos
  Repos --> Prisma
  Prisma --> PG
  Services --> AI
  Services --> Storage
  Cron --> Services
```

### 4.2 طبقات Backend

| الطبقة | المسار | المسؤولية |
|--------|--------|-----------|
| **Entry** | `backend/src/index.ts` | HTTP server + Socket.IO + cron SLA |
| **App** | `backend/src/app.ts` | CORS, JSON, تجميع المسارات |
| **Routes** | `backend/src/routes/*.routes.ts` | HTTP endpoints + Zod validation |
| **Services** | `backend/src/services/` | قواعد الأعمال، تنسيق العمليات |
| **Repositories** | `backend/src/repositories/` | استعلامات Prisma المعزولة |
| **Domain** | `backend/src/domain/` | آلة حالات، صلاحيات، أقسام، تصنيفات |
| **Jobs** | `backend/src/jobs/sla-escalation.processor.ts` | تحذير وتصعيد SLA |

### 4.3 حقن التبعيات (Dependency Injection)

ملف `backend/src/bootstrap/container.ts` يبني كل التبعيات مرة واحدة:

- Repositories → Services → Routes
- `SocketIoEmitter` للتحديث الفوري
- `createAiProvider(env)` لاختيار مزوّد الذكاء الاصطناعي

**الفائدة:** اختبار أسهل، فصل واضح، تغيير التنفيذ (مثلاً تخزين الملفات) دون لمس المسارات.

### 4.4 فوائد المعمارية (للمناقشة)

| المبدأ | التطبيق في المشروع | الفائدة |
|--------|-------------------|---------|
| **فصل المسؤوليات** | Routes لا تلمس Prisma مباشرة | صيانة واختبار |
| **Domain Layer** | `canTransition()` منفصلة عن HTTP | قواعد أعمال قابلة لإعادة الاستخدام |
| **Monorepo** | frontend + backend معاً | إصدارات متزامنة، اختبارات موحّدة |
| **REST + WebSocket** | API للعمليات + Socket للإشعارات | توازن بين البساطة والتفاعل الفوري |
| **Typed ORM** | Prisma + TypeScript | أخطاء أقل في وقت التطوير |

---

## 5. سير عمل النظام خطوة بخطوة

### 5.1 مخطط التسلسل

```mermaid
sequenceDiagram
  participant Citizen as مواطن_EMPLOYEE
  participant API as Backend_API
  participant AI as AiAnalysisService
  participant SLA as SlaService
  participant Admin as موظف_ADMIN
  participant Agency as جهة_TECHNICIAN
  participant DB as PostgreSQL

  Citizen->>API: POST /api/incidents
  API->>AI: classifyForNewIncident
  AI-->>API: category + priority + confidence
  API->>DB: INSERT incident status=NEW
  API->>AI: persistForIncident
  API->>SLA: ensureSlaForIncident
  API-->>Citizen: 201 + تفاصيل البلاغ

  Admin->>API: POST /api/incidents/:id/approve
  API->>DB: serviceDepartment + technicianId
  API->>DB: status=IN_PROGRESS
  API-->>Admin: بلاغ محدّث

  Agency->>API: PATCH /api/incidents/:id/status
  API->>API: canTransition من إلى
  API->>DB: UPDATE status + resolvedAt
  API-->>Agency: بلاغ مغلق
```

### 5.2 مراحل البلاغ بالتفصيل

| # | المرحلة | من ينفّذ | الحالة | ماذا يحدث في الكود |
|---|---------|----------|--------|-------------------|
| 1 | إنشاء | EMPLOYEE | `NEW` | `IncidentService.createForEmployee()` |
| 2 | تصنيف AI | النظام | — | `AiAnalysisService.classifyForNewIncident()` |
| 3 | SLA | النظام | — | `SlaService.ensureSlaForIncident()` |
| 4 | اعتماد | ADMIN | `IN_PROGRESS` | `approveAndForward()` + `serviceDepartmentId` |
| 5 | تنفيذ | TECHNICIAN | حالات تشغيلية | `updateStatus()` + `canTransition()` |
| 6 | إغلاق | TECHNICIAN | `CLOSED` / `COMPLETED` / … | `resolutionSummary` إلزامي لبعض الحالات |

### 5.3 آلة حالات البلاغ (16 حالة)

مصدرها: `backend/src/domain/incident-status-machine.ts`

**جدول الحالات الست عشرة:**

| الحالة | المعنى | نهائية؟ |
|--------|--------|---------|
| `NEW` | بلاغ جديد بانتظار اعتماد الموظف | لا |
| `PENDING_ROUTING` | بانتظار التوجيه (مسار بديل من NEW) | لا |
| `IN_PROGRESS` | وُجّه للجهة وقيد المعالجة | لا |
| `IN_EXECUTION` | تنفيذ ميداني جارٍ | لا |
| `NEEDS_INFO` | يحتاج معلومات إضافية (توافق قديم) | لا |
| `WAITING_PARTS` | انتظار قطع غيار | لا |
| `WAITING_OTHER_ENTITY` | انتظار جهة أخرى | لا |
| `TRANSFERRED_TO_OTHER_DEPT` | محوّل لقسم آخر | لا |
| `PARTIALLY_PROCESSED` | معالج جزئياً | لا |
| `DELAYED` | متأخر | لا |
| `RESOLVED` | تم الحل (قبل الإغلاق النهائي) | لا |
| `COMPLETED` | مكتمل | لا (يُغلق بعدها) |
| `UNPROCESSABLE` | غير قابل للمعالجة | لا |
| `CLOSED` | مغلق | **نعم** |
| `CLOSED_WITHOUT_SOLUTION` | مغلق دون حل | **نعم** |
| `CANCELLED_BY_CITIZEN` | ألغاه المبلّغ | **نعم** |

**من يغيّر الحالة:**
- **TECHNICIAN** فقط عبر `PATCH /api/incidents/:id/status`
- **ADMIN** يعتمد من `NEW` عبر `POST /api/incidents/:id/approve` (ليس تغيير حالة حر)

### 5.4 الذكاء الاصطناعي عند الإنشاء

| المزوّد (`AI_PROVIDER`) | الملف | السلوك |
|--------------------------|-------|--------|
| `stub` | `StubAiProvider` | تصنيف ثابت للتطوير |
| `enhanced` | `EnhancedRuleBasedAiProvider` | قواعد + كلمات مفتاحية عربية/إنجليزية |
| `gemini` | `GoogleGeminiAiProvider` | Google Gemini مع fallback إلى enhanced |

**المخرجات:** `predictedCategoryId`, `confidenceScore`, `suggestedPriority`, اقتراح مقال KB إن وُجد.

### 5.5 SLA والتصعيد

1. عند الإنشاء: سجل `sla_management` + `dueDate` حسب الأولوية وسياسة `sla_policy`.
2. عامل cron كل دقيقة (`SLA_CRON_IN_API=true` في `index.ts`) أو `npm run worker:sla`.
3. **تحذير** قبل الموعد (`SLA_WARNING`) — `SlaEscalationProcessor.runDeadlineWarnings()`.
4. **تصعيد** عند التأخر (`ESCALATION`) — حتى `maxEscalationLevels`.

### 5.6 التدقيق (Audit)

كل إجراء مهم يُسجَّل في `audit_logs`:

- `INCIDENT_CREATED`, `APPROVED_AND_FORWARDED`, `STATUS_CHANGE`, `ASSIGNED`, …
- الحقول: `actorId`, `action`, `oldValue`, `newValue`, `createdAt`

---

## 6. قاعدة البيانات

### 6.1 مخطط العلاقات (ER)

```mermaid
erDiagram
  User ||--o{ Incident : creates
  User ||--o{ Incident : assigned_to
  User ||--o{ Comment : writes
  User ||--o{ AuditLog : performs
  User ||--o{ Notification : receives
  User ||--o| ServiceDepartment : default_technician
  ServiceDepartment ||--o{ Incident : routes
  Category ||--o{ Incident : classifies
  Category ||--o{ KnowledgeBase : groups
  Category ||--o{ AiAnalysis : predicted
  Incident ||--o| SlaManagement : has
  Incident ||--o| AiAnalysis : has
  Incident ||--o{ Comment : has
  Incident ||--o{ Attachment : has
  Incident ||--o{ AuditLog : logged_in
  Incident ||--o{ Notification : triggers
  KnowledgeBase ||--o{ AiAnalysis : suggested
```

### 6.2 الجداول (12 جدولاً)

مصدر الحقيقة: `backend/prisma/schema.prisma`

---

#### 6.2.1 `users` — المستخدمون

| الحقل | النوع | الغرض |
|-------|-------|--------|
| `id` | UUID | المعرّف الفريد |
| `full_name` | String | الاسم الظاهر |
| `email` | String (unique) | تسجيل الدخول |
| `password_hash` | String | كلمة مرور مشفّرة (bcrypt) |
| `role` | Role enum | EMPLOYEE / TECHNICIAN / ADMIN |
| `department` | String | نص وصفي للقسم |
| `created_at` | DateTime | تاريخ الإنشاء |

**العلاقات:** منشئ بلاغات، فني معيّن، تعليقات، تدقيق، إشعارات، فني افتراضي لقسم.

---

#### 6.2.2 `service_departments` — أقسام الخدمة

| الحقل | النوع | الغرض |
|-------|-------|--------|
| `id` | Int | المعرّف |
| `code` | String (unique) | WATER, ELECTRICITY, … |
| `name_ar`, `name_en` | String | الاسم ثنائي اللغة |
| `sort_order` | Int | ترتيب العرض |
| `is_active` | Boolean | تفعيل/إخفاء من القوائم |
| `default_technician_id` | UUID? | حساب الجهة المستقبِل |

**الهدف:** ربط كل بلاغ موجّه بجهة تنفيذية محددة.

---

#### 6.2.3 `categories` — التصنيفات

| الحقل | الغرض |
|-------|--------|
| `name`, `description` | نوع المشكلة (10 تصنيفات طوارئ) |

**الهدف:** تصنيف البلاغ عند الإنشاء (AI) وربط مقالات KB.

---

#### 6.2.4 `incidents` — البلاغات (الجدول المركزي)

| الحقل | الغرض |
|-------|--------|
| `title`, `description`, `location` | محتوى البلاغ |
| `priority` | LOW / MEDIUM / HIGH |
| `status` | حالة سير العمل (16 قيمة) |
| `creator_id` | المواطن المُبلِّغ |
| `technician_id` | الجهة المعيّنة (بعد الاعتماد) |
| `service_department_id` | القسم الموجّه إليه |
| `category_id` | التصنيف من AI |
| `resolution_summary` | ملخص الحل عند الإغلاق |
| `created_at`, `updated_at`, `resolved_at` | الطوابع الزمنية |

**فهارس:** `creator_id`, `technician_id`, `service_department_id`, `status`, `category_id`, `created_at`

---

#### 6.2.5 `comments` — التعليقات

| الحقل | الغرض |
|-------|--------|
| `incident_id`, `user_id`, `comment_text` | تعليق على بلاغ |

**حذف متتابع:** `onDelete: Cascade` مع البلاغ.

---

#### 6.2.6 `attachments` — المرفقات

| الحقل | الغرض |
|-------|--------|
| `file_path`, `file_type` | مسار الملف ونوعه في `uploads/` |

---

#### 6.2.7 `knowledge_base` — مركز المعرفة

| الحقل | الغرض |
|-------|--------|
| `title`, `content` | المقال |
| `category_id`, `author_id` | التصنيف والمؤلف |
| `is_published` | منشور للعامة أم مسودة |

---

#### 6.2.8 `sla_management` — إدارة SLA لكل بلاغ

| الحقل | الغرض |
|-------|--------|
| `incident_id` (unique) | بلاغ واحد = سجل SLA واحد |
| `due_date` | الموعد النهائي |
| `escalation_level` | مستوى التصعيد الحالي |
| `is_escalated` | هل تم التصعيد |
| `last_escalated_at`, `warning_sent_at` | طوابع التحذير والتصعيد |

---

#### 6.2.9 `sla_policy` — سياسة SLA العامة (سجل واحد id=1)

| الحقل | الغرض |
|-------|--------|
| `hours_high/medium/low` | ساعات الحل حسب الأولوية |
| `max_escalation_levels` | أقصى مستويات تصعيد |
| `cooldown_hours` | فترة انتظار بين تصعيدين |

---

#### 6.2.10 `ai_analysis` — تحليل الذكاء الاصطناعي

| الحقل | الغرض |
|-------|--------|
| `predicted_category_id` | التصنيف المتوقع |
| `confidence_score` | درجة الثقة |
| `is_duplicate_of` | اقتراح تكرار |
| `suggested_kb_id` | مقال KB مقترح |

---

#### 6.2.11 `audit_logs` — سجل التدقيق

| الحقل | الغرض |
|-------|--------|
| `action`, `old_value`, `new_value` | ماذا تغيّر ومن |
| `actor_id` | من نفّذ الإجراء |

---

#### 6.2.12 `notifications` — الإشعارات

| الحقل | الغرض |
|-------|--------|
| `type` | STATUS_CHANGED, ESCALATION, ASSIGNED, … |
| `message`, `is_read` | نص الإشعار وحالة القراءة |
| `user_id`, `incident_id` | المستلم والبلاغ المرتبط |

---

### 6.3 التعدادات (Enums) المهمة

| Enum | القيم | الاستخدام |
|------|-------|-----------|
| `Role` | EMPLOYEE, TECHNICIAN, ADMIN | صلاحيات |
| `IncidentStatus` | 16 حالة | سير العمل |
| `IncidentPriority` | LOW, MEDIUM, HIGH | SLA + عرض |
| `NotificationType` | 6 أنواع (انظر أدناه) | إشعارات |

**أنواع الإشعارات (`NotificationType`):**

| النوع | متى يُرسَل |
|-------|-----------|
| `INCIDENT_CREATED` | عند إنشاء بلاغ جديد |
| `ASSIGNED` | عند تعيين فني |
| `STATUS_CHANGED` | عند تغيير الحالة |
| `NEW_COMMENT` | عند تعليق جديد |
| `SLA_WARNING` | اقتراب موعد SLA |
| `ESCALATION` | تصعيد SLA |

---

## 7. الواجهة الخلفية (Backend)

### 7.1 نقطة الدخول والمسارات

**الدخول:** `backend/src/index.ts` — HTTP + Socket.IO + cron

**المسارات الرئيسية** (`backend/src/app.ts`):

| Prefix | الغرض |
|--------|--------|
| `GET /health` | فحص صحة API |
| `/api/auth` | تسجيل، دخول، خروج |
| `/api/users` | الملف الشخصي، إدارة المستخدمين |
| `/api/incidents` | دورة حياة البلاغ |
| `/api/knowledge-base` | مركز المعرفة |
| `/api/dashboard` | تحليلات المدير |
| `/api/departments` | أقسام الخدمة |
| `/api/audit-logs` | سجل التدقيق |
| `/api/system` | ملخص لوحات + إشعارات + SLA policy |
| `/uploads` | ملفات مرفوعة |

### 7.2 واجهة البلاغات (API)

مصدرها: `backend/src/routes/incidents.routes.ts`

| Method | Path | الدور | الوظيفة |
|--------|------|-------|---------|
| POST | `/api/incidents` | EMPLOYEE | إنشاء بلاغ |
| GET | `/api/incidents` | الكل | قائمة/صفحات مع فلاتر |
| GET | `/api/incidents/recent` | الكل | أحدث البلاغات للوحة |
| GET | `/api/incidents/:id` | الكل | تفاصيل + خط زمني |
| POST | `/api/incidents/:id/approve` | ADMIN | اعتماد وتوجيه |
| PATCH | `/api/incidents/:id/status` | TECHNICIAN | تغيير الحالة |
| PATCH | `/api/incidents/:id/assign` | ADMIN | إعادة تعيين فني |
| POST/GET | `/api/incidents/:id/comments` | الكل | تعليقات |
| POST/GET | `/api/incidents/:id/attachments` | الكل | مرفقات |

### 7.3 الوحدات الرئيسية

| الوحدة | الملف | الوظيفة |
|--------|-------|---------|
| المصادقة | `auth.service.ts` | JWT + bcrypt |
| البلاغات | `incident.service.ts` | إنشاء، اعتماد، حالة، قوائم |
| التعليقات | `comment.service.ts` | إضافة وقراءة |
| المرفقات | `attachment.service.ts` | رفع + قيود نوع الملف |
| SLA | `sla.service.ts` + `sla-escalation.processor.ts` | مواعيد وتصعيد |
| الإشعارات | `notification.service.ts` | DB + Socket.IO |
| التدقيق | `audit.service.ts` | تسجيل الإجراءات |
| التحليلات | `dashboard.service.ts` | KPI + مخططات |
| KB | `knowledge-base.service.ts` | مقالات وبحث |
| AI | `ai-analysis.service.ts` | تصنيف عند الإنشاء |

### 7.4 التحديث الفوري (Realtime)

- **Socket.IO** في `backend/src/socket/socket-server.ts`
- `SocketIoEmitter` يبث للمستخدمين عند تغيير بلاغ أو إشعار جديد
- Frontend: `socket.io-client` + `useIncidentRealtime` hook

### 7.5 الاختبارات

| النوع | الملفات / الأمر |
|-------|-----------------|
| وحدة + تكامل Backend | `vitest` — `*.test.ts`, `*.integration.test.ts` |
| Frontend | `frontend` — vitest |
| E2E | `npm run test:e2e` — Playwright |

---

## 8. الواجهة الأمامية (Frontend)

### 8.1 التقنيات

| التقنية | الاستخدام |
|---------|-----------|
| React 19 | واجهة المستخدم |
| Vite | بناء وتطوير سريع |
| TypeScript | أمان الأنواع |
| Tailwind CSS 4 | تصميم |
| Redux Toolkit | auth + theme |
| TanStack Query | جلب API + cache |
| react-i18next | عربي / إنجليزي |
| Recharts | مخططات لوحة التحكم |
| Framer Motion | حركات واجهة |
| react-hook-form | نماذج |

### 8.2 هيكل الواجهة

| المجلد | المحتوى |
|--------|---------|
| `pages/` | صفحات حسب الدور |
| `components/` | مكوّنات مشتركة (جداول، مخططات، UI) |
| `api/hooks/` | React Query hooks للـ API |
| `locales/` | `ar.json`, `en.json` |
| `theme/` | tokens وأنماط موحّدة |

### 8.3 لوحات التحكم والمخططات

| المكوّن | الغرض |
|---------|--------|
| `DashboardKpiGrid` | بطاقات KPI |
| `IncidentsOverviewChart` | بلاغات شهرية (مدير) |
| `DepartmentPerformanceChart` | أداء الأقسام |
| `TechnicianWorkloadChart` | عبء الفنيين |
| `DashboardCharts` | مخططات حسب الدور (موظف/فني) |
| `StatusOverviewWidget` | توزيع الحالات |
| `SlaSummaryWidget` | أداء SLA |

---

## 9. التقنيات المستخدمة ومبررات الاختيار

| التقنية | لماذا اختيرت في هذا المشروع |
|---------|------------------------------|
| **PostgreSQL** | علاقات معقدة (بلاغ ← قسم ← فني ← تدقيق)، تكامل ACID، مناسب للبيانات الحكومية |
| **Prisma ORM** | مخطط typed، migrations، seed — يقلل أخطاء SQL |
| **Express 5** | REST بسيط وواضح، مناسب لمشروع أكاديمي قابل للشرح |
| **TypeScript** | طبقتان (frontend/backend) بنفس اللغة — صيانة أسهل |
| **JWT** | مصادقة stateless للـ SPA |
| **Socket.IO** | إشعارات وتحديث بلاغ فوري دون polling |
| **Zod** | تحقق من مدخلات API في المسارات |
| **React + Vite** | SPA سريعة، مكوّنات قابلة لإعادة الاستخدام |
| **TanStack Query** | إدارة حالة الخادم (cache, refetch) |
| **bcryptjs** | تشفير كلمات المرور |
| **node-cron** | جدولة SLA داخل API أو worker منفصل |
| **Multer** | رفع الملفات |
| **Vitest + Supertest** | اختبارات backend سريعة |
| **Playwright** | اختبار E2E للمسارات الحرجة |
| **Recharts** | مخططات تفاعلية في لوحة المدير |
| **Google Gemini (اختياري)** | تصنيف ذكي مع fallback محلي |

---

## 10. الربط بين المتطلب والتنفيذ

| المتطلب الوظيفي | التنفيذ الفعلي |
|-----------------|----------------|
| مواطن يُرسل بلاغاً مع موقع | `POST /api/incidents` + `location` في schema + `ReportIncidentPage` |
| لا يختار المواطن الجهة | لا `serviceDepartmentId` عند الإنشاء — `createForEmployee` |
| موظف يعتمد ويوجّه | `POST /api/incidents/:id/approve` + `approveAndForward()` |
| جهة تنفّذ وتغلق | `PATCH /api/incidents/:id/status` + `canTransition()` |
| تصنيف تلقائي | `AiAnalysisService` + جدول `ai_analysis` |
| مواعيد SLA | `sla_management` + `sla_policy` + cron |
| تحذير وتصعيد | `SlaEscalationProcessor` |
| شفافية وتدقيق | `audit_logs` + `AdminAuditLogsPage` |
| إشعارات | `notifications` + Socket.IO |
| مركز معرفة | `knowledge_base` + `KnowledgeSearchPage` |
| تحليلات إدارية | `dashboard.service` + `AdminHomePage` |
| صلاحيات حسب الدور | `incident-access.ts` + `requireRoles()` |
| دعم عربي | `react-i18next` + `ar.json` |
| رفع صورة من المواطن | `attachment.service` — صور فقط لـ EMPLOYEE |

---

## 11. نقاط المناقشة أمام لجنة التخرج

### 11.1 أسئلة عامة عن الفكرة

**س: ما المشكلة التي يحلها مشروعكم؟**  
**ج:** توحيد استقبال بلاغات الطوارئ العامة في قناة رقمية واحدة، مع مسار واضح: اعتماد → توجيه لجهة → تنفيذ → إغلاق، بدل الفوضى والمتابعة اليدوية.

**س: لماذا ثلاثة أدوار فقط؟**  
**ج:** تمثّل سلسلة الإمداد الفعلية: مُبلِّغ، معتمد، منفّذ. إضافة أدوار أكثر (مثلاً مراقب منفصل) ممكنة لكنها تزيد التعقيد دون حاجة في نطاق التخرج.

**س: لماذا اسم الدور EMPLOYEE للمواطن؟**  
**ج:** اسم تقني تاريخي في الكود. المعنى الواقعي «مستخدم/مواطن مُبلِّغ» ويوضّح في الوثيقة والواجهة العربية.

---

### 11.2 أسئلة عن المعمارية

**س: ما نوع المعمارية المستخدمة؟**  
**ج:** **معمارية طبقات (Layered):** Routes → Services → Repositories → Prisma → PostgreSQL، مع طبقة Domain منفصلة للقواعد الثابتة.

**س: ما فائدة فصل Domain عن Services؟**  
**ج:** مثال: `canTransition(from, to)` في `incident-status-machine.ts` تُختبر دون HTTP. أي تغيير في قواعد الانتقال لا يمس المسارات.

**س: لماذا Monorepo؟**  
**ج:** frontend و backend في مشروع واحد — نفس الإصدار، اختبارات موحّدة، سهولة التسليم للجنة.

**س: كيف تتعاملون مع التحديث الفوري؟**  
**ج:** Socket.IO يبث عند تغيير بلاغ. البديل (polling) أبسط لكن أثقل على الشبكة.

---

### 11.3 أسئلة عن قاعدة البيانات

**س: لماذا PostgreSQL وليس MySQL أو MongoDB؟**  
**ج:** علاقات واضحة (مستخدم ← بلاغ ← قسم ← SLA ← تدقيق). PostgreSQL يدعم تكامل البيانات والفهارس والاستعلامات التحليلية. MongoDB أقل ملاءمة لعلاقات FK المعقدة.

**س: ما أهم جدول في النظام؟**  
**ج:** `incidents` — كل الوحدات تدور حوله (تعليقات، مرفقات، SLA، AI، تدقيق).

**س: ما الفرق بين Category و ServiceDepartment؟**  
**ج:** Category = تصنيف تلقائي عند الإنشاء (AI). ServiceDepartment = توجيه يدوي من موظف الاعتماد. مرحلتان مختلفتان في السير.

**س: كيف تضمنون سلامة البيانات عند حذف بلاغ؟**  
**ج:** `onDelete: Cascade` على التعليقات والمرفقات والتدقيق. الإشعارات `SetNull`.

---

### 11.4 أسئلة عن الأمان والصلاحيات

**س: كيف تمنعون تعديل بلاغ غير مصرح به؟**  
**ج:** ثلاث طبقات: JWT (`authMiddleware`) + دور (`requireRoles`) + فلتر في Service (`getDetailForUser`, `technicianCanAccessIncident`).

**س: كيف تُخزَّن كلمات المرور؟**  
**ج:** bcrypt hash في `password_hash` — لا تُخزَّن نصاً صريحاً.

**س: من يستطيع تغيير حالة البلاغ؟**  
**ج:** TECHNICIAN المعيّن فقط، مع التحقق من `canTransition()`. ADMIN يعتمد من NEW عبر endpoint منفصل.

---

### 11.5 أسئلة عن SLA والذكاء الاصطناعي

**س: ماذا يحدث عند تجاوز موعد SLA؟**  
**ج:** إشعار تحذير قبل الموعد، ثم تصعيد تدريجي (`escalation_level`) مع إشعار المدير والفني والمُبلِّغ.

**س: كيف يعمل الذكاء الاصطناعي؟**  
**ج:** عند الإنشاء يُحلَّل العنوان والوصف. المزوّد الافتراضي `enhanced` (قواعد محلية). اختيارياً `gemini` مع fallback تلقائي عند الفشل.

**س: هل النظام يعمل بدون إنترنت للـ AI؟**  
**ج:** نعم — `AI_PROVIDER=enhanced` يعمل محلياً بدون API خارجي.

---

### 11.6 أسئلة عن الاختبار والقيود

**س: كيف اختبرتم النظام؟**  
**ج:** Vitest للوحدة والتكامل (`incident-status-machine.test.ts`, `system.integration.test.ts`)، Playwright لمسارات E2E.

**س: ما قيود المشروع الحالية؟**  
**ج:** تخزين ملفات محلي (ليس S3)، AI rule-based أساسي، حساب فني واحد لكل قسم، لا تطبيق جوال أصلي.

**س: ما التطوير المستقبلي المقترح؟**  
**ج:** تطبيق جوال، خرائط GPS، تكامل SMS، تخزين سحابي، لوحة BI متقدمة، تعدد فنيين لكل قسم.

---

### 11.7 أسئلة سريعة للجنة (مرجع)

| السؤال | إجابة مختصرة |
|--------|--------------|
| كم حالة للبلاغ؟ | 16 حالة في `IncidentStatus` |
| كم قسم خدمة؟ | 10 أقسام طوارئ |
| كم جدولاً؟ | 12 جدولاً في Prisma |
| منفذ API؟ | 4000 |
| منفذ الواجهة؟ | 5173 |
| قاعدة البيانات؟ | PostgreSQL عبر Docker |
| ORM؟ | Prisma 6 |

---

## 12. التشغيل والحسابات التجريبية

### 12.1 المتطلبات

- Node.js 20+
- npm 10+
- Docker (PostgreSQL) أو PostgreSQL 16+

### 12.2 التشغيل السريع

```bash
cd D:\SSMIS
npm install
docker compose up -d
copy .env.example backend\.env
npm run prisma:migrate -w backend
npm run prisma:seed -w backend
npm run dev:backend    # منفذ 4000
npm run dev:frontend   # منفذ 5173
```

- **الواجهة:** http://localhost:5173  
- **API:** http://localhost:4000 — `GET /health`

### 12.3 حسابات تجريبية (بعد seed)

| الدور | البريد | كلمة المرور |
|-------|--------|-------------|
| الدور | البريد | كلمة المرور | المسار |
|-------|--------|-------------|--------|
| مواطن (EMPLOYEE) | `user@sisms.local` | `Password123!` | `/user` |
| موظف اعتماد (ADMIN) | `employee@sisms.local` | `Password123!` | `/employee` |
| مشرف (ADMIN) | `admin@sisms.local` | `Password123!` | `/admin` |
| فني / دعم (TECHNICIAN) | `tech@sisms.local` | `Password123!` | `/tech` |
| جهة (TECHNICIAN) | `agency-water@sisms.local` … | `Password123!` | `/tech` |

### 12.4 أوامر مفيدة

| الأمر | الغرض |
|-------|--------|
| `npm run build` | بناء production |
| `npm run test` | اختبارات Vitest |
| `npm run test:e2e` | Playwright |
| `npm run worker:sla -w backend` | عامل SLA منفصل |
| `npm run seed:demo-users -w backend` | استعادة حسابات demo |

### 12.5 متغيرات بيئة مهمة (`backend/.env`)

| المتغير | الغرض |
|---------|--------|
| `DATABASE_URL` | اتصال PostgreSQL |
| `JWT_SECRET` | توقيع JWT |
| `AI_PROVIDER` | stub / enhanced / gemini |
| `GOOGLE_AI_API_KEY` | عند استخدام gemini |
| `SLA_CRON_IN_API` | true = cron داخل API |

---

## ملحق: هيكل المشروع (مختصر)

```
SSMIS/
├── backend/
│   ├── prisma/schema.prisma    # مخطط قاعدة البيانات
│   ├── src/
│   │   ├── routes/             # HTTP endpoints
│   │   ├── services/           # منطق الأعمال
│   │   ├── repositories/     # Prisma queries
│   │   ├── domain/             # قواعد ثابتة
│   │   ├── jobs/               # SLA processor
│   │   ├── bootstrap/          # DI container
│   │   └── index.ts            # Entry point
│   └── uploads/                # ملفات مرفوعة
├── frontend/
│   └── src/
│       ├── pages/              # صفحات حسب الدور
│       ├── components/         # UI + charts
│       ├── api/hooks/          # React Query
│       └── routes/             # AppRouter
├── e2e/                        # Playwright
└── docs/explain.md             # هذه الوثيقة
```

---

*نهاية وثيقة مشروع التخرج — بلاغ (Balagh)*
