# Live smoke report

Generated: Jul 15, 2026, 8:06:08 p.m. GMT+3 (Asia/Jerusalem)
Production: https://helpful-gumdrop-34d290.netlify.app

## Deployment

- Netlify state: ready
- Netlify deploy ID: `6a57bd55f8f98c0009528c3d`
- Deployed commit: `a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df`
- Expected commit: `a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df`
- Commit comparison: match

## Public routes

| Route                       | HTTP |    Time | Result |
| --------------------------- | ---: | ------: | ------ |
| `/he`                       |  200 | 3650 ms | pass   |
| `/he/services`              |  200 | 3920 ms | pass   |
| `/he/services/acne`         |  200 | 3850 ms | pass   |
| `/he/services/pigmentation` |  200 | 6374 ms | pass   |
| `/he/services/longevity`    |  200 | 6267 ms | pass   |
| `/he/services/laser`        |  200 | 6154 ms | pass   |
| `/he/about`                 |  200 | 6494 ms | pass   |
| `/he/contact`               |  200 | 4232 ms | pass   |
| `/ru`                       |  200 | 6204 ms | pass   |
| `/ru/services`              |  200 | 6369 ms | pass   |
| `/ru/services/acne`         |  200 | 6491 ms | pass   |
| `/ru/services/pigmentation` |  200 | 6202 ms | pass   |
| `/ru/services/longevity`    |  200 | 6212 ms | pass   |
| `/ru/services/laser`        |  200 | 6094 ms | pass   |
| `/ru/about`                 |  200 | 6626 ms | pass   |
| `/ru/contact`               |  200 | 3952 ms | pass   |

## Lighthouse mobile

- Lighthouse version: 12.8.2
- Cold runs per route: 3 (one separate Lighthouse process per run)
- LCP gate: median must be < 2.500 s
- Form factor: mobile; throttling: simulated

### Route medians

| Route               | Runs | Performance | Accessibility | Median LCP | Result |
| ------------------- | ---: | ----------: | ------------: | ---------: | ------ |
| `/he`               |    3 |          94 |           100 |    2.171 s | pass   |
| `/he/services/acne` |    3 |          93 |           100 |    2.399 s | pass   |

### Individual cold runs

| Route               | Run | Version | Performance | Accessibility |     LCP | Invocation                                                                                                        |
| ------------------- | --: | ------: | ----------: | ------------: | ------: | ----------------------------------------------------------------------------------------------------------------- |
| `/he`               |   1 |  12.8.2 |          97 |           100 | 2.408 s | pass with warning — Windows returned EPERM during cleanup after a complete, valid report; the audit was accepted. |
| `/he`               |   2 |  12.8.2 |          94 |           100 | 2.142 s | pass with warning — Windows returned EPERM during cleanup after a complete, valid report; the audit was accepted. |
| `/he`               |   3 |  12.8.2 |          94 |           100 | 2.171 s | pass with warning — Windows returned EPERM during cleanup after a complete, valid report; the audit was accepted. |
| `/he/services/acne` |   1 |  12.8.2 |          93 |           100 | 2.417 s | pass with warning — Windows returned EPERM during cleanup after a complete, valid report; the audit was accepted. |
| `/he/services/acne` |   2 |  12.8.2 |          91 |           100 | 2.399 s | pass with warning — Windows returned EPERM during cleanup after a complete, valid report; the audit was accepted. |
| `/he/services/acne` |   3 |  12.8.2 |          96 |           100 | 2.370 s | pass with warning — Windows returned EPERM during cleanup after a complete, valid report; the audit was accepted. |

## Reproduce

```powershell
node scripts/smoke.mjs --url https://helpful-gumdrop-34d290.netlify.app --site-id <site-id> --expected-sha <git-sha> --output docs/reports/smoke.md
```

The script uses Lighthouse 12.8.2 and the public Netlify site endpoint; it does not read or print secrets. Each cold run is a fresh Lighthouse CLI process with Lighthouse's default storage reset.
