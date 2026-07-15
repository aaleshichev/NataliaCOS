# TC.1 — Owner photo library and art direction

Status: done
Date: 2026-07-15
Issue: #44

## What was done

- Added the owner-supplied clinic originals to `assets/photos/` with a provenance and publication
  inventory in `assets/photos/README.md`.
- Downloaded the public Easy listing images that were available without authentication. The P1 and
  P3 duplicates are retained for provenance; the additional clinic/product image is available for
  local use.
- Generated restrained warm WebP derivatives in `apps/web/public/photos/` and centralized localized
  Hebrew/Russian alt text, intrinsic dimensions, and focal points in
  `apps/web/src/content/verified-content.ts`.
- Re-art-directed the home hero around P1. Desktop uses a mirrored logical split for RTL/LTR;
  mobile uses the portrait as the full visual field with a minimal lower scrim. P1 is the only new
  photo preloaded as the home LCP candidate.
- Used P1 as the primary About portrait and as the centered circular crop in every
  `FromNatalyaBlock`. Added P4 and treatment photographs to the About gallery.
- Added real localized service-card and service-detail imagery, including P5 for both laser service
  contexts and the safe first-visit crop for the services overview.
- Configured `next/image` AVIF/WebP negotiation, explicit accepted qualities, responsive `sizes`,
  localized alt text, and stable local URLs. No page hotlinks an Easy, Facebook, Instagram, or CDN
  asset.

## Publication and consent safeguards

- P2 and its Easy duplicate contain miniature before/after cases inside the Fractora brochure.
  Publishing either raw source in Git would publish those client images without granular consent.
  Both exact paths are gitignored and excluded from the index.
- The site uses only `consultation-first-visit-safe.webp`, an irreversible crop of the right side of
  P2 that excludes the brochure and every before/after thumbnail.
- No before/after gallery, social embed, Facebook player, Instagram player, or `fbcdn` hotlink was
  added.
- The Facebook gallery required login, and the direct owner-provided red-blazer URL returned HTTP 403. No login or access-control bypass was attempted.

## Files touched

- `/assets/photos/**`
- `/assets/photos/README.md`
- `/apps/web/public/photos/**`
- `/apps/web/src/content/verified-content.ts`
- `/apps/web/src/components/media/verified-photo.tsx`
- `/apps/web/src/components/media/type-a-hero.tsx`
- `/apps/web/src/features/home/home-page-content.tsx`
- `/apps/web/src/features/about/about-page-content.tsx`
- `/apps/web/src/features/services/**`
- `/apps/web/src/app/[locale]/**`
- `/apps/web/next.config.ts`
- `/docs/DESIGN.md`
- `/.gitignore`

## Decisions / assumptions made

- Raw originals are archival inputs, not public page URLs. Only the optimized local derivatives are
  referenced by UI components.
- The warm treatment is intentionally subtle: brightness +1.5%, saturation -8%, red +2%, and blue
  -2%. There is no CSS skin-tone filter.
- Below-fold gallery and service imagery remains lazy. Only P1 in the home hero is preloaded.
- P1 focal point keeps Natalya's face centered in the About and circular crops; the hero composition
  reserves the calm side of the frame for locale-aware copy.

## Verification

- Browser QA passed at 390 px and 1440 px in Hebrew and Russian for the home hero, About, services,
  laser hair removal, and contact routes.
- All seven checked routes returned HTTP 200 with zero console/page errors, no horizontal overflow,
  no missing image alt attributes, and no Next error overlay.
- The home hero exposed the verified-photo state in both locales; Hebrew/Russian desktop layouts
  mirror correctly and the mobile crop keeps the face intact.
- The About gallery was scrolled and decoded in a clean browser session; all three images reported
  non-zero intrinsic dimensions and rendered in the expected RTL grid.
- `npm run build` passed with Next.js 16.2.10/Turbopack and generated all 33 static/dynamic route
  entries.

## Deviations from the spec in docs/TASKS.md or docs/ARCHITECTURE.md

- The instruction to commit every supplied original was intentionally narrowed for P2. Its embedded
  before/after thumbnails conflict with the explicit granular-consent rule. The safe irreversible
  crop is published instead, and the raw P2 files remain local and ignored.
- The requested Facebook red-blazer image could not be added because the supplied URL returned 403.
  No substitute person or stock portrait was introduced.

## Open questions / blockers

- No code blocker.
- If the red-blazer portrait is still desired, provide the original file directly.
- Document granular consent per depicted client before reconsidering any full P2 or before/after
  publication.
