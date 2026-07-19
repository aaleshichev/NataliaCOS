# Stage 2/3 local branch status

Status: partial — implemented locally; live delivery is blocked and the
working tree still needs stabilization
Date: 2026-07-19
Branch: `codex/stage3-conversion-foundation`
HEAD at review start: `063798e` (`Use Webpack for reliable Netlify packaging`)

## Executive snapshot

The branch contains substantially more than the currently deployed site.
Stage 2 content/shop work and Stage 3 T2.1/T2.2 are implemented locally.
Production still serves the older Stage 1 application because the owner's
GitHub account suspension prevented pushing the newer branch and the Netlify
deploy preview is stale/broken.

The committed baseline is coherent and has prior local verification evidence,
but the working tree was not clean when this report began. It contains a
newer, uncommitted Railway/Medusa TEST-catalog seed and deployment-hardening
layer, a local Netlify runtime-path plugin, refreshed documentation, and
generated/tooling artifacts. These changes are being audited and re-verified
before any claim that the branch is stable.

No GitHub API, fetch, push, PR, issue, or remote action was performed.

## What is built in Stage 2

### Real content integration

- TC.1: owner-supplied photo library and photo-led home/About/
  `FromNatalyaBlock` integration are implemented locally.
- TC.2: confirmed telephone, email, WhatsApp, social links, bilingual
  taglines, and dated trust signals are wired through fail-closed config.
- TC.3: the fifth bilingual laser-hair-removal service is integrated into the
  service routes, home surface, and mock booking service list.
- Unconfirmed address, hours, prices, claims, and publication permissions
  remain fail-closed rather than invented.

### Storefront routes

The localized application currently includes:

- `/[locale]/shop`
- `/[locale]/shop/category/[axis]/[slug]`
- `/[locale]/shop/products/[handle]`
- `/[locale]/shop/cart`
- `/[locale]/shop/checkout`
- `/[locale]/shop/thank-you`
- `/[locale]/shop/gift-card`
- `/api/commerce/checkout`

The branch also retains the bilingual noncommercial shop landing/fail-closed
state when commerce is not configured.

### Shop implementation state

- T3.1: typed Medusa product metadata and Sanity `productEnrichment`, joined
  by Medusa handle.
- T3.2: two-axis category navigation (brand and skin concern), filtering, and
  TEST catalog category pages.
- T3.3: product gallery, ILS price, responsive add-to-cart behavior, video
  facade slot, “why I recommend” block, ingredients/usage/contraindications,
  FAQ, related products, delivery/returns content, and structured data.
- T3.4: cart, same-domain mock checkout adapter, delivery policy gates,
  thank-you flow, and cart reconciliation.
- T3.5: TEST Longevity bundle with component-sum price anchoring.
- T3.6: honest TEST gift-card purchase flow. Real issuance, balance,
  redemption, resend, and refund remain unimplemented and must not be
  represented as live.

The storefront is gated by `NEXT_PUBLIC_COMMERCE_URL` and
`NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY`. Exact deploy-preview fixtures may
enable a visibly marked TEST catalog. Production remains fail-closed unless
the separate server-side approval and real operational prerequisites are
provided.

### Medusa backend

- Self-hosted Medusa v2 backend and Admin live under
  `commerce/apps/backend`.
- Israel/ILS region, product metadata contracts, mock/system payment boundary,
  local Postgres compose configuration, Railway build configuration, and
  standalone backend build path are present.
- A previous migration “deadlock” was diagnosed as a local host-port collision,
  not an unresolved database deadlock.
- No dedicated Railway project, Postgres service, Medusa service, Railway
  domain, or live Store API order exists. Railway provisioning stopped because
  the authenticated account's trial had expired and the principal must select
  a plan.
- The current uncommitted layer adds a deterministic, guarded, idempotent TEST
  catalog seed and Railway standalone-seed instructions. This layer is not yet
  counted as stable until its code/tests/build pass in the present tree.

## What is built in Stage 3

### T2.1 — conversion content and approval foundation

- Bilingual Sanity conversion schemas.
- Version-bound human approvals and deterministic fingerprints.
- Private-asset descriptors and PDF byte/hash binding.
- Consent-bound media/case records.
- Explicit separation of PII from Sanity, URLs, browser storage, analytics,
  and logs.
- Studio sealing/approval controls.
- No real private content or PII is published.

### T2.2 — quiz foundation

- Localized `/[locale]/quiz` route for HE/RTL and RU/LTR.
- Deterministic closed-answer scoring and tie behavior.
- In-memory-only browser answers.
- Approved-target/fingerprint gates.
- TEST mode restricted to the exact allowed preview context.
- Production fail-closed response.
- No contact fields, diagnosis, persistence, or transfer of quiz answers into
  a lead flow.

### Not yet implemented

- T2.3 lead-magnet `LeadStore`/`MessageProvider` mock boundary.
- T2.4–T2.8 remaining conversion/trust/problem-page/integration/first-visit
  work.

Per the 2026-07-19 sequencing update, these tasks resume only after this
status report, branch stabilization, and the P1/P2 bug backlog.

## Sanity state

The local Studio contains these principal document schemas:

- `siteSettings`
- `service`
- `fromNatalyaBlock`
- `legalPage`
- `certificate`
- `beforeAfterCase`
- `productEnrichment`
- `leadMagnet`
- `quiz`
- `problemSolutionPage`

Reusable objects include localized values, circular media, caption tracks,
FAQ items, and video facades.

No dedicated Sanity Cloud project/private production dataset or
least-privilege viewer token has been supplied. Real protected content,
consent evidence, gated PDFs, and PII must remain out of a public/free
dataset.

## Other application subsystems

- Bilingual HE/RU App Router site with locale segments and RTL/LTR direction.
- `FromNatalyaBlock` supports all seven specified placements:
  hero, service, product, case, cart, thank-you, and not-found.
- Custom booking module with typed `CalendarProvider`, deterministic mock,
  Google adapter, server routes, free/busy boundaries, and double-booking
  defenses. Google activation awaits owner credentials and UAT.
- GA4/Meta integration remains behind consent and environment configuration.
- Cookie controls, WhatsApp/contact configuration, localized SEO, sitemap,
  legal routes, accessibility helpers, and media facade components are
  present.

## Deployment and live truth

- Live URL: `https://helpful-gumdrop-34d290.netlify.app`.
- Live production content: Stage 1, not this branch's Stage 2/3 application.
- The last recorded production application SHA is
  `a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df`.
- Draft PR #53 and its deploy preview are stale; the recorded preview returns
  404/error and does not prove the current branch.
- GitHub delivery is blocked by the owner's suspended account.
- Manual Netlify delivery was prepared previously but requires the owner's
  dedicated OAuth approval.
- The old Vercel project/configuration remains a known stale surface tracked
  by B2.

## Working-tree state at the start of stabilization

Tracked changes existed in:

- project rules/task documentation;
- `.gitignore`;
- commerce environment examples, package scripts, README, Railway guide, and
  backend package configuration;
- `netlify.toml`;
- `docs/reports/smoke.md`.

Relevant untracked implementation/report files included:

- local Netlify plugin under `apps/web/plugins/`;
- guarded TEST-catalog seed source, guard, and tests under
  `commerce/apps/backend/src/`;
- `docs/reports/RAILWAY-MEDUSA-AUDIT-2026-07-19.md`;
- the new documentation package and documentation-review report.

Tool-generated/local-only directories such as `.turbo/` and `.claude/` also
exist and must not be mistaken for product implementation. Two owner-provided
source-content Markdown files exist at repository root and must be preserved.

## Verification

Prior reports record passing web lint/typecheck/build, shop, booking, SEO,
quiz, Sanity approval/typecheck/build, and Medusa backend/Admin build checks
for their respective committed checkpoints.

Fresh verification of the current combined working tree is pending in this
report. The final stabilization result must record the exact commands and
failures/fixes before this status changes from partial.

## Principal / owner blockers

- Explicit confirmation that the GitHub account is restored before any GitHub
  action.
- Railway plan selection/activation before a dedicated project can be
  provisioned.
- Dedicated Sanity project/private dataset and server viewer token.
- Google Calendar project/credentials and real-calendar UAT.
- Real payment processor decision.
- Real catalog, prices, inventory, product claims, contraindications, and
  approvals.
- Final legal/privacy/marketing review and real delivery/returns policy.
- Private asset storage, lead store, retention/deletion policy, and delivery
  provider before any real lead-magnet flow.

## Immediate sequence after this snapshot

1. Audit and stabilize the current dirty working tree.
2. Run fresh web lint, typecheck, tests, and production build; run matching
   Sanity and commerce checks for touched subsystems.
3. Record and fix all in-scope failures without weakening fail-closed
   boundaries.
4. Bring the local branch to a clean committed state.
5. Implement B1, then B2, followed by the remaining P1/P2 backlog.
6. Resume remaining Stage 2/3 feature work only after that sequence.
