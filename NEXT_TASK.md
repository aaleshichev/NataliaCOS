# Next Task for Codex — Stage 1 (MVP)

> This file is the current, standing instruction for Codex in this
> repository. Stage 0 (issues #1–#8) is done — see `docs/reports/T0.*.md`.
> Do not redo Stage 0 work. When Stage 1 is fully done, write the final
> summary (see "When Stage 1 is done") and stop — the human/Claude updates
> this file with the next assignment.

## Read first, in this order

1. `CLAUDE.md` — stack, engineering rules, task-report convention, and the
   decisions that are NOT yours (payment processor, Railway/Vercel
   accounts and billing, domain, marketing tools, real ad-pixel IDs,
   final legal copy).
2. `docs/reports/T0.*.md` — what Stage 0 already built and the open
   questions it left (e.g. T0.7 Vercel scope is still pending owner
   action — do not try to fix that yourself).
3. `docs/ARCHITECTURE.md` — Next.js + Sanity + self-hosted Medusa on
   Railway, i18n (he RTL default + ru), video strategy, content model.
4. `docs/DESIGN.md` — **mandatory for every UI ticket in this stage.**
   Photo treatment, palette rules, the circular "От Натальи" component
   spec, per-block placement rules, typography (Rubik).
5. `docs/TASKS.md` — full backlog; this stage is T1.1–T1.15.
6. `docs/BRIEF.md` — source brand book for copy tone and page content.

## How to work: subagents and parallel streams

Use subagents (parallel worker tasks) where the dependency graph allows.
Suggested split — one subagent per stream, streams run in parallel:

- **Stream A — Content schemas (do first, it unblocks B and C):**
  T1.1 — Sanity schemas: `service`, `fromNatalyaBlock`, `legalPage`,
  FAQ inside `service`. Localized he/ru fields, same-document pattern
  as `siteSettings`.
- **Stream B — Design system:** T1.15 (Rubik font, he+ru, via
  `next/font`, self-hosted) → then T1.3 (`FromNatalyaBlock` component:
  circular photo/video, first-person text, SVG signature placeholder,
  brand frame; one component, 7 placement contexts — follow
  `docs/DESIGN.md` §3.3 exactly: fixed diameter per breakpoint, one
  accent color for the ring, identical crop standard).
- **Stream C — Pages (needs A's schemas; can start on layout/markup with
  mocked data in parallel):**
  - T1.2 home page hero (Type A background video pattern with a
    placeholder clip, text overlay with RTL-aware negative space,
    CTA — see `docs/DESIGN.md` §3.1),
  - T1.4 services overview + 3–4 service detail pages (video facade,
    FAQ block, FromNatalyaBlock, CTA),
  - T1.5 about/philosophy page + trust shelf (certificates),
  - T1.6 contacts page (map embed, tel:/mailto:, socials).
- **Stream D — Global components:** T1.7, T1.8 (superseded), T1.14 —
  **done** (PR #35 merged). New in this stream:
  - **T1.16 🔒 custom booking module** — the owner decided against
    Calendly/Acuity; we build our own booking with Google Calendar as
    the availability source. Full spec: `docs/ARCHITECTURE.md` §Запись
    на приём. `CalendarProvider` adapter (mock + google), server-side
    route handlers (no Google keys in the client), service→date→slot→
    contact flow, double-booking guard, slot rules in config,
    thank-you page with FromNatalyaBlock, he/ru. Build and verify
    everything against the mock provider — Google Cloud credentials
    and calendar choice are the principal's; wire the booking UI into
    the existing booking CTAs from PR #35.
- **Stream E — Quality gates (after C lands; run as a final sequential
  pass, not parallel with each other):**
  - T1.9 he/ru + RTL pass on every page,
  - T1.10 accessibility pass (alt, contrast, keyboard nav, skip links,
    הצהרת נגישות page),
  - T1.11 legal pages (draft copy — flag for principal sign-off),
  - T1.12 JSON-LD LocalBusiness/MedicalBusiness,
  - T1.13 performance pass (lazy images, facades, LCP < 2.5s mobile).

Coordination rules for subagents:

- Each subagent works on its own branch/PR; merge order A → (B, C, D in
  any order) → E.
- Subagents must not edit the same files concurrently; shared files
  (layout, globals.css, messages/*.json) belong to Stream B until it
  merges, then to whoever needs them next.
- Every subagent's work still goes through CI (lint, typecheck, build)
  before merge.

## Design requirements (do not skip)

- `docs/DESIGN.md` governs all UI built in this stage, even with
  placeholder assets. Placeholders must respect the real constraints:
  circular crop standard for FromNatalyaBlock, negative space for hero
  overlay, neutral UI (no brand frames) in the before/after gallery.
- No stock photos of people anywhere — use neutral geometric/blurred
  placeholders clearly marked as placeholders until Natalya's real
  photos arrive (T-DESIGN.1 in `docs/DESIGN.md` is still open).
- Hero, FromNatalyaBlock, and service pages are the design-critical
  surface of this brand ("личное внимание" is the product). Put your
  strongest design effort there; check the rendered result at mobile
  and desktop widths, both locales, before calling them done.
- All copy in Natalya's first-person voice (`docs/BRIEF.md` §6.4.3), in
  both languages, no medical guarantees, no fake urgency — even in
  placeholder copy.

## Live-site observability for the reviewer (required, every session)

The reviewer (Claude) audits this project from the repository only — it
cannot open external URLs. Anything that exists only "online" is
invisible to review until you commit evidence of it. Therefore, at the
END of every working session (not per-commit), update and commit:

1. **`docs/STATUS.md`** — the always-current snapshot, overwritten each
   session:
   - live production URL(s) and which commit SHA is currently deployed;
   - deploy state (green/failed) for Netlify and Railway (when it exists);
   - table of Stage 1 tickets: done / in progress / blocked;
   - pending owner actions (accounts, credentials, content);
   - anything broken or degraded on the live site right now.
2. **`docs/reports/screenshots/<YYYY-MM-DD>/`** — screenshots of the
   LIVE production site (not localhost): home, one service page,
   contacts — each in `he` and `ru`, mobile (390px) and desktop widths.
   Use Playwright/Chromium. Name files clearly
   (`home-he-mobile.png`, ...). Add an `index.md` with one line per
   screenshot noting anything unexpected. Keep only the latest two
   date-folders; delete older ones in the same commit.
3. **`docs/reports/smoke.md`** — output of a smoke check against the
   live site: HTTP status for each public route (`/he`, `/ru`,
   `/he/services`, each service slug, `/he/about`, `/he/contact`),
   the deployed commit SHA (compare against `main`), plus Lighthouse
   mobile scores (performance + accessibility) for home and one
   service page. A simple script in `scripts/smoke.mjs` is fine —
   commit the script too so the check is reproducible.

If the live site is behind `main` (stale deploy) or any route is
broken, say so in `docs/STATUS.md` explicitly — never let the reviewer
discover it from a user's phone screenshot.

## Reports — where and how to write them (required)

- One report per ticket: `docs/reports/T1.<n>.md`, template in
  `CLAUDE.md` §Task Reports. Committed in the same PR as the work.
  A ticket without a report is not done.
- Subagents write the reports for their own tickets; you (the
  coordinating agent) verify each report exists and is accurate before
  merging that PR.
- When the whole stage is done, additionally write
  `docs/reports/STAGE1-SUMMARY.md`: which tickets are done / partial /
  blocked, every open question collected from the per-ticket reports,
  and what owner actions are pending (Vercel scope, Sanity project ID,
  Railway project, booking account, processor choice). This summary is
  what Claude reads first when reviewing your work — keep it complete
  and honest.
- Update/close the matching GitHub issue for every ticket.

## Hosting note (supersedes T0.7 / issue #7)

The working deploy target is **Netlify** (`netlify.toml`), because
Vercel's free tier forbids commercial sites and Netlify's free tier
allows them. The old natalya-milner.vercel.app placeholder is stale —
don't maintain it. Required from you:

- Make sure the Netlify site auto-deploys from `main` of
  `topbnia-prog/Natalya-Milner`, so the owner always sees the current
  state of the site.
- Record the Netlify site URL and configuration in
  `docs/reports/HOSTING.md` (which Netlify account/team owns it, build
  settings, env vars set — names only, no values). This was missed when
  `netlify.toml` was added; fix it now.
- Any future hosting/platform change must be documented in a report in
  the same PR — silent infrastructure changes are not acceptable.

## Hard constraints (unchanged from Stage 0)

- No secrets in the repo. `.env.local` (gitignored) + platform env only.
- No real accounts/purchases: Vercel scope, Railway project, Sanity
  project ID, booking account, payment processor, domain, ad accounts —
  all pending owner action; build behind env/config and note it in the
  report.
- Every page ships in Hebrew (RTL) and Russian; don't merge one-language
  pages.
- Every image has `alt`; videos need captions (he/ru) before real
  content ships (placeholder clips are exempt but the caption slot must
  exist).

## When Stage 1 is done

Stop. Write `docs/reports/STAGE1-SUMMARY.md` as described above. Do not
start Stage 2 (quiz, lead magnet, problem pages) until this file is
updated to point at it.
