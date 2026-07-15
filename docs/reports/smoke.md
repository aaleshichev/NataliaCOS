# Live smoke report

Generated: Jul 16, 2026, 2:12:43 a.m. GMT+3 (Asia/Jerusalem)
Production: https://helpful-gumdrop-34d290.netlify.app

## Deployment

- Netlify site ID: `9c89b30b-c062-4176-84dd-9f6f2673e5c2`
- Published deploy state: ready
- Published deploy ID: `6a57bd55f8f98c0009528c3d`
- Published deploy time: 2026-07-15T17:03:54.197Z
- Published commit: `a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df`
- Latest production deploy event state: error
- Latest production deploy event ID: `6a57e9a2a1228400085efd84`
- Latest production deploy event time: 2026-07-15T20:12:18.324Z
- Latest production deploy event commit: `488ea655d5bf94ee48bc4017ac3236942301b6ec`
- Production baseline commit: `488ea655d5bf94ee48bc4017ac3236942301b6ec` (--expected-sha override)
- Exact published/baseline comparison: MISMATCH
- Production baseline deploy-relevant comparison (`apps/web`, `netlify.toml`): identical
- Current target commit: `28c841467edd90096d448ff1ce861c5a85a2d4f9` (--preview-sha override)
- Exact published/current-target comparison: MISMATCH
- Current-target deploy-relevant comparison (`apps/web`, `netlify.toml`): DIFFERS
- Effective deployed app state: STALE relative to the configured current target; published deploy-relevant tree matches the production baseline

## Root redirect

- Response status: 307
- Location: `/he`
- Redirect target status: 200
- Result: pass

## Public routes

Checked endpoints: 33

| Route                             | HTTP |    Time | Result | Details                          |
| --------------------------------- | ---: | ------: | ------ | -------------------------------- |
| `/`                               |  307 | 3294 ms | pass   | redirect to /he; target HTTP 200 |
| `/he`                             |  200 | 3381 ms | pass   | —                                |
| `/he/services`                    |  200 | 3377 ms | pass   | —                                |
| `/he/services/acne`               |  200 | 3317 ms | pass   | —                                |
| `/he/services/pigmentation`       |  200 | 3322 ms | pass   | —                                |
| `/he/services/longevity`          |  200 | 3369 ms | pass   | —                                |
| `/he/services/laser`              |  200 | 3319 ms | pass   | —                                |
| `/he/services/laser-hair-removal` |  404 | 3359 ms | FAIL   | —                                |
| `/he/about`                       |  200 | 3164 ms | pass   | —                                |
| `/he/contact`                     |  200 | 6312 ms | pass   | —                                |
| `/he/shop`                        |  404 | 6317 ms | FAIL   | —                                |
| `/he/booking/thank-you`           |  200 | 6486 ms | pass   | —                                |
| `/he/legal/privacy`               |  200 | 3162 ms | pass   | —                                |
| `/he/legal/medical-disclaimer`    |  200 | 3365 ms | pass   | —                                |
| `/he/legal/photo-consent`         |  200 | 3358 ms | pass   | —                                |
| `/he/legal/accessibility`         |  200 | 3353 ms | pass   | —                                |
| `/he/legal/store-terms`           |  404 | 6481 ms | FAIL   | —                                |
| `/ru`                             |  200 | 3344 ms | pass   | —                                |
| `/ru/services`                    |  200 | 3306 ms | pass   | —                                |
| `/ru/services/acne`               |  200 | 3298 ms | pass   | —                                |
| `/ru/services/pigmentation`       |  200 | 3368 ms | pass   | —                                |
| `/ru/services/longevity`          |  200 | 3379 ms | pass   | —                                |
| `/ru/services/laser`              |  200 | 3283 ms | pass   | —                                |
| `/ru/services/laser-hair-removal` |  404 | 3351 ms | FAIL   | —                                |
| `/ru/about`                       |  200 | 3297 ms | pass   | —                                |
| `/ru/contact`                     |  200 | 6322 ms | pass   | —                                |
| `/ru/shop`                        |  404 | 6257 ms | FAIL   | —                                |
| `/ru/booking/thank-you`           |  200 | 6189 ms | pass   | —                                |
| `/ru/legal/privacy`               |  200 | 2851 ms | pass   | —                                |
| `/ru/legal/medical-disclaimer`    |  200 | 3364 ms | pass   | —                                |
| `/ru/legal/photo-consent`         |  200 | 3280 ms | pass   | —                                |
| `/ru/legal/accessibility`         |  200 | 3361 ms | pass   | —                                |
| `/ru/legal/store-terms`           |  404 | 6365 ms | FAIL   | —                                |

## Deploy preview

- Preview requested: yes
- Preview URL: https://deploy-preview-53--helpful-gumdrop-34d290.netlify.app
- Preview deploy state: error
- Preview deploy ID: `6a5803211cd7da0008683a5b`
- Preview deploy branch: `codex/stage2-integration`
- Preview deployed commit: `d32fc4ee83e62ae6e0b907f8fc30aab6f37e92a2`
- Expected preview commit: `28c841467edd90096d448ff1ce861c5a85a2d4f9` (--preview-sha override)
- Exact preview commit comparison: MISMATCH
- Preview deploy-relevant comparison (`apps/web`, `netlify.toml`): DIFFERS
- Effective preview app state: STALE

## Preview shop routes

Checked endpoints: 40

| Route                                            | HTTP |   Time | Result | Details |
| ------------------------------------------------ | ---: | -----: | ------ | ------- |
| `/he/shop`                                       |  404 | 602 ms | FAIL   | —       |
| `/he/shop/category/brand/mesoestetic`            |  404 | 599 ms | FAIL   | —       |
| `/he/shop/category/brand/korean-cosmetics`       |  404 | 601 ms | FAIL   | —       |
| `/he/shop/category/brand/sun-protection`         |  404 | 598 ms | FAIL   | —       |
| `/he/shop/category/concern/acne`                 |  404 | 598 ms | FAIL   | —       |
| `/he/shop/category/concern/pigmentation`         |  404 | 597 ms | FAIL   | —       |
| `/he/shop/category/concern/dryness`              |  404 | 598 ms | FAIL   | —       |
| `/he/shop/category/concern/longevity`            |  404 | 593 ms | FAIL   | —       |
| `/he/shop/category/concern/sensitive-skin`       |  404 | 596 ms | FAIL   | —       |
| `/he/shop/category/collection/longevity-bundles` |  404 | 596 ms | FAIL   | —       |
| `/he/shop/products/test-meso-protocol-serum`     |  404 | 595 ms | FAIL   | —       |
| `/he/shop/products/test-korean-barrier-cream`    |  404 | 590 ms | FAIL   | —       |
| `/he/shop/products/test-daily-spf-fluid`         |  404 | 593 ms | FAIL   | —       |
| `/he/shop/products/test-gentle-cleanser`         |  404 | 595 ms | FAIL   | —       |
| `/he/shop/products/test-longevity-morning-set`   |  404 | 589 ms | FAIL   | —       |
| `/he/shop/products/test-gift-card`               |  404 | 589 ms | FAIL   | —       |
| `/he/shop/cart`                                  |  404 | 590 ms | FAIL   | —       |
| `/he/shop/checkout`                              |  404 | 591 ms | FAIL   | —       |
| `/he/shop/gift-card`                             |  404 | 582 ms | FAIL   | —       |
| `/he/shop/thank-you?order=TEST-EVIDENCE`         |  404 | 588 ms | FAIL   | —       |
| `/ru/shop`                                       |  404 | 580 ms | FAIL   | —       |
| `/ru/shop/category/brand/mesoestetic`            |  404 | 588 ms | FAIL   | —       |
| `/ru/shop/category/brand/korean-cosmetics`       |  404 | 580 ms | FAIL   | —       |
| `/ru/shop/category/brand/sun-protection`         |  404 | 588 ms | FAIL   | —       |
| `/ru/shop/category/concern/acne`                 |  404 | 581 ms | FAIL   | —       |
| `/ru/shop/category/concern/pigmentation`         |  404 | 583 ms | FAIL   | —       |
| `/ru/shop/category/concern/dryness`              |  404 | 578 ms | FAIL   | —       |
| `/ru/shop/category/concern/longevity`            |  404 | 584 ms | FAIL   | —       |
| `/ru/shop/category/concern/sensitive-skin`       |  404 | 581 ms | FAIL   | —       |
| `/ru/shop/category/collection/longevity-bundles` |  404 | 577 ms | FAIL   | —       |
| `/ru/shop/products/test-meso-protocol-serum`     |  404 | 581 ms | FAIL   | —       |
| `/ru/shop/products/test-korean-barrier-cream`    |  404 | 575 ms | FAIL   | —       |
| `/ru/shop/products/test-daily-spf-fluid`         |  404 | 577 ms | FAIL   | —       |
| `/ru/shop/products/test-gentle-cleanser`         |  404 | 581 ms | FAIL   | —       |
| `/ru/shop/products/test-longevity-morning-set`   |  404 | 581 ms | FAIL   | —       |
| `/ru/shop/products/test-gift-card`               |  404 | 579 ms | FAIL   | —       |
| `/ru/shop/cart`                                  |  404 | 576 ms | FAIL   | —       |
| `/ru/shop/checkout`                              |  404 | 578 ms | FAIL   | —       |
| `/ru/shop/gift-card`                             |  404 | 575 ms | FAIL   | —       |
| `/ru/shop/thank-you?order=TEST-EVIDENCE`         |  404 | 574 ms | FAIL   | —       |

## Lighthouse mobile

- Lighthouse version: 12.8.2
- Cold runs per route: 3 (one separate Lighthouse process per run)
- LCP gate: median must be < 2.500 s
- Form factor: mobile; throttling: simulated
- Execution: skipped by `--skip-lighthouse`; no Lighthouse process, score, or LCP sample was recorded.

### Route medians

| Target | Route | Runs | Performance | Accessibility | Median LCP | Result                                 |
| ------ | ----- | ---: | ----------: | ------------: | ---------: | -------------------------------------- |
| —      | —     |    0 |           — |             — |          — | skipped — explicit `--skip-lighthouse` |

## Reproduce

```powershell
node scripts/smoke.mjs --url https://helpful-gumdrop-34d290.netlify.app --site-id 9c89b30b-c062-4176-84dd-9f6f2673e5c2 --expected-sha 488ea655d5bf94ee48bc4017ac3236942301b6ec --preview-url https://deploy-preview-53--helpful-gumdrop-34d290.netlify.app --preview-sha 28c841467edd90096d448ff1ce861c5a85a2d4f9 --skip-lighthouse --output docs/reports/smoke.md
```

By default the expected production commit is `origin/main`, with local `main` as an offline fallback. Use `--expected-sha <git-sha>` only for an intentional override. When a preview URL is supplied, `--preview-sha` should identify the preview branch commit.

The script uses Lighthouse 12.8.2 plus the public Netlify site and deploy-list endpoints; it does not read or print secrets. Each cold run is a fresh Lighthouse CLI process with Lighthouse's default storage reset.
