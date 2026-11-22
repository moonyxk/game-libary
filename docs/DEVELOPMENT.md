# Development guide

## Prerequisites and local startup

Requirements:

- Node.js 22 or newer.
- pnpm 11, as declared by `package.json`.
- A Supabase project with the checked-in migration applied.

Create `.env` from `.env.example`, keep it local, and fill in the server/admin
values. Do not document real credentials or commit `.env`.

```bash
pnpm install
pnpm dev
```

Complete the Supabase steps in [Local and deployment setup](./DEPLOYMENT.md).
Docker and local PostgreSQL are not part of the current architecture.

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Nuxt development server |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Nuxt/TypeScript checking |
| `pnpm test` | Vitest run |
| `pnpm test:watch` | Watch-mode unit tests |
| `pnpm build` | Production Nitro build |
| `pnpm preview` | Serve an existing production build |
| `pnpm generate` | Nuxt static generation; validate whether it fits future API/database assumptions before use |

Before handing off a code change, run the smallest relevant test selector first,
then lint/typecheck and the full test suite for shared or cross-layer changes.

## Test layout

Tests are under `test/unit/` and configured by `vitest.config.ts` with the Nuxt
test-utils and `happy-dom`.

Current coverage focuses on:

- Safe provider-reference parsing and tag normalization.
- Timing-safe password comparison.
- Steam provider normalization and not-found behavior.
- Supabase error classification.

Prefer focused behavior tests in an existing file. Mock network boundaries
instead of relying on live Steam, Roblox, IGDB, or Supabase calls in unit tests.
Add an integration test only when the behavior cannot be proven at a repository
or handler boundary without external state.

## Validation and type flow

Use `shared/schemas/game.ts` as the API/domain source of truth:

1. Define a Zod request schema.
2. Infer its TypeScript input with `z.infer`.
3. Reuse the parser in the H3 route (`readValidatedBody` or
   `getValidatedQuery`).
4. Reuse the schema in admin/client code only when it does not expose a secret.
5. Keep response-only interfaces explicit when they cannot be expressed as
   inputs.

Route-level validation is not optional just because the Vue page validates the
same data. The page is only one untrusted client.

## Layer responsibilities

### Vue pages and components

- Read public runtime configuration and call HTTP endpoints.
- Keep browser state and loading/error UX here.
- Do not embed passwords, Supabase server keys, provider tokens, or direct
  provider credentials.
- Reuse the shared schema and domain types instead of duplicating interfaces.

### API routes

- Authenticate/authorize before protected provider or persistence work.
- Validate route params, query strings, and bodies.
- Translate internal errors to HTTP failures.
- Keep database and provider details out of page code.

### Repository

- Own Supabase queries and response mapping.
- Return domain objects, not PostgREST rows.
- Use atomic RPCs for multi-table writes.
- Keep H3 request concerns out of repository functions.

### Services

- Call fixed provider endpoints.
- Normalize incomplete/network/rate-limit responses through `ProviderError`.
- Use timeouts for external requests.
- Avoid caching durable game metadata in process memory unless staleness and
  invalidation are explicitly designed.

## Common change recipes

### Add a game field

Update all surfaces in one change:

1. `shared/schemas/game.ts` input and `Game`/preview types.
2. Supabase migration and repository row mapping/payload.
3. Create/update RPCs.
4. Admin form and public display, if visible.
5. API examples in [API.md](./API.md) and ER model in
   [DATA-MODEL.md](./DATA-MODEL.md).
6. Focused schema/repository tests.

For an already-deployed project, add a new migration; do not rely on rerunning
the initial migration to alter existing tables.

### Add a filter

1. Add the property and bounds to `gameListQuerySchema`.
2. Apply it in `listGames`.
3. Add URL-backed state and a control in `app/pages/index.vue`.
4. Verify that pagination still returns accurate `total` and `hasMore`.
5. Update the query table in [API.md](./API.md).

### Add a preset tag

The list is currently `presetTags` near the top of
`app/pages/admin/index.vue`. Presets are synchronized with the comma-separated
tag input through `normalizeTagName`, so custom tags and case variants are
preserved/deduplicated as intended.

If presets become shared, configurable, or database-driven, extract the
hard-coded list before adding duplicate copies in client and server code.

### Add a metadata provider

1. Add the provider only after the domain enum/schema can represent its
   platform and metadata source.
2. Extend `parseProviderReference` with a strict host/path parser.
3. Add a service that uses `fetchJson` and returns `MetadataPreview`.
4. Add provider error tests.
5. Extend admin platform choices, the Supabase enum/uniqueness behavior, and
   image-domain configuration.
6. Document the new external calls, credentials, and fallback behavior.

Never accept a general URL and fetch it from the server without an explicit
SSRF-safe design.

## UI conventions

- Keep the gallery artwork-first and use the existing design tokens in
  `app/assets/css/main.css`.
- Reuse `GamesGameCard` and `LibraryEmptyState`.
- Preserve light/dark behavior through semantic CSS variables.
- Keep filter state in the route query when it should survive refresh/share.
- Use Nuxt UI icons/buttons but follow the existing accessible labels, focus
  states, loading states, and error messages.
- Add any new remote image host to `nuxt.config.ts` only when Nuxt Image should
  optimize it; direct `<img>` rendering does not require the same allowlist.

## CI

`.github/workflows/ci.yml` runs on pull requests and pushes to `main` with
Node.js 22 and the lockfile:

1. Install.
2. Lint.
3. Type check.
4. Run unit tests.
5. Build production.

CI uses placeholder auth values only to satisfy runtime validation and contains
no Supabase credentials.

