# AI and contributor guide

Use this guide as the working agreement for changes made by people or coding
agents. It complements the root [README](../README.md) and does not replace
the source of truth listed in the [documentation index](./README.md).

## Before changing code

1. Read the smallest set of relevant route, shared schema, repository/service,
   and UI files.
2. Identify the current contract and all callers before replacing or adding a
   function.
3. Check `.env.example` and `nuxt.config.ts` before introducing configuration.
4. Check the migration and repository before changing persisted fields.
5. Preserve user changes in the working tree; do not revert unrelated work.

## Non-negotiable boundaries

- Keep `SUPABASE_SECRET_KEY`, `NUXT_ADMIN_PASSWORD`, `NUXT_APP_SECRET`, and
  IGDB credentials server-only.
- Do not copy values from a real `.env` into docs, tests, fixtures, logs, issues,
  or commits. Use placeholders.
- Do not add client-side Supabase with the service-role-capable secret.
- Do not fetch arbitrary user-controlled URLs on the server.
- Do not weaken Zod validation at API boundaries.
- Do not rely on hiding UI to protect a write operation; call `requireAdmin` in
  every protected handler.
- Do not silently turn provider, database, or authorization failures into empty
  data or successful responses.

## Architecture rules

- Vue pages call internal API routes; they do not query Supabase directly.
- Shared `shared/schemas/` contracts are reused by client and server.
- HTTP concern stays in `server/api/`; data access stays in the repository.
- Supabase multi-table writes use the checked-in atomic RPC functions.
- Provider-specific normalization stays in `server/services/`.
- Tag normalization stays centralized in
  `shared/utils/provider-reference.ts`.

## Change quality

Make the smallest complete change, including every affected surface:

- Types and runtime validation.
- Server handler and persistence behavior.
- Client state and visual/error/loading states.
- Tests for behavior added or fixed.
- Environment/deployment docs when configuration changes.
- API/data/architecture docs when a contract or flow changes.

Do not add a dependency when the platform or existing package solves the
problem. Do not edit generated `.nuxt` or `.output` files.

## Validation loop

1. Run the narrowest test or lint command for the touched behavior.
2. Run `pnpm typecheck` for TypeScript/Vue contract changes.
3. Run `pnpm lint` and `pnpm test` for cross-layer changes.
4. Run `pnpm build` before handoff when runtime wiring, modules, or server/client
   boundaries changed.
5. For documentation-only changes, check relative links and referenced paths;
   avoid claiming behavior was tested if no runtime code changed.

## Documentation update checklist

Use the matrix below when deciding which docs require edits:

| Change | Update |
| --- | --- |
| Page, component, or request flow | `ARCHITECTURE.md` |
| Endpoint, status, or payload | `API.md` |
| Table, enum, index, RLS, or RPC | `DATA-MODEL.md` |
| Setup, dependency, command, or deployment | `DEVELOPMENT.md` and/or `DEPLOYMENT.md` |
| New known failure or diagnostic | `TROUBLESHOOTING.md` |
| Contributor boundary or workflow | This guide |

Keep examples syntactically valid but use placeholders. Do not repeat the same
contract in many places; link to the canonical page and summarize context.

## Current intentional limitations

Do not accidentally describe these as missing bugs in the implementation:

- There is one password admin, not a multi-user role system.
- Login throttling is process-local, not distributed.
- Supabase is the only persistence layer; no Docker/PostgreSQL-local mode is
  supported.
- IGDB enriches existing Steam/Roblox entries; it is not a platform.
  Websites are the third `game_platform` value and use manual metadata.
- The Supabase initial migration must be applied manually.
- Preset tags are currently a UI constant, while stored/custom tags live in
  Supabase.

When one of these product constraints changes, update this list and all affected
architecture/setup/API sections in the same pull request.

