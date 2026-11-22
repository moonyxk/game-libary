# Project documentation

This directory is the maintainer knowledge base for the Game Library. Start with
the page that matches your task:

| Document | Use it for |
| --- | --- |
| [Architecture](./ARCHITECTURE.md) | System boundaries, request flows, runtime state, and file map |
| [API reference](./API.md) | Public and protected HTTP contracts |
| [Data model](./DATA-MODEL.md) | Supabase tables, relationships, indexes, and write functions |
| [Development guide](./DEVELOPMENT.md) | Local setup, checks, conventions, and common change recipes |
| [Local and deployment setup](./DEPLOYMENT.md) | Environment variables, Supabase setup, IGDB, deployment, and CI |
| [Troubleshooting](./TROUBLESHOOTING.md) | Known failure modes and their diagnosis |
| [AI and contributor guide](./AI-CONTRIBUTOR-GUIDE.md) | Safe, source-accurate rules for future contributors and coding agents |

## Project in one minute

Game Library is a Nuxt 4/Vue 3 application with:

- A public Steam/Roblox gallery, detail pages, search, tag filters, sorting, and
  pagination.
- A password-protected admin editor with live metadata previews, optional IGDB
  enrichment, manual entry, and CRUD operations.
- Supabase as the only persistence layer. The server uses its REST API with a
  server-only secret key.
- Shared Zod schemas for request validation and shared TypeScript data shapes.

The application does not use a local database, Docker, or end-user Google/Twitch
OAuth. Twitch OAuth is used only for the optional server-to-server IGDB token
exchange.

## Source of truth

Treat the following as authoritative when documentation and implementation
diverge:

1. Shared contracts in `shared/`.
2. Route handlers in `server/api/`.
3. Persistence behavior in `server/repositories/games.ts`.
4. The Supabase migration in `supabase/migrations/20261122000000_initial.sql`.
5. Runtime wiring in `nuxt.config.ts` and the checked-in workflows.

Update the relevant documentation in the same change whenever one of these
contracts changes.

