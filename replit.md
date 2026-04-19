# Nexus

(Internal workspace package names still use `taskflowpro` for path stability; the user-facing brand is Nexus.)


A polished, secure SaaS landing page for a task & project management platform with private Kanban boards, customizable AI agents (Openclaw, Hermes), Clerk authentication, and Stripe-powered monthly subscriptions.

## Architecture

Pnpm monorepo with three runtime artifacts:

- `artifacts/taskflowpro` — React + Vite frontend at `/`. Wouter routing, Tanstack Query, shadcn/ui, Framer Motion. Dark-mode-first onyx/slate palette with chartreuse accent.
- `artifacts/api-server` — Express 5 API at `/api`. Mounts the Clerk proxy at `/__clerk`, the raw-body Stripe webhook at `/api/webhooks/stripe` before the JSON body parser, then Clerk middleware + JSON parser + REST routes.
- `artifacts/mockup-sandbox` — component preview server (unused for this product surface).

Shared libs under `lib/`:
- `lib/api-spec` — single source of truth (`openapi.yaml`); `pnpm --filter @workspace/api-spec codegen` generates React Query hooks (`lib/api-client-react`) and Zod schemas (`lib/api-zod`).
- `lib/db` — Drizzle schema. `users` table maps Clerk userId → stripe_customer_id (unique).

## Auth & Billing

- **Clerk white-label** auth (Email/Password + Google by default). Manage users from the workspace Auth pane. Sign-in / sign-up routes live at `/sign-in` and `/sign-up`; the home route is a public landing page that redirects signed-in users to `/app`.
- **Stripe** monthly subscriptions via the `stripe` SDK + `stripe-replit-sync` engine.
  - `runMigrations` + `syncBackfill` run on API server startup, creating/refreshing the `stripe.*` tables.
  - `/api/billing/plans` reads active monthly recurring prices from `stripe.prices` joined to `stripe.products`.
  - `/api/billing/checkout` and `/api/billing/portal` create Stripe-hosted sessions; success/cancel URLs use the canonical `APP_URL` / `REPLIT_*_DOMAIN` envs (never request headers).
  - `/api/account/me` returns the user's active subscription summary by joining `stripe.subscriptions` → `stripe.prices` → `stripe.products`.
  - `/api/webhooks/stripe` validates Stripe signatures via `stripe-replit-sync`'s `processWebhook`.
- Stripe customer creation is **race-safe**: existing customers are first found via metadata search, the DB upsert uses `onConflictDoNothing` + a unique index on `stripe_customer_id`, and orphaned customers from lost races are deleted.

## Stripe Catalog (seed)

`scripts/seed-stripe-products.mjs` is idempotent (lookup_key based). Three plans:

| lookup_key | Plan | Monthly | Agent |
|---|---|---|---|
| `taskflowpro_starter_monthly` | Starter | $12 | — |
| `taskflowpro_openclaw_monthly` | Openclaw | $29 | openclaw |
| `taskflowpro_hermes_monthly` | Hermes | $79 | hermes |

Re-run: `node scripts/seed-stripe-products.mjs`.

## Common Commands

- `pnpm run --filter @workspace/api-spec codegen` — regenerate API hooks & Zod after editing `openapi.yaml`.
- `pnpm --filter @workspace/db run push` — sync DB schema (use `--force` if drizzle complains).
- `node scripts/seed-stripe-products.mjs` — seed/refresh Stripe products.

## Environment

Auto-provisioned: `DATABASE_URL`, `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, `VITE_CLERK_PUBLISHABLE_KEY`, plus the Stripe connector (read via the Replit connectors API in `stripeClient.ts`).
