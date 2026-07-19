# Hosting — Netlify and Railway

Last verified: 2026-07-19 (Asia/Jerusalem)

## Active production site

| Setting                     | Verified value                              |
| --------------------------- | ------------------------------------------- |
| Platform                    | Netlify                                     |
| HTTPS production URL        | `https://natalya-milner.netlify.app`        |
| Site name                   | `natalya-milner`                            |
| Site ID                     | `9c89b30b-c062-4176-84dd-9f6f2673e5c2`      |
| Admin URL                   | `https://app.netlify.com/projects/natalya-milner` |
| Account / team              | `topbnia-prog's team`                       |
| Account slug                | `topbnia-prog`                              |
| Canonical repository        | `topbnia-prog/Natalya-Milner`               |
| Production branch           | `main`                                      |
| Published deploy            | `6a57bd55f8f98c0009528c3d`                  |
| Published application SHA   | `a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df`  |
| Published application level | Stage 1                                     |

The production site is reachable, but it does not contain the local Stage 2
implementation. It must not be cited as proof of the real-photo/contact work,
the fifth service or the TEST shop.

## Historical preview and next test release

| Setting        | Verified value                                                  |
| -------------- | --------------------------------------------------------------- |
| Draft PR       | [#53](https://github.com/topbnia-prog/Natalya-Milner/pull/53)   |
| Preview URL    | retired with the old generated site name                        |
| Preview deploy | `6a5803211cd7da0008683a5b`                                      |
| Preview commit | `d32fc4ee83e62ae6e0b907f8fc30aab6f37e92a2`                      |
| Netlify state  | `error`                                                         |
| HTTP result    | 404                                                             |

The historical preview is unavailable and is not acceptance evidence. GitHub
delivery remains blocked until the owner explicitly confirms reinstatement.
The dedicated Netlify site is authenticated for a manual CLI fallback; the
next release must first use the isolated `test-shop` alias and be verified
before any production promotion.

## Repository build configuration

`netlify.toml` is the source of truth:

| Setting                      | Value                                                                  |
| ---------------------------- | ---------------------------------------------------------------------- |
| Base directory               | `apps/web`                                                             |
| Build command                | `npm run build -- --webpack`                                            |
| Publish directory            | `.next`                                                                |
| Node.js                      | `22`                                                                   |
| Runtime plugin               | `@netlify/plugin-nextjs`                                               |
| Plugin package version       | `5.15.12` in `apps/web/package-lock.json`                              |
| Production commerce mode     | fail-closed unless the complete real-commerce contract is configured   |
| Deploy-preview commerce mode | deterministic TEST catalog compiled only from the exact file context    |
| Production quiz mode         | fail-closed without private approved Sanity content and live approval  |
| Deploy-preview quiz mode     | non-secret TEST marker compiled only for the exact preview build       |

No local `.netlify` linkage or Netlify access token is committed.

## Netlify environment-variable inventory

Only names are recorded; values and secrets are never copied into this file.
The 2026-07-19 Netlify audit confirmed the non-secret and fail-closed names
listed below on the dedicated site. `SANITY_SERVER_READ_TOKEN` is intentionally
absent pending explicit owner authorization.

### Content, canonical URL and indexing

- `NEXT_PUBLIC_SANITY_PROJECT_ID`
- `NEXT_PUBLIC_SANITY_DATASET`
- `NEXT_PUBLIC_SANITY_API_VERSION`
- `SANITY_SERVER_PROJECT_ID` (server-only; required before real T2.x content)
- `SANITY_SERVER_DATASET` (server-only; the single private dataset keeps Sanity
  references inside one dataset)
- `SANITY_SERVER_API_VERSION` (server-only)
- `SANITY_SERVER_READ_TOKEN` (server-only least-privilege viewer token)
- `NATALYA_SITE_URL`
- `NATALYA_ALLOW_INDEXING`

### T2.2 quiz activation

- `NATALYA_QUIZ_TEST_FIXTURE` (non-secret build input; `true` only in local
  development or the file-based Netlify deploy-preview context)
- `NATALYA_QUIZ_LIVE_APPROVED` (server-only principal attestation; Netlify
  Functions scope when a real approved private dataset is connected)

`SANITY_SERVER_*` and `NATALYA_QUIZ_LIVE_APPROVED` must be configured through
the Netlify UI/CLI/API with Functions scope for a future real quiz. Variables
declared only in `netlify.toml` are not available inside Functions. The app
therefore compiles two non-secret internal values,
`NATALYA_BUILD_CONTEXT` and `NATALYA_QUIZ_BUILD_MODE`, in `next.config.ts`;
operators must not set those generated names manually. Only an exact
deploy-preview build can compile TEST mode, while production and branch builds
compile it disabled.

### Commerce feature flag and live-approval boundary

- `NEXT_PUBLIC_COMMERCE_URL`
- `NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY`
- `NATALYA_COMMERCE_LIVE_APPROVED`
- `COMMERCE_FREE_SHIPPING_THRESHOLD_ILS`
- `COMMERCE_DELIVERY_HE`
- `COMMERCE_DELIVERY_RU`
- `COMMERCE_RETURNS_HE`
- `COMMERCE_RETURNS_RU`

Both public commerce names are required. Production additionally requires the
explicit approval name and every bilingual policy name; otherwise shop
descendants stay fail-closed. The TEST pair is confined to Netlify deploy
previews and is not a production catalog or sales configuration.

### Hero, journey and service media

- `NATALYA_HERO_VIDEO_URL`
- `NATALYA_HERO_POSTER_URL`
- `NATALYA_HERO_CAPTIONS_HE_URL`
- `NATALYA_HERO_CAPTIONS_RU_URL`
- `NATALYA_JOURNEY_VIDEO_EMBED_URL`
- `NATALYA_JOURNEY_VIDEO_CAPTIONS_HE_URL`
- `NATALYA_JOURNEY_VIDEO_CAPTIONS_RU_URL`
- `NATALYA_SERVICE_VIDEO_ACNE_EMBED_URL`
- `NATALYA_SERVICE_VIDEO_ACNE_CAPTIONS_HE_URL`
- `NATALYA_SERVICE_VIDEO_ACNE_CAPTIONS_RU_URL`
- `NATALYA_SERVICE_VIDEO_PIGMENTATION_EMBED_URL`
- `NATALYA_SERVICE_VIDEO_PIGMENTATION_CAPTIONS_HE_URL`
- `NATALYA_SERVICE_VIDEO_PIGMENTATION_CAPTIONS_RU_URL`
- `NATALYA_SERVICE_VIDEO_LONGEVITY_EMBED_URL`
- `NATALYA_SERVICE_VIDEO_LONGEVITY_CAPTIONS_HE_URL`
- `NATALYA_SERVICE_VIDEO_LONGEVITY_CAPTIONS_RU_URL`
- `NATALYA_SERVICE_VIDEO_LASER_EMBED_URL`
- `NATALYA_SERVICE_VIDEO_LASER_CAPTIONS_HE_URL`
- `NATALYA_SERVICE_VIDEO_LASER_CAPTIONS_RU_URL`
- `NATALYA_SERVICE_VIDEO_LASER_HAIR_REMOVAL_EMBED_URL`
- `NATALYA_SERVICE_VIDEO_LASER_HAIR_REMOVAL_CAPTIONS_HE_URL`
- `NATALYA_SERVICE_VIDEO_LASER_HAIR_REMOVAL_CAPTIONS_RU_URL`

The original laser names belong to the existing laser skin-treatment service;
the `LASER_HAIR_REMOVAL` names belong to the new fifth service.

### Booking

- `BOOKING_PROVIDER`
- `GOOGLE_CALENDAR_ID`
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`
- `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`

Booking remains safe in mock mode until the dedicated calendar, privacy
approval and real-calendar UAT are complete.

### Consent-gated analytics

- `NEXT_PUBLIC_GA4_MEASUREMENT_ID`
- `NEXT_PUBLIC_META_PIXEL_ID`

Owner-confirmed phone, email, WhatsApp and social URLs currently live in the
typed publication boundary, not in deployment variables. Exact address, map
URL, opening hours and Threads remain unpublished.

## Railway account and current blocker

| Field                    | Verified value                                 |
| ------------------------ | ---------------------------------------------- |
| Authenticated account    | `top.bnia@gmail.com`                           |
| Workspace                | `topbnia-prog's Projects`                      |
| Intended project         | `natalya-milner-commerce`                      |
| Project created          | no                                             |
| Medusa service created   | no                                             |
| Managed Postgres created | no                                             |
| Railway domain           | none                                           |
| Current account state    | trial expired; Railway requires plan selection |

The authorized `railway init` attempt stopped before resource creation with
`Your trial has expired. Please select a plan to continue using Railway.`
No billing plan was changed. The owner must select the intended plan before
provisioning resumes; another project, workspace or unrelated service must not
be reused.

### Railway Medusa variable names

- `DATABASE_URL`
- `NODE_ENV`
- `RAILPACK_NODE_VERSION`
- `MEDUSA_WORKER_MODE`
- `DISABLE_MEDUSA_ADMIN`
- `STORE_CORS`
- `ADMIN_CORS`
- `AUTH_CORS`
- `MEDUSA_BACKEND_URL`
- `JWT_SECRET`
- `COOKIE_SECRET`

Values and secrets must be generated or set only in the dedicated Railway
project. `PORT` is platform-injected and must not be set manually.

After provisioning, verification must cover `/health`, `/app`,
`/store/regions`, the ILS/Israel region, one unambiguous shipping option,
`pp_system_default`, cart creation and a manual-provider test order. The old
local migration hang is not an open blocker: `docs/reports/T0.4.md` records
that it was caused by a local port collision and resolved by using host port
`5433`. Migrations still need ordinary first-deploy verification on Railway.

## Sanity Cloud

| Field | Verified value |
| --- | --- |
| Organization | `Natalya Milner` (`oQtObHQok`) |
| Project | `Natalya Milner` (`bvbkguk9`) |
| Dataset | `production`, private |
| Studio | `https://natalya-milner.sanity.studio/` |
| Studio app ID | `l2ijr2zrot2whrvmgercxods` |
| Website viewer token | absent; private reads fail closed |

Studio schema deployment and HTTP 200 were verified on 2026-07-19. A
least-privilege viewer token must be created only after the owner explicitly
authorizes its transfer to the dedicated Netlify site.

## Removed platform

The obsolete Vercel project `natalya-milner-web`
(`prj_19jbpO9po41WLKmjPc8xJFsVeDf3`) was disconnected from Git and deleted on
2026-07-19. Its former URL now returns HTTP 404. Do not recreate or relink it.

## Owner actions

1. Confirm GitHub reinstatement before restoring the normal branch/PR delivery
   path.
2. Select the Railway plan, then authorize creation of only the dedicated
   `natalya-milner-commerce` project and its
   Medusa/Postgres services.
3. Explicitly authorize creation of a least-privilege Sanity viewer token and
   its transfer only to Netlify site
   `9c89b30b-c062-4176-84dd-9f6f2673e5c2`.
4. Keep production commerce approval disabled until catalog, payment, legal,
   delivery and returns decisions are complete.
5. Connect a dedicated domain later if desired.

## Platform references

- [Netlify Next.js overview](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/)
- [Netlify monorepo build configuration](https://docs.netlify.com/build/configure-builds/monorepos/)
- [Railway monorepo deployment](https://docs.railway.com/guides/deploying-a-monorepo)
- [Railway CLI deployment](https://docs.railway.com/cli/deploying)
