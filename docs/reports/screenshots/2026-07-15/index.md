# Live production screenshots — 2026-07-15

Production: `https://helpful-gumdrop-34d290.netlify.app`

Captured/reverified: 2026-07-15 20:39 (Asia/Jerusalem) with Playwright 1.61.1 and headless
Google Chrome 150.0.7871.115. Mobile contexts used an exact 390 × 844 viewport; desktop contexts
used 1440 × 900. Every navigation targeted the production origin above.

The analytics-consent choice was set to `rejected` before capture so the initial banner would not
cover the page; the expected cookie-settings control remains available. Every image is a full-page
PNG from the live site. Browser console/page errors were empty and no horizontal overflow was found
at either viewport. All 12 responses were HTTP 200; the current placeholder/mock content is expected
and is described in `docs/STATUS.md`, not treated as a screenshot anomaly.

| Screenshot                                       | Route               | Viewport   | QA note                                                                           |
| ------------------------------------------------ | ------------------- | ---------- | --------------------------------------------------------------------------------- |
| [home-he-mobile.png](home-he-mobile.png)         | `/he`               | 390 × 844  | Expected HE/RTL placeholder state; no issue found.                                |
| [home-he-desktop.png](home-he-desktop.png)       | `/he`               | 1440 × 900 | Expected HE/RTL placeholder state; no issue found.                                |
| [home-ru-mobile.png](home-ru-mobile.png)         | `/ru`               | 390 × 844  | Expected RU/LTR placeholder state; no issue found.                                |
| [home-ru-desktop.png](home-ru-desktop.png)       | `/ru`               | 1440 × 900 | Expected RU/LTR placeholder state; no issue found.                                |
| [service-he-mobile.png](service-he-mobile.png)   | `/he/services/acne` | 390 × 844  | Expected HE/RTL video facade; no issue found.                                     |
| [service-he-desktop.png](service-he-desktop.png) | `/he/services/acne` | 1440 × 900 | Expected HE/RTL video facade; no issue found.                                     |
| [service-ru-mobile.png](service-ru-mobile.png)   | `/ru/services/acne` | 390 × 844  | Expected RU/LTR video facade; no issue found.                                     |
| [service-ru-desktop.png](service-ru-desktop.png) | `/ru/services/acne` | 1440 × 900 | Expected RU/LTR video facade; no issue found.                                     |
| [contact-he-mobile.png](contact-he-mobile.png)   | `/he/contact`       | 390 × 844  | Expected HE/RTL unverified contact placeholders and mock booking; no issue found. |
| [contact-he-desktop.png](contact-he-desktop.png) | `/he/contact`       | 1440 × 900 | Expected HE/RTL unverified contact placeholders and mock booking; no issue found. |
| [contact-ru-mobile.png](contact-ru-mobile.png)   | `/ru/contact`       | 390 × 844  | Expected RU/LTR unverified contact placeholders and mock booking; no issue found. |
| [contact-ru-desktop.png](contact-ru-desktop.png) | `/ru/contact`       | 1440 × 900 | Expected RU/LTR unverified contact placeholders and mock booking; no issue found. |
