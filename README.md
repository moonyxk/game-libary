# Game Library

A Nuxt 4/Vue 3 application for a public Steam and Roblox game library plus a
curated website collection. Admins can sign in with the password from `.env`
and manage both collections backed exclusively by Supabase.

## Requirements

- Node.js 22 or newer
- pnpm 11
- A Supabase project

## Setup

Copy `.env.example` to `.env`, fill in the Supabase and password settings, then
run:

```bash
pnpm install
pnpm dev
```

Before the first start, run every file in `supabase/migrations/` in order in the
target project's Supabase SQL Editor. This includes the migration that creates
the persistent click counters. The secret key stays server-side and is never
sent to the browser.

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
The two `demo.romm.app-DESIGN*.md` files are design references only and do not
contain copied RomM application code.

## Documentation

See the [maintainer documentation](./docs/README.md) for architecture, API
contracts, the Supabase data model, development conventions, troubleshooting,
and guidance for future human or AI contributors.

## Deployment

Use a Node-capable host. Configure the Supabase values from `.env.example` in
the host and run the build as part of deployment. Apply the checked-in Supabase
ordered SQL migrations in `supabase/migrations/` once to the target project
before serving requests.

See [the deployment guide](./docs/DEPLOYMENT.md) for Supabase setup,
environment variables, IGDB access, deployment steps, and session invalidation.
