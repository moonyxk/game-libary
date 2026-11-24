# API reference

All endpoints return JSON unless noted otherwise. Nuxt route validation rejects
invalid values before the handler calls a service or repository.

Shared request and response shapes live in `shared/schemas/`.

## Common domain shape

```ts
interface Game {
  id: string
  platform: 'steam' | 'roblox' | 'website'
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
```

String limits, URL rules, provider ID rules, and enum values are enforced by the
Zod schemas. Cover and source URLs must use HTTPS. Steam and Roblox external IDs
are numeric; a website uses its hostname as its external ID. Game tags allow at
most 20 values of up to 40 characters each; website categories use the same tag
model.

## Public endpoints

### `GET /api/games`

Lists games with filters and offset pagination.

| Query | Type | Default | Rules |
| --- | --- | --- | --- |
| `platform` | `steam \| roblox \| website` | omitted | Restricts the result to one platform |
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
  platform: 'steam' | 'roblox' | 'website' | null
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

### `POST /api/games/:id/click`

Atomically increments the persistent click counter for one game or website.
The response is `{ "clickCount": number }`; an unknown UUID returns 404.

### `POST /api/game-requests`

Creates a public Steam or Roblox game request:

```ts
interface CreateGameRequest {
  platform: 'steam' | 'roblox'
  reference: string
  robloxIdType: 'place' | 'universe'
  note?: string | null
}
```

The reference must be a supported Steam/Roblox ID or store URL. Invalid
references return 422, existing games or pending duplicates return 409, and
more than five valid submissions from one detected address in an hour return
429.

### `GET /launch/:id`

Returns a bookmarkable launch page for a game or website. The request increments
the same persistent click counter, then:

- Steam opens `steam://rungameid/<appId>`.
- Roblox opens `roblox://placeId=<rootPlaceId>`.
- If no app protocol is handled after 1.4 seconds, the page opens the stored
  website URL.
- Websites redirect immediately to their stored URL after counting the click.

Unknown IDs return 404. The route is marked `no-store` so browser reloads and
bookmarks remain real measured clicks.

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

### `GET /api/admin/stats`

Returns private all-time click statistics for the admin:

```ts
interface AdminClickStats {
  totalClicks: number
  byPlatform: Record<'steam' | 'roblox' | 'website', number>
  entries: Array<{
    id: string
    title: string
    platform: 'steam' | 'roblox' | 'website'
    clickCount: number
  }>
}
```

Entries are sorted by click count in descending order.

### `GET /api/admin/game-requests`

Returns up to 200 game requests, newest first. Each request contains its
platform, original reference, normalized external ID, optional note, review
status, review note, timestamps, and approved game ID.

### `POST /api/admin/game-requests/:id/approve`

Approves a pending request. The server reloads provider metadata, creates the
game and updates the request in one database transaction. The response contains
the newly created `game` and `gameRequestId`.

### `POST /api/admin/game-requests/:id/reject`

Rejects a pending request. The optional body is:

```json
{ "reason": "Optional review note" }
```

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

