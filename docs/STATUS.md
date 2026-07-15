# Project status

Last verified: 2026-07-15 20:52 (Asia/Jerusalem)

## Current outcome

Stage 1 (MVP) is complete in **safe draft/mock mode**. The bilingual Natalya Milner storefront is
live on the dedicated Netlify site at
`https://helpful-gumdrop-34d290.netlify.app`. The shop remains disabled and noncommercial, as
requested; no catalog, checkout or payment flow is exposed.

## Production checkpoint

| Field                        | Verified value                                                               |
| ---------------------------- | ---------------------------------------------------------------------------- |
| Platform                     | Netlify                                                                      |
| Site ID                      | `9c89b30b-c062-4176-84dd-9f6f2673e5c2`                                       |
| Published application deploy | `6a57bd55f8f98c0009528c3d`                                                   |
| Published deploy state       | `ready`                                                                      |
| Published application commit | `a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df`                                   |
| `main` at this verification  | `48e3659866dc5f79dfa38d1f8e3f2a6361f44a16`                                   |
| Exact live SHA vs `main`     | **MISMATCH — live is one documentation-only commit behind**                  |
| Deploy-relevant tree vs main | match — no diff under `apps/web` or in `netlify.toml`                        |
| Latest main production event | `6a57c0ed369e0e0008c5a32e`, raw API state `error`, not published             |
| Latest event interpretation  | expected base-directory cancellation for an out-of-base documentation change |
| Public endpoints             | 27/27 healthy: 26 HTTP 200 pages plus the working `/` redirect               |
| Home mobile median           | Performance 96, Accessibility 100, LCP 2.140 s                               |
| Service mobile median        | Performance 93, Accessibility 100, LCP 2.371 s                               |
| Railway                      | N/A — no runtime is required while commerce is disabled                      |

Production is behind `main` at the commit-SHA level and this is intentional but explicit: commit
`48e3659` contains only repository evidence outside Netlify's `apps/web` base directory. Netlify
therefore canceled the build before the application plugin ran; the matching deploy preview is
reported by GitHub as `Deploy Preview canceled.` The published application's deploy-relevant tree
is identical to `main`, so this is not application-code staleness. `docs/reports/smoke.md` records
both the raw mismatch and the healthy live result.

## Stage 1 tickets

| Ticket | Status                                                                        |
| ------ | ----------------------------------------------------------------------------- |
| T1.1   | Done — localized Sanity schemas                                               |
| T1.2   | Done — bilingual home and Type-A hero                                         |
| T1.3   | Done — reusable From Natalya block                                            |
| T1.4   | Done — services overview and four service pages                               |
| T1.5   | Done — About/philosophy and trust shelf                                       |
| T1.6   | Done — contact page and map facade                                            |
| T1.7   | Done — route-aware WhatsApp integration                                       |
| T1.8   | Superseded by T1.16; no external booking iframe is active                     |
| T1.9   | Done — HE/RU, RTL/LTR and localized 404                                       |
| T1.10  | Done — engineering accessibility pass                                         |
| T1.11  | Done — visible bilingual legal drafts, not legal approval                     |
| T1.12  | Done — safe metadata, JSON-LD and indexing controls                           |
| T1.13  | Done — production performance gate and evidence                               |
| T1.14  | Done — consent-first analytics skeleton                                       |
| T1.15  | Done — Rubik for Hebrew, Cyrillic and Latin                                   |
| T1.16  | Done in mock mode — native booking; Google activation pending owner setup/UAT |

## Broken or degraded

- No broken public endpoint was found: all 27 checks passed, including the root redirect, legal
  drafts and booking thank-you pages.
- Deployment observability is mildly degraded: Netlify's public API labels the latest docs-only
  production event `error`, even though it was an expected base-directory cancellation and no
  deploy-relevant files changed. The published application itself remains `ready` and healthy.
- Real WhatsApp/contact details, map, CMS media, analytics and Google booking are intentionally
  absent until dedicated, verified owner values are supplied. Their fail-closed placeholders are
  expected behavior, not incidents.
- Legal pages are drafts and remain excluded from indexing. Global indexing also remains disabled
  until the owner explicitly approves launch content and sets the production opt-in.

## Owner actions before public launch activation

- Confirm clinic identity/contact details, social links, hours, approved prices, logo/signature,
  certificates and all final HE/RU copy.
- Supply approved hero/service/clinic media, posters and complete HE/RU captions/transcripts.
- Create and connect the dedicated Sanity project/dataset.
- Obtain Israeli legal/privacy/accessibility review and final assistive-technology testing.
- Create the dedicated Google Cloud/Calendar resources, add server-only values to this Netlify site
  and complete real-calendar UAT before changing `BOOKING_PROVIDER` from `mock`.
- Add GA4/Meta IDs only after consent/legal approval; enable indexing only after the final domain,
  legal text and public content are approved.
- Optionally rename the generated Netlify slug and connect a dedicated domain.

## Evidence

- `docs/reports/STAGE1-SUMMARY.md`
- `docs/reports/T1.13.md`
- `docs/reports/HOSTING.md`
- `docs/reports/smoke.md`
- `docs/reports/screenshots/2026-07-15/index.md`

Stage 2 has not started. Work should not expand into quiz/lead-magnet/gallery features or commerce
until the owner deliberately assigns the next stage.
