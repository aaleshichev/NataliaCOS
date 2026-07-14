# Natalya Milner commerce backend

Self-hosted Medusa v2 backend and Admin. It runs as its own process from
`/commerce/apps/backend` and uses PostgreSQL. The project storefront in
`/apps/web` communicates with Medusa's Store API directly.

## Local development

1. Copy `.env.example` to `.env.local` and choose local-only PostgreSQL values.
2. Copy `apps/backend/.env.example` to `apps/backend/.env.local`, using the same
   values in `DATABASE_URL`; replace the JWT and cookie placeholders with random
   local values.
3. Start PostgreSQL with `npm run db:up`.
4. Run migrations with `npm run db:migrate`.
5. Start the backend and Admin with `npm run dev`.

The development PostgreSQL service is exposed on host port `5433` by default.
This avoids silently connecting to a separately installed PostgreSQL instance
that commonly occupies the standard host port `5432`; the container still uses
PostgreSQL's internal port `5432`.

Medusa listens on `http://localhost:9000`; its built-in health endpoint is
`GET /health` and Admin is served from `/app`.

## Payments

Stage 0 uses Medusa's built-in `pp_system` provider. It is a manual placeholder
that does not contact or capture funds through a live payment processor. A live
provider must be selected by the principal and added as a separate adapter
without replacing the storefront cart or checkout.

## Store API

The storefront reads:

- `NEXT_PUBLIC_MEDUSA_BACKEND_URL`
- `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`

The publishable key is created in Medusa Admin after the local database is
initialized. It is not a secret, but environment configuration keeps each
deployment connected to the correct Medusa project.

## Railway

Deployment configuration lives in `railway.json`. The principal-facing setup
and environment checklist is in [`RAILWAY.md`](./RAILWAY.md). Creating or
funding the actual Railway project is intentionally not automated.
