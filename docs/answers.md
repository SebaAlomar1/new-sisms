# أسئلة وأجوبة — مشروع بلاغ (Balagh)

> **ملاحظة سريعة عن الأدوار في الكود:**  
> `EMPLOYEE` = المواطن المُبلِّغ | `ADMIN` = موظف الاعتماد والتوجيه | `TECHNICIAN` = الجهة المعنية  
> للتفاصيل الكاملة انظر [explain.md](explain.md)

---

## القسم 1: أسئلتك المحددة

### 1) كيف تم اتصال الـ Backend مع قاعدة البيانات PostgreSQL؟

الاتصال يمر عبر **Prisma ORM** — وهو الجسر بين Node.js و PostgreSQL.

1. نضع رابط الاتصال في `backend/.env` → متغير `DATABASE_URL`
2. نعرّف الجداول في `backend/prisma/schema.prisma`
3. ننشئ عميلاً واحداً في `backend/src/lib/prisma.ts`:

```typescript
export const prisma = new PrismaClient({ ... });
```

4. ملفات `backend/src/repositories/` تستدعي Prisma مباشرة، مثلاً في `incident.repository.ts`:

```typescript
return prisma.incident.create({ data });
```

5. PostgreSQL يعمل محلياً عبر `docker compose up -d`، ثم `npm run prisma:migrate` لإنشاء الجداول.

**باختصار:** لا نكتب SQL يدوياً في الغالب — Prisma يترجم استدعاءات TypeScript إلى استعلامات PostgreSQL.

---

### 2) كيف تم تطبيق معمارية MVCS في المشروع؟

المشروع يقسّم الكود إلى أربع طبقات واضحة (+ طبقة Domain إضافية):

| الطبقة | المعنى | أين في المشروع | مثال |
|--------|--------|----------------|------|
| **M — Model** | البيانات وقواعد التخزين | `backend/prisma/schema.prisma` + `repositories/` | `IncidentRepository` |
| **V — View** | واجهة المستخدم | `frontend/src/` | `IncidentDetailPage.tsx` |
| **C — Controller** | استقبال طلبات HTTP | `backend/src/routes/` | `incidents.routes.ts` |
| **S — Service** | منطق الأعمال | `backend/src/services/` | `IncidentService` |

**طبقة إضافية — Domain:** قواعد ثابتة لا تعتمد على HTTP في `backend/src/domain/`:
- `incident-status-machine.ts` — هل انتقال الحالة مسموح؟
- `incident-access.ts` — من يرى أي بلاغات؟

**مثال على التدفق:**
```
المستخدم يضغط "إرسال بلاغ"
  → View (ReportIncidentPage)
  → Controller (POST /api/incidents في incidents.routes.ts)
  → Service (incidentService.createForEmployee)
  → Repository (incidentRepository.create)
  → Model/DB (جدول incidents في PostgreSQL)
```

---

### 3) ما فائدة هذا النمط (MVCS)؟

**1. فصل المسؤوليات:** كل طبقة تعرف عملها فقط.
- Route يستقبل الطلب ويرجع JSON — لا يقرر قواعد الأعمال
- Service يقرر ماذا يحدث (اعتماد، توجيه، إغلاق)
- Repository يقرأ/يكتب قاعدة البيانات فقط

**2. سهولة الاختبار:** نختبر `canTransition()` في `incident-status-machine.test.ts` بدون تشغيل Express أو قاعدة بيانات.

**3. سهولة التعديل:** لو غيّرنا من PostgreSQL لقاعدة أخرى، نعدّل Repositories فقط — Services و Routes تبقى كما هي.

**4. وضوح للمناقشة:** عندما يسألونك «أين منطق الاعتماد؟» تجيب مباشرة: `IncidentService.approveAndForward()` في `incident.service.ts`.

---

### 4) كيف تم محاكاة NestJS — توكيل الـ Business Logic إلى Services بدلاً من Controllers؟

في **NestJS** الفكرة: Controller رفيع (يستقبل فقط) + Service سميك (يقرر).  
في مشروعنا بـ **Express** نطبّق نفس الفكرة — لكن بدل `@Controller()` نستخدم ملفات `routes/`.

**الـ Controller عندنا = Route handler رفيع:**

```typescript
// backend/src/routes/incidents.routes.ts
router.post("/", authMiddleware, requireRoles("EMPLOYEE"), validateBody(createIncidentSchema),
  async (req, res, next) => {
    const result = await incidentService.createForEmployee(req.user!.sub, req.body);
    res.status(201).json(result);
  });
```

هنا الـ Route يفعل 3 أشياء فقط: تحقق من الدور → يستدعي Service → يرجع النتيجة.

**المنطق الحقيقي في Service:**

```typescript
// backend/src/services/incident.service.ts
async createForEmployee(employeeId, input) {
  const classified = await this.ai.classifyForNewIncident(...);
  const incident = await this.incidents.create({ status: "NEW", ... });
  await this.sla.ensureSlaForIncident(...);
  await this.audit.logIncidentAction(...);
  await this.notifications.onIncidentCreated(...);
  return this.getDetailForUser(...);
}
```

**الفائدة بخصوص SOLID:**

| المبدأ | كيف يظهر في المشروع |
|--------|---------------------|
| **S — Single Responsibility** | `AuthService` للمصادقة فقط، `IncidentService` للبلاغات فقط، `SlaService` لـ SLA فقط |
| **O — Open/Closed** | إضافة مزوّد AI جديد في `createAiProvider.ts` دون تعديل Routes |
| **D — Dependency Inversion** | Routes تعتمد على `IncidentService` المحقون من `container.ts` — لا تلمس Prisma مباشرة |

**حقن التبعيات (مثل NestJS Module):** ملف `backend/src/bootstrap/container.ts` يبني كل شيء مرة واحدة:

```typescript
const incidentRepo = new IncidentRepository();
const incidentService = new IncidentService(incidentRepo, departments, ai, sla, ...);
// ثم يُمرَّر incidentService إلى createIncidentsRouter(...)
```

---

### 5) أين توجد الـ Controllers في مشروعي؟

**لا يوجد مجلد اسمه `controllers`** — في Express المكافئ هو مجلد **`routes/`**.

| الملف | المسار على API |
|-------|----------------|
| `auth.routes.ts` | `/api/auth` |
| `incidents.routes.ts` | `/api/incidents` |
| `users.routes.ts` | `/api/users` |
| `dashboard.routes.ts` | `/api/dashboard` |
| `knowledge-base.routes.ts` | `/api/knowledge-base` |
| `audit.routes.ts` | `/api/audit-logs` |
| `departments.routes.ts` | `/api/departments` |
| `system.routes.ts` | `/api/system` |

كلها تُسجَّل في `backend/src/app.ts`:

```typescript
app.use("/api/incidents", createIncidentsRouter(deps.incidentService, ...));
```

**عند المناقشة قل:** «Controllers عندنا هي Routes في Express — نفس الدور، اسم مختلف.»

---

### 6) كيف تم بناء بعض الـ APIs بالنسبة للـ Actors (الأدوار)؟

كل Actor له endpoints خاصة + فلترة بيانات. الحماية تمر بثلاث طبقات:

```
الطلب → authMiddleware (هل مسجّل دخول؟)
      → requireRoles (هل دوره مسموح؟)
      → Service + domain (هل يملك هذا البلاغ تحديداً؟)
```

**جدول الـ Actors والـ APIs:**

| Actor | المعنى | مثال API | من يحميه | ماذا يرى |
|-------|--------|----------|----------|----------|
| `EMPLOYEE` | مواطن | `POST /api/incidents` | `requireRoles("EMPLOYEE")` | بلاغاته فقط |
| `EMPLOYEE` | مواطن | `GET /api/incidents` | الكل مسموح | `listForEmployee(userId)` |
| `ADMIN` | موظف اعتماد | `POST /api/incidents/:id/approve` | `requireRoles("ADMIN")` | كل البلاغات غير المغلقة |
| `ADMIN` | موظف اعتماد | `PATCH /api/incidents/:id/assign` | `requireRoles("ADMIN")` | إعادة تعيين فني |
| `TECHNICIAN` | جهة معنية | `PATCH /api/incidents/:id/status` | `requireRoles("TECHNICIAN")` | البلاغات المعيّنة له فقط |

**الملفات المسؤولة:**

- `backend/src/middleware/auth.middleware.ts` — يقرأ JWT ويضع `req.user`
- `backend/src/middleware/rbac.middleware.ts` — `requireRoles("ADMIN")` يرفض 403 إن لم يكن الدور صحيحاً
- `backend/src/domain/incident-access.ts` — فلاتر SQL:
  - `adminIncidentWhere()` — كل البلاغات النشطة
  - `technicianIncidentWhere(userId)` — `technicianId = userId`
- `backend/src/services/incident.service.ts` — `listForUser()` يفرّع حسب `role`:

```typescript
if (role === "ADMIN") return this.incidents.listForAdmin(filters);
if (role === "TECHNICIAN") return this.incidents.listForTechnician(userId, filters);
return this.incidents.listForEmployee(userId, filters);
```

**مثال عملي للمناقشة:**  
مواطن يحاول تغيير حالة بلاغ → `PATCH /status` محمي بـ `requireRoles("TECHNICIAN")` → يرجع **403 Forbidden** مباشرة.

---

## القسم 2: أسئلة إضافية مفيدة للمناقشة

### 7) ما الفرق بين Route و Service و Repository؟

| الطبقة | التشبيه | ماذا تفعل | مثال |
|--------|---------|-----------|------|
| **Route** | الباب | تستقبل HTTP وترد JSON | `incidents.routes.ts` |
| **Service** | المدير | تقرر ماذا يحدث وتنسّق العمليات | `incident.service.ts` |
| **Repository** | أمين المخزن | تقرأ/تكتب قاعدة البيانات فقط | `incident.repository.ts` |

Route لا يعرف SQL. Repository لا يعرف HTTP. Service يربط بينهما.

---

### 8) ما دور مجلد `domain/`؟

قواعد أعمال **ثابتة** لا تعتمد على Express ولا Prisma مباشرة:

- `incident-status-machine.ts` — `canTransition(from, to)` هل الانتقال مسموح؟
- `incident-access.ts` — من يرى أي بلاغات؟
- `org-departments.ts` — الأقسام العشرة
- `categories.ts` — التصنيفات

**لماذا منفصلة؟** لأننا نختبرها بسهولة ونعيد استخدامها من أكثر من Service.

---

### 9) كيف يعمل تسجيل الدخول؟

1. المستخدم يرسل email + password → `POST /api/auth/login` في `auth.routes.ts`
2. `AuthService.login()` في `auth.service.ts`:
   - يبحث عن المستخدم في DB
   - يقارن كلمة المرور بـ `bcrypt.compare()`
   - يُصدر JWT يحتوي `sub` (id) + `role` + `email`
3. في كل طلب لاحق: `authMiddleware` يقرأ التوكن من Header أو Cookie ويضع `req.user`
4. Frontend يخزّن التوكن في Redux (`frontend/src/store/`)

---

### 10) لماذا ملف `container.ts`؟

مثل **Module في NestJS** — يجمع كل التبعيات في مكان واحد:

```typescript
// backend/src/bootstrap/container.ts
const userRepo = new UserRepository();
const authService = new AuthService(userRepo);
const incidentService = new IncidentService(incidentRepo, departments, ai, sla, ...);
```

بدونه كل Route كان سيبني Services بنفسه — تكرار وصعوبة اختبار.

---

### 11) كيف يُمنع تعديل بلاغ غير مصرح به؟

أربع طبقات حماية:

1. **JWT** — بدون تسجيل دخول → 401
2. **requireRoles** — دور خاطئ → 403
3. **incident-access** — فني يحاول فتح بلاغ غير معيّن له → 404 أو 403
4. **canTransition** — انتقال حالة غير مسموح → 400

مثال: `technicianCanAccessIncident()` في `incident-access.ts` تتحقق أن `technicianId === userId`.

---

### 12) ما الفرق بين Category و ServiceDepartment؟

| | Category | ServiceDepartment |
|---|----------|-------------------|
| **متى يُحدَّد؟** | تلقائياً عند إنشاء البلاغ (AI) | يدوياً عند الاعتماد (موظف ADMIN) |
| **من يقرره؟** | `AiAnalysisService` | موظف الاعتماد يختار من القائمة |
| **الجدول** | `categories` | `service_departments` |
| **الغرض** | تصنيف نوع المشكلة | توجيه البلاغ لجهة التنفيذ |

---

### 13) كيف يعمل الذكاء الاصطناعي في المشروع؟

عند إنشاء بلاغ، `AiAnalysisService.classifyForNewIncident()` يحلّل العنوان والوصف.

المزوّد يُختار من `backend/src/services/ai/createAiProvider.ts` حسب `AI_PROVIDER` في `.env`:

| القيمة | السلوك |
|--------|--------|
| `stub` | تصنيف ثابت للتطوير |
| `enhanced` | قواعد + كلمات مفتاحية عربية (يعمل بدون إنترنت) |
| `gemini` | Google Gemini — مع fallback تلقائي إلى enhanced عند الفشل |

النتيجة تُحفظ في جدول `ai_analysis`.

---

### 14) ماذا يحدث عند تجاوز موعد SLA؟

1. عند إنشاء البلاغ: `SlaService.ensureSlaForIncident()` يحسب `dueDate`
2. كل دقيقة يعمل `SlaEscalationProcessor` في `backend/src/jobs/sla-escalation.processor.ts`:
   - **تحذير** قبل الموعد → إشعار `SLA_WARNING`
   - **تصعيد** بعد التأخر → `escalationLevel` يزيد + إشعار `ESCALATION` للمدير والفني والمُبلِّغ

---

### 15) أين تُخزَّن الملفات المرفوعة؟

- مجلد `backend/uploads/` على القرص
- `LocalFileStorage` في `backend/src/services/storage/LocalFileStorage.ts` يكتب الملف
- `AttachmentService` في `attachment.service.ts` يسجّل المسار في جدول `attachments`
- الواجهة تعرضها عبر `/uploads/...` المعرّف في `app.ts`

---

### 16) كيف يصل الـ Frontend إلى الـ API؟

1. **Vite proxy** في التطوير — الطلبات لـ `/api` تُحوَّل تلقائياً للمنفذ 4000
2. **TanStack Query hooks** في `frontend/src/api/hooks/` — مثلاً `useIncidents.ts`
3. كل hook يستدعي `fetch` مع JWT من Redux store
4. **Socket.IO** للتحديث الفوري — `useIncidentRealtime` hook

---

### 17) لماذا `EMPLOYEE` في الكود يعني مواطن وليس موظف؟

اسم تقني تاريخي في `enum Role` في `schema.prisma`.  
المعنى الواقعي في مشروع التخرج: **المستخدم المُبلِّغ / المواطن**.  
الواجهة العربية في `frontend/src/locales/ar.json` تعرض المصطلح الصحيح للمستخدم.

---

### 18) كيف نختبر المنطق في المشروع؟

| النوع | الأداة | مثال ملف |
|-------|--------|----------|
| وحدة (Unit) | Vitest | `incident-status-machine.test.ts` |
| تكامل (Integration) | Vitest + Supertest | `system.integration.test.ts` |
| E2E | Playwright | مجلد `e2e/` |

الأمر: `npm run test` يشغّل كل الاختبارات.

---

### 19) ما الفرق بين Express و NestJS في مشروعنا؟

| | NestJS | مشروعنا (Express) |
|---|--------|-------------------|
| Controllers | `@Controller()` decorator | `routes/*.routes.ts` |
| Services | `@Injectable()` | classes عادية في `services/` |
| DI | NestJS Container تلقائي | `container.ts` يدوي |
| الفكرة | نفسها | نفسها — فصل Routes عن Services |

**قل في المناقشة:** «طبّقنا فلسفة NestJS على Express — Routes رفيعة و Services سميكة.»

---

### 20) كيف يعمل الاعتماد والتوجيه خطوة بخطوة؟

1. مواطن ينشئ بلاغ → حالة `NEW` — بدون جهة
2. موظف ADMIN يفتح البلاغ ويختار قسم الخدمة
3. يضغط اعتماد → `POST /api/incidents/:id/approve`
4. `approveAndForward()` في `incident.service.ts`:
   - يجلب `defaultTechnicianId` من القسم المختار
   - يحدّث: `status = IN_PROGRESS` + `technicianId` + `serviceDepartmentId`
   - يسجّل في Audit + يرسل إشعار للجهة

---

## القسم 3: جدول مرجع سريع (مراجعة قبل المناقشة)

| الملف / المجلد | دوره في المعمارية |
|----------------|-------------------|
| `backend/prisma/schema.prisma` | تعريف الجداول (Model) |
| `backend/src/lib/prisma.ts` | عميل الاتصال بـ PostgreSQL |
| `backend/src/repositories/` | قراءة/كتابة DB (Model access) |
| `backend/src/routes/` | Controllers — استقبال HTTP |
| `backend/src/services/` | Business Logic |
| `backend/src/domain/` | قواعد ثابتة (حالات، صلاحيات) |
| `backend/src/middleware/` | JWT + RBAC + Validation |
| `backend/src/bootstrap/container.ts` | حقن التبعيات (DI) |
| `backend/src/jobs/` | مهام مجدولة (SLA cron) |
| `backend/src/app.ts` | تجميع كل المسارات |
| `backend/src/index.ts` | تشغيل HTTP + Socket.IO |
| `frontend/src/pages/` | صفحات المستخدم (View) |
| `frontend/src/api/hooks/` | استدعاءات API من الواجهة |
| `frontend/src/routes/AppRouter.tsx` | توجيه الصفحات حسب الدور |

---

## جدول APIs سريع حسب الدور

| الدور | إنشاء بلاغ | اعتماد | تغيير حالة | إدارة مستخدمين | تحليلات |
|-------|-----------|--------|-----------|----------------|---------|
| EMPLOYEE | ✅ | ❌ | ❌ | ❌ | لوحته |
| ADMIN | ❌ | ✅ | ❌ | ✅ | لوحة كاملة |
| TECHNICIAN | ❌ | ❌ | ✅ | ❌ | لوحته |

---

*للشرح المفصّل والمخططات انظر [explain.md](explain.md)*
