# Architecture

## Overview

The application is a Nuxt 4 server-rendered application with Vue 3 pages and a
H3/Nitro server. It has four main boundaries:

```text
app/             Vue routes, layout, components, styling, client UX
server/          HTTP handlers, auth guards, providers, Supabase repository
shared/          Zod contracts, shared types, reference parsing
supabase/        Authoritative SQL migration
```

Nuxt makes both `server/` handlers and `app/` pages part of one deployable Nitro
application. Public browser code must not import server-only modules or Supabase
credentials.

## Runtime topology

```mermaid
flowchart LR
  Browser -->|Vue pages and public APIs| Nitro
  Admin -->|sealed session cookie| Nitro
  Nitro -->|Supabase REST/PostgREST| Supabase
  Nitro -->|public APIs| Steam
  Nitro -->|public APIs| Roblox
  Nitro -->|Twitch client credentials and IGDB| IGDB
```

- `server/database/supabase.ts` owns the singleton server Supabase client.
- `server/repositories/games.ts` owns all game and tag persistence.
- `server/services/` owns external metadata lookups.
- `server/api/` adapts H3 requests and errors to the internal services.
- `shared/schemas/game.ts` is the shared API and domain contract.

## Important request flows

### Browse and detail pages

1. `app/pages/index.vue` turns filters into URL query parameters.
2. Nuxt calls `GET /api/games`; the same query is reused for SSR and client
   navigation.
3. The route validates the query with `gameListQuerySchema`.
4. `server/repositories/games.ts` applies platform, search, tag, sort, and
   pagination filters through Supabase/PostgREST.
5. Database rows are converted from snake_case to the shared `Game` shape.
6. `GamesGameCard` links to `/games/:id`, which loads `GET /api/games/:id`.

The search input is debounced by 300 ms. Filters remain in the URL so page
reloads and links preserve the active state.

### Browse and manage websites

`app/pages/index.vue` treats `platform=website` as an in-place platform state
and renders the `WebsiteCollection` component with the regular `GET /api/games`
endpoint. The browser uses the stored cover URL as the favicon and falls back
to the title initial on load failure. Website links open in a new tab.

`app/pages/admin/index.vue` uses the existing game editor with `website` as a
third platform. The website URL populates its hostname as the external ID and an
automatic Google favicon URL as the cover image. Website CRUD therefore uses
the same atomic game/tag repository and protected admin routes as Steam and
Roblox.

Game and website actions call `POST /api/games/:id/click`. The endpoint uses an
atomic Supabase function, so concurrent requests cannot overwrite each other.
Aggregated click totals and per-entry counts are available only through the
protected `GET /api/admin/stats` endpoint.

### Request and review games

`app/pages/request/index.vue` accepts public Steam/Roblox references and an
optional note. `POST /api/game-requests` validates supported provider URLs,
checks existing games, enforces a process-local request limit, and stores
pending suggestions in Supabase.

The admin Requests workspace calls protected list/approve/reject endpoints.
Approval fetches official metadata on the server and invokes a transaction that
creates the game and marks the request approved together.

Every card and detail page can copy or drag a stable `/launch/:id` bookmark.
The server counts that navigation once and returns either a lightweight
Steam/Roblox protocol launcher with a timed website fallback or an immediate
website redirect. Chrome does not expose a cross-browser API for silently
creating a bookmark, so users copy the URL or drag the visible bookmark link to
their bookmarks bar.

### Create or edit a game

1. The admin logs in with the server-configured password.
2. `POST /api/metadata/preview` parses a Steam or Roblox reference and fetches
   normalized metadata.
3. The admin may overwrite any field, run optional IGDB enrichment, select
   preset tags, and add custom tags.
4. The page validates the same Zod schema used by the server before sending the
   create or update request.
5. The protected route validates again and calls the repository.
6. The repository invokes one of the atomic Supabase RPC functions and reloads
   the stored row.

The platform and external ID cannot be changed while editing. The database also
enforces uniqueness for `(platform, external_id)`.

### Metadata lookup

`shared/utils/provider-reference.ts` accepts only supported provider references:

- Steam numeric app IDs or `store.steampowered.com/app/<id>` URLs.
- Roblox numeric place or universe IDs, or `roblox.com/games/<place-id>` URLs.

The server never fetches an arbitrary host from a preview reference. Provider
lookups go to fixed Steam/Roblox endpoints. Manual cover and source URLs are
stored as validated HTTPS strings, but they are not used as SSRF-style fetch
targets by the server.

Steam returns the title, short description, and header image. Roblox resolves a
place to a universe before loading experience details and a thumbnail.

IGDB is optional. It searches for metadata only after the admin is
authenticated, exchanges Twitch client credentials for an access token, and
caches that token in memory. Applying an IGDB result does not change the chosen
Steam/Roblox platform or external ID.

## Authentication and authorization

There is one password-only admin identity.

- `NUXT_ADMIN_PASSWORD` is read on the server and is never exposed publicly.
- `passwordsMatch` hashes both values with SHA-256 and uses a timing-safe
  comparison.
- `nuxt-auth-utils` seals the session cookie with `NUXT_APP_SECRET`.
- Protected handlers call `requireAdmin` before reading a body or invoking a
  provider.
- Hiding the client-side editor is UX only; authorization is enforced by the
  server routes.

Failed login attempts are tracked in a process-local map for 10 minutes, with a
limit of 5 attempts per detected source address. It is not a shared or durable
rate limiter. A multi-instance production deployment must replace it if a
global limit is required.

Rotate both `NUXT_ADMIN_PASSWORD` and `NUXT_APP_SECRET` to invalidate existing
admin sessions and change the login password.

## Error handling

Validation is performed at each API boundary. Runtime errors are classified at
the final HTTP boundary:

- `server/utils/http-errors.ts` maps Supabase configuration, credential, and
  schema failures to explicit `SUPABASE_*` codes.
- Provider failures are normalized as `ProviderError` values with `NOT_FOUND`,
  `RATE_LIMITED`, `UNAVAILABLE`, or `MISCONFIGURED`.
- Duplicate game inserts become HTTP 409.
- Unknown UUIDs become HTTP 404 when the route can determine that the row is
  missing.

Do not catch broad errors and convert them into successful empty responses.
Return the existing error state to the UI and preserve the cause for server
diagnostics.

## UI structure

| File | Responsibility |
| --- | --- |
| `app/layouts/default.vue` | Compact ROMM-inspired site shell, Steam/Roblox/Website navigation, theme switch, and admin link |
| `app/pages/index.vue` | URL-backed dashboard overview, filters, portrait shelves, platform cards, states, and pagination |
| `app/pages/games/[id].vue` | Artwork-backed public game hero, metadata, actions, states, and SEO |
| `app/pages/admin/index.vue` | Login, preview, click statistics, IGDB, preset/custom tags, and CRUD UI using the same visual system |
| `app/components/games/GameCard.vue` | Reusable portrait artwork tile for shelves and future grids |
| `app/components/library/GameArtwork.vue` | Shared loaded/error artwork renderer with shelf/detail/thumbnail crops |
| `app/components/library/GameShelf.vue` | Accessible horizontal collection with keyboard-friendly scrolling controls |
| `app/components/library/EmptyState.vue` | Consistent no-data and no-result state |
| `app/assets/css/main.css` | Shared ROMM-inspired tokens, responsive public/admin layout, and light/dark styles |

Preset tags currently live as `presetTags` in the admin page. Move them to a
shared constant if another client or server feature needs the same list.

## Runtime state and scaling

The application has intentionally small process-local state:

- The Supabase client singleton.
- The IGDB access token cache.
- Failed admin-login attempt counters.

Game data and click totals are durable in Supabase. On a restart, the token and
failed-login counters are rebuilt automatically. Supabase remains the shared
state for every application instance.

