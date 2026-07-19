# Project status

Last verified: 2026-07-19 (Asia/Jerusalem)

## Current outcome

`codex/stage3-conversion-foundation` is locally stable after the Stage 2/3
architecture pass. The code in the current report commit passes the required
web, Sanity and commerce checks. Local Stage 2 plus Stage 3 T2.1/T2.2 are
implemented; remaining T2.x work is sequenced after P1/P2.

This is not a live release. Production Netlify still serves the older Stage 1
application according to the last valid deployment evidence. No GitHub API,
fetch, push, PR or issue action was performed because the owner's account is
still treated as suspended.

## Local verification

| Subsystem | Result |
|---|---|
| Web lint | pass |
| Web typecheck | pass |
| Booking contracts | 15/15 pass |
| SEO contracts | 8/8 pass |
| Quiz contracts | 22/22 pass |
| Shop contracts | 35/35 pass |
| Netlify runtime plugin | local contract pass, including cache miss/set/get; post-502 fix not deployed |
| Web production + deploy-preview Webpack builds | pass; 47 routes generated |
| Local rendered HE/RU mobile | pass; RTL/LTR, WhatsApp, cookie geometry, localized 404, TEST preview routes |
| Sanity approvals | 3/3 pass |
| Sanity typecheck/build | pass |
| Commerce unit tests | 2 suites, 12/12 pass |
| Commerce TypeScript/lint | pass |
| Medusa backend-only build | pass |
| Medusa backend + Admin build | pass |
| PostCSS resolved dependency | 8.5.19 only |

Full `npm audit` metadata was not fetched. The exact known vulnerable resolved
PostCSS 8.4.31 node was removed from the lockfile and `npm ls postcss --all`
resolves both Next and Tailwind to 8.5.19.

## Deployment checkpoint

| Target | Verified state |
|---|---|
| Production URL | `https://helpful-gumdrop-34d290.netlify.app` |
| Netlify site ID | `9c89b30b-c062-4176-84dd-9f6f2673e5c2` |
| Last published app SHA | `a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df` |
| Production content | Stage 1; current branch is not deployed |
| Current local branch | `codex/stage3-conversion-foundation` |
| GitHub delivery | blocked until explicit owner confirmation |
| Deploy preview | latest manual test-shop preview before the stop returned HTTP 502; the later local plugin fix is not deployed and is not acceptance evidence |
| Railway | no project/service/database/domain |
| Sanity Cloud | no dedicated project/private dataset |
| Google Calendar | mock only; credentials absent |
| Payment | mock only; real provider not selected |

`docs/reports/smoke.md` remains historical failed/non-acceptance evidence and
was not refreshed because there is no new deployed SHA.

Project-specific caches, temporary files, and optional CLI toolchains are now
contained in ignored `D:\Natalya Milner\.local`. The protected shared Netlify
configuration remaining on `C:` is not project data and was intentionally not
modified.

## Stage 2

- TC.1: owner photos integrated locally.
- TC.2: confirmed contacts, WhatsApp, socials, taglines and trust signals
  activated through fail-closed config.
- TC.3: bilingual laser-hair-removal service integrated.
- T3.1–T3.5: local typed storefront/catalog/cart/mock-checkout/bundle work
  implemented.
- T3.6: honest TEST gift-card purchase UX only; real lifecycle is not
  implemented.
- Guarded deterministic TEST-catalog seed and Railway standalone procedure
  are implemented and locally verified.

## Stage 3

- T2.1: conversion content/approval/PII/private-asset foundation done locally.
- T2.2: deterministic bilingual in-memory quiz foundation done locally.
- T2.3–T2.8: pending after the accepted sequencing.

## Bug backlog checkpoint

| Bug | Status |
|---|---|
| B1 | local implementation done; live Netlify skip event pending |
| B2 | local cleanup done; external Vercel disconnect pending owner |
| B3 | blocked on dedicated Railway project/Postgres |
| B4 | blocked on owner/external Netlify rename decision |
| B5 | local dependency remediation done |
| B6 | local rendered mobile verification done |
| B7 | local metadata tests + rendered verification done |
| B8 | local rendered HE/RU 404 verification done |
| B9 | script implementation done; live smoke/Lighthouse pending deploy |
| B10 | local booking edge regression coverage done |
| B11 | env examples audited and completed |
| B12–B14 | owner content/assets dependent |

## Broken or degraded

- Production is healthy but stale relative to the current branch.
- The latest manual test-shop preview returned HTTP 502; the subsequent local
  plugin fix has not been deployed, so there is no live Stage 2/3 acceptance
  evidence.
- The portable Netlify runtime passes base cache miss/set/get locally. Its
  guarded ISR/prerender metadata path still uses six dynamic Next imports and
  remains pending live Lambda acceptance.
- External Vercel disconnect is not confirmed.
- Railway migration/seed/runtime UAT cannot run before plan/project/database.
- Real commerce, gift-card lifecycle, private Sanity content and Google
  Calendar remain deliberately fail-closed.

## Owner actions

1. Confirm GitHub is unblocked before any GitHub operation.
2. Disable the stale Vercel integration/project.
3. Decide/approve the Netlify rename and live verification sequence.
4. Select/activate the dedicated Railway plan.
5. Create dedicated private Sanity resources and least-privilege token.
6. Provide Google Calendar credentials and approve UAT.
7. Select payment, legal, delivery, returns and real catalog inputs.
8. Approve private asset/lead storage and delivery provider before T2.3.

## Evidence

- `docs/reports/STAGE2-3-STATUS.md`
- `docs/reports/DOCS-REVIEW.md`
- `docs/reports/RAILWAY-MEDUSA-AUDIT-2026-07-19.md`
- `docs/reports/B1.md` through `docs/reports/B11.md`
- historical live evidence: `docs/reports/smoke.md`
