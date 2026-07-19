# Natalya Milner storefront

Next.js App Router storefront with Hebrew/RTL and Russian/LTR routes.

Read the repository-root `AGENTS.md`, `docs/PROJECT-MAP.md`, and
`NEXT_TASK.md` before changing this application.

## Local checks

From `apps/web`:

```bash
npm ci
npm run lint
npm run typecheck
npm run build
```

Environment names and fail-closed feature gates are documented in
`.env.example` and `docs/reports/HOSTING.md`.

The storefront is hosted on the dedicated Netlify site configured by the
root `netlify.toml`. The replaced Vercel project was removed and must not be
recreated.
