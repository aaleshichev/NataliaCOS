# Hosting — Netlify

Last verified: 2026-07-15

## Active production site

| Setting              | Confirmed value                              |
| -------------------- | -------------------------------------------- |
| Platform             | Netlify                                      |
| HTTPS production URL | `https://helpful-gumdrop-34d290.netlify.app` |
| Site name            | `helpful-gumdrop-34d290`                     |
| Site ID              | `9c89b30b-c062-4176-84dd-9f6f2673e5c2`       |
| Account / team       | `topbnia-prog’s team`                        |
| Account slug         | `topbnia-prog`                               |
| Canonical repository | `topbnia-prog/Natalya-Milner`                |
| Production branch    | `main`                                       |

The public Netlify site API showed final application deploy `6a57bd55f8f98c0009528c3d` in `ready`
state at commit `a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df`. That exact commit matched `main` during the
production smoke checkpoint, confirming that auto-deploy from `main` is functioning. All 16 public
HE/RU routes returned HTTP 200, and the committed three-cold-run Lighthouse gate passed on home and
one service page. The public endpoint does not expose private repository/build connection fields,
so a dashboard owner should still confirm the repository selector before changing the connection.

The generated site name is safe but not branded. The owner may rename it to `natalya-milner` (or a
similar available slug) in the same dedicated team; no custom domain has been purchased or attached.

## Repository build configuration

`netlify.toml` is the source of truth:

| Setting                | Value                                     |
| ---------------------- | ----------------------------------------- |
| Base directory         | `apps/web`                                |
| Build command          | `npm run build`                           |
| Publish directory      | `.next`                                   |
| Node.js                | `22` (`NODE_VERSION`)                     |
| Runtime plugin         | `@netlify/plugin-nextjs`                  |
| Plugin package version | `5.15.12` in `apps/web/package-lock.json` |

Netlify's current OpenNext adapter handles the Next.js App Router output. No local `.netlify` link or
access token is committed, and none is required for Git-connected production builds.

## Environment variable inventory

Only names are recorded here. No value or secret should ever be copied into this document.

### Confirmed repository/build setting

- `NODE_VERSION` — set to `22` in `netlify.toml`.

### Application variables supported by Stage 1

- Content and discovery: `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`,
  `NEXT_PUBLIC_SANITY_API_VERSION`, `NATALYA_SITE_URL`, `NATALYA_ALLOW_INDEXING`.
- Contact: `NATALYA_CONTACT_PHONE`, `NATALYA_CONTACT_EMAIL`,
  `NATALYA_GOOGLE_MAPS_EMBED_URL`, `NATALYA_INSTAGRAM_URL`, `NATALYA_FACEBOOK_URL`,
  `NATALYA_THREADS_URL`.
- Hero media: `NATALYA_HERO_VIDEO_URL`, `NATALYA_HERO_POSTER_URL`,
  `NATALYA_HERO_CAPTIONS_HE_URL`, `NATALYA_HERO_CAPTIONS_RU_URL`.
- Journey media: `NATALYA_JOURNEY_VIDEO_EMBED_URL`,
  `NATALYA_JOURNEY_VIDEO_CAPTIONS_HE_URL`, `NATALYA_JOURNEY_VIDEO_CAPTIONS_RU_URL`.
- Service media: `NATALYA_SERVICE_VIDEO_ACNE_EMBED_URL`,
  `NATALYA_SERVICE_VIDEO_ACNE_CAPTIONS_HE_URL`, `NATALYA_SERVICE_VIDEO_ACNE_CAPTIONS_RU_URL`,
  `NATALYA_SERVICE_VIDEO_PIGMENTATION_EMBED_URL`,
  `NATALYA_SERVICE_VIDEO_PIGMENTATION_CAPTIONS_HE_URL`,
  `NATALYA_SERVICE_VIDEO_PIGMENTATION_CAPTIONS_RU_URL`,
  `NATALYA_SERVICE_VIDEO_LONGEVITY_EMBED_URL`,
  `NATALYA_SERVICE_VIDEO_LONGEVITY_CAPTIONS_HE_URL`,
  `NATALYA_SERVICE_VIDEO_LONGEVITY_CAPTIONS_RU_URL`, `NATALYA_SERVICE_VIDEO_LASER_EMBED_URL`,
  `NATALYA_SERVICE_VIDEO_LASER_CAPTIONS_HE_URL`,
  `NATALYA_SERVICE_VIDEO_LASER_CAPTIONS_RU_URL`.
- Booking: `BOOKING_PROVIDER`, `GOOGLE_CALENDAR_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`,
  `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`.
- Consent-gated analytics: `NEXT_PUBLIC_GA4_MEASUREMENT_ID`, `NEXT_PUBLIC_META_PIXEL_ID`.
- Future commerce (not active): `NEXT_PUBLIC_MEDUSA_BACKEND_URL`,
  `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`.

The public API cannot reveal dashboard environment variables, by design. Live behavior currently
shows the safe `mock` booking mode and placeholders for unverified contact/media/CMS data. Therefore
the exact dashboard presence of application variables is **not claimed as verified**. Owner values
must be entered only after they are confirmed and only in the dedicated Natalya Milner Netlify site.
Indexing remains fail-closed unless both the production deployment context and
`NATALYA_ALLOW_INDEXING=true` are present. Real media also remains fail-closed until its poster and
both language caption values are complete.

## Other platforms

- Railway: no dedicated runtime is connected or required for the Stage 1 storefront. Commerce stays
  disabled, so there is no Medusa/Railway production service to monitor.
- Sanity: schemas are ready, but a dedicated project/dataset has not been connected with owner
  credentials.
- Vercel: the older placeholder is stale and is not maintained or treated as production.

## Owner actions

- Confirm the Git repository and `main` branch connection in the Netlify dashboard before changing
  build settings.
- Optionally rename the generated Netlify site slug and later connect a dedicated custom domain.
- Add only verified contact/content/media values.
- Keep `BOOKING_PROVIDER=mock` until the dedicated Google Calendar, privacy approval, retention
  decisions and real-calendar UAT are complete.

## Platform references

- [Netlify Next.js overview](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/)
- [Netlify monorepo build configuration](https://docs.netlify.com/build/configure-builds/monorepos/)
- [Netlify file-based build plugins](https://docs.netlify.com/extend/install-and-use/build-plugins/#file-based-installation)
