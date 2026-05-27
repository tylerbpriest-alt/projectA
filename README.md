# CrisisComms

B2B SaaS for internal communications teams: crisis playbooks (decision trees + action steps), templated messaging, approvals, and post-incident reporting.

## Monorepo layout

| Path | Stack |
|------|--------|
| `apps/web` | React 19, Vite 6, Tailwind CSS 4 |
| `apps/api` | Prisma ORM + PostgreSQL (Express API to be added next) |

## Database

1. Copy `apps/api/.env.example` to `apps/api/.env` and set `DATABASE_URL`.
2. From repo root:

```bash
npm install
npm run db:migrate -w apps/api
```

Schema reference: [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md).

**Payments:** Plan status is manual / in-app for now. The Prisma schema and docs call out where **Stripe** (Checkout, Customer Portal, webhooks) should attach for signup, upgrades, and limit sync.

## Scripts (root)

- `npm run db:generate` — Prisma client
- `npm run db:migrate` — migrations (dev)
- `npm run db:studio` — Prisma Studio

## Web dev

```bash
npm run dev -w apps/web
```

## Auth (next)

Wire **Clerk** or **Supabase Auth** and persist `User.externalAuthId`. No auth tables are duplicated here beyond `User` linkage and `CompanyMembership`.
