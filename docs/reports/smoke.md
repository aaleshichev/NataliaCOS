# Live smoke report

> **Evidence status: historical failure / non-acceptance.**
> This report describes the older deployed Stage 1 SHA and the failed manual
> preview whose TEST routes returned HTTP 502. The later local plugin fix has
> not been deployed. This report does not test or prove the current
> `codex/stage3-conversion-foundation` tree. It is intentionally preserved
> until a new deployed SHA exists; localhost verification is recorded in
> `STAGE2-3-STATUS.md` and must not replace live evidence.

Generated: Jul 19, 2026, 10:57:37 a.m. GMT+3 (Asia/Jerusalem)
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
- Production baseline commit: `a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df` (--expected-sha override)
- Exact published/baseline comparison: match
- Production baseline deploy-relevant comparison (`apps/web`, `netlify.toml`): identical
- Current target commit: `063798e1872f7360dd5fc59d6c5e6e6c2a032380` (--preview-sha override)
- Exact published/current-target comparison: MISMATCH
- Current-target deploy-relevant comparison (`apps/web`, `netlify.toml`): DIFFERS
- Effective deployed app state: STALE relative to the configured current target; published deploy-relevant tree matches the production baseline
- Deployment note: The deploy list did not contain deploy-preview URL https://test-shop--helpful-gumdrop-34d290.netlify.app.

## Root redirect

- Response status: 307
- Location: `/he`
- Redirect target status: 200
- Result: pass

## Public routes

Checked endpoints: 33

| Route | HTTP | Time | Result | Details |
| --- | ---: | ---: | --- | --- |
| `/` | 307 | 974 ms | pass | redirect to /he; target HTTP 200 |
| `/he` | 200 | 739 ms | pass | — |
| `/he/services` | 200 | 3786 ms | pass | — |
| `/he/services/acne` | 200 | 4187 ms | pass | — |
| `/he/services/pigmentation` | 200 | 3970 ms | pass | — |
| `/he/services/longevity` | 200 | 4112 ms | pass | — |
| `/he/services/laser` | 200 | 3840 ms | pass | — |
| `/he/services/laser-hair-removal` | 404 | 3853 ms | FAIL | — |
| `/he/about` | 200 | 4181 ms | pass | — |
| `/he/contact` | 200 | 3913 ms | pass | — |
| `/he/shop` | 404 | 4272 ms | FAIL | — |
| `/he/booking/thank-you` | 200 | 4277 ms | pass | — |
| `/he/legal/privacy` | 200 | 1877 ms | pass | — |
| `/he/legal/medical-disclaimer` | 200 | 3873 ms | pass | — |
| `/he/legal/photo-consent` | 200 | 4170 ms | pass | — |
| `/he/legal/accessibility` | 200 | 3733 ms | pass | — |
| `/he/legal/store-terms` | 404 | 4262 ms | FAIL | — |
| `/ru` | 200 | 4167 ms | pass | — |
| `/ru/services` | 200 | 4177 ms | pass | — |
| `/ru/services/acne` | 200 | 4161 ms | pass | — |
| `/ru/services/pigmentation` | 200 | 4261 ms | pass | — |
| `/ru/services/longevity` | 200 | 4221 ms | pass | — |
| `/ru/services/laser` | 200 | 4200 ms | pass | — |
| `/ru/services/laser-hair-removal` | 404 | 4111 ms | FAIL | — |
| `/ru/about` | 200 | 3924 ms | pass | — |
| `/ru/contact` | 200 | 1937 ms | pass | — |
| `/ru/shop` | 404 | 4646 ms | FAIL | — |
| `/ru/booking/thank-you` | 200 | 4184 ms | pass | — |
| `/ru/legal/privacy` | 200 | 3874 ms | pass | — |
| `/ru/legal/medical-disclaimer` | 200 | 4261 ms | pass | — |
| `/ru/legal/photo-consent` | 200 | 4227 ms | pass | — |
| `/ru/legal/accessibility` | 200 | 4158 ms | pass | — |
| `/ru/legal/store-terms` | 404 | 4252 ms | FAIL | — |

## Deploy preview

- Preview requested: yes
- Preview URL: https://test-shop--helpful-gumdrop-34d290.netlify.app
- Preview deploy state: unknown
- Preview deploy ID: `—`
- Preview deploy branch: `—`
- Preview deployed commit: `—`
- Expected preview commit: `063798e1872f7360dd5fc59d6c5e6e6c2a032380` (--preview-sha override)
- Exact preview commit comparison: not available
- Preview deploy-relevant comparison (`apps/web`, `netlify.toml`): not available — A deployed or expected commit SHA is unavailable.
- Effective preview app state: unknown

## Preview feature routes

Checked endpoints: 42

| Route | HTTP | Time | Result | Details |
| --- | ---: | ---: | --- | --- |
| `/he/quiz` | 502 | 773 ms | FAIL | — |
| `/he/shop` | 502 | 634 ms | FAIL | — |
| `/he/shop/category/brand/mesoestetic` | 502 | 1188 ms | FAIL | — |
| `/he/shop/category/brand/korean-cosmetics` | 502 | 791 ms | FAIL | — |
| `/he/shop/category/brand/sun-protection` | 502 | 808 ms | FAIL | — |
| `/he/shop/category/concern/acne` | 502 | 1196 ms | FAIL | — |
| `/he/shop/category/concern/pigmentation` | 502 | 1169 ms | FAIL | — |
| `/he/shop/category/concern/dryness` | 502 | 818 ms | FAIL | — |
| `/he/shop/category/concern/longevity` | 502 | 1177 ms | FAIL | — |
| `/he/shop/category/concern/sensitive-skin` | 502 | 1169 ms | FAIL | — |
| `/he/shop/category/collection/longevity-bundles` | 502 | 847 ms | FAIL | — |
| `/he/shop/products/test-meso-protocol-serum` | 502 | 820 ms | FAIL | — |
| `/he/shop/products/test-korean-barrier-cream` | 502 | 1153 ms | FAIL | — |
| `/he/shop/products/test-daily-spf-fluid` | 502 | 1239 ms | FAIL | — |
| `/he/shop/products/test-gentle-cleanser` | 502 | 862 ms | FAIL | — |
| `/he/shop/products/test-longevity-morning-set` | 502 | 940 ms | FAIL | — |
| `/he/shop/products/test-gift-card` | 502 | 1199 ms | FAIL | — |
| `/he/shop/cart` | 502 | 781 ms | FAIL | — |
| `/he/shop/checkout` | 502 | 866 ms | FAIL | — |
| `/he/shop/gift-card` | 502 | 1213 ms | FAIL | — |
| `/he/shop/thank-you?order=TEST-EVIDENCE` | 502 | 1251 ms | FAIL | — |
| `/ru/quiz` | 502 | 792 ms | FAIL | — |
| `/ru/shop` | 502 | 939 ms | FAIL | — |
| `/ru/shop/category/brand/mesoestetic` | 502 | 1170 ms | FAIL | — |
| `/ru/shop/category/brand/korean-cosmetics` | 502 | 1157 ms | FAIL | — |
| `/ru/shop/category/brand/sun-protection` | 502 | 1285 ms | FAIL | — |
| `/ru/shop/category/concern/acne` | 502 | 937 ms | FAIL | — |
| `/ru/shop/category/concern/pigmentation` | 502 | 1155 ms | FAIL | — |
| `/ru/shop/category/concern/dryness` | 502 | 1284 ms | FAIL | — |
| `/ru/shop/category/concern/longevity` | 502 | 1181 ms | FAIL | — |
| `/ru/shop/category/concern/sensitive-skin` | 502 | 1177 ms | FAIL | — |
| `/ru/shop/category/collection/longevity-bundles` | 502 | 1184 ms | FAIL | — |
| `/ru/shop/products/test-meso-protocol-serum` | 502 | 950 ms | FAIL | — |
| `/ru/shop/products/test-korean-barrier-cream` | 502 | 1236 ms | FAIL | — |
| `/ru/shop/products/test-daily-spf-fluid` | 502 | 1280 ms | FAIL | — |
| `/ru/shop/products/test-gentle-cleanser` | 502 | 758 ms | FAIL | — |
| `/ru/shop/products/test-longevity-morning-set` | 502 | 949 ms | FAIL | — |
| `/ru/shop/products/test-gift-card` | 502 | 760 ms | FAIL | — |
| `/ru/shop/cart` | 502 | 1168 ms | FAIL | — |
| `/ru/shop/checkout` | 502 | 1194 ms | FAIL | — |
| `/ru/shop/gift-card` | 502 | 1175 ms | FAIL | — |
| `/ru/shop/thank-you?order=TEST-EVIDENCE` | 502 | 959 ms | FAIL | — |

## Lighthouse mobile

- Lighthouse version: 12.8.2
- Cold runs per route: 3 (one separate Lighthouse process per run)
- LCP gate: median must be < 2.500 s
- Form factor: mobile; throttling: simulated
- Execution: skipped by `--skip-lighthouse`; no Lighthouse process, score, or LCP sample was recorded.

### Route medians

| Target | Route | Runs | Performance | Accessibility | Median LCP | Result |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| — | — | 0 | — | — | — | skipped — explicit `--skip-lighthouse` |

## Reproduce

```powershell
node scripts/smoke.mjs --url https://helpful-gumdrop-34d290.netlify.app --site-id 9c89b30b-c062-4176-84dd-9f6f2673e5c2 --expected-sha a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df --preview-url https://test-shop--helpful-gumdrop-34d290.netlify.app --preview-sha 063798e1872f7360dd5fc59d6c5e6e6c2a032380 --skip-lighthouse --output docs/reports/smoke.md
```

By default the expected production commit is `origin/main`, with local `main` as an offline fallback. Use `--expected-sha <git-sha>` only for an intentional override. When a preview URL is supplied, `--preview-sha` should identify the preview branch commit.

The script uses Lighthouse 12.8.2 plus the public Netlify site and deploy-list endpoints; it does not read or print secrets. Each cold run is a fresh Lighthouse CLI process with Lighthouse's default storage reset.
