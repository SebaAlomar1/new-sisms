# بلاغ (Balagh) — Public Incident & Emergency Reporting Platform

Monorepo for citizen-led public incident reporting, staff triage and routing, concerned-agency response, admin analytics, knowledge base, SLA escalation, and role-based access control.

## Prerequisites

- Node.js 20+
- npm 10+
- Docker (optional, for local PostgreSQL)

## Quick start

```bash
# 1. Install dependencies (root workspaces)
npm install

# 2. Start PostgreSQL
docker compose up -d

# 3. Configure backend
cp .env.example backend/.env
# Edit backend/.env if needed (DATABASE_URL, JWT_SECRET)

# 4. Database migrate + seed
npm run prisma:migrate -w backend
npm run prisma:seed -w backend

# If demo logins fail (401), restore accounts without wiping data:
npm run seed:demo-users -w backend

# Optional: add the 10 Arabic KB articles (skips duplicates)
npm run seed:kb -w backend

# 5. Run API and UI (separate terminals)
npm run dev:backend
npm run dev:frontend
```

- **Frontend:** http://localhost:5173 (Vite proxies `/api`, `/uploads`, `/socket.io` to the API)
- **API:** http://localhost:4000 (`GET /health`)

**Login:** all users must select a **city** on the login screen before signing in.

### Seed accounts

| Role / Actor | Email | Password | Home route |
|--------------|-------|----------|------------|
| Citizen (مواطن) | `user@sisms.local` | `Password123!` | `/user` |
| Approver (موظف اعتماد) | `employee@sisms.local` | `Password123!` | `/employee` |
| System admin (مشرف) | `admin@sisms.local` | `Password123!` | `/admin` |
| Technician | `tech@sisms.local` | `Password123!` | `/tech` |
| Agency (e.g. electricity) | `agency-electricity@sisms.local` | `Password123!` | `/tech` |

### Registration

| Path | Purpose |
|------|---------|
| `/register` | Choose **citizen** or **staff** account |
| `/register/citizen` | Citizen self-registration → role `EMPLOYEE` → `/user` |
| `/register/staff` | Staff self-registration (official email or employee number) → role `ADMIN` → `/employee` |
| `/forgot-password` | Request password reset link |
| `/reset-password?token=…` | Set new password |
| `/verify-email?token=…` | Confirm email after registration |

## Workspace scripts

| Command | Description |
|---------|-------------|
| `npm run dev:backend` | API with hot reload (`tsx watch`) |
| `npm run dev:frontend` | Vite dev server |
| `npm run build` | Build backend + frontend |
| `npm run lint` | ESLint both packages |
| `npm run test` | Vitest (backend + frontend) |

Backend-only: `npm run prisma:generate -w backend`, `npm run prisma:migrate -w backend`, `npm run prisma:seed -w backend`, `npm run seed:demo-users -w backend`, `npm run seed:kb -w backend`, `npm run worker:sla -w backend`.

E2E (requires API + DB running): `npm run test:e2e:install` then `npm run test:e2e`.

## Environment variables

Copy [`.env.example`](.env.example) to `backend/.env`.

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | Signing secret (**min 32 chars in production**) |
| `JWT_EXPIRES_IN` | No | Default `7d` |
| `PORT` | No | API port, default **`4000`** |
| `NODE_ENV` | No | `development` \| `production` \| `test` |
| `APP_PUBLIC_URL` | No | Frontend base URL for verify/reset email links |
| `CORS_ORIGINS` | No | Comma-separated allowed origins |
| `STAFF_REGISTRATION_EMAIL_DOMAINS` | No | Allowed email domains for staff signup |
| `STAFF_REGISTRATION_EMPLOYEE_NUMBERS` | No | Allowlisted employee numbers |
| `REQUIRE_EMAIL_VERIFICATION` | No | Block login until email verified (`true` recommended in prod) |
| `PROTECT_UPLOADS` | No | `true` = attachments via authenticated API only (default in prod) |
| `UPLOAD_MAX_BYTES` | No | Max attachment size (default 25 MiB) |
| `AI_PROVIDER` | No | `stub`, `enhanced`, or `gemini` |
| `GOOGLE_AI_API_KEY` | When `gemini` | Google AI Studio key |
| `GEMINI_MODEL` | No | Default `gemini-2.0-flash` |
| `SLA_CRON_IN_API` | No | `false` when using `worker:sla` |

Frontend optional: `VITE_API_URL` if not using the Vite dev proxy; `VITE_PROTECT_UPLOADS=true` for production builds.

## Project layout

```
backend/     Express 5 + Prisma + Socket.IO + SLA cron job
frontend/    React 19 + Vite + Redux + TanStack Query + i18n (EN/AR)
docs/        Status.md — feature and API overview
e2e/         Playwright critical-flow tests
```

## Role areas (UI)

| Role | Base path | Highlights |
|------|-----------|------------|
| Visitor | `/`, `/kb` | KB search, login/register |
| Citizen (`EMPLOYEE`) | `/user` | Report incidents, my tickets, scoped dashboard |
| Staff approver (`ADMIN`) | `/employee` | Approve & forward to agencies, org-wide queue |
| Technician / agency | `/tech` | Assigned incidents, KB drafts |
| System admin | `/admin` | All incidents, users, analytics, SLA, KB approval |

> **Note:** DB role `EMPLOYEE` = citizen reporter; staff approvers are stored as `ADMIN`.

Detailed progress: [`docs/Status.md`](docs/Status.md).

## Production notes

- Set a strong **`JWT_SECRET`** (32+ chars; startup fails if placeholder is used in production).
- Set **`REQUIRE_EMAIL_VERIFICATION=true`** and wire SMTP for auth emails.
- Set **`PROTECT_UPLOADS=true`** (default in production) — files served via `/api/incidents/.../attachments/.../file`.
- **Back up** `backend/uploads` regularly (see [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)).
- Run `npm run prisma:deploy -w backend` for migrations.
- Use `SLA_CRON_IN_API=false` + `npm run worker:sla -w backend` for scaled deployments.
