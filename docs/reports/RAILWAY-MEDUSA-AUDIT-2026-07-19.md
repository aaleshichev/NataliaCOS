# Railway / Medusa deployment audit

Status: partial — local implementation verified; live Railway blocked
Date: 2026-07-19

## What was done

- Завершён deterministic idempotent TEST-catalog seed.
- Исправлен Medusa CLI contract: opt-in передаётся positional token
  `test-catalog`, а не неизвестной опцией `--test-catalog`.
- Production требует **оба** positional tokens:
  `test-catalog` и `allow-production-test-catalog`.
- `NATALYA_ENABLE_TEST_CATALOG=true` может заменить только первый token;
  он не заменяет production override.
- Product, category и Store collision preflight выполняется до первой
  workflow-записи.
- Seed прекращается fail-closed при нескольких Store, произвольном
  operational Store или немаркированной коллизии.
- Безопасный default `Medusa Store` допускается только при отсутствии
  operational metadata/channel signal; существующие currencies
  сохраняются.
- TEST Store получает явный `[TEST]` marker.
- Добавлен compiled standalone seed command для Railway container.
- `DISABLE_MEDUSA_ADMIN=true` подключён к `medusa-config.ts` и даёт
  backend-only build.
- `start` привязан к `0.0.0.0`.
- Railway guide фиксирует monorepo root/config paths, remote `railway ssh`,
  migrations, one-off seed и создание первого Admin user.
- Никакой Railway resource, plan, secret или domain не создавался.

## Files touched

- `commerce/apps/backend/src/lib/test-catalog-seed-guard.ts`
- `commerce/apps/backend/src/lib/__tests__/test-catalog-seed-guard.unit.spec.ts`
- `commerce/apps/backend/src/scripts/test-catalog-seed.ts`
- `commerce/apps/backend/scripts/run-jest.mjs`
- `commerce/apps/backend/medusa-config.ts`
- `commerce/apps/backend/package.json`
- `commerce/package.json`
- `commerce/.env.example`
- `commerce/apps/backend/.env.example`
- `commerce/README.md`
- `commerce/RAILWAY.md`
- `docs/reports/RAILWAY-MEDUSA-AUDIT-2026-07-19.md`

## Verification

- `npm run test:unit` — 2 suites, 12/12 pass.
- `npm exec tsc -- --noEmit` — pass.
- `npm run lint` — pass, no issues.
- `DISABLE_MEDUSA_ADMIN=true npm run build` — backend build pass.
- `npm run build` — backend and Admin frontend production builds pass.
- Compiled artifact
  `.medusa/server/src/scripts/test-catalog-seed.js` generated.
- Standalone package retains
  `seed:test-catalog:standalone`.
- Source/compiled CLI syntax matches `medusa exec [file] [args..]`.

No database writes or external service calls were made in this audit.

## Decisions / assumptions made

- TEST catalog stays visibly synthetic and never implies real products,
  claims, prices, legal approval, fulfillment or payment capture.
- Seed remains a manual one-off after successful migrations; it does not run
  during build/start/predeploy.
- `pp_system_default` remains a mock/manual boundary.
- Redis and split worker are not silently introduced.
- Account funding/plan selection remains an owner decision.

## Deviations from the spec in docs/TASKS.md or docs/ARCHITECTURE.md

- Live Railway migration/seed/Store API order acceptance is not complete
  because no dedicated Railway project or Postgres exists.

## Open questions / blockers

1. Owner must select/activate a dedicated Railway plan.
2. Then create the Natalya Milner project, Postgres and Medusa service.
3. Run first deploy migrations against that Postgres (B3).
4. Run the guarded compiled seed once, then verify idempotency.
5. Create the first Admin user with an owner-selected secret.
6. Publish matching approved Sanity `productEnrichment` records.
7. Run Store API/cart/order UAT before any live commerce claim.
8. Git-connected deploy remains impossible until the owner explicitly confirms
   GitHub is restored.
