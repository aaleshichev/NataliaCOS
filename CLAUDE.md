# Natalya Milner — Instructions

## Project

Personal-brand website + online shop for Natalya Milner, a paramedical
cosmetologist (Haifa, Israel). This is a **new, standalone project** — no
code or history from any other repository is carried over here.

**Start every session by reading `AGENTS.md` (hard GitHub-conduct rules —
a violation once got the owner's account suspended) and
`docs/PROJECT-MAP.md` (the project handbook: where everything lives and
which document governs what).** Full brand book / brief lives at
`docs/BRIEF.md`. Architecture decisions are in `docs/ARCHITECTURE.md`.
The implementation backlog is in `docs/TASKS.md`.

## Stack

- **Frontend**: Next.js (App Router) + TypeScript + Tailwind CSS. Hosted
  on **Netlify** while the site is being built (`netlify.toml`; Vercel's
  free tier forbids commercial use, Netlify's allows it). The old
  `natalya-milner-web` Vercel project was removed after the Netlify migration
  and must not be recreated. Production
  hosting for the commercial launch is a separate principal decision.
- **Content (editable by Natalya)**: Sanity CMS (Sanity Studio as the
  editor UI) — services, blog/video entries, testimonials, before/after
  cases, quiz, FAQ, legal pages, the "От Натальи" reusable block.
- **Commerce**: fully self-hosted, no third-party checkout. Medusa.js
  (open-source commerce engine: products, cart, orders, gift cards, its own
  admin UI for Natalya) + Postgres, running as its own service, hosted on
  **Railway** (backend process and Postgres in one Railway project). The
  Next.js storefront talks to it directly — cart and checkout live on our
  own domain end to end. Payment capture goes through a `PaymentProvider`
  adapter interface (see `docs/ARCHITECTURE.md` §Платежи); no live
  processor is wired in until that's decided — build and test against a
  mock/test provider.
- **Booking**: custom in-house booking module (no Calendly/Acuity).
  Google Calendar is the availability source and storage via a
  `CalendarProvider` adapter (mock provider until the principal supplies
  Google credentials). Single location (Haifa), timezone Asia/Jerusalem.
  See `docs/ARCHITECTURE.md` §Запись на приём.
- **i18n**: Hebrew (RTL, default) + Russian, English optional later. Routed
  via locale segments, `next-intl`.
- **Video**: two-tier strategy — see `docs/ARCHITECTURE.md` §Video.
  Type A (short atmospheric clips) is self-hosted on a CDN. Type B (content
  videos: philosophy, procedure explainers, product reviews) is hosted on
  YouTube (unlisted) or a dedicated stream provider, always loaded behind a
  facade/click-to-play pattern.
- **Analytics**: GA4 + Meta Pixel, gated behind a cookie-consent banner.

## Engineering Rules

- TypeScript everywhere; no `any` without a comment explaining why.
- No secrets (database credentials, Sanity write tokens, ad-pixel IDs tied
  to a live account, payment processor keys) committed to the repo. Use
  `.env.local` (gitignored) and the hosting/Sanity environment config.
- Every page ships in Hebrew (RTL) and Russian before it's considered done;
  don't merge a page in only one language.
- Every image needs `alt` text; every video needs captions (he/ru) before
  it ships — this is a legal accessibility requirement (IL 5568 / WCAG 2.0
  AA), not a nice-to-have.
- No fabricated urgency (fake countdown timers, "only today" discounts) and
  no absolute medical guarantees in copy — see `docs/BRIEF.md` §6.3.10.
- Run lint/typecheck/build after meaningful changes (exact commands land in
  `package.json` once the scaffold exists — see `docs/TASKS.md` T0.1).

## Task Reports

After finishing any ticket (whether tracked as a GitHub issue or given as a
direct prompt), write a report to `docs/reports/<task-id>.md` (e.g.
`docs/reports/T0.1.md`) and commit it in the same PR/commit as the work.
Use this template:

```markdown
# T0.1 — Bootstrap Next.js app

Status: done | partial | blocked
Date: YYYY-MM-DD

## What was done
- ...

## Files touched
- ...

## Decisions / assumptions made
- ...

## Deviations from the spec in docs/TASKS.md or docs/ARCHITECTURE.md
- ... (or "none")

## Open questions / blockers
- ... (or "none")
```

This is how progress gets tracked across sessions — don't skip it, and
don't fold multiple tasks into one report file.

## Decisions That Need Natalya / the Principal, Not Just Code

These are business-external, cost-bearing, or hard-to-reverse and should not
be finalized unilaterally by an agent:

- Choosing and activating a real payment processor (Stripe, or an Israeli
  processor like Tranzila / Cardcom / PayPlus / Meshulam) — cost, contract,
  and tax/legal-entity implications. Build against the `PaymentProvider`
  adapter with a mock/test provider until this is decided.
- Creating/funding the actual Railway account and billing plan for the
  commerce backend + database (the platform choice — Railway — is
  settled; the account and payment are still an out-of-band action).
- Creating the Google Cloud project and Google Calendar credentials
  (OAuth/service account) for the booking module, and choosing which
  Google account's calendar is the source of truth. Build against the
  `CalendarProvider` mock until then.
- Buying the domain and wiring DNS.
- Choosing the email/WhatsApp marketing tool for the lead-magnet welcome
  sequence (data-handling and cost implications).
- Any real Google Business Profile / Meta Business account creation and
  connecting real ad-pixel IDs.
- Final legal-page copy (privacy policy, medical disclaimer, terms) — draft
  freely, but it needs a human sign-off before publishing.

Flag these explicitly instead of quietly deciding them when a task touches
one.
