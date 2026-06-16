# SISMS — Deployment & operations

## Prerequisites

- Node.js 22+
- PostgreSQL 16+
- Environment variables (see `backend/.env.example` if present, or root `README.md`)

## Database

```bash
cd backend
npm run prisma:deploy
npm run prisma:seed   # development / first boot only
```

## Backend API + Socket.IO

The HTTP server and Socket.IO share one process (`backend/src/index.ts`).

```bash
npm run build -w backend
npm run start -w backend
```

- Health: `GET /health` → `{ "status": "ok" }`
- REST: `/api/*`
- WebSocket: Socket.IO on the same port (path `/socket.io`)
- SLA escalation: `node-cron` runs every minute in the API process

### SLA escalation worker (recommended in production)

```bash
# API replicas — disable in-process cron
SLA_CRON_IN_API=false

# One or more worker processes
npm run worker:sla -w backend
```

Policy hours and escalation limits are stored in PostgreSQL table `sla_policy` (editable at `/admin/sla`).

## Frontend

```bash
npm run build -w frontend
```

Serve `frontend/dist` behind nginx or a CDN. Configure the reverse proxy to forward:

- `/api` → backend
- `/socket.io` → backend (WebSocket upgrade)

When `PROTECT_UPLOADS=true` (production default), attachment files are **not** exposed at `/uploads`; clients download via authenticated `GET /api/incidents/:id/attachments/:attachmentId/file`. In that mode you do **not** need to proxy `/uploads`.

Set `VITE_PROTECT_UPLOADS=true` at frontend build time to match.

Set `VITE_SOCKET_URL` at build time if the socket endpoint differs from the page origin.

## Attachments backup

Incident files are stored on disk under `backend/uploads/` (organized by incident id).

- Include this directory in your backup plan alongside PostgreSQL.
- Restore order: database first, then `uploads/` volume to the same path the API uses (`process.cwd()/uploads` by default).
- Recommended: nightly snapshot + retention policy; verify restore periodically.

## Docker Compose (database only)

```bash
docker compose up -d postgres
```

Default URL: `postgresql://sisms:sisms@localhost:5432/sisms`

## CI

GitHub Actions workflow: [`.github/workflows/ci.yml`](../.github/workflows/ci.yml)

- **build-and-test:** migrate, seed, lint, unit/integration tests, build
- **e2e:** Playwright critical flow (city login → report → approve & forward → agency close + admin SLA)

Local E2E (API + UI must be reachable):

```bash
npm run test:e2e:install
npm run dev:backend   # terminal 1
npm run dev:frontend  # terminal 2
npm run test:e2e
```

## Secrets & security checklist

- **`JWT_SECRET`:** minimum 32 characters in production; API refuses default placeholders at startup
- **`REQUIRE_EMAIL_VERIFICATION=true`** in production; configure SMTP for verify/reset emails
- **`PROTECT_UPLOADS=true`** so files require authenticated download
- Restrict `CORS_ORIGINS` to known frontend URLs
- Set `APP_PUBLIC_URL` to your public frontend origin (email links)
- Rate limits on `/api/auth/*` (already applied in routes)
- Validate upload MIME/size (`UPLOAD_MAX_BYTES`, attachment service)
- Back up PostgreSQL and `uploads/` (see above)
- Use HTTPS in production (required for secure cookies)

## Observability (recommended)

- Log aggregation for API stdout (request errors, SLA processor)
- Uptime check on `/health`
- Alert on DB connection failures and SLA breach spikes
