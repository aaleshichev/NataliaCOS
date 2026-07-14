# Natalya Milner — Instructions

## Project

Personal-brand website + online shop for Natalya Milner, a paramedical
cosmetologist (Haifa, Israel). This is a **new, standalone project** — no
code or history from any other repository is carried over here.

Full brand book / brief lives at `docs/BRIEF.md`. Architecture decisions are
in `docs/ARCHITECTURE.md`. The implementation backlog (sized for handoff to
Codex, one ticket per task) is in `docs/TASKS.md`.

## Stack

- **Frontend**: Next.js (App Router) + TypeScript + Tailwind CSS, hosted on
  Vercel.
- **Content (editable by Natalya)**: Sanity CMS (Sanity Studio as the
  editor UI) — services, blog/video entries, testimonials, before/after
  cases, quiz, FAQ, legal pages, the "От Натальи" reusable block.
- **Commerce**: Shopify, headless via the Storefront API. Shopify Admin is
  the product/inventory/order/payment/gift-card management UI for Natalya;
  the storefront UI itself is fully custom in Next.js.
- **Booking**: Calendly or Acuity Scheduling, embedded, single location
  (Haifa).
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
- No secrets (Shopify Admin API tokens, Sanity write tokens, ad-pixel IDs
  tied to a live account, payment credentials) committed to the repo. Use
  `.env.local` (gitignored) and Vercel/Sanity/Shopify environment config.
- Every page ships in Hebrew (RTL) and Russian before it's considered done;
  don't merge a page in only one language.
- Every image needs `alt` text; every video needs captions (he/ru) before
  it ships — this is a legal accessibility requirement (IL 5568 / WCAG 2.0
  AA), not a nice-to-have.
- No fabricated urgency (fake countdown timers, "only today" discounts) and
  no absolute medical guarantees in copy — see `docs/BRIEF.md` §6.3.10.
- Run lint/typecheck/build after meaningful changes (exact commands land in
  `package.json` once the scaffold exists — see `docs/TASKS.md` T0.1).

## Decisions That Need Natalya / the Principal, Not Just Code

These are business-external, cost-bearing, or hard-to-reverse and should not
be finalized unilaterally by an agent:

- Creating the live Shopify store (billing plan, payment gateway, tax/legal
  entity details).
- Buying the domain and wiring DNS.
- Choosing the email/WhatsApp marketing tool for the lead-magnet welcome
  sequence (data-handling and cost implications).
- Any real Google Business Profile / Meta Business account creation and
  connecting real ad-pixel IDs.
- Final legal-page copy (privacy policy, medical disclaimer, terms) — draft
  freely, but it needs a human sign-off before publishing.

Flag these explicitly instead of quietly deciding them when a task touches
one.
