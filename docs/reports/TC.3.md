# TC.3 — Laser hair-removal service

Status: partial — route/integration complete; service details and live proof remain pending
Date: 2026-07-15
Issue: #46

## What was done

- Added the canonical `laser-hair-removal` service slug to the typed storefront and booking domain.
- Added first-person Hebrew and Russian fail-closed placeholder content. It
  confirms only that the service exists and explicitly leaves suitability,
  preparation, process, result, duration, visit count and price unpublished.
- Added localized static routes:
  - `/he/services/laser-hair-removal`
  - `/ru/services/laser-hair-removal`
- Added the service to the home service grid, full services overview, localized static params,
  sitemap source, route-aware WhatsApp context, and native booking select.
- Used P5 as the service/card hero required by `docs/CONTENT.md` and the owner-supplied laser
  procedure photograph as supporting context. No device model, medical criterion, protocol,
  result, treatment count, duration or unconfirmed price is claimed.
- Added the service to the Sanity taxonomy and normalized the optional video environment key to
  `NATALYA_SERVICE_VIDEO_LASER_HAIR_REMOVAL_*`.
- Added visible placeholder FAQ content that feeds the existing FAQPage JSON-LD boundary without
  adding medical or commercial claims.

## Files touched

- `/apps/web/src/content/storefront.ts`
- `/apps/web/src/content/verified-content.ts`
- `/apps/web/src/app/[locale]/services/[slug]/page.tsx`
- `/apps/web/src/features/services/service-card.tsx`
- `/apps/web/src/features/services/service-detail-page-content.tsx`
- `/apps/web/src/features/services/service-overview-page-content.tsx`
- `/apps/web/src/features/home/home-page-content.tsx`
- `/apps/web/src/lib/booking/types.ts`
- `/apps/web/src/lib/booking/config.ts`
- `/apps/web/src/lib/booking/config.test.ts`
- `/apps/web/src/components/contact/route-aware-whatsapp.tsx`
- `/apps/web/messages/he.json`
- `/apps/web/messages/ru.json`
- `/apps/web/.env.example`
- `/sanity/schemaTypes/service.ts`

## Decisions / assumptions made

- The mock booking provider uses a provisional 60-minute duration so the new service can be exercised
  end to end. This is configuration, not a public promise about treatment length.
- The price remains an explicit owner-confirmation placeholder; no `₪X` or fabricated price is
  rendered.
- `docs/CONTENT.md` confirms the service name/page but no protocol or medical
  detail. Copy therefore stays first-person and explicitly pending instead of
  inventing educational guidance, suitability criteria or outcomes.

## Verification

- Hebrew mobile and Russian desktop service routes returned HTTP 200 with no console/page errors,
  no horizontal overflow, localized copy, localized alt text, P5 hero imagery, booking CTA, and
  visible price-pending state.
- The Russian contact booking select contains `laser-hair-removal` and the route-aware WhatsApp
  button remains functional before analytics consent.
- `npm run test:booking`: 12/12 passed, including the new typed-service and provisional-duration
  assertion.
- `npm run test:seo`: 8/8 passed; service FAQ JSON-LD continues to use exact visible questions and
  answers.
- Web lint/typecheck, Sanity typecheck, fail-closed production build and the exact
  `CONTEXT=deploy-preview` build passed. The build generated ten localized service-detail paths
  (five services in two locales).

## Deviations from the spec in docs/TASKS.md or docs/ARCHITECTURE.md

- The requested page is implemented, but detailed service copy remains an
  explicit placeholder because the authoritative content source confirms only
  the service name and page. This is the required fail-closed state, not a
  fabricated completion of the content brief.

## Open questions / blockers

- Confirm the actual session duration, public price, device/model wording, contraindication wording,
  preparation/aftercare details, and treatment protocol before replacing the provisional or pending
  values.
- Restore GitHub access and verify the page on the current production deploy in
  both locales and widths.
- Real booking still follows the existing Stage 1 owner actions for dedicated calendar credentials
  and UAT.
