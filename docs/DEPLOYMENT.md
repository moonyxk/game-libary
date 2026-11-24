# Local and deployment setup

For the wider project map, see the [documentation index](./README.md).
Troubleshooting hints are collected in [Troubleshooting](./TROUBLESHOOTING.md).

## Environment

`.env` is local-only and ignored by Git. Start from the checked-in example:

```bash
cp .env.example .env
```

Configure:

| Variable | Required | Purpose |
| --- | --- | --- |
| `SUPABASE_URL` | yes | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | yes for project completeness | Project publishable key; reserved for future client-safe integrations |
| `SUPABASE_SECRET_KEY` | yes | Server-only key used for all database access |
| `SUPABASE_JWKS_URL` | yes for project completeness | Supabase Auth JWKS URL |
| `NUXT_ADMIN_PASSWORD` | yes | Password accepted by the admin login |
| `NUXT_APP_SECRET` | yes | Secret used to seal admin sessions; at least 32 random characters |
| `NUXT_IGDB_CLIENT_ID` | no | Optional IGDB/Twitch API application ID |
| `NUXT_IGDB_CLIENT_SECRET` | no | Optional IGDB/Twitch API application secret |

Use a long unique production password. The client never receives the admin
password. To invalidate all active admin sessions, rotate both
`NUXT_ADMIN_PASSWORD` and `NUXT_APP_SECRET`.

## Supabase schema

The ignored local `.env` is intended for development and points directly to the
Supabase project. Apply the files in `supabase/migrations/` in filename order
inside **Supabase → SQL Editor**. They create the game tables and atomic
functions, add `website` as a supported game platform, and install the persistent
click-counter column and atomic increment function.

Start Nuxt normally:

```bash
pnpm dev
```

Docker and a locally installed PostgreSQL server are not used.

Steam and Roblox previews require no API keys. IGDB is optional; without its
credentials, the rest of the application remains available.

## IGDB

IGDB access uses a Twitch application with client-credentials OAuth. Create an
application in the Twitch developer portal, then set
`NUXT_IGDB_CLIENT_ID` and `NUXT_IGDB_CLIENT_SECRET` on the server. These values
only exist for the server-to-server IGDB token exchange. They are not related
to end-user login, and there is no Google or Twitch user login in this project.

## Deployment

Use a Node-capable host and a Supabase project.

1. Set the environment variables above in the hosting provider.
2. Run `pnpm install --frozen-lockfile`.
3. Apply every Supabase SQL migration in filename order to the target project.
4. Run `pnpm build`.
5. Start the Nitro server with `node .output/server/index.mjs`.

The server uses Supabase's REST API. Keep `SUPABASE_SECRET_KEY` server-only and
configure it as a protected environment variable in the hosting provider.

See [Data model](./DATA-MODEL.md) for the table, RLS, and atomic-function
behavior implemented by the migration.

## GitHub Actions

`.github/workflows/ci.yml` runs for pushes to `main` and pull requests. It
installs the locked pnpm dependencies, runs lint/type/tests, and creates a
production build. It does not contain Supabase secrets.

Each implementation milestone is committed separately. Commit messages in this
project intentionally do not use `Co-authored-by` trailers.

Local checks and change workflows are documented in the
[development guide](./DEVELOPMENT.md). Future coding agents and human
contributors should also read the [AI and contributor guide](./AI-CONTRIBUTOR-GUIDE.md).
