# Live test-shop screenshots — 2026-07-19

Capture ran from 17:04 to 17:06 (Asia/Jerusalem) with Playwright Core 1.61.1 and the
workstation's installed Chrome. Mobile contexts used 390 × 844; desktop
contexts used 1440 × 1000. All files are full-page PNGs from the live Netlify
origin, never localhost.

## Deployment under review

- Origin: `https://test-shop--natalya-milner.netlify.app`
- Immutable deploy:
  `https://6a5cd67c13e70a88cebf2541--natalya-milner.netlify.app`
- Netlify deploy ID: `6a5cd67c13e70a88cebf2541`
- Local committed source: `cb9d76a1001458c1a9d5c31a4eb0eeee2c211086`
- Build context: `deploy-preview`; catalog, prices, orders and quiz are
  explicitly TEST-only.

The public Netlify deploy-list endpoint does not expose the manual alias as a
Git-backed deploy preview, so it cannot independently attest the commit SHA.
The exact local commit, build log and deploy message are recorded instead.

Analytics consent was initialized to `rejected` before navigation so the
banner did not cover the pages. Each page was scrolled before capture to load
below-fold images.

## Verification result

All 20 responses were HTTP 200. Hebrew rendered RTL and Russian rendered LTR.
Playwright found no page errors, console errors or horizontal overflow, and
the live WhatsApp control was ready on every route. Visual review found no
clipped navigation, overlapping fixed controls or broken owner photos.

Product imagery and copy are intentionally marked TEST placeholders. They are
not real products, prices, stock or sales claims; this is expected and not an
anomaly.

| Screenshot | Route | Viewport | Result |
| --- | --- | --- | --- |
| [he-home-mobile.png](he-home-mobile.png) | `/he` | 390 × 844 | pass |
| [he-home-desktop.png](he-home-desktop.png) | `/he` | 1440 × 1000 | pass |
| [ru-home-mobile.png](ru-home-mobile.png) | `/ru` | 390 × 844 | pass |
| [ru-home-desktop.png](ru-home-desktop.png) | `/ru` | 1440 × 1000 | pass |
| [he-service-laser-hair-removal-mobile.png](he-service-laser-hair-removal-mobile.png) | `/he/services/laser-hair-removal` | 390 × 844 | pass |
| [he-service-laser-hair-removal-desktop.png](he-service-laser-hair-removal-desktop.png) | `/he/services/laser-hair-removal` | 1440 × 1000 | pass |
| [ru-service-laser-hair-removal-mobile.png](ru-service-laser-hair-removal-mobile.png) | `/ru/services/laser-hair-removal` | 390 × 844 | pass |
| [ru-service-laser-hair-removal-desktop.png](ru-service-laser-hair-removal-desktop.png) | `/ru/services/laser-hair-removal` | 1440 × 1000 | pass |
| [he-contact-mobile.png](he-contact-mobile.png) | `/he/contact` | 390 × 844 | pass |
| [he-contact-desktop.png](he-contact-desktop.png) | `/he/contact` | 1440 × 1000 | pass |
| [ru-contact-mobile.png](ru-contact-mobile.png) | `/ru/contact` | 390 × 844 | pass |
| [ru-contact-desktop.png](ru-contact-desktop.png) | `/ru/contact` | 1440 × 1000 | pass |
| [he-shop-category-mesoestetic-mobile.png](he-shop-category-mesoestetic-mobile.png) | `/he/shop/category/brand/mesoestetic` | 390 × 844 | pass |
| [he-shop-category-mesoestetic-desktop.png](he-shop-category-mesoestetic-desktop.png) | `/he/shop/category/brand/mesoestetic` | 1440 × 1000 | pass |
| [ru-shop-category-mesoestetic-mobile.png](ru-shop-category-mesoestetic-mobile.png) | `/ru/shop/category/brand/mesoestetic` | 390 × 844 | pass |
| [ru-shop-category-mesoestetic-desktop.png](ru-shop-category-mesoestetic-desktop.png) | `/ru/shop/category/brand/mesoestetic` | 1440 × 1000 | pass |
| [he-shop-product-meso-serum-mobile.png](he-shop-product-meso-serum-mobile.png) | `/he/shop/products/test-meso-protocol-serum` | 390 × 844 | pass |
| [he-shop-product-meso-serum-desktop.png](he-shop-product-meso-serum-desktop.png) | `/he/shop/products/test-meso-protocol-serum` | 1440 × 1000 | pass |
| [ru-shop-product-meso-serum-mobile.png](ru-shop-product-meso-serum-mobile.png) | `/ru/shop/products/test-meso-protocol-serum` | 390 × 844 | pass |
| [ru-shop-product-meso-serum-desktop.png](ru-shop-product-meso-serum-desktop.png) | `/ru/shop/products/test-meso-protocol-serum` | 1440 × 1000 | pass |
