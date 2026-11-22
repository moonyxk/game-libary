# Game Library

A Nuxt 4/Vue 3 application for a public Steam and Roblox game library. Admins can
sign in with the password from `.env`, preview metadata from the supported
platforms, and manage games backed by PostgreSQL.

## Requirements

- Node.js 22 or newer
- pnpm 11
- PostgreSQL, either local or through the included Docker Compose file

## Setup

Copy `.env.example` to `.env`, fill in the password settings, then run:

```bash
pnpm install
pnpm db:up
pnpm db:migrate
pnpm dev
```

`pnpm db:up` waits until the included PostgreSQL 16 container is healthy. If
Docker is not running, start Docker Desktop first or point
`NUXT_DATABASE_URL` at another PostgreSQL instance.

Steam and Roblox metadata work without IGDB. Set `NUXT_IGDB_CLIENT_ID` and
`NUXT_IGDB_CLIENT_SECRET` to enable the optional IGDB search.

Admin access is granted only when the server-side password comparison succeeds.
No Google or Twitch user login is exposed.

## Commands

- `pnpm dev` — development server
- `pnpm lint` — ESLint
- `pnpm typecheck` — Nuxt type checking
- `pnpm test` — Vitest
- `pnpm build` — production build
- `pnpm db:check` — validate migration files
- `pnpm db:generate` — generate a Drizzle migration
- `pnpm db:migrate` — apply migrations
- `pnpm db:up` — start the local PostgreSQL container
- `pnpm db:down` — stop the local PostgreSQL container
- `pnpm db:logs` — follow PostgreSQL container logs

The two `demo.romm.app-DESIGN*.md` files are design references only and do not
contain copied RomM application code.

## Deployment

Use a Node-capable host with access to PostgreSQL. Configure the values from
`.env.example` in the host and run the build plus database migration as part of
deployment.

See [the deployment guide](./docs/DEPLOYMENT.md) for local PostgreSQL setup,
environment variables, IGDB access, deployment steps, and session invalidation.
