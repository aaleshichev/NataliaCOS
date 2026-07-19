# Railway / Medusa deployment audit

Status: partial
Date: 2026-07-19

## What was done

- Audited the unfinished explicit TEST-catalog seed and the pending commerce
  workspace changes.
- Kept the seed fail-closed behind `--test-catalog`; a production database also
  requires the separate one-off `--allow-production-test-catalog` flag.
- Added safety coverage proving that neither the production override by itself
  nor a persistent TEST opt-in by itself can seed a production database.
- Confirmed the seed refuses to overwrite a product with a canonical TEST
  handle unless that existing row is already marked `testCatalog: true`.
- Applied the same collision guard to category handles, preventing TEST data
  from silently reusing a real catalog category.
- Added a standalone-build seed command that targets the compiled
  `.medusa/server/src/scripts/test-catalog-seed.js`. The source command targets
  TypeScript and could not be used reliably inside the production standalone
  server.
- Corrected the Railway monorepo instructions: the service needs both Root
  Directory `/commerce` and Config File Path `/commerce/railway.json`.
- Made the production Medusa start command bind to `0.0.0.0`; Railway cannot
  route public traffic or health checks to a process bound only to localhost.
- Corrected the one-off Railway seed procedure to use `railway ssh` inside the
  deployed container. `railway shell` and `railway run` execute locally and
  cannot use Railway's private `Postgres.DATABASE_URL` hostname.
- Added the missing first-Admin-user step and kept the owner-selected password
  outside source control and platform variables.

## Files touched

- `commerce/apps/backend/src/lib/test-catalog-seed-guard.ts`
- `commerce/apps/backend/src/lib/__tests__/test-catalog-seed-guard.unit.spec.ts`
- `commerce/apps/backend/src/scripts/test-catalog-seed.ts`
- `commerce/apps/backend/package.json`
- `commerce/package.json`
- `commerce/.env.example`
- `commerce/apps/backend/.env.example`
- `commerce/README.md`
- `commerce/RAILWAY.md`
- `docs/reports/RAILWAY-MEDUSA-AUDIT-2026-07-19.md`

## Verification

- Unit tests: 2 suites, 10 tests passed.
- TypeScript: `tsc --noEmit -p tsconfig.json` passed.
- Medusa lint: passed with no issues.
- Medusa production build: backend and Admin/Vite both passed.
- Standalone artifact: confirmed the compiled TEST seed exists as
  `.medusa/server/src/scripts/test-catalog-seed.js`.
- Standalone package: confirmed the new `seed:test-catalog:standalone` command
  is copied into `.medusa/server/package.json`.
- Production dependencies: the local install command exceeded the tool wait
  window, but post-run inspection confirmed all declared production
  dependencies are installed and the standalone Medusa CLI reports `2.17.2`.
- Compiled gate smoke: no opt-in blocked; development opt-in allowed;
  production with only one flag blocked; production with both flags allowed.

## Decisions / assumptions made

- The deterministic six-product catalog remains visibly TEST-only and does not
  imply real products, legal approval, fulfilment, or payment capture.
- Seeding is an explicit one-off operation after a healthy deployment and
  successful migrations. It is not part of build, startup, or pre-deploy.
- Medusa's `pp_system_default` remains a manual/mock provider. No live payment
  processor or credentials were added.
- The backend remains a shared-process Medusa + managed PostgreSQL Stage 0
  deployment. Redis and a split worker are not silently added here.
- Railway's current documentation lists a Free plan at USD 0/month with USD 1
  of monthly resource credit, but the real workspace's previously observed
  “trial expired; select a plan” state must be rechecked in that account. No
  paid plan was selected.

## Deviations from the spec in docs/TASKS.md or docs/ARCHITECTURE.md

- The Railway runtime and PostgreSQL service were not provisioned. This remains
  a deployment blocker, not a claim of completion.
- A real Store API/cart/order flow against Railway PostgreSQL was not run.

## Open questions / blockers

1. Railway previously rejected project creation before creating resources with
   `Your trial has expired. Please select a plan to continue using Railway.`
   Account/plan selection is an owner action; no paid subscription was created.
2. The current execution environment has no Railway CLI installed and no
   Docker executable. Therefore neither an authenticated Railway status check
   nor a fresh local PostgreSQL migration/seed integration run was possible in
   this audit.
3. The canonical GitHub account/repository is suspended and returns 403/404.
   A Railway service connected to that repository cannot clone it until GitHub
   reinstates the account. A local-directory CLI upload is an alternative only
   after a dedicated Railway project and service exist.
4. No dedicated Railway project, managed Postgres service, Medusa service,
   public domain, platform secrets, publishable key, or first Admin credential
   currently exists.
5. The owner still needs to approve the first Admin email and choose/store its
   unique password securely.
6. A successful Medusa seed alone will not make products visible in the
   storefront. Each real Medusa handle also needs a published Sanity
   `productEnrichment`; the current local environment has no connected Sanity
   configuration. End-to-end Railway-to-storefront UAT must remain partial
   until that join is verified.
7. Railway's Free plan currently documents 0.5 GB RAM per service and limited
   monthly credit. Whether that is sufficient for separate Medusa and Postgres
   services must be measured; it must not be presented as reliable production
   capacity without runtime evidence.

## Current official platform references

- Railway monorepo root/config behavior:
  <https://docs.railway.com/builds/build-configuration>
- Railway remote container shell:
  <https://docs.railway.com/cli/ssh>
- Railway local variable-injection behavior:
  <https://docs.railway.com/cli/shell>
- Railway plans:
  <https://docs.railway.com/pricing/plans>
- Medusa production standalone deployment and Admin-user guidance:
  <https://docs.medusajs.com/learn/deployment/general>
