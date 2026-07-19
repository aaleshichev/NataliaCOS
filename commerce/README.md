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

## Explicit TEST catalog seed

After migrations, seed the six deterministic TEST fixtures with:

```bash
npm run backend:seed:test-catalog
```

The command creates or reuses an Israel/ILS region, a dedicated TEST sales
channel and publishable key, TEST stock and manual delivery configuration,
the canonical brand/concern/collection categories, six products with ILS
variants, and deterministic inventory. Every product and category remains
marked TEST-only. The seed is idempotent: re-running it does not duplicate
records and restores the configured test stock quantities.

The script fails closed unless the positional `test-catalog` token is present (the package command
supplies it) or `NATALYA_ENABLE_TEST_CATALOG=true` is explicitly set. Under
`NODE_ENV=production`, it additionally requires the one-off
`allow-production-test-catalog` positional token:

```bash
npm run seed:test-catalog --workspace=@natalya-milner/commerce-backend -- allow-production-test-catalog
```

That second production decision is deliberately a command-line flag, not a
persistent Railway variable. The TEST seed does not enable a real payment
processor or approve real sales. A deployed Railway container must run the
compiled standalone seed over `railway ssh`; use the exact command in
[`RAILWAY.md`](./RAILWAY.md), not the source-workspace command above.

The development PostgreSQL service is exposed on host port `5433` by default.
This avoids silently connecting to a separately installed PostgreSQL instance
that commonly occupies the standard host port `5432`; the container still uses
PostgreSQL's internal port `5432`.

Medusa listens on `http://localhost:9000`; its built-in health endpoint is
`GET /health` and Admin is served from `/app`.

## Payments

Stage 0 uses Medusa's built-in `pp_system_default` provider. It is a manual placeholder
that does not contact or capture funds through a live payment processor. A live
provider must be selected by the principal and added as a separate adapter
without replacing the storefront cart or checkout.

## Store API

The storefront reads:

- `NEXT_PUBLIC_COMMERCE_URL`
- `NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY`

Production activation additionally stays fail-closed until the owner explicitly
sets `NATALYA_COMMERCE_LIVE_APPROVED=true` and supplies the confirmed bilingual
delivery/returns policy through the server-only `COMMERCE_*` variables documented
in `apps/web/.env.example`. This prevents a backend URL by itself from opening
sales before catalog, legal and fulfilment review.

The publishable key is created in Medusa Admin after the local database is
initialized. It is not a secret, but environment configuration keeps each
deployment connected to the correct Medusa project.

## Product metadata and editorial precedence

The JSON-safe Medusa metadata contract lives in
`apps/backend/src/lib/product-metadata.ts`. Medusa owns price, inventory,
variants, categories, bundle composition, and the language-neutral product
handle. Sanity owns Natalya's editorial product content through a
`productEnrichment` document joined by that handle.

This backend contract is intentionally identical to the storefront parser in
`apps/web/src/lib/commerce/metadata.ts`: schema version, `testCatalog`, brand,
concern and skin-type taxonomies, `natalyaChoice`, `productKind`, bilingual
title / summary / audience / ingredients / INCI / usage / contraindications,
three to five bilingual FAQ entries, and optional handle-based bundle
components. Category axes use the canonical `brand`, `concern`, and
`collection` values. Changing these names in only one package causes the
storefront to reject Medusa products and is therefore a cross-package breaking
change.

`videoReviewUrl` and `whyIRecommend` remain optional, deprecated Medusa
metadata fields only for compatibility with legacy records. When both systems
contain values, the storefront must use Sanity for the video review,
"Why I recommend it" copy, and curated cross-sell. New editorial updates must
not be written to Medusa metadata.

The deterministic development-only shape in
`apps/backend/src/migration-scripts/test-catalog.ts` uses ILS prices,
inventory quantities, and the brand / concern / collection category axes. Its
six handles are the same handles used by storefront fixtures and smoke checks.
Every entry
also carries the typed `skinTypeTags` taxonomy used by the storefront's skin
type filter. Every entry is explicitly marked `[TEST]`, carries a bilingual
no-sale / no-claims notice,
and must never be represented as a real clinic product or recommendation.
The TEST gift-card record exercises the shared data shape only; it is not proof
that a native Medusa gift-card purchase flow has been deployed.

`contracts/test-catalog-serum-metadata.fixture.json` is the dependency-free
cross-package parser contract. Backend tests compare the first deterministic
seed row to the complete JSON object, and storefront tests parse that same file.
Do not copy the object into a second fixture.

## Railway

Deployment configuration lives in `railway.json`. The owner-facing setup and
environment checklist is in [`RAILWAY.md`](./RAILWAY.md). Project creation was
authorized on 2026-07-16, but Railway rejected it before creating resources
because the workspace trial had expired. Selecting or changing a paid plan
remains an owner-only action.
