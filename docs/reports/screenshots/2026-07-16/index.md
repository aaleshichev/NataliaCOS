# Live-site screenshots — 2026-07-16

Captured at 01:23 (Asia/Jerusalem) with Playwright 1.61.1 and its isolated Chromium 149. Mobile
contexts used 390 × 844; desktop contexts used 1440 × 900. All files are full-page PNGs from the
live Netlify origins, never localhost. Analytics consent was initialized to `rejected` before each
navigation so the banner did not cover the page.

## Production

Origin: `https://helpful-gumdrop-34d290.netlify.app`

Netlify still serves deploy `6a57bd55f8f98c0009528c3d` from commit
`a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df`. These screenshots correctly show the old Stage 1
placeholder site: Stage 2 photos, confirmed contacts, laser-hair-removal page, and shop preview are
not deployed. All 12 responses were HTTP 200; HE is RTL, RU is LTR; no broken images, page errors,
console errors, or horizontal overflow were found.

| Screenshot                                       | Route               | Viewport   | Result                                                 |
| ------------------------------------------------ | ------------------- | ---------- | ------------------------------------------------------ |
| [home-he-mobile.png](home-he-mobile.png)         | `/he`               | 390 × 844  | HTTP 200; stale Stage 1 placeholder                    |
| [home-he-desktop.png](home-he-desktop.png)       | `/he`               | 1440 × 900 | HTTP 200; stale Stage 1 placeholder                    |
| [home-ru-mobile.png](home-ru-mobile.png)         | `/ru`               | 390 × 844  | HTTP 200; stale Stage 1 placeholder                    |
| [home-ru-desktop.png](home-ru-desktop.png)       | `/ru`               | 1440 × 900 | HTTP 200; stale Stage 1 placeholder                    |
| [service-he-mobile.png](service-he-mobile.png)   | `/he/services/acne` | 390 × 844  | HTTP 200                                               |
| [service-he-desktop.png](service-he-desktop.png) | `/he/services/acne` | 1440 × 900 | HTTP 200                                               |
| [service-ru-mobile.png](service-ru-mobile.png)   | `/ru/services/acne` | 390 × 844  | HTTP 200                                               |
| [service-ru-desktop.png](service-ru-desktop.png) | `/ru/services/acne` | 1440 × 900 | HTTP 200                                               |
| [contact-he-mobile.png](contact-he-mobile.png)   | `/he/contact`       | 390 × 844  | HTTP 200; unconfirmed-contact placeholders remain live |
| [contact-he-desktop.png](contact-he-desktop.png) | `/he/contact`       | 1440 × 900 | HTTP 200; unconfirmed-contact placeholders remain live |
| [contact-ru-mobile.png](contact-ru-mobile.png)   | `/ru/contact`       | 390 × 844  | HTTP 200; unconfirmed-contact placeholders remain live |
| [contact-ru-desktop.png](contact-ru-desktop.png) | `/ru/contact`       | 1440 × 900 | HTTP 200; unconfirmed-contact placeholders remain live |

## Deploy Preview #53

Origin: `https://deploy-preview-53--helpful-gumdrop-34d290.netlify.app`

Netlify created deploy `6a5803211cd7da0008683a5b` for PR #53 and commit
`d32fc4ee83e62ae6e0b907f8fc30aab6f37e92a2`, then moved it to `error` before a build was
published. GitHub now rejects Git and API access with `Your account is suspended`; the preview
origin therefore returns Netlify's HTTP 404 `Site not found` page. The eight captures below are
failure evidence, not acceptance screenshots. A fresh set must replace them after GitHub access is
restored and the preview deploy succeeds. The deploy-relevant local Stage 2 target is
`28c841467edd90096d448ff1ce861c5a85a2d4f9`, so the failed preview is also behind current code.

| Screenshot                                                         | Requested route                              | Viewport   | Anomaly                       |
| ------------------------------------------------------------------ | -------------------------------------------- | ---------- | ----------------------------- |
| [preview-category-he-mobile.png](preview-category-he-mobile.png)   | `/he/shop/category/brand/mesoestetic`        | 390 × 844  | HTTP 404; preview unavailable |
| [preview-category-he-desktop.png](preview-category-he-desktop.png) | `/he/shop/category/brand/mesoestetic`        | 1440 × 900 | HTTP 404; preview unavailable |
| [preview-category-ru-mobile.png](preview-category-ru-mobile.png)   | `/ru/shop/category/brand/mesoestetic`        | 390 × 844  | HTTP 404; preview unavailable |
| [preview-category-ru-desktop.png](preview-category-ru-desktop.png) | `/ru/shop/category/brand/mesoestetic`        | 1440 × 900 | HTTP 404; preview unavailable |
| [preview-product-he-mobile.png](preview-product-he-mobile.png)     | `/he/shop/products/test-meso-protocol-serum` | 390 × 844  | HTTP 404; preview unavailable |
| [preview-product-he-desktop.png](preview-product-he-desktop.png)   | `/he/shop/products/test-meso-protocol-serum` | 1440 × 900 | HTTP 404; preview unavailable |
| [preview-product-ru-mobile.png](preview-product-ru-mobile.png)     | `/ru/shop/products/test-meso-protocol-serum` | 390 × 844  | HTTP 404; preview unavailable |
| [preview-product-ru-desktop.png](preview-product-ru-desktop.png)   | `/ru/shop/products/test-meso-protocol-serum` | 1440 × 900 | HTTP 404; preview unavailable |
