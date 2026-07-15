# Live smoke report

Generated: Jul 15, 2026, 8:52:19 p.m. GMT+3 (Asia/Jerusalem)
Production: https://helpful-gumdrop-34d290.netlify.app

## Deployment

- Netlify site ID: `9c89b30b-c062-4176-84dd-9f6f2673e5c2`
- Published deploy state: ready
- Published deploy ID: `6a57bd55f8f98c0009528c3d`
- Published deploy time: 2026-07-15T17:03:54.197Z
- Published commit: `a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df`
- Latest production deploy event state: error
- Latest production deploy event ID: `6a57c0ed369e0e0008c5a32e`
- Latest production deploy event time: 2026-07-15T17:18:37.686Z
- Latest production deploy event commit: `48e3659866dc5f79dfa38d1f8e3f2a6361f44a16`
- Expected commit: `48e3659866dc5f79dfa38d1f8e3f2a6361f44a16` (local Git ref main)
- Exact commit comparison: MISMATCH
- Deploy-relevant comparison (`apps/web`, `netlify.toml`): identical
- Effective deployed app state: current (the SHA mismatch is outside `apps/web` and `netlify.toml`)

## Root redirect

- Response status: 307
- Location: `/he`
- Redirect target status: 200
- Result: pass

## Public routes

Checked endpoints: 27

| Route                          | HTTP |   Time | Result | Details                          |
| ------------------------------ | ---: | -----: | ------ | -------------------------------- |
| `/`                            |  307 | 811 ms | pass   | redirect to /he; target HTTP 200 |
| `/he`                          |  200 | 400 ms | pass   | —                                |
| `/he/services`                 |  200 | 463 ms | pass   | —                                |
| `/he/services/acne`            |  200 | 461 ms | pass   | —                                |
| `/he/services/pigmentation`    |  200 | 395 ms | pass   | —                                |
| `/he/services/longevity`       |  200 | 392 ms | pass   | —                                |
| `/he/services/laser`           |  200 | 462 ms | pass   | —                                |
| `/he/about`                    |  200 | 387 ms | pass   | —                                |
| `/he/contact`                  |  200 | 979 ms | pass   | —                                |
| `/he/booking/thank-you`        |  200 | 900 ms | pass   | —                                |
| `/he/legal/privacy`            |  200 | 495 ms | pass   | —                                |
| `/he/legal/medical-disclaimer` |  200 | 508 ms | pass   | —                                |
| `/he/legal/photo-consent`      |  200 | 450 ms | pass   | —                                |
| `/he/legal/accessibility`      |  200 | 481 ms | pass   | —                                |
| `/ru`                          |  200 | 456 ms | pass   | —                                |
| `/ru/services`                 |  200 | 399 ms | pass   | —                                |
| `/ru/services/acne`            |  200 | 456 ms | pass   | —                                |
| `/ru/services/pigmentation`    |  200 | 476 ms | pass   | —                                |
| `/ru/services/longevity`       |  200 | 509 ms | pass   | —                                |
| `/ru/services/laser`           |  200 | 471 ms | pass   | —                                |
| `/ru/about`                    |  200 | 495 ms | pass   | —                                |
| `/ru/contact`                  |  200 | 892 ms | pass   | —                                |
| `/ru/booking/thank-you`        |  200 | 890 ms | pass   | —                                |
| `/ru/legal/privacy`            |  200 | 487 ms | pass   | —                                |
| `/ru/legal/medical-disclaimer` |  200 | 486 ms | pass   | —                                |
| `/ru/legal/photo-consent`      |  200 | 466 ms | pass   | —                                |
| `/ru/legal/accessibility`      |  200 | 390 ms | pass   | —                                |

## Lighthouse mobile

- Lighthouse version: 12.8.2
- Cold runs per route: 3 (one separate Lighthouse process per run)
- LCP gate: median must be < 2.500 s
- Form factor: mobile; throttling: simulated

### Route medians

| Route               | Runs | Performance | Accessibility | Median LCP | Result |
| ------------------- | ---: | ----------: | ------------: | ---------: | ------ |
| `/he`               |    3 |          96 |           100 |    2.140 s | pass   |
| `/he/services/acne` |    3 |          93 |           100 |    2.371 s | pass   |

### Individual cold runs

| Route               | Run | Version | Performance | Accessibility |     LCP | Invocation                                                                                                        |
| ------------------- | --: | ------: | ----------: | ------------: | ------: | ----------------------------------------------------------------------------------------------------------------- |
| `/he`               |   1 |  12.8.2 |          91 |           100 | 2.234 s | pass with warning — Windows returned EPERM during cleanup after a complete, valid report; the audit was accepted. |
| `/he`               |   2 |  12.8.2 |          96 |           100 | 2.110 s | pass with warning — Windows returned EPERM during cleanup after a complete, valid report; the audit was accepted. |
| `/he`               |   3 |  12.8.2 |          97 |           100 | 2.140 s | pass with warning — Windows returned EPERM during cleanup after a complete, valid report; the audit was accepted. |
| `/he/services/acne` |   1 |  12.8.2 |          93 |           100 | 2.371 s | pass with warning — Windows returned EPERM during cleanup after a complete, valid report; the audit was accepted. |
| `/he/services/acne` |   2 |  12.8.2 |          90 |           100 | 2.502 s | pass with warning — Windows returned EPERM during cleanup after a complete, valid report; the audit was accepted. |
| `/he/services/acne` |   3 |  12.8.2 |          95 |           100 | 2.215 s | pass with warning — Windows returned EPERM during cleanup after a complete, valid report; the audit was accepted. |

## Reproduce

```powershell
node scripts/smoke.mjs --url https://helpful-gumdrop-34d290.netlify.app --site-id 9c89b30b-c062-4176-84dd-9f6f2673e5c2 --output docs/reports/smoke.md
```

By default the expected commit is local `main`, with `origin/main` as a fallback. Use `--expected-sha <git-sha>` only for an intentional override.

The script uses Lighthouse 12.8.2 plus the public Netlify site and deploy-list endpoints; it does not read or print secrets. Each cold run is a fresh Lighthouse CLI process with Lighthouse's default storage reset.
