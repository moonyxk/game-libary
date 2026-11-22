# API reference

All endpoints return JSON unless noted otherwise. Nuxt route validation rejects
invalid values before the handler calls a service or repository.

Shared request and response shapes live in `shared/schemas/`.

## Common domain shape

```ts
interface Game {
  id: string
  platform: 'steam' | 'roblox'
  externalId: string
  title: string
  coverImageUrl: string
  sourceUrl: string
  description: string | null
  metadataSource: 'steam' | 'roblox' | 'igdb' | 'manual'
  igdbId: string | null
  tags: Array<{ id: string; name: string }>
  createdAt: string
  updatedAt: string
}

interface Website {
  id: string
  title: string
  url: string
  description: string | null
  category: string | null
  faviconUrl: string | null
  createdAt: string
  updatedAt: string
}
```

String limits, URL rules, numeric ID rules, and enum values are enforced by the
Zod schemas. Cover and source URLs must use HTTPS. Game tags allow at most 20
values of up to 40 characters each.

## Public endpoints

### `GET /api/games`

Lists games with filters and offset pagination.

| Query | Type | Default | Rules |
| --- | --- | --- | --- |
| `platform` | `steam \| roblox` | omitted | Restricts the result to one platform |
| `query` | string | omitted | Trimmed; max 120; matches title or description |
| `tag` | string | omitted | Trimmed; max 40; matched by normalized tag name |
| `sort` | `newest \| oldest \| title` | `newest` | Title sorting is ascending |
| `page` | integer | `1` | Minimum 1 |
| `limit` | integer | `24` | 1–60 |

Response:

```ts
interface PaginatedGames {
  items: Game[]
  total: number
  page: number
  limit: number
  hasMore: boolean
}
```

### `GET /api/games/:id`

Returns one `Game`. The path parameter must be a UUID. Unknown IDs return 404.

### `GET /api/tags`

Returns tags that are currently linked to at least one game:

```ts
interface TagCount {
  id: string
  name: string
  normalizedName: string
  gameCount: number
}
```

The list is sorted by display name. Counts are generated from `game_tags`, so
unlinked/orphan tag rows are not exposed.

### `GET /api/websites`

Lists curated websites with title, description, and category search plus offset
pagination. `sort` is `newest` or `title`, `page` defaults to 1, and `limit`
defaults to 60 with a maximum of 100.

```ts
interface PaginatedWebsites {
  items: Website[]
  total: number
  page: number
  limit: number
  hasMore: boolean
}
```

## Authentication endpoints

### `POST /api/auth/password`

Body:

```json
{
  "password": "the configured admin password"
}
```

The password must be 1–512 characters. A successful request seals an admin
session cookie and returns `{ "ok": true }`.

- Incorrect password: 401.
- Fifth or later failed attempt during a 10-minute process-local window: 429.
- Missing server password: 503.

### `GET /api/auth/session`

Returns:

```json
{
  "loggedIn": true,
  "isAdmin": true,
  "user": {
    "id": "password-admin",
    "name": "Admin"
  }
}
```

For an anonymous session, `loggedIn` and `isAdmin` are false and `user` is null.

### `POST /api/auth/logout`

Clears the sealed session and returns `{ "ok": true }`.

## Protected admin endpoints

Every endpoint below calls `requireAdmin`. An absent or non-admin session returns
403 before provider or database work.

### `POST /api/metadata/preview`

Body:

```json
{
  "platform": "steam",
  "reference": "730",
  "robloxIdType": "place"
}
```

`platform` is `steam` or `roblox`. `reference` is 1–2048 characters and accepts
the provider references documented in [Architecture](./ARCHITECTURE.md).
`robloxIdType` defaults to `place` and can be `place` or `universe` for numeric
Roblox input. Roblox URLs always identify a place ID.

Response:

```ts
interface MetadataPreview {
  platform: 'steam' | 'roblox'
  externalId: string
  title: string
  coverImageUrl: string
  sourceUrl: string
  description: string | null
  metadataSource: 'steam' | 'roblox' | 'igdb' | 'manual'
  igdbId: string | null
  tags: string[]
}
```

Steam and Roblox previews currently return an empty `tags` array.

### `GET /api/metadata/igdb/search`

Query `query` must be 2–120 characters. Returns up to 10 search results:

```ts
interface IgdbSearchResult {
  id: string
  title: string
  description: string | null
  sourceUrl: string | null
  coverImageUrl: string | null
  platform: null
}
```

Missing IGDB credentials or token failures are exposed as provider errors. IGDB
is an enrichment source, not an additional library platform.

### `POST /api/admin/games`

Creates a game. Body follows `createGameSchema`:

```json
{
  "platform": "steam",
  "externalId": "730",
  "title": "Counter-Strike 2",
  "coverImageUrl": "https://example.com/cover.jpg",
  "sourceUrl": "https://store.steampowered.com/app/730",
  "description": null,
  "tags": ["Multiplayer", "Friendslop"],
  "metadataSource": "steam",
  "igdbId": null
}
```

The response is 201 with the reloaded `Game`. A duplicate platform/external ID
returns 409.

### `PATCH /api/admin/games/:id`

Updates mutable game fields:

```json
{
  "title": "Updated title",
  "coverImageUrl": "https://example.com/new-cover.jpg",
  "sourceUrl": "https://store.steampowered.com/app/730",
  "description": "Updated description",
  "tags": ["Co-op"],
  "metadataSource": "igdb",
  "igdbId": "123"
}
```

`platform` and `externalId` are intentionally omitted. `metadataSource` and
`igdbId` are optional. The response is the reloaded `Game`; a missing ID returns
404.

### `DELETE /api/admin/games/:id`

Deletes the game. Cascading database foreign keys remove its `game_tags` links.
Success returns 204 with no body. A missing ID returns 404.

### Website admin endpoints

- `POST /api/admin/websites` creates a website and returns 201.
- `PATCH /api/admin/websites/:id` updates its title, URL, description, category,
  and optional custom favicon URL.
- `DELETE /api/admin/websites/:id` deletes a website.

Website and favicon URLs must use HTTPS. Website URLs are normalized before
storage and unique; duplicates return 409. Missing update/delete IDs return 404.

## Failure codes

| Condition | HTTP status | Application code |
| --- | --- | --- |
| Supabase unreachable or missing server configuration | 503 | `SUPABASE_UNAVAILABLE` |
| Supabase migration not installed | 503 | `SUPABASE_SCHEMA_REQUIRED` |
| Supabase server key rejected | 503 | `SUPABASE_CREDENTIALS_REQUIRED` |
| Provider item not found | 404 | `NOT_FOUND` |
| Provider rate limited | 429 | `RATE_LIMITED` |
| Provider unavailable | 502 | `UNAVAILABLE` |
| IGDB not configured | 503 | `MISCONFIGURED` |

`app/utils/api-error.ts` prefers Nitro's `statusText` for user-facing messages.
When adding an error status, keep the machine code in `data.code` and a safe
human-readable `statusText`.

