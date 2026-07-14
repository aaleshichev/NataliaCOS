# Next Task for Codex

> This file is the current, standing instruction for whoever (Codex) picks
> up work in this repository. Read it before doing anything else. When the
> work described here is fully done, say so in your final report and stop
> — don't invent new scope. The human/Claude will update this file with
> the next assignment.

## Read first

In repo root / `docs/`:

- `CLAUDE.md` — stack, engineering rules, task-report convention, and the
  list of decisions that are NOT yours to make (payment processor,
  Railway account/billing, domain, marketing tool, ad accounts, final
  legal copy — see `CLAUDE.md` §"Decisions That Need Natalya / the
  Principal").
- `docs/ARCHITECTURE.md` — the concrete architecture: Next.js + TypeScript
  + Tailwind frontend, Sanity CMS for content, self-hosted Medusa.js
  commerce (own cart/checkout/data, hosted on Railway with Postgres, no
  third-party checkout redirect), i18n (Hebrew RTL default + Russian).
- `docs/TASKS.md` — the full phased backlog (this task is a subset of it).
- `docs/DESIGN.md` — photo treatment, palette-to-photo rules, and where
  Natalya's photo/video goes on each page type (hero, the "От Натальи"
  circular component, product cards, before/after gallery). Follow it for
  any UI you build that involves her photo, even with placeholder images.
- `docs/BRIEF.md` — the source brand book, for anything not covered above.

Do not make architecture decisions that contradict these files. If
something genuinely isn't covered, follow `CLAUDE.md`'s spirit and say so
in your report rather than guessing silently.

## The task: Stage 0 — infrastructure, GitHub issues #1–#8

Implement, in order, each as its own commit/PR:

1. **#1 [T0.1]** — Bootstrap Next.js (App Router) + TypeScript + Tailwind
   in `/apps/web`. ESLint + Prettier + strict tsconfig. `npm run build`
   passes.
2. **#2 [T0.2]** — i18n routing with `next-intl`: `he` (default, RTL) +
   `ru`. Language switcher in the layout. `dir` derives from locale, not
   hardcoded. Use Tailwind logical properties (`ms-`/`me-`/`ps-`/`pe-`)
   instead of `ml-`/`mr-` anywhere layout needs to mirror.
3. **#3 [T0.3]** — Sanity Studio in `/sanity`. Only the `siteSettings`
   schema for now (phone, email, clinic address, socials, default
   WhatsApp texts, links to legal pages).
4. **#4 [T0.4]** — Medusa.js in `/commerce` (its own process + Postgres,
   dev environment). Default `manual`/mock `PaymentProvider`. Connect
   Next.js to its Store API via env vars — no secrets committed.
5. **#5 [T0.5]** — Tailwind design tokens: palette (white, soft pink,
   light grey, turquoise — see `docs/BRIEF.md` §4 and `docs/DESIGN.md`
   §2), typography (Rubik or equivalent with full Hebrew + Cyrillic
   coverage — see `docs/DESIGN.md` §4), spacing scale.
6. **#6 [T0.6]** — GitHub Actions: lint + typecheck + build on every PR.
7. **#7 [T0.7]** — Deploy the `/apps/web` skeleton to Vercel with preview
   deployments on PRs.
8. **#8 [T0.8]** — Configure the Medusa + Postgres deploy to Railway
   (`railway.json`/config, migrations on deploy, env vars, healthcheck).
   🔒 If no real Railway account/project exists yet, prepare the
   deploy-ready config and note in the report what still needs a live
   account to verify — don't create/fund the account yourself.

## Hard constraints

- No secrets (DB credentials, Sanity write tokens, payment processor
  keys, ad-pixel IDs) committed anywhere in the repo. `.env.local`
  (gitignored) + hosting/Sanity env config only.
- Do not create or fund a real Railway project, do not wire up a real
  payment processor, do not buy a domain, do not create real Google/Meta
  Business accounts. Build and verify against dev/mock environments —
  these are principal decisions, not yours (`CLAUDE.md`).
- Every page you add ships in both Hebrew and Russian — don't merge a
  page in only one language.
- No fabricated urgency and no absolute medical guarantees in any copy,
  even placeholder copy — see `docs/BRIEF.md` §6.3.10.

## Required after every ticket

Commit `docs/reports/<task-id>.md` (e.g. `docs/reports/T0.1.md`) in the
same PR, using the template in `CLAUDE.md` §Task Reports: what was done,
files touched, decisions/assumptions, deviations from spec, open
questions/blockers. A ticket isn't done without this file. Update/close
the matching GitHub issue too.

## When Stage 0 is fully done

Stop. Report which of #1–#8 are done, which are partial/blocked and why,
and what you'd need to proceed to Stage 1 (Conversion-stage tasks are in
`docs/TASKS.md` — don't start them until this file is updated to point at
them).
