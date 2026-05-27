# CrisisComs

B2B SaaS for internal communications teams: crisis playbooks (decision trees + action steps), templated messaging, approvals, and post-incident reporting.

## Monorepo layout

| Path | Stack |
|------|--------|
| `apps/web` | React 19, Vite 6, Tailwind CSS 4, Supabase JS client |
| `apps/api` | Node.js, Express 5, Prisma, PostgreSQL, Supabase Auth (JWT verification + service role) |

**Auth:** Supabase Auth issues JWTs; **organization membership** is stored only in Postgres via Prisma (`CompanyMembership` and related tables).

**Hosting:** [Render](https://render.com) for the API, static web app, and managed PostgreSQL (`crisiscoms-db`). Service names: `crisiscoms-api`, `crisiscoms-web`.

## Environment variables

### `apps/api/.env` (API / Node)

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Render PostgreSQL **internal** URL (`postgresql://user:pass@host/dbname`) |
| `SUPABASE_URL` | Supabase project URL (Settings → API) |
| `SUPABASE_JWT_SECRET` | JWT secret (Settings → API) — verifies user JWTs |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (Settings → API) — server-side admin SDK |
| `RESEND_API_KEY` | Resend API key (for transactional email when wired) |
| `NODE_ENV` | e.g. `production` on Render |
| `PORT` | Render sets this automatically; locally defaults to `10000` if unset |
| `SUPER_ADMIN_EMAIL` | Email of the single platform super admin (match Supabase user) |
| `CORS_ORIGIN` | **Required.** Browser origin(s) allowed to call the API (no trailing slash). Use the public URL of `crisiscoms-web` from the Render dashboard. Comma-separated for multiple origins. |

Copy from `apps/api/.env.example`.

### `apps/web/.env` (Vite / browser)

| Variable | Purpose |
|----------|---------|
| `VITE_API_URL` | Public base URL of the API service (from Render `crisiscoms-api`, no trailing slash) |
| `VITE_SUPABASE_URL` | Same value as `SUPABASE_URL` |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon/public key |

Copy from `apps/web/.env.example`. Vite only exposes variables prefixed with `VITE_`.

## Local development

```bash
npm install
cp apps/api/.env.example apps/api/.env   # fill in values
cp apps/web/.env.example apps/web/.env   # fill in values
npm run db:migrate:dev -w apps/api       # creates/updates local DB from migrations
npm run dev:api                          # Express on PORT (default 10000)
npm run dev:web                          # Vite dev server
```

- **Migrations (local):** `npm run db:migrate:dev -w apps/api` uses `prisma migrate dev`.
- **Migrations (production / Render build):** use `npm run db:migrate:deploy -w apps/api` (`prisma migrate deploy`) — never `migrate dev` in production.

## Render deployment

1. **Database** — Create a PostgreSQL instance named `crisiscoms-db` on Render. Copy the **internal** `DATABASE_URL` into the API service environment.
2. **API (`crisiscoms-api`)** — Web service, root directory = repository root.
   - **Build command:**  
     `npm ci && npm run db:generate -w apps/api && npm run db:migrate:deploy -w apps/api && npm run build:api`
   - **Start command:**  
     `npm run start:api`
   - **Health check path:** `/health` (returns `{ "status": "ok" }`).
   - Set all API env vars above. Set `CORS_ORIGIN` to the **public origin** of the `crisiscoms-web` service (copy from the Render dashboard; no trailing slash).
3. **Web (`crisiscoms-web`)** — Static site **or** static web service with publish path `apps/web/dist`.
   - **Build command:**  
     `npm ci && npm run build:web`
   - **Publish directory:** `apps/web/dist`
   - Set `VITE_API_URL`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY` in the **web** service so they are present at build time.

Optional: use the included `render.yaml` as a blueprint and adjust plans/regions; link the Postgres instance to `crisiscoms-api` so `DATABASE_URL` is injected.

## Scripts (root)

| Script | Description |
|--------|-------------|
| `npm run db:generate` | Prisma client |
| `npm run db:migrate:dev` | Local migrations (`migrate dev`) |
| `npm run db:migrate:deploy` | Production migrations (`migrate deploy`) |
| `npm run db:studio` | Prisma Studio |
| `npm run build:api` / `npm run build:web` | Production builds |
| `npm run start:api` | Run compiled API |

## Database schema

See [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md).

**Payments:** Plan status is manual until **Stripe** is integrated (see schema comments for hook points).

## API behavior

- **CORS:** Reflects `CORS_ORIGIN` only (comma-separated list supported).
- **Port:** `process.env.PORT` when set; otherwise `10000` for local runs.
- **Health:** `GET /health` → `{ "status": "ok" }` for Render health checks.

No service URLs are hardcoded in application code; configure everything via environment variables and the Render dashboard.
