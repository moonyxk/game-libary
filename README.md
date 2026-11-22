# Game Library

A Nuxt 4/Vue 3 application for a public Steam and Roblox game library. Admins can
sign in with the password from `.env`, preview metadata from the supported
platforms, and manage games backed by PostgreSQL.

## Requirements

- Node.js 22 or newer
- pnpm 11
- PostgreSQL

## Setup

Copy `.env.example` to `.env`, fill in the database and password settings, then
run:

```bash
pnpm install
pnpm db:migrate
pnpm dev
```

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

The two `demo.romm.app-DESIGN*.md` files are design references only and do not
contain copied RomM application code.

## Deployment

Use a Node-capable host with access to PostgreSQL. Configure the values from
`.env.example` in the host and run the build plus database migration as part of
deployment.

See [the deployment guide](./docs/DEPLOYMENT.md) for local PostgreSQL setup,
environment variables, IGDB access, deployment steps, and session invalidation.
