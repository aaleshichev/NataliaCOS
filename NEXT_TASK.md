# Next Task for Codex — Stage 3: Conversion Foundation

> Standing instruction. Stage 2 and T2.1–T2.2 are complete locally. Read their
> reports and do not redo or weaken them. Live acceptance remains blocked by
> suspended GitHub access, the failed/stale Netlify preview and missing
> owner-selected production services.

## Read first, in this order

1. `CLAUDE.md` — engineering rules, report convention and principal-only
   decisions.
2. `docs/STATUS.md` — current local/live boundary.
3. `docs/reports/T2.1.md` and `docs/reports/T2.2.md` — completed conversion
   foundation and quiz contract.
4. `docs/CONTENT.md` — the only source of truth for publishable facts and
   consent.
5. `docs/ARCHITECTURE.md` — provider and data boundaries.
6. `docs/CONVERSION.md` — mandatory publication, private-asset and PII
   contract.
7. `docs/TASKS.md` T2.3–T2.8 and `docs/BRIEF.md` §6.2.
8. `docs/DESIGN.md` — bilingual, RTL and accessibility rules.

## Completed checkpoint — T2.1 and T2.2

- T2.1 established version-bound human approvals, fingerprints,
  private-asset descriptors and the rule that PII never belongs in Sanity,
  URLs, browser storage, analytics or logs.
- T2.2 added the deterministic bilingual quiz, in-memory-only answers,
  approved-only server repository and production/deploy-preview activation
  boundary.
- Do not add contact fields to the quiz answer model and never send the answer
  set into T2.3.
- The quiz is educational orientation, not diagnosis. Real copy and routing
  still require Natalya's explicit approval.

## Current ticket — T2.3 mock-only lead-magnet gate

Build the lead-magnet/contact boundary and an obvious bilingual TEST flow
without accepting, retaining or delivering real PII.

### Required server-only boundaries

Define provider-neutral interfaces; do not choose, install or silently reuse a
real provider:

```ts
interface LeadStore {
  create(input: MinimalLead): Promise<LeadReceipt>;
  revokeMarketing(leadId: string): Promise<void>;
  delete(leadId: string): Promise<void>;
}

interface MessageProvider {
  deliverRequestedGuide(input: GuideDelivery): Promise<MessageReceipt>;
  scheduleWelcome(input: WelcomeDelivery): Promise<readonly MessageReceipt[]>;
  cancelWelcome(leadId: string): Promise<void>;
}
```

`MinimalLead` may contain only:

- an opaque approved lead-magnet identifier;
- locale and requested channel;
- the minimum contact destination needed by a future provider;
- required processing-consent evidence bound to the approved content
  version/fingerprint and server timestamp;
- a separate optional marketing choice, its reviewed copy
  version/fingerprint and server timestamp.

It must not contain a name, free-form text, quiz question/answer/result,
diagnosis, medical history, IP, user agent or analytics identifier. Receipts
are opaque IDs and must never echo the contact.

### TEST implementations

- Add deterministic volatile/no-op mocks only.
- TEST mode accepts only fixed synthetic fixture contacts such as an `.invalid`
  address. Reject real-looking contacts and never log them.
- Mock delivery returns an explicit “TEST — simulated; no PDF or message was
  sent” receipt. Do not add a public PDF or fake a protected download.
- Mock storage must not write files or survive process restart.
- When marketing consent is false, simulate only the requested-guide action
  and schedule zero welcome messages.
- When marketing consent is true, simulate only the approved three-to-four
  TEST messages in their defined order.
- Implement revoke/delete/cancel behavior in the mock contract so future
  retention and STOP flows have a tested boundary.

### UI and route behavior

- Add HE/RTL and RU/LTR TEST lead-magnet UI. A future live entry may resolve
  only from a currently approved lead-magnet destination; stale or missing
  targets show an honest unavailable state.
- Use an obvious bilingual TEST fixture; do not invent Natalya's real guide
  topic, claims, PDF or welcome copy.
- Processing consent and marketing consent are separate, unticked controls.
  Processing consent is required; marketing consent remains optional.
- Keep the synthetic contact and consent UI state only in current React
  memory. Never place it in URL/search params, cookies, local/session storage,
  Sanity, analytics or logs.
- Use a server route with fixed validation, strict body-size/content-type and
  same-origin checks, `Cache-Control: no-store`, safe non-echoing errors and no
  contact value in redirects.
- Recheck lead-magnet lifecycle, all matching reviewer versions, fingerprint,
  PDF SHA-256 and delivery readiness at request time. Never expose
  `storageKey`, workflow fields or provider credentials to the browser.

### Production fail-closed rule

- In production, the contact/delivery endpoint returns HTTP `503` before
  reading/parsing the request body and before constructing or calling a
  provider.
- A TEST flag can never activate under production or branch Netlify builds.
  TEST is allowed only in local development or an exact deploy-preview build
  with explicit non-secret opt-in.
- Production stays unavailable until all are human-approved: real
  `LeadStore`; retention/deletion policy; private asset provider with
  signed/proxied delivery; email/WhatsApp provider with tested unsubscribe/STOP;
  final HE/RU processing and marketing copy; dedicated private Sanity dataset
  and least-privilege viewer token.

## T2.3 acceptance

- Contract tests cover create, revoke, delete, transactional mock delivery,
  welcome scheduling and cancellation.
- Missing processing consent is rejected. Marketing defaults false; false
  schedules no welcome messages, true schedules exactly the approved three to
  four TEST messages.
- Production returns `503` before body parsing and provider spies remain
  untouched. TEST cannot activate in production or branch deploys, and
  non-synthetic contacts are rejected in TEST mode.
- Stale approval, fingerprint/PDF mismatch, missing target and unavailable
  provider all fail closed.
- Responses/errors contain no contact, private storage key, consent copy or
  provider detail.
- Tests prove no URL, cookie, browser-storage, Sanity, analytics, log or
  quiz-answer persistence.
- HE/RTL and RU/LTR work at 390 px and desktop with keyboard/screen-reader
  support.
- Web lint, typecheck, focused tests and production/deploy-preview builds pass.
- Write `docs/reports/T2.3.md`, update `docs/STATUS.md`, and refresh live
  smoke/screenshots only if the deployed SHA actually changes.

## Publication and privacy boundary

- No real PII, PDF delivery or marketing message may pass through this ticket.
- A guide request is not marketing consent; welcome messages require the
  separate opt-in.
- Never put a protected PDF in a normal Sanity asset or public repository path.
- Do not infer consent from social publication or quiz completion.
- Real provider credentials are server-only and never use `NEXT_PUBLIC_*`.

## Parallel work after T2.3

After shared loader/component ownership is assigned, the coordinator may run:

- **Content:** T2.4 approved-only before/after component and T2.5 draft/noindex
  problem-page template.
- **Trust:** T2.6 review-provider interface and honest empty state; never
  scrape or invent Google reviews.
- **Integration:** T2.7 typed events, real booking/WhatsApp semantics and
  separate analytics/marketing consent.
- **First visit:** T2.8 bilingual placeholder flow independently.

Finish with one integrated HE/RTL + RU/LTR mobile/desktop accessibility,
privacy, SEO and performance pass.

## Decisions still required

Natalya:

- final guide topic, exact PDF, cover, public copy and delivery channel;
- three to four welcome messages and CTAs;
- explicit approval of processing and optional marketing wording.

Principal:

- restore GitHub access;
- choose private asset storage, `LeadStore`, retention/deletion policy and
  email/WhatsApp provider;
- approve unsubscribe/STOP and deletion flows;
- create the dedicated private Sanity dataset and viewer token;
- obtain final privacy/marketing/legal review;
- select the Railway plan for the still-blocked commerce deployment.

Do not wait on these decisions for interfaces, mocks and tests. Do wait before
accepting production PII, serving a real PDF or sending any message.

## Live-site observability

Update `docs/STATUS.md` every session. Refresh production/preview screenshots
and `docs/reports/smoke.md` only when the corresponding deployed SHA changes.
Never substitute localhost evidence for a failed or stale live deployment.

## GitHub state

GitHub delivery remains blocked by account suspension. Continue locally on
the dedicated `codex/` branch, write the ticket report and record any failed
push honestly. Create/update issues only after the canonical account is
restored.
