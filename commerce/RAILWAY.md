# Railway deployment checklist

This directory is the source root for the Medusa service. The backend process
and a managed PostgreSQL service must live in the same Railway project.

The owner authorized creation of the dedicated project on 2026-07-16. The first
CLI attempt stopped before creating any resource because the workspace trial
had expired and Railway required a plan selection. Do not reuse another
project or retry against another workspace; the owner must select the intended
plan before these steps can continue.

## Services

1. Create one Railway project for Natalya Milner commerce.
2. Add Railway's managed PostgreSQL service and name it `Postgres`.
3. Add a service from this GitHub repository for the Medusa backend.
4. Set the Medusa service root directory to `/commerce`. Railway will then read
   `/commerce/railway.json` and build only the commerce workspace.
5. Generate a Railway domain for the Medusa service before setting the backend
   URL and CORS variables.

Railway does not deploy `compose.yml`; that file remains the local development
environment. The managed Postgres service replaces it in Railway.

## Medusa service variables

Set these values in Railway's Variables tab. Values shown in angle brackets are
instructions, not literal production values.

```dotenv
DATABASE_URL=${{Postgres.DATABASE_URL}}
NODE_ENV=production
RAILPACK_NODE_VERSION=22
MEDUSA_WORKER_MODE=shared
DISABLE_MEDUSA_ADMIN=false
STORE_CORS=https://helpful-gumdrop-34d290.netlify.app
ADMIN_CORS=https://${{RAILWAY_PUBLIC_DOMAIN}}
AUTH_CORS=https://helpful-gumdrop-34d290.netlify.app,https://${{RAILWAY_PUBLIC_DOMAIN}}
MEDUSA_BACKEND_URL=https://${{RAILWAY_PUBLIC_DOMAIN}}
JWT_SECRET=<generate-a-unique-random-32-byte-or-longer-secret>
COOKIE_SECRET=<generate-a-different-random-32-byte-or-longer-secret>
```

Do not set `PORT`; Railway injects it and Medusa reads it. Do not paste real
secrets into this file or any other tracked file.

The Stage 0 deployment uses Medusa's shared worker mode and built-in in-memory
development infrastructure. Splitting server/worker processes and adding Redis
must be planned before production traffic grows; they are outside T0.8's
Medusa-plus-Postgres scope.

## Deployment lifecycle

The committed config performs these steps:

1. Railpack installs the `/commerce` workspace dependencies on Node.js 22.
2. `npm run build` creates `apps/backend/.medusa/server`.
3. Production-only dependencies are installed inside that standalone server.
4. Railway's pre-deploy container runs `medusa db:migrate` from the standalone
   server before traffic is switched.
5. Railway starts the standalone server and waits for `GET /health` to return
   HTTP 200.

After the first successful deployment:

1. Open `/app` on the Railway domain and confirm the Medusa Admin loads.
2. Confirm the `pp_system_default` payment provider is enabled for the Israel
   region.
3. Copy the generated publishable API key to Netlify as
   `NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY`.
4. Set `NEXT_PUBLIC_COMMERCE_URL` in Netlify to the Railway HTTPS domain. Keep
   `NATALYA_COMMERCE_LIVE_APPROVED` unset until the real catalog, legal copy,
   payment decision and bilingual delivery/returns policy are approved; then
   add the server-only `COMMERCE_*` policy variables and redeploy.
5. Verify `/health`, `/store/regions`, cart creation, and a manual test order.

The earlier local migration hang is not an open deadlock:
`docs/reports/T0.4.md` records that a host-port collision caused it and that
moving the project PostgreSQL port to `5433` resolved migrations and runtime
verification. Railway must still run and verify its ordinary first-deploy
migrations against the dedicated managed PostgreSQL service.
