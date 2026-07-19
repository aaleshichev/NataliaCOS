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
3. Add a service from this GitHub repository for the Medusa backend and name
   it `Medusa`.
4. Set the Medusa service root directory to `/commerce`.
5. Set the Railway config-file path explicitly to
   `/commerce/railway.json`. Railway's config-file lookup does not follow the
   service root-directory setting automatically.
6. Generate a Railway domain for the Medusa service before setting the backend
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
5. Railway starts the standalone server on `0.0.0.0` using its injected
   `PORT`, then waits for `GET /health` to return HTTP 200.

After the first successful deployment:

1. Confirm `GET /health` returns HTTP 200.
2. Create the first Admin user from an SSH session inside the deployed
   standalone server. Substitute an owner-approved email and a unique password;
   do not save the password in Railway variables, the repository, or a report:

   ```bash
   railway ssh --service Medusa
   npm exec --prefix apps/backend/.medusa/server -- medusa user --email <admin-email> --password '<unique-password>'
   exit
   ```

3. Open `/app` on the Railway domain, sign in, and confirm the Medusa Admin
   loads.
4. Confirm the `pp_system_default` payment provider is enabled for the Israel
   region.
5. Copy the generated publishable API key to Netlify as
   `NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY`.
6. Set `NEXT_PUBLIC_COMMERCE_URL` in Netlify to the Railway HTTPS domain. Keep
   `NATALYA_COMMERCE_LIVE_APPROVED` unset until the real catalog, legal copy,
   payment decision and bilingual delivery/returns policy are approved; then
   add the server-only `COMMERCE_*` policy variables and redeploy.
7. Verify `/store/regions`, cart creation, and a manual test order.

### One-off TEST catalog seed

For the explicitly non-commercial review environment only, open an SSH session
inside the deployed Medusa container and run the standalone build's seed:

```bash
railway ssh --service Medusa
npm run seed:test-catalog:standalone --prefix apps/backend/.medusa/server -- allow-production-test-catalog
exit
```

The package command includes the first positional `test-catalog` gate; the
extra `allow-production-test-catalog` token is required because Railway runs
with `NODE_ENV=production`. Do not add the production override as a persistent
environment variable, and do not add the seed to Railway startup or pre-deploy
commands. Re-running this one-off command is idempotent. It seeds only visibly
labelled TEST products, a manual TEST delivery option, and test stock; it does
not enable payment capture.

Use `railway ssh`, not `railway shell` or `railway run`, for this command.
`shell` and `run` execute on the local workstation with Railway variables
injected, whereas the `${{Postgres.DATABASE_URL}}` reference resolves to the
private Railway network and is intended to be used from the deployed service.

The earlier local migration hang is not an open deadlock:
`docs/reports/T0.4.md` records that a host-port collision caused it and that
moving the project PostgreSQL port to `5433` resolved migrations and runtime
verification. Railway must still run and verify its ordinary first-deploy
migrations against the dedicated managed PostgreSQL service.
