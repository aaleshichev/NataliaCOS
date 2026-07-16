# Next Task for Codex — Stage 3: Conversion Foundation

> Standing instruction. Stage 2 real-content/shop implementation exists
> locally and its code/build acceptance is recorded in
> `docs/reports/STAGE2-SUMMARY.md`. Live Stage 2 acceptance remains blocked by
> the suspended GitHub account, the failed Netlify preview and the unselected
> Railway plan. Do not redo Stage 2. This stage resumes the conversion backlog
> that was deliberately deferred, while preserving its existing ticket IDs
> `T2.1`–`T2.8` from `docs/TASKS.md`.

## Read first, in this order

1. `CLAUDE.md` — engineering rules, report convention and principal-only
   decisions.
2. `docs/STATUS.md` and `docs/reports/STAGE2-SUMMARY.md` — current local/live
   boundary.
3. `docs/CONTENT.md` — the only source of truth for publishable facts and
   consent.
4. `docs/ARCHITECTURE.md` — Sanity content model, analytics and lead-provider
   boundaries.
5. `docs/CONVERSION.md` — mandatory publication, private-asset and PII
   contract for T2.1–T2.8.
6. `docs/TASKS.md` T2.1–T2.8 and `docs/BRIEF.md` §6.1–§6.4.
7. `docs/DESIGN.md` — bilingual, RTL and photo-treatment rules.

## Completed checkpoint — T2.1

The Sanity conversion model, private-asset/PII contract, version-bound human
approvals and read-only reviewed-snapshot fingerprints are complete locally.
Read `docs/reports/T2.1.md`; do not weaken or duplicate those gates.

## Current ticket — T2.2 quiz engine and UI

Build the educational skin-guidance quiz against an explicit bilingual TEST
fixture first. Do not invent Natalya's real questions, diagnoses,
recommendations, product claims or routes.

- Add a pure deterministic scoring engine that consumes the T2.1 quiz shape.
  Sum mappings and resolve a tie by the unique lower `priority`.
- Build `/[locale]/quiz` for HE/RTL and RU/LTR: one closed question at a time,
  visible progress, back/forward controls, keyboard/focus support and an
  accessible result summary.
- Keep the full answer set in current in-memory UI state only. Never write it
  to URL/search params, cookies, localStorage/sessionStorage, Sanity, analytics
  or logs. Refresh may restart the quiz.
- Results are educational orientation, not diagnosis. Render the approved
  bilingual disclaimer and only destinations that still resolve through the
  full runtime gate: approved service, approved lead magnet or allowed current
  commerce products. Missing/stale targets fail closed with an honest fallback.
- Do not add name, phone, email or WhatsApp capture in T2.2. Contact capture,
  `LeadStore` and provider delivery belong to T2.3.
- Implement a typed server-only quiz repository boundary, not a raw
  `SanityClient`. Real/private reads use `SANITY_SERVER_*`, fixed GROQ
  projection and recompute lifecycle, all reviewer versions, fingerprint and
  dereferenced-target gates. A clearly marked TEST fixture may be enabled only
  in local/deploy-preview configuration; production remains unavailable until
  a real approved document and private dataset exist.

### T2.2 acceptance

- Unit tests cover score accumulation, lower-priority tie break, incomplete
  answers, unknown result keys and stale/missing destinations.
- HE/RTL and RU/LTR work at 390 px and desktop without overflow; progress,
  controls and result are keyboard/screen-reader usable.
- No free-text answer control or lead form exists, and tests prove the engine
  does not persist or serialize the answer set.
- The TEST fixture is visibly labelled and cannot activate in production.
- Production/private loader is server-only, approved-only, strictly projected
  and fail-closed; no workflow, consent reference or `storageKey` reaches the
  browser.
- Web lint, typecheck, focused tests and production/deploy-preview builds pass.
- Write `docs/reports/T2.2.md`, update `docs/STATUS.md`, and refresh live
  observability only if the deployed application SHA actually changes.

## Publication and privacy boundary

- The quiz is an educational orientation tool, not a diagnosis. Do not publish
  real questions, recommendations or routing until Natalya approves them.
- Do not collect or persist full health-answer sets, free-form health text or
  client medical history in URL, localStorage, analytics, public Sanity or
  application logs.
- Captured leads belong behind a future `LeadStore` adapter. Production stays
  `503`/fail-closed until the principal chooses storage, retention/deletion and
  an email/WhatsApp delivery provider.
- Before/after media stays outside standard Sanity assets and invisible unless
  consent is approved for the exact file hashes and for this website. Never
  infer consent from social-media publication.
- Gated PDFs and client media use provider-neutral private-asset descriptors;
  direct Sanity CDN URLs are forbidden. Selection of the real asset provider
  remains a principal decision.
- Problem-page medical explanations, treatment claims and expected results
  remain placeholders until professionally approved by Natalya.
- Google reviews must come from an approved API/provider or verified supplied
  records; never scrape Google pages.
- Existing analytics consent is not authorization for advertising
  personalization. T2.7 must split analytics and marketing consent before any
  retargeting activation.

## Work graph after T2.2

After the quiz engine/UI is complete, the coordinator may parallelize:

- **Quiz / lead stream:** T2.3 `LeadStore` + `MessageProvider` interfaces and
  mock-only delivery.
- **Content stream:** T2.4 accessible comparison component with an empty
  approved-only state; T2.5 draft/noindex problem-page template; T2.8 first
  visit block with placeholder copy until Natalya supplies the real flow.
- **Trust stream:** T2.6 provider interface and honest empty state; no invented
  Google reviews.
- **Integration stream:** T2.7 typed events, real booking-click semantics,
  route-aware page keys and separate analytics/marketing consent.

Finish with HE/RTL + RU/LTR mobile/desktop QA, accessibility, privacy/security,
SEO, performance and refreshed live observability evidence.

## Decisions still required from Natalya / the principal

Natalya:

- approved quiz questions, answers, result wording and routing;
- lead-magnet topic, actual PDF and 3–4 welcome messages;
- per-case source files, timeframe/protocol wording and explicit website
  consent evidence;
- professionally approved bilingual content for acne, pigmentation, rosacea
  and dull-skin pages;
- the real first-visit flow/video and review publication permissions.

Principal:

- restore GitHub access;
- select the Railway plan;
- create/approve the dedicated Sanity project and dataset;
- choose lead storage, retention/deletion policy and email/WhatsApp provider;
- approve Google Business/API access and separate GA4/Meta marketing consent;
- obtain final privacy, marketing, medical and photo-consent legal review.

Do not wait on these decisions for schema/interfaces/tests. Do wait before
publishing real content, accepting production PII, sending messages or loading
marketing pixels.

## Live-site observability

At the end of each working session update `docs/STATUS.md`. Refresh
`docs/reports/smoke.md` and the dated production/preview screenshots only when
the live deployment or expected deploy-relevant application SHA changes. Never
replace honest failure evidence with localhost screenshots.

## GitHub state

GitHub issue creation and branch delivery are currently blocked by account
suspension. Work locally in a dedicated `codex/` branch, write the required
reports and record the failed push honestly. Create/update issues only after
the canonical account is restored.
