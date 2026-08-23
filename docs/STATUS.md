# Project status

Last full system verification: 2026-07-19 (Asia/Jerusalem)
Local repository/document audit: 2026-08-23 (Asia/Jerusalem)

## Git hosting policy — 2026-08-23

At the owner's explicit request, `AGENTS.md` now permits a future migration
to one owner-created, explicitly named replacement repository. No target URL
has been supplied and no network or GitHub action was taken. Until that URL is
provided, the existing GitHub remote remains documented only and all work
continues locally. See `docs/reports/GIT-HOSTING-POLICY-2026-08-23.md`.

## Git migration — 2026-08-23

The owner explicitly selected `https://github.com/aaleshichev/NataliaCOS.git`
as the single replacement repository. `AGENTS.md` and `PROJECT-MAP.md` now
record it as canonical before any network action. The historical
`topbnia-prog/Natalya-Milner` remote remains blocked and will not be contacted.
One owner-authorized push attempt of only `HEAD` to `main` and
`codex/stage3-conversion-foundation` returned GitHub HTTP 403,
`Your account is suspended`. No refs were transferred and no retry will be
made. After owner browser sign-in, a second authorized push returned the same
403 response; browser authentication does not remove the server-side account
suspension. After the owner cleared the local GitHub credential and explicitly
authorized one credential check, `git ls-remote --heads origin` completed with
exit code 0 and no output: the canonical target is reachable and currently has
no branches. No refs have been transferred. The local `origin` points only to
the selected target. See `docs/reports/GIT-MIGRATION-2026-08-23.md` and
`docs/reports/GIT-CREDENTIAL-VERIFICATION-2026-08-23.md`.

Transfer audit: the empty target should receive the active local `HEAD` as
new `main` and as `codex/stage3-conversion-foundation`, not all 34 local
branch names. Twenty-one non-merged legacy branches, fourteen unreachable
commits remain local pending a separate owner decision. Untracked NOMA
concept assets (`color.pdf`, `output/`, `tmp/`) are confirmed project
materials; they remain local until they are deliberately organized and staged,
not because they are unrelated.

NOMA's reviewed August 2026 packaging concept defines four proposed SKU
directions: Cleansing Balm, Hydrating Essence, Glow Serum and Hydration
Perfecting Cream. It is a pre-production design hypothesis, not a sale-ready
catalog: formulation/INCI, manufacturer, MOQ, packaging compatibility,
claims, Hebrew/RTL labels, notifications, price and real product photography
all remain owner/production decisions.

## Current outcome

`codex/stage3-conversion-foundation` is locally stable after the Stage 2/3
architecture pass. The code in commit
`cb9d76a1001458c1a9d5c31a4eb0eeee2c211086` passes the required web, Sanity
and commerce checks and is deployed to an isolated Netlify TEST alias for
review. Local Stage 2 plus Stage 3 T2.1/T2.2 are implemented; remaining T2.x
work is sequenced after P1/P2.

This is not a production release. Production Netlify still serves the older
Stage 1 application. The current TEST build is live only at
`https://test-shop--natalya-milner.netlify.app` and cannot accept real
payments. No GitHub API, fetch, push, PR or issue action was performed because
the owner had not yet cleared the terminal's cached GitHub credential. The
subsequent owner-authorized read-only credential check succeeded; no GitHub
write has followed it.

## Local verification

| Subsystem | Result |
|---|---|
| Web lint | pass |
| Web typecheck | pass |
| Booking contracts | 15/15 pass |
| SEO contracts | 8/8 pass |
| Quiz contracts | 22/22 pass |
| Shop contracts | 35/35 pass |
| Netlify runtime plugin | contract pass plus live Lambda acceptance; the repaired TEST deploy returns HTTP 200 |
| Web production + deploy-preview Webpack builds | pass; 47 routes generated |
| Local rendered HE/RU mobile | pass; RTL/LTR, WhatsApp, cookie geometry, localized 404, TEST preview routes |
| Live TEST route smoke | 42/42 HE/RU quiz and shop routes pass with WhatsApp ready |
| Live TEST visual QA | 20/20 captures pass; HTTP 200, correct RTL/LTR, no console/page errors or horizontal overflow |
| Live TEST Lighthouse mobile | 4/4 category/product medians pass LCP < 2.5 s; accessibility 100 |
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
| Production URL | `https://natalya-milner.netlify.app` |
| Netlify site ID | `9c89b30b-c062-4176-84dd-9f6f2673e5c2` |
| Last published app SHA | `a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df` |
| Production content | Stage 1; current branch is not deployed to production |
| Current local branch | `codex/stage3-conversion-foundation` |
| GitHub delivery | target access verified; no refs transferred yet |
| TEST preview URL | `https://test-shop--natalya-milner.netlify.app` |
| Immutable TEST URL | `https://6a5cd67c13e70a88cebf2541--natalya-milner.netlify.app` |
| TEST deploy / source | `6a5cd67c13e70a88cebf2541` / `cb9d76a1001458c1a9d5c31a4eb0eeee2c211086` |
| TEST mode | deploy-preview; TEST catalog, mock checkout and TEST quiz only |
| Railway | no project/service/database/domain |
| Sanity Cloud | dedicated project `bvbkguk9`, private `production` dataset, Studio deployed; website read token deliberately absent |
| Sanity Studio | `https://natalya-milner.sanity.studio/` |
| Vercel | obsolete `natalya-milner-web` project and Git integration removed |
| Google Calendar | mock only; credentials absent |
| Payment | mock only; real provider not selected |

`docs/reports/smoke.md` now records both states without conflating them:
production is healthy but stale, while the isolated TEST build passes all 42
preview feature routes and all four mobile Lighthouse median gates.

Project-specific caches, temporary files, and optional CLI toolchains are now
contained in ignored `D:\Natalya Milner\.local`. The protected shared Netlify
configuration remaining on `C:` is not project data and was intentionally not
modified.

## Documentation recovery audit — 2026-08-23

- `docs/KBEAUTY-SOURCING.md` and `docs/NATALYA-QUESTIONNAIRE.md` are already
  present on the current local branch, introduced by `e9880dd`; no duplicates
  were created.
- The two files are absent from the local `main` ref. The named source archive
  `C:\Users\USER\Downloads\Natalya-Milner-main.zip` was not present during
  this audit, so it could not be inspected or used for restoration.
- No GitHub action was attempted. Transfer to `main` remains blocked pending
  explicit owner confirmation that GitHub activity is permitted.
- Commit `e0d3be6` changes documentation only. The exact B1 Netlify
  `build.ignore` predicate returns `skip` for its local diff; its real
  deployment result remains pending explicit permission for GitHub activity.
- See `docs/reports/ARCHIVE-RECOVERY-2026-08-23.md` for the bounded audit
  evidence. This does not refresh the 2026-07-19 live deployment evidence.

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
| B1 | local implementation done; normal live build accepted, but a real docs-only skip event is still pending |
| B2 | done; external Vercel project and Git integration removed |
| B3 | blocked on dedicated Railway project/Postgres |
| B4 | done; existing Netlify site renamed to `natalya-milner` |
| B5 | local dependency remediation done |
| B6 | local rendered mobile verification done |
| B7 | local metadata tests + rendered verification done |
| B8 | local rendered HE/RU 404 verification done |
| B9 | live TEST route smoke passes 42/42; 4/4 TEST Lighthouse medians pass; production remains stale |
| B10 | local booking edge regression coverage done |
| B11 | env examples audited and completed |
| B12–B14 | owner content/assets dependent |

## Broken or degraded

- Production is healthy but stale relative to the current branch.
- The isolated TEST shop is healthy, but it is intentionally not production:
  its catalog, prices and checkout are TEST-only and payment is mock.
- The public Netlify deploy-list endpoint does not expose this manual alias as
  a Git-backed deploy preview. Commit identity is therefore tied to the exact
  local build/deploy record and immutable deploy ID, not independently
  attested by that public endpoint.
- The portable Netlify runtime and guarded dynamic-import path have live
  Lambda acceptance on the current TEST deploy. The separate B1 docs-only
  build-skip event is still untested.
- TEST Lighthouse mobile medians pass LCP < 2.5 s in both locales. Production
  Lighthouse remains blocked until the current routes/markers are actually
  promoted.
- Railway migration/seed/runtime UAT cannot run before plan/project/database.
- Real commerce, gift-card lifecycle and Google Calendar remain deliberately
  fail-closed. The private Sanity project exists, but website reads remain
  fail-closed until an owner-authorized least-privilege viewer token is added
  only to the dedicated Netlify site.

## Owner actions

1. Confirm GitHub is unblocked before any GitHub operation.
2. Select/activate the dedicated Railway plan, then explicitly authorize
   provisioning of `natalya-milner-commerce`.
3. Explicitly authorize creation and transfer of a least-privilege Sanity
   viewer token to Netlify site `9c89b30b-c062-4176-84dd-9f6f2673e5c2`.
4. Provide Google Calendar credentials and approve UAT.
5. Select payment, legal, delivery, returns and real catalog inputs.
6. Approve private asset/lead storage and delivery provider before T2.3.

## Evidence

- `docs/reports/STAGE2-3-STATUS.md`
- `docs/reports/SERVICES-2026-07-19.md`
- `docs/reports/DOCS-REVIEW.md`
- `docs/reports/RAILWAY-MEDUSA-AUDIT-2026-07-19.md`
- `docs/reports/B1.md` through `docs/reports/B11.md`
- `docs/reports/smoke.md`
- `docs/reports/screenshots/2026-07-19/index.md`
