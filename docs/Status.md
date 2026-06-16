# SISMS — Project Status & Technical Overview

**Product:** SISMS (Smart Incident & Service Management System)  
**Repository layout:** npm workspaces — `backend/`, `frontend/`  
**Database:** PostgreSQL via Prisma ORM  
**Last reviewed:** 2026-05-29

---

## 1. Current project progress

### 1.1 Implemented

| Area | Status |
|------|--------|
| **Monorepo** | Root scripts: `dev:backend`, `dev:frontend`, `build`, `lint`, `test`, `test:e2e` |
| **Authentication** | JWT login; citizen + staff registration; bcrypt; rate limits; **password reset**; **email verification** |
| **City scoping** | City picker on login/register; missing-city requests; admin approval panel |
| **RBAC** | Roles `EMPLOYEE` (citizen), `TECHNICIAN`, `ADMIN` (staff approver or system admin by email) |
| **Incidents** | Create, list/detail, approve & forward to directorate, status lifecycle, cancel, priority override, comments, attachments |
| **AI triage** | `stub` / `enhanced` / `gemini` with rule fallback |
| **SLA** | Per-city policy (days), escalation worker, admin UI at `/admin/sla` |
| **Analytics** | KPIs, status charts, department performance (avg resolution days), citizen-scoped dashboards |
| **Knowledge base** | Public search, technician drafts, admin publish |
| **Real-time** | Socket.IO for notifications, incident updates, city-request events |
| **Frontend** | React 19, Vite, Redux, TanStack Query, EN/AR + RTL, design system |
| **E2E** | Playwright: city login, citizen report → staff approve → agency close |
| **CI** | GitHub Actions: lint, test, build, migrate, E2E |

### 1.2 Registration & auth flows

| Route | Description |
|-------|-------------|
| `/register` | Hub: citizen vs staff |
| `/register/citizen` | → `EMPLOYEE`, department `Citizen`, city required |
| `/register/staff` | → `ADMIN` (staff zone); requires official email domain **or** allowlisted employee number |
| `/forgot-password` | Sends reset link (logged in dev; configure SMTP in prod) |
| `/verify-email?token=` | Confirms email after signup |

Staff allowlists: `STAFF_REGISTRATION_EMAIL_DOMAINS`, `STAFF_REGISTRATION_EMPLOYEE_NUMBERS`.

### 1.3 UI route map

| Actor | Email (demo) | Path |
|-------|--------------|------|
| Citizen | `user@sisms.local` | `/user` |
| Staff approver | `employee@sisms.local` | `/employee` |
| System admin | `admin@sisms.local` | `/admin` |
| Technician / agency | `tech@sisms.local`, `agency-*@sisms.local` | `/tech` |

Legacy `/employee` URLs for citizens redirect to `/user`.

### 1.4 Incident workflow (current)

1. Citizen submits report (`NEW`) with city context.
2. Staff approver selects **responsible agency** and approves → `IN_PROGRESS`, agency assigned.
3. Agency technician updates status through to `CLOSED` / `RESOLVED`.
4. Cancelled reports excluded from SLA averages; included in status analytics.

### 1.5 Security

| Item | Behaviour |
|------|-----------|
| **JWT** | Min 32 chars in production; rejects default placeholders |
| **Email verify** | Optional gate: `REQUIRE_EMAIL_VERIFICATION=true` |
| **Attachments** | Role-checked upload; `PROTECT_UPLOADS=true` (prod default) uses authenticated download API |
| **Upload limit** | `UPLOAD_MAX_BYTES` (default 25 MiB); citizens: images only |

---

## 2. Actors (roles)

| DB role | Meaning | UI base |
|---------|---------|---------|
| `EMPLOYEE` | Citizen / reporter | `/user` |
| `ADMIN` | Staff approver **or** system admin (split by email) | `/employee` or `/admin` |
| `TECHNICIAN` | Agency / field technician | `/tech` |

Visitors (no account): `/`, `/kb` — published KB only.

---

## 3. Key API endpoints

| Method | Path | Notes |
|--------|------|-------|
| POST | `/api/auth/login` | Email + password |
| POST | `/api/auth/register/citizen` | Citizen signup |
| POST | `/api/auth/register/staff` | Staff signup with verification |
| POST | `/api/auth/forgot-password` | Reset email |
| POST | `/api/auth/reset-password` | `{ token, password }` |
| POST | `/api/auth/verify-email` | `{ token }` |
| GET | `/api/cities` | Active cities for login/register |
| POST | `/api/incidents` | Citizen create |
| POST | `/api/incidents/:id/approve` | Staff forward to directorate |
| GET | `/api/incidents/:id/attachments/:attachmentId/file` | Authenticated download |

---

## 4. Optional follow-ups

- Wire transactional email (SMTP) in production for verify/reset links.
- Admin UI to manage staff allowlists (today: env vars).
- Recalculate SLA due dates when policy changes (new incidents only today).

---

## 5. Testing

```bash
npm run test                 # unit + integration (backend + frontend)
npm run test:e2e             # Playwright (API + UI must be running in CI)
```

Manual smoke checklist:

1. `/register` → citizen → login with city → `/user/report` → submit.
2. `/register/staff` with `@sisms.local` → `/employee` → approve incident.
3. Agency login → close incident.
4. `/forgot-password` → reset → login with new password.
