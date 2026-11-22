# Local and deployment setup

## Environment

`.env` is local-only and ignored by Git. Start from the checked-in example:

```bash
cp .env.example .env
```

Configure:

| Variable | Required | Purpose |
| --- | --- | --- |
| `NUXT_DATABASE_URL` | yes | PostgreSQL connection URL |
| `NUXT_ADMIN_PASSWORD` | yes | Password accepted by the admin login |
| `NUXT_APP_SECRET` | yes | Secret used to seal admin sessions; at least 32 random characters |
| `NUXT_DATABASE_POOL_SIZE` | no | Maximum PostgreSQL connections; useful for serverless hosts |
| `NUXT_IGDB_CLIENT_ID` | no | Optional IGDB/Twitch API application ID |
| `NUXT_IGDB_CLIENT_SECRET` | no | Optional IGDB/Twitch API application secret |

Use a long unique production password. The client never receives the admin
password. To invalidate all active admin sessions, rotate both
`NUXT_ADMIN_PASSWORD` and `NUXT_APP_SECRET`.

## Local PostgreSQL

The ignored local `.env` is intended for development and points to the
PostgreSQL database named `game_library`. The repository includes `compose.yaml`;
start Docker Desktop and then run:

```bash
pnpm db:up
```

This starts PostgreSQL 16 and waits for its health check. Apply the schema and
start Nuxt:

```bash
pnpm db:migrate
pnpm dev
```

Use `pnpm db:logs` for container diagnostics and `pnpm db:down` to stop it.
The data remains in the `game-library-postgres` Docker volume.

Steam and Roblox previews require no API keys. IGDB is optional; without its
credentials, the rest of the application remains available.

## IGDB

IGDB access uses a Twitch application with client-credentials OAuth. Create an
application in the Twitch developer portal, then set
`NUXT_IGDB_CLIENT_ID` and `NUXT_IGDB_CLIENT_SECRET` on the server. These values
only exist for the server-to-server IGDB token exchange. They are not related
to end-user login, and there is no Google or Twitch user login in this project.

## Deployment

Use a Node-capable host and a persistent PostgreSQL database. PostgreSQL must be
reachable by the deployed Nitro process.

1. Set the environment variables above in the hosting provider.
2. Run `pnpm install --frozen-lockfile`.
3. Run `pnpm db:migrate` once against the production database.
4. Run `pnpm build`.
5. Start the Nitro server with `node .output/server/index.mjs`.

For serverless providers, keep `NUXT_DATABASE_POOL_SIZE` low and use the
provider's documented PostgreSQL pooling URL. Run migrations separately from
request-serving functions.

## GitHub Actions

`.github/workflows/ci.yml` runs for pushes to `main` and pull requests. It
starts PostgreSQL 16, installs the locked pnpm dependencies, checks and applies
migrations, runs lint/type/tests, and creates a production build. CI test secrets
are non-production values declared by the workflow and are isolated from
deployment secrets.

Each implementation milestone is committed separately. Commit messages in this
project intentionally do not use `Co-authored-by` trailers.
