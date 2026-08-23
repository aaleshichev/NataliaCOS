# Next Task for Codex — Sequencing Update (2026-07-19)

> **Read this block first.** GitHub Conduct rules now live in
> `AGENTS.md` (hard, immutable) — read that and `docs/PROJECT-MAP.md`
> before anything below. The owner's GitHub account is currently
> suspended: **do not touch the GitHub API (push/fetch/PR/issues) until
> the owner explicitly confirms it's unblocked.** Work locally
> (commits are fine) in the meantime.
>
> **Sequencing decision:** don't abandon in-progress Stage 2/3 work.
> 1. First, write `docs/reports/STAGE2-3-STATUS.md` summarizing exactly
>    what's built so far on `codex/stage3-conversion-foundation`
>    (routes, Sanity schemas, shop state) — the reviewer has been
>    unable to see this due to GitHub access being down and needs an
>    honest snapshot before deciding anything else.
> 2. Bring that branch's work to a clean, committed, locally-consistent
>    state (lint/typecheck/build passing) — don't leave it half-done.
> 3. Then work `docs/BUGFIX-BACKLOG.md` P1 items (B1, B2 first — both
>    are quick hygiene fixes), P2 after.
> 4. Stage 2 feature work (T2.x, TC.x not yet done) resumes after P1/P2,
>    unless the owner says otherwise.
>
> **Local checkpoint after the 2026-08-23 documentation audit:**
> `STAGE2-3-STATUS.md` remains the last full Stage 2/3 verification; the
> branch is locally clean and passes the recorded web, Sanity and Medusa
> verification. B2 and B4 are complete. B5–B8, B10 and B11 are complete
> locally; B9 is accepted on the isolated TEST deploy (production is
> deliberately still stale). B1 is implemented and has a prepared docs-only
> local commit `e0d3be6` whose local Netlify predicate correctly returns
> `skip`; it still needs one real Netlify event after GitHub activity is
> explicitly permitted. B3 remains blocked on the dedicated Railway
> plan/project/Postgres.
>
> Do not touch GitHub until the owner explicitly confirms it is unblocked. The
> next external sequence is: owner GitHub confirmation → deliver the prepared
> docs-only commit and record its Netlify skip result (B1) → owner Railway
> plan confirmation and B3 acceptance → owner decision on TEST-to-production
> promotion, followed by fresh production smoke. Remaining T2.x resumes only
> under this sequencing or a newer direct owner instruction.
>
> **Migration checkpoint 2026-08-23:** the owner-authorized target
> `aaleshichev/NataliaCOS` returned GitHub HTTP 403 `Your account is
> suspended` during the single permitted push attempt. No refs were
> transferred. Do not retry or perform any GitHub action until the owner
> resolves the account state; continue only with local work and documentation.
> A browser sign-in and second owner-authorized transfer attempt returned the
> identical suspension response, so the block is server-side rather than a
> missing browser login.
> All project-specific caches/tooling on this machine are contained in ignored
> `D:\Natalya Milner\.local`; the protected shared Netlify config on `C:` is
> non-project state and must remain untouched.
>
> Everything below this line is the previous Stage 2 assignment — still
> valid for scope/spec, just not the immediate next action per the
> sequencing above.

# (Previous) Next Task for Codex — Stage 2: Real Content + Full Shop

> Standing instruction. Stage 1 (MVP) is done — see
> `docs/reports/STAGE1-SUMMARY.md`. The owner has now re-prioritized:
> **real content integration and the complete product shop come first**;
> the conversion features (quiz, lead magnet, problem pages) move to a
> later stage. When this stage is done, write
> `docs/reports/STAGE2-SUMMARY.md` and stop.

## Read first, in this order

1. `CLAUDE.md` — rules, report convention, principal-only decisions.
2. `docs/STATUS.md` + `docs/reports/STAGE1-SUMMARY.md` — where the
   project stands.
3. **`docs/CONTENT.md` — NEW. Confirmed real clinic data (phone, email,
   socials, taglines) and the photo inventory with a usage map. This is
   the single source of truth for what may go live; anything not listed
   there stays a fail-closed placeholder.**
4. **`docs/SHOP.md` — NEW. The complete shop specification: catalog
   structure, product-page anatomy, Medusa↔Sanity data split,
   bundles, cart/checkout. Every shop ticket builds against it.**
5. `docs/DESIGN.md` — photo treatment and placement rules; §1–§3 are
   now directly actionable because real photos exist.
6. `docs/ARCHITECTURE.md`, `docs/TASKS.md`, `docs/BRIEF.md` — as before.

## Photos: how you receive them and what to do

- The owner supplies original photos directly in your session, and the
  clinic's public listing https://easy.co.il/en/page/26527608 is an
  owner-approved source for additional clinic photos.
- Commit originals to `assets/photos/` with descriptive names
  (`natalya-portrait-sofa.jpg`, `laser-procedure.jpg`, ...). Serve
  optimized derivatives (AVIF/WebP via `next/image`), never the raw
  originals directly on pages.
- Apply ONE consistent warm color treatment to the whole set before
  integration (DESIGN.md §1.1). Set focal points manually per crop —
  the circular FromNatalyaBlock crop of the portrait (P1) and mobile
  hero crops must never cut the face.
- Localized `alt` (he/ru) for every image. No stock people, ever.

## Work streams (subagents, parallel where the graph allows)

### Stream CONTENT (design-critical — strongest design effort here)

- **TC.1 Photo integration.** Per the usage map in `docs/CONTENT.md`:
  P1 portrait becomes the home hero (replacing the geometric
  placeholder until a hero video exists), the dominant About portrait,
  and the FromNatalyaBlock circular photo (all placements). P2–P5 go to
  their mapped slots. The hero must be re-art-directed around the real
  photo: text overlay on the calm side of the frame per locale
  direction (DESIGN.md §3.1), scrim only as needed for contrast, and
  the photo color-matched to the brand palette. Verify rendered result
  at 390px and desktop, he+ru. This page is the brand's face — iterate
  until it genuinely looks like the design was built around this
  photograph, not like a photo dropped into a template.
- **TC.2 Verified contacts activation.** From `docs/CONTENT.md` wire
  through the existing fail-closed config: phone +972 54-350-0500
  (tel: link), email naleshic@gmail.com, WhatsApp wa.me/972543500500
  (floating button becomes ACTIVE on all pages with per-page prefilled
  text), Facebook + Instagram links, taglines he/ru in the hero.
  Trust signals (96% recommend / 18 reviews / 6.2K followers) via
  config values, not hardcoded copy. Exact address, hours, and prices
  remain unverified — keep their fail-closed placeholders.
- **TC.3 Laser hair removal service page.** New fifth service
  («Лазерная эпиляция / הסרת שיער בלייזר»), same template as the
  other services (video facade slot, FAQ, FromNatalyaBlock, booking
  CTA), P5 photo as the page's visual. First-person copy, both
  locales, no medical guarantees. Also add it to the home services
  grid and the booking module's service list.

### Stream SHOP (build fully; live activation stays gated)

Implement `docs/TASKS.md` T3.1–T3.6 exactly per `docs/SHOP.md`:

- **T3.1** Medusa product metadata (`videoReviewUrl`, `whyIRecommend`,
  `skinConcernTags`, `brand`, `natalyaChoice`) + Sanity
  `productEnrichment` schema linked by Medusa handle.
- **T3.2** Category pages: two-axis navigation (brand / skin concern),
  filters, category intro slot, P3 photo where mapped.
- **T3.3** Product page exactly per SHOP.md §2 (gallery, price in ₪,
  sticky add-to-cart on mobile, video facade slot, «Почему я
  рекомендую» FromNatalyaBlock, ingredients/usage/contraindications
  accordion, product FAQ + FAQPage JSON-LD, curated cross-sell,
  delivery/returns block, `Product`+`Offer` JSON-LD).
- **T3.4** Cart + checkout fully on our domain via Medusa Store API,
  mock payment provider, FromNatalyaBlock in cart, free-shipping
  progress bar, thank-you page.
- **T3.5** Longevity bundles with honest price anchoring (sum of
  components computed from live prices).
- **T3.6** Gift-card purchase UX. Medusa v2 self-hosted OSS has no native
  issuance lifecycle in this project; keep the current honest TEST/mock flow
  until the principal selects a compatible module or provider.

Shop go-live gating: build against a local/dev Medusa with a clearly
marked TEST catalog (realistic Mesoestetic/Korean-cosmetics-shaped test
products, no invented claims about real products). The shop routes ship
behind a feature flag: enabled when `NEXT_PUBLIC_COMMERCE_URL` (and the
publishable key) are configured, otherwise the current noncommercial
stub stays. Going truly live still requires the principal: Railway
project (T0.8 config is ready), real catalog entered by Natalya, and a
payment processor decision. State this in your reports; do not fake a
live shop.

### Stream QA (after both streams merge)

- Full locale/RTL + accessibility + performance pass over everything
  new (shop pages included; LCP < 2.5s target holds — careful with the
  new hero photo: preload it, size it correctly, keep priority hints).
- Update smoke script routes (new service page, shop routes when the
  flag is on in preview) and refresh all observability evidence.

## Quality bar («чтобы всё получилось идеально»)

- The reviewer will compare screenshots against `docs/DESIGN.md` and
  `docs/SHOP.md` section by section. Deviations need a written reason
  in the ticket report, not silence.
- Design-critical surfaces (home hero with P1, product page, cart) get
  the same treatment as Stage 1's best work: check rendered output at
  both widths, both locales, before calling done.
- Copy: first person, warm, honest; no urgency theater, no medical
  guarantees; he and ru are equals — never machine-translate one from
  the other without adapting tone.
- Every ticket: report in `docs/reports/<id>.md`; stage end:
  `docs/reports/STAGE2-SUMMARY.md`.

## Live-site observability for the reviewer

Update `docs/STATUS.md` every session. Refresh live screenshots and
`docs/reports/smoke.md` only when the corresponding deployed SHA/URL changes
or an explicit live audit is requested. If delivery is blocked or the deployed
SHA is unchanged, record that fact instead of repeating network probes or
presenting localhost output as live evidence.

## Railway: owner authorization granted (2026-07-16)

The owner confirmed the existing Railway account (the one your CLI is
already authenticated to per `docs/reports/T0.8.md`) is approved for
this project. Project creation is authorized, but the first attempt stopped
before any resource was created because the trial had expired. Do not retry
provisioning until the owner confirms that the intended plan is active. Once
that blocker is cleared:

1. `railway whoami` / `railway list` — record which account you're on
   and confirm the project doesn't already exist under another name.
2. Create the project (`natalya-milner-commerce`) with the managed
   Postgres service named `Postgres` and the Medusa service from this
   repo, root `/commerce`, exactly per `commerce/RAILWAY.md`.
3. Generate the Railway domain, set the documented variables (generate
   fresh `JWT_SECRET`/`COOKIE_SECRET`; never commit values), deploy,
   and verify `/health`, `/app` (Medusa Admin), `/store/regions`.
4. Put the backend URL + publishable key into the Netlify env
   (`NEXT_PUBLIC_COMMERCE_URL`, `NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY`)
   so the shop feature flag can activate on preview/production as
   designed.
5. Record everything (account, project name, service IDs, domain, env
   var NAMES only) in `docs/reports/HOSTING.md` and `docs/STATUS.md`,
   including the billing plan you found on the account — the owner
   should see the cost implication explicitly.

Still forbidden: changing the account's billing plan yourself, buying
domains, wiring a real payment processor.

## Hard constraints (unchanged)

- No secrets in the repo; env only.
- Principal-only: Railway account funding, plan/billing changes, payment
  processor, Google/Sanity/analytics accounts, domain, final legal copy, and
  final prices. The dedicated Railway project may be created only after the
  owner confirms the approved plan is active. Build behind flags/mocks and
  flag pending actions.
- Both locales for every page; localized alt for every image; captions
  slots for video.
- Publication rules of `docs/CONTENT.md`: only confirmed data goes
  live; everything else stays fail-closed.
