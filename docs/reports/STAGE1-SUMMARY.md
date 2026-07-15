# Stage 1 (MVP) summary

Snapshot date: 2026-07-15
Overall state: **Done in safe draft/mock mode**

This summary was finalized from the per-ticket reports and the verified production application
checkpoint `a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df`. Netlify published that commit in ready deploy
`6a57bd55f8f98c0009528c3d`. Current `main` at the latest evidence capture is `48e3659`; production
is one documentation-only commit behind at the exact-SHA level, while `apps/web` and
`netlify.toml` remain identical. The committed live smoke and screenshot artifacts state this
mismatch explicitly.

## Ticket status

| Ticket | State                       | Reviewer summary                                                                                                                                                                                     |
| ------ | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T1.1   | Done                        | Localized Sanity schemas for services, From Natalya blocks, legal pages, FAQ and reusable media/caption objects.                                                                                     |
| T1.2   | Done                        | Bilingual home page and Type-A hero with a safe geometric fallback until approved media exists.                                                                                                      |
| T1.3   | Done                        | Reusable seven-context `FromNatalyaBlock`, circular crop system, signature placeholder and caption-gated media dialog.                                                                               |
| T1.4   | Done                        | Services overview plus four bilingual service pages with FAQ, Type-B video facade, From Natalya block and booking CTA.                                                                               |
| T1.5   | Done                        | Bilingual About/philosophy page, authentic-media placeholders, trust shelf and certificate schema.                                                                                                   |
| T1.6   | Done                        | Bilingual contact page with validated contact configuration and consent-gated map facade.                                                                                                            |
| T1.7   | Done                        | Route-aware, localized WhatsApp action that fails closed without a verified number and respects consent.                                                                                             |
| T1.8   | Superseded                  | The completed Calendly/Acuity facade was intentionally replaced and removed by the owner-approved native T1.16 flow. No external booking iframe is active.                                           |
| T1.9   | Done                        | Full Hebrew/Russian, RTL/LTR, bidi, localized 404 and locale-switch preservation pass.                                                                                                               |
| T1.10  | Done (engineering)          | Keyboard, focus, landmark, media-caption and reduced-motion pass; Lighthouse accessibility was 100 on the tested pages. Professional assistive-technology review remains an owner action.            |
| T1.11  | Done (draft implementation) | Four bilingual legal routes, footer links and booking disclosures. Every document remains visibly marked draft and `noindex` pending owner/legal approval.                                           |
| T1.12  | Done (code)                 | Safe site-wide business JSON-LD, exact visible FAQ schema, canonical/hreflang, robots and sitemap controls. Production indexing remains opt-in.                                                      |
| T1.13  | Done                        | Media remains fail-closed/lazy, site-wide client translation overhead and early RSC prefetch were removed, and production medians passed: LCP 2.171 s home / 2.399 s service, accessibility 100.     |
| T1.14  | Done                        | Consent-first GA4/Meta skeleton, reversible preferences and typed privacy-safe events; no real IDs are committed.                                                                                    |
| T1.15  | Done                        | One self-hosted Rubik family for Hebrew, Russian and Latin through `next/font`, with `display: swap`.                                                                                                |
| T1.16  | Done in mock mode           | Native bilingual booking flow, server-only provider boundary, Google adapter, validation and conflict safeguards. Google activation requires dedicated credentials, approvals and real-calendar UAT. |

There are no Stage 1 code tickets blocked in the current safe draft/mock state. Real public
activation of owner data, media, indexing, analytics and Google booking depends on the owner
actions below.

## Major outcomes

- The storefront now covers home, services, four service details, About, contacts, booking,
  thank-you, legal and localized not-found experiences in Hebrew (RTL) and Russian (LTR).
- The visual system uses Rubik, the reusable From Natalya treatment, neutral geometric placeholders
  and no fabricated people, qualifications, clinical results, prices or urgency.
- Sanity models are ready for structured bilingual content without requiring a live external
  project during development.
- WhatsApp, maps, videos, analytics and booking all fail closed when approved configuration or
  consent is absent.
- The custom booking module is functional and contract-tested against its deterministic mock
  provider. Google Calendar support remains server-only and does not silently fall back to mock
  when live configuration is invalid.
- Accessibility, bilingual legal drafts, structured data and indexing controls were added as
  explicit launch safeguards rather than treated as post-launch work.

## Current safety and launch state

### Commerce

The shop remains a **disabled, noncommercial placeholder**. Stage 3 commerce work has not started:
there is no public catalog, checkout, real payment provider or Railway commerce runtime. Store
terms are intentionally neither routed nor linked. Payment-provider and Railway choices are future
commerce decisions, not Stage 1 blockers.

### Legal and accessibility

Privacy, medical disclaimer, photo/video-consent information and accessibility routes exist in
both languages, but all are versioned drafts with visible warnings and `noindex`/`nofollow`.
Publishing a Sanity document does not count as legal approval. The photo-consent page is
informational only and never substitutes for a granular client/session consent record.

The engineering accessibility pass is complete, but Lighthouse does not replace NVDA/VoiceOver,
high-zoom and professional accessibility review with the final content and media.

### Search and structured data

Production indexing requires both a production deployment and
`NATALYA_ALLOW_INDEXING=true`; previews and local builds remain `noindex`. Legal drafts and booking
thank-you pages remain excluded regardless of the global flag. The business schema defaults to
`LocalBusiness`; `MedicalBusiness` requires explicit confirmation. Unverified logo, address,
telephone, hours, rating, reviews, prices and medical claims are not emitted.

### Booking

`BOOKING_PROVIDER` safely defaults to `mock`. Mock submissions do not create real appointments and
the UI says so. Google mode fails closed without its dedicated calendar credentials. It must not be
enabled until privacy/legal approval and dedicated-calendar UAT are complete. The documented
cross-instance race limitation also remains: absolute reservation guarantees would require a
transactional database or distributed lock beyond the current MVP.

## Hosting state at this snapshot

- Active host: Netlify, dedicated site
  `https://helpful-gumdrop-34d290.netlify.app` (`helpful-gumdrop-34d290`, site ID
  `9c89b30b-c062-4176-84dd-9f6f2673e5c2`) in `topbnia-prog`'s team.
- Source: `topbnia-prog/Natalya-Milner`, production branch `main`.
- Build source of truth: root `netlify.toml`; base `apps/web`, command `npm run build`, publish
  `.next`, Node 22 and `@netlify/plugin-nextjs`.
- The published application checkpoint is Netlify deploy `6a57bd55f8f98c0009528c3d`, state `ready`,
  at commit `a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df`. Current `main` is `48e3659`; the exact SHA differs,
  but the deploy-relevant tree is identical. The later docs-only event was canceled before build.
- No dedicated Railway runtime is connected or needed while commerce is disabled. The old Vercel
  placeholder is stale and is not a Stage 1 target or blocker.
- Final evidence is committed in `docs/STATUS.md`, `docs/reports/smoke.md` and
  `docs/reports/screenshots/2026-07-15/`.

## Owner actions and open decisions

These are deduplicated from the ticket reports. They are not reasons to replace safe placeholders
with invented data.

### Identity, contact and brand content

- Confirm Natalya's exact legal name/business status, clinic address, public phone/WhatsApp,
  email, reception hours, map embed and approved social profiles.
- Review both localized WhatsApp messages and all service copy; supply approved starting prices.
- Supply and approve the hero, portrait, clinic/process and service media; posters; complete Hebrew
  and Russian captions/transcripts; Natalya's real SVG signature; and any verified logo intended
  for publication. Approve focal crops and the turquoise From Natalya ring against real assets.
- Supply certificate scans, issuers, dates, verification links and verified years of practice.

### CMS and deployment content

- Create/provide the dedicated Natalya Milner Sanity project and dataset, configure only its
  project values, then publish reviewed bilingual content.
- Confirm the repository/`main` connection in the dedicated Netlify dashboard before changing it.
  Add only verified environment values; optionally rename the generated site slug and connect a
  dedicated domain later.

### Legal, privacy and accessibility approval

- Have an Israeli lawyer review both language versions, confirm the controlling language, exact
  controller identity, professional title/qualifications, practice boundaries and all medical
  wording.
- Approve retention periods for bookings, Calendar events, logs, analytics consent and consent
  evidence; review Netlify/Google processor terms and cross-border processing; decide how accidental
  sensitive data in the optional booking comment is handled and deleted.
- Confirm the minors/guardian policy and approve granular photo/video consent choices by channel,
  face visibility and name use.
- Supply verified physical-clinic accessibility arrangements and an accessibility contact. Test
  final production content with NVDA/Windows and VoiceOver/iOS, then commission keyboard,
  screen-reader, contrast and 200%/400% zoom review.

### Google booking activation

- Create a dedicated Google Cloud project, enable Calendar API, confirm the service-account model,
  select a dedicated working calendar and grant only required event access.
- Confirm working hours, service durations, buffer, booking horizon, holiday/absence and
  cancellation/rebooking rules.
- After legal approval, set the four server-only Google booking variables in the dedicated Netlify
  site and run real-calendar UAT for free/busy, insert, exact retry, competing requests,
  cancellation and reopened-slot booking before switching production from mock to Google.

### Search, analytics and later commerce

- Confirm the final public domain and set `NATALYA_SITE_URL` only when it should override Netlify's
  production URL. Keep `LocalBusiness` unless `MedicalBusiness` is explicitly substantiated.
- Do not enable `NATALYA_ALLOW_INDEXING` until legal drafts, contact data, content and domain are
  approved.
- Create dedicated GA4/Meta accounts and add their public IDs only after consent/legal review.
- Defer Railway, payment-processor, product, checkout and store-policy decisions until the owner
  deliberately starts the later commerce stage.

## T1.13 and final production evidence

State at this snapshot: **done**.

- Integration PRs [#38](https://github.com/topbnia-prog/Natalya-Milner/pull/38),
  [#39](https://github.com/topbnia-prog/Natalya-Milner/pull/39),
  [#40](https://github.com/topbnia-prog/Natalya-Milner/pull/40) and
  [#41](https://github.com/topbnia-prog/Natalya-Milner/pull/41) passed Web CI and were merged.
- Netlify deploy `6a57bd55f8f98c0009528c3d` remains `ready` at the tested application commit
  `a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df`. The latest smoke records the exact mismatch to
  docs-only `main` commit `48e3659` and verifies no deploy-relevant drift.
- All 27 public endpoint checks passed: 26 pages returned HTTP 200 and `/` redirected correctly.
- Lighthouse 12.8.2 mobile, three separate cold processes per route:
  - `/he`: Performance 96, Accessibility 100, median LCP 2.140 s
    (2.234 / 2.110 / 2.140 s).
  - `/he/services/acne`: Performance 93, Accessibility 100, median LCP 2.371 s
    (2.371 / 2.502 / 2.215 s).
- Both medians pass the strict LCP < 2.5 s gate. The complete reproducible record is
  `docs/reports/smoke.md`.
- The 12 live production captures for home, service and contact in HE/RU at mobile and desktop
  sizes are indexed in `docs/reports/screenshots/2026-07-15/index.md`.
- No broken or degraded public route was found. Unverified external integrations remain deliberately
  disabled rather than presented as live.

## Stage 2 boundary

**Stage 2 was not started.** No Stage 2 quiz, lead magnet, before/after gallery or
problem/solution pages were implemented. Work must stop after Stage 1 finalization until the human
owner updates `NEXT_TASK.md` with a new assignment.
