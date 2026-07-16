# Stage 2 summary — real content and gated shop

Status: partial — implementation exists locally; live acceptance is blocked
Date: 2026-07-16

## Outcome

Stage 2 combines two completed local work streams:

- real, owner-approved clinic content and photographs, including confirmed
  contact channels and a fifth laser hair-removal service;
- a bilingual, feature-gated curated shop with a deterministic TEST catalog,
  categories, product pages, cart, mock checkout, bundles and a mock gift-card
  flow.

Neither stream is currently proven on a live Stage 2 deployment. Production
still serves the Stage 1 app. Draft PR #53's Netlify deploy preview is in
`error` state and returns HTTP 404, and the GitHub account suspension blocks
pushing the newer local branch. This stage must therefore remain partial.

The current deploy-relevant local application target is
`28c841467edd90096d448ff1ce861c5a85a2d4f9`; later evidence-only work does not
change `apps/web` or `netlify.toml`.

## Ticket summary

| Issue / report  | Local result                                                                                                                       | Acceptance status                                                        |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| #44 / `TC.1.md` | Real photo inventory, warm derivatives, photo-led hero/About/FromNatalyaBlock and consent-safe publication boundary                | local implementation complete; production proof blocked                  |
| #45 / `TC.2.md` | Confirmed phone, email, WhatsApp, socials, taglines and dated trust snapshot                                                       | local implementation complete; production proof blocked                  |
| #46 / `TC.3.md` | HE/RU route, imagery, placeholder FAQ, WhatsApp and mock-booking integration; unconfirmed medical/service details stay fail-closed | **partial**: owner content and production proof blocked                  |
| #47 / `T3.1.md` | Medusa metadata contract, shared TEST fixtures, Sanity `productEnrichment`, clean backend and Admin/Vite build                     | local implementation and build acceptance complete                       |
| #48 / `T3.2.md` | Two-axis categories, price/brand/concern/skin filters, mobile drawer and TEST/noindex boundary                                     | local implementation complete; live preview blocked                      |
| #49 / `T3.3.md` | Product gallery, ₪ price, recommendation, accordion, FAQ/JSON-LD, cross-sell and policy blocks                                     | local implementation complete; live preview and Lighthouse proof blocked |
| #50 / `T3.4.md` | Persistent non-PII cart, same-origin mock checkout, mock order, thank-you and exact Store API contract tests                       | **partial**: no real Medusa/Postgres runtime UAT                         |
| #51 / `T3.5.md` | Longevity bundle with component-price sum and honest computed savings                                                              | local implementation complete; live preview blocked                      |
| #52 / `T3.6.md` | Localized TEST gift-card purchase and volatile personalization flow                                                                | mock scope implemented; real issuance/redemption intentionally blocked   |

All nine GitHub issues remain open. Issue #52's original wording refers to
native Medusa gift cards; the current authoritative requirement is
`docs/SHOP.md` §4.1 and `docs/TASKS.md` T3.6: Medusa v2 self-hosted OSS
requires a separate module, so Stage 2 provides an honest mock flow only.

## Real-content publication boundary

- `docs/CONTENT.md` remains the single source of truth for publishable facts.
- Confirmed public facts are limited to Natalya's name/profession, Haifa,
  phone, WhatsApp, email, Facebook, Instagram, the two taglines and the dated
  Facebook trust snapshot.
- Exact address, hours, prices, credentials/certificates and Threads remain
  fail-closed.
- For laser hair removal, only the existence/name of the separate service page
  is confirmed. Suitability, protocol, preparation/aftercare, results,
  duration and visit count remain explicit bilingual placeholders.
- Owner-supplied originals and allowed Easy listing photos are stored locally;
  pages use optimized derivatives and never hotlink social/CDN media.
- The P2 brochure source remains ignored because it contains before/after
  thumbnails without granular client-consent evidence. Only the irreversible
  safe crop is published.
- No before/after case, Facebook/Instagram embed or stock person was added.
- The two owner-supplied Markdown source documents at repository root were
  reviewed for context but add no safely confirmed publication field beyond
  `docs/CONTENT.md`. They remain untouched and untracked.

## Shop safety and launch boundary

- Production keeps the noncommercial shop stub unless both public commerce
  names are configured and the real HTTPS/policy/owner-approval contract is
  complete.
- The deterministic TEST catalog is allowed only in development/test and
  Netlify deploy-preview context. It is visibly marked, noncommercial and
  `noindex`.
- Real products fail closed unless Medusa metadata, price/inventory, at least
  three safe images and a published Sanity enrichment are complete.
- Mock checkout does not request card data, make a charge, create a durable
  customer/order or claim real delivery.
- The public Medusa checkout path remains closed before reading PII until
  payment/legal launch approval. The Store API sequence is contract-tested but
  not runtime-tested.
- Gift recipient data is volatile, not stored in URL/localStorage/logs, and is
  rejected after refresh unless re-entered.

## Verification completed locally

- Web lint and TypeScript checks passed on the integrated implementation.
- Booking tests passed with the fifth service.
- SEO/structured-data tests passed.
- Shop contract suite passed, including feature gates, TEST/noindex behavior,
  metadata parsing, Store API sequence, adversarial variant validation,
  bundles and gift flow.
- The fail-closed production build and the exact `CONTEXT=deploy-preview` TEST
  build passed after the final QA fixes.
- Local Playwright against the production preview build passed HE/RTL and
  RU/LTR category/product checks at 390 px and desktop, normal mock checkout,
  responsive sticky-CTA geometry/state, and both preserved-client-navigation
  and reload-fail-closed gift personalization paths without PII persistence.
- Sanity typecheck and build passed.
- T3.1 passed a clean lock-based install and the complete Medusa backend plus
  Admin/Vite build; the generated Admin index and standalone server output were
  verified without manifest or lock changes.

These local results are not substitutes for the required production/preview
browser evidence.

## Live evidence and blockers

### Netlify

- Production:
  `https://helpful-gumdrop-34d290.netlify.app`,
  deploy `6a57bd55f8f98c0009528c3d`,
  app SHA `a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df`,
  Stage 1.
- Draft PR #53 preview:
  `https://deploy-preview-53--helpful-gumdrop-34d290.netlify.app`,
  deploy `6a5803211cd7da0008683a5b`,
  commit `d32fc4ee83e62ae6e0b907f8fc30aab6f37e92a2`,
  state `error`, HTTP 404.
- The local Stage 2 branch contains newer work than that preview.

### GitHub

The GitHub account is suspended. The latest push returned HTTP 403, so the
current local work cannot update PR #53 or trigger a current Netlify preview.

### Railway

CLI authentication is `top.bnia@gmail.com` in
`topbnia-prog's Projects`. The authorized project-creation attempt stopped
before creating any project, service or database with:
`Your trial has expired. Please select a plan to continue using Railway.`
Selecting a plan remains an owner action.

## Required before Stage 2 can close

1. Restore GitHub access, push the final branch and obtain a ready, current
   Netlify deploy preview.
2. Repeat the locally passing integrated browser QA against the current live
   preview in HE/RU at 390 px and desktop, including cart/checkout/gift refresh
   behavior, keyboard access, console errors and horizontal overflow.
3. Regenerate `docs/reports/smoke.md` against current production and preview,
   including all public routes, exact SHAs and the full mobile Lighthouse gate.
4. Capture current production home/service/contact and preview
   category/product screenshots in both locales and both widths, with an
   anomaly index.
5. Deploy the content stream to production and verify the exact production
   SHA. Production commerce should remain fail-closed.
6. Select a Railway plan, provision only the dedicated project, and complete
   Medusa/Postgres/Admin/Store API UAT before claiming real-commerce readiness.
7. Obtain the real catalog, payment, legal, delivery/returns and gift-lifecycle
   decisions listed in `docs/STATUS.md`.

## Files and reports

- `docs/STATUS.md`
- `docs/reports/HOSTING.md`
- `docs/reports/TC.1.md`–`TC.3.md`
- `docs/reports/T3.1.md`–`T3.6.md`
- `docs/reports/smoke.md`
- `docs/reports/screenshots/2026-07-16/index.md`
