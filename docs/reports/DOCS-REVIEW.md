# Documentation review

Status: done
Date: 2026-07-19

## What was accepted

The owner-supplied `natalyamilnerrulesanddocs.zip` was inspected before
installation. It contained exactly the expected six project files and no
unrelated or path-traversal entries. The following documents were installed
locally and read in the owner's required order:

1. `AGENTS.md`
2. `docs/PROJECT-MAP.md`
3. `CLAUDE.md`
4. `docs/BUGFIX-BACKLOG.md`
5. `docs/KBEAUTY-SOURCING.md`
6. `docs/NATALYA-QUESTIONNAIRE.md`

The GitHub Conduct hard rules are accepted as absolute:

- the only repository is `topbnia-prog/Natalya-Milner`;
- the only project account is `topbnia-prog`;
- `eveframe2` is unrelated and must not be used or referenced in new work;
- no forks; work uses `codex/<task>` branches in the main repository;
- commits use the owner's real identity;
- GitHub API activity must use calm, human-like pacing;
- any GitHub abuse or secondary-rate-limit response requires a complete stop,
  a report, and no retry;
- rules 1 and 2 are immutable except by an explicit personal instruction from
  the owner.

`docs/PROJECT-MAP.md` is now the starting handbook for every session.
`docs/BUGFIX-BACKLOG.md` B1–B14 is accepted as the next bug-fix queue under
the owner's direct instruction. `docs/KBEAUTY-SOURCING.md` and
`docs/NATALYA-QUESTIONNAIRE.md` are reference-only and do not authorize code
changes.

No GitHub API, fetch, push, PR, issue, remote, account, or repository action
was performed.

## Local Git configuration

- Active checkout: `D:\Natalya Milner`.
- Current branch: `codex/stage3-conversion-foundation` — compliant.
- Only configured remote: `origin`.
- Fetch and push URL:
  `https://github.com/topbnia-prog/Natalya-Milner.git` — compliant.
- Previous local author:
  `Natalya Milner <natalya-milner@local>` — noncompliant.
- Corrected local author:
  `topbnia-prog <top.bnia@gmail.com>`.
  This real identity is present in existing repository history and in the
  owner's global Git configuration.
- No `eveframe2` remote or active working-tree reference was found.
- Historical local commit metadata does contain commits authored as
  `eveframe2 <294274706+eveframe2@users.noreply.github.com>`. This is recorded
  rather than hidden. History was not rewritten because that would be
  destructive and is not needed to prevent future use of the unrelated
  account.
- Several legacy local branches use the old `agent/*` prefix. The current
  branch is compliant; the legacy branches were not used, renamed, deleted,
  pushed, or otherwise changed.

## PROJECT-MAP verification

### Confirmed against the checkout

- The documentation files and report paths listed in the index exist.
- `apps/web` is a Next.js App Router application with HE/RU messages,
  locale-segmented routes, `dir` handling, Tailwind theme tokens, and Rubik
  through `next/font`.
- The documented home, services, about, contact, booking thank-you, legal,
  shop, cart, checkout, product, category, quiz, and localized not-found
  implementations are present.
- `FromNatalyaBlock` exists and its type contract has exactly the seven
  documented placements: `hero`, `service`, `product`, `case`, `cart`,
  `thankYou`, and `notFound`.
- Booking has a typed `CalendarProvider`, mock and Google implementations,
  server route handlers, and Asia/Jerusalem configuration.
- Commerce has a typed `PaymentProvider` and mock implementation.
- The Medusa backend, local Postgres compose file, Railway configuration,
  Sanity `productEnrichment`, and the storefront Sanity enrichment adapter
  exist.
- Sanity contains the documented core schemas and localized/video objects.
- `scripts/smoke.mjs`, `.github/workflows/ci.yml`, `netlify.toml`,
  `assets/photos`, and `commerce/RAILWAY.md` exist.
- Netlify is configured with `base = "apps/web"`.
- The CI workflow runs on pull requests and covers install, lint, typecheck,
  normal build, shop contract tests, and a TEST-shop build.
- `docs/STATUS.md` corroborates that production remains on Stage 1, local
  Stage 2/3 work is not deployed, GitHub delivery is blocked, Railway has no
  project/resources, Sanity Cloud and Google credentials are owner-blocked,
  and real payments remain unselected.

### Discrepancies / stale statements

1. **Local project root**
   `AGENTS.md` says the only root is `C:\Natalya Milner`, but that path does
   not exist in this environment. The supplied active repository is
   `D:\Natalya Milner`. This is an environment/document mismatch that should
   be corrected by the owner without weakening the single-project boundary.

2. **Commerce environment-variable names**
   `PROJECT-MAP.md` describes the storefront feature flag as
   `NEXT_PUBLIC_MEDUSA_BACKEND_URL` plus a publishable key. The implementation,
   `.env.example`, `netlify.toml`, and tests use
   `NEXT_PUBLIC_COMMERCE_URL` and
   `NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY`. The map's backend URL name is
   stale.

3. **Repository map omits implemented Stage 2/3 areas**
   The abbreviated route/component/schema map does not mention the implemented
   quiz route and components, shop category/product/cart/checkout/gift-card
   routes, commerce API route, or the newer Sanity schemas
   `productEnrichment`, `leadMagnet`, `quiz`, and `problemSolutionPage`.
   These are present and documented elsewhere, but the handbook's repository
   tree has fallen behind the code.

4. **Assets wording is stale**
   The map says `assets/photos` “will appear in TC.1”; the directory already
   exists and `STATUS.md` reports TC.1 implemented locally.

5. **Vercel cleanup remains outstanding**
   The map correctly marks Vercel stale, and the checkout still contains
   `apps/web/vercel.json`. This is consistent with open bug B2, not a silent
   implementation discrepancy.

6. **Netlify docs-only skip remains outstanding**
   The current `netlify.toml` has no documented `ignore` command. This is
   consistent with open bug B1.

7. **Railway authorization wording is ambiguous**
   `PROJECT-MAP.md` says Codex is authorized to create Railway resources,
   while `CLAUDE.md` says creation/funding of the account and billing plan is
   a principal action. `STATUS.md` and `NEXT_TASK.md` resolve the current
   operational state: no resource exists and the principal must select a plan.
   No Railway action should proceed until that owner action is complete.

8. **Current-task sources conflict by age**
   `PROJECT-MAP.md` calls `NEXT_TASK.md` the sole source of current work, and
   `NEXT_TASK.md` still selects T2.3. The owner's newer direct instruction
   explicitly selects B1–B14 after this review. The direct owner instruction
   is therefore the current task authority; the stale `NEXT_TASK.md` should
   be updated when backlog implementation begins.

## Files touched

- `AGENTS.md`
- `CLAUDE.md`
- `docs/PROJECT-MAP.md`
- `docs/BUGFIX-BACKLOG.md`
- `docs/KBEAUTY-SOURCING.md`
- `docs/NATALYA-QUESTIONNAIRE.md`
- `docs/reports/DOCS-REVIEW.md`
- local `.git/config` author fields only

Pre-existing modified and untracked working-tree files were not altered as
part of this review.

## Open questions / blockers

- GitHub access remains owner-blocked. No GitHub action may be attempted until
  the owner explicitly confirms the account is restored.
- Before Railway provisioning, the principal must select/activate the
  dedicated Natalya Milner plan.
- The `C:` versus `D:` root statement needs an owner-approved documentation
  correction because it is part of the project boundary.
