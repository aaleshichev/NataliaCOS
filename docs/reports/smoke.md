# Live smoke report

Route smoke generated: 2026-07-19 16:56 (Asia/Jerusalem)
Visual capture: 2026-07-19 17:04–17:06 (Asia/Jerusalem)
Lighthouse generated: 2026-07-19 17:36 (Asia/Jerusalem)
Report finalized: 2026-07-19 17:37 (Asia/Jerusalem)

This report deliberately separates the public production site from the
isolated TEST storefront. A passing TEST preview does not mean that real sales
are enabled in production.

## Outcome

| Target | Outcome |
| --- | --- |
| Production | reachable but stale at Stage 1 |
| TEST storefront | 42/42 HE/RU feature routes pass |
| TEST visual QA | 20/20 mobile/desktop captures pass |
| TEST Lighthouse mobile | 4/4 route medians pass LCP < 2.5 s; accessibility 100 |
| Production Lighthouse | blocked by stale Stage 1 route/marker prerequisites |

## Production

- URL: `https://natalya-milner.netlify.app`
- Netlify site ID: `9c89b30b-c062-4176-84dd-9f6f2673e5c2`
- Published deploy: `6a57bd55f8f98c0009528c3d`
- Published application SHA:
  `a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df`
- State: healthy Stage 1, stale relative to the current TEST source
  `cb9d76a1001458c1a9d5c31a4eb0eeee2c211086`.

The root redirect passes (`/` -> `/he`, target HTTP 200). Existing Stage 1
pages are reachable, but the new laser-hair-removal, store and store-terms
routes are absent and the newer server-rendered WhatsApp/404 markers are not
present. Those failures are expected proof that production has not been
promoted; they are not concealed as a pass.

## Isolated TEST storefront

- Alias: `https://test-shop--natalya-milner.netlify.app`
- Immutable URL:
  `https://6a5cd67c13e70a88cebf2541--natalya-milner.netlify.app`
- Deploy ID: `6a5cd67c13e70a88cebf2541`
- Source commit: `cb9d76a1001458c1a9d5c31a4eb0eeee2c211086`
- Build context: `deploy-preview`
- Catalog/payment mode: deterministic TEST catalog and mock checkout

All 42 HE/RU preview feature checks returned HTTP 200 with the WhatsApp
control ready:

- quiz;
- store landing;
- nine category paths per locale;
- six TEST product handles per locale;
- cart, checkout, gift card and TEST thank-you.

The exact route matrix and timings are reproducible with the command below.
The public Netlify deploy-list endpoint does not list this manual alias as a
Git-backed preview, so it reports preview state/SHA as unknown even though the
live routes pass. Traceability is instead bound to the exact local committed
tree, immutable deploy ID and Netlify build log.

## Visual QA

Playwright Core 1.61.1 used the workstation's installed Chrome against the
live TEST alias, never localhost. It captured HE and RU versions of home,
laser hair removal, contact, a shop category and a product at 390x844 and
1440x1000.

Result across all 20 captures:

- HTTP 200;
- Hebrew `dir=rtl`, Russian `dir=ltr`;
- no page errors or console errors;
- no horizontal overflow;
- WhatsApp ready on every route;
- no broken owner photos or overlapping fixed controls in visual review.

Evidence: `docs/reports/screenshots/2026-07-19/index.md`.

## Lighthouse mobile

Lighthouse 12.8.2 ran three cold mobile processes per eligible route with
simulated throttling. All four TEST category/product medians passed the
required LCP < 2.5 s gate:

| Route | Performance | Accessibility | Median LCP | Result |
| --- | ---: | ---: | ---: | --- |
| `/he/shop/category/brand/mesoestetic` | 87 | 100 | 1.689 s | pass |
| `/he/shop/products/test-meso-protocol-serum` | 84 | 100 | 1.793 s | pass |
| `/ru/shop/category/brand/mesoestetic` | 89 | 100 | 1.804 s | pass |
| `/ru/shop/products/test-meso-protocol-serum` | 86 | 100 | 2.127 s | pass |

Windows returned EPERM while Lighthouse cleaned temporary Chrome state after
each run. Every run had already written a complete, version-valid JSON report,
so the script accepted the metrics with a cleanup warning.

Production Lighthouse was correctly blocked: the old Stage 1 pages fail the
new WhatsApp marker prerequisite and the laser-hair-removal route is HTTP 404.
No production performance claim is made for the current TEST source.

## Reproduce route smoke

```powershell
node scripts/smoke.mjs --url https://natalya-milner.netlify.app --site-id 9c89b30b-c062-4176-84dd-9f6f2673e5c2 --expected-sha a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df --preview-url https://test-shop--natalya-milner.netlify.app --preview-sha cb9d76a1001458c1a9d5c31a4eb0eeee2c211086 --output .local/smoke-lighthouse.md
```

The script uses only public live endpoints and does not read or print secrets.
The raw generated report remains machine-local under ignored `.local` because
its overall exit code is intentionally non-zero while production is stale.
