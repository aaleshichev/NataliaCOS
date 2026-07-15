# TC.2 — Verified public content and live contact channels

Status: done
Date: 2026-07-15
Issue: #45

## What was done

- Added one typed publication boundary for owner-confirmed facts in
  `apps/web/src/content/verified-content.ts`.
- Activated the confirmed phone `+972 54-350-0500`, email `naleshic@gmail.com`, WhatsApp
  `972543500500`, Facebook page, Instagram profile, Hebrew tagline, and Russian tagline.
- Updated the contact page and shared layout to use the same typed source as visible links,
  WhatsApp, and structured data. Unconfirmed Sanity contact values cannot silently override it.
- Made the floating WhatsApp control functional before analytics consent. The optional analytics
  event remains consent-gated, while the communication feature itself is not.
- Added route-aware WhatsApp messages for home, services, service detail, contact/selected service,
  About, and booking contexts, including the new laser hair-removal slug.
- Added a visible, dated trust snapshot from the confirmed Facebook values: 96% recommendation,
  18 reviews, and 6.2K followers. It is presented as source-attributed context, not an invented
  current rating.
- Updated LocalBusiness JSON-LD to publish only the safe confirmed subset: brand, Haifa/IL, phone,
  and confirmed social profiles. No aggregate rating is emitted.

## Fail-closed fields

- Exact street address, map/embed URL, detailed opening hours, Threads profile, prices, certificates,
  and years of experience remain explicitly pending rather than inferred.
- Sanity address, hours, and price fields are optional and described as owner-confirmed-only.
- No schema changes or CMS drafts can make an unconfirmed value public through this release.

## Files touched

- `/apps/web/src/content/verified-content.ts`
- `/apps/web/src/lib/contact-config.ts`
- `/apps/web/src/components/contact/route-aware-whatsapp.tsx`
- `/apps/web/src/app/[locale]/layout.tsx`
- `/apps/web/src/app/[locale]/contact/page.tsx`
- `/apps/web/src/features/about/trust-shelf.tsx`
- `/apps/web/src/features/home/home-page-content.tsx`
- `/apps/web/src/lib/seo/structured-data.ts`
- `/apps/web/src/lib/seo/seo.test.ts`
- `/apps/web/messages/he.json`
- `/apps/web/messages/ru.json`
- `/apps/web/.env.example`
- `/sanity/schemaTypes/siteSettings.ts`

## Decisions / assumptions made

- Confirmed public business facts live in typed version-controlled configuration until the CMS has
  an owner-approved publication workflow. This prevents preview or stale CMS data from widening the
  public boundary.
- WhatsApp is a functional contact feature and must remain usable before analytics consent. Only
  measurement of the click requires consent.
- The Facebook figures are a dated trust snapshot, not live scraped data and not a review schema
  claim.

## Verification

- Browser checks confirmed the exact `tel:`, `mailto:`, and `wa.me` targets on Russian mobile.
- WhatsApp was visible before a consent choice on all seven checked HE/RU routes. Rejecting analytics
  stored `rejected`, hid the banner, and did not remove WhatsApp.
- `npm run test:seo`: 8/8 passed, including tests that unconfirmed but syntactically valid CMS
  fields cannot enter JSON-LD.
- `npm run lint`, `npm run typecheck`, and production `npm run build`: passed.
- No page or structured-data test emits `AggregateRating`.

## Deviations from the spec in docs/TASKS.md or docs/ARCHITECTURE.md

- None. The implementation narrows publication to the confirmed subset in
  `docs/CONTENT.md` and keeps every missing field fail-closed.

## Open questions / blockers

- No code blocker.
- Confirm the exact street address, map location, public opening hours, Threads profile (if any),
  price list, certificates, and years of experience before those placeholders can be replaced.
- Reconfirm or refresh the dated Facebook trust snapshot when the source values materially change.
