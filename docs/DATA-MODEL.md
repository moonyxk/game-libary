# Data model

Supabase/PostgreSQL is the only durable data store. The ordered files in
`supabase/migrations/` are the schema source of truth. The application does not
generate or apply migrations at startup.

## Object model

```mermaid
erDiagram
  GAMES ||--o{ GAME_TAGS : has
  TAGS ||--o{ GAME_TAGS : labels

  GAMES {
    uuid id PK
    game_platform platform
    varchar external_id
    varchar title
    text cover_image_url
    text source_url
    text description
    metadata_source metadata_source
    varchar igdb_id
    bigint click_count
    timestamptz created_at
    timestamptz updated_at
  }

  TAGS {
    uuid id PK
    varchar name
    varchar normalized_name UK
  }

  GAME_TAGS {
    uuid game_id PK,FK
    uuid tag_id PK,FK
  }

  GAMES ||--o{ GAME_REQUESTS : approves

  GAME_REQUESTS {
    uuid id PK
    game_platform platform
    text reference
    varchar external_id
    text roblox_id_type
    text note
    text status
    text review_note
    uuid approved_game_id FK
    timestamptz created_at
    timestamptz reviewed_at
  }

```

## Enums

`game_platform` is limited to:

- `steam`
- `roblox`
- `website`

`metadata_source` is limited to:

- `steam`
- `roblox`
- `igdb`
- `manual`

Changing the API schema without updating the corresponding SQL enum will cause
PostgreSQL/RPC failures.

## Games

`games` stores one library entry.

- `id` is a generated UUID.
- `(platform, external_id)` is unique, so the same provider item cannot be
  added twice for one platform.
- `external_id` is numeric at the application layer. The PostgreSQL column is a
  string to preserve provider IDs without integer overflow assumptions.
- `cover_image_url` and `source_url` are required.
- `description` and `igdb_id` are nullable.
- `click_count` stores the persistent all-time click total and cannot be
  negative.
- `created_at` is the insertion time.
- `updated_at` is changed by the update RPC.

The API returns camelCase properties and ISO timestamp strings. The repository
converts snake_case database rows through `toGame`.

## Tags

`tags` has both `name` (first-seen display spelling) and `normalized_name`
(deduplicated lookup key).

The shared application helper collapses whitespace and lowercases with the
English locale. The SQL RPC uses `lower(regexp_replace(..., '\s+', ' ', 'g'))`
for the persisted lookup key.

Tags are deduplicated case-insensitively at the API/repository boundary while
preserving the first entered display capitalization. `game_tags` prevents the
same tag row from being linked to the same game twice.

Removing a game deletes its join rows. It does not delete now-unused `tags`
rows. Public tag listing is intentionally based on `game_tags`, so unused tags

## Game requests

`game_requests` stores public Steam/Roblox suggestions. A partial unique index
allows only one pending request per platform and external ID. Approved and
rejected requests remain as review history.

The `approve_game_request(uuid, jsonb)` function locks the pending request,
calls the existing atomic game/tag creation function, and marks the request as
approved in the same transaction. Stale double approvals are rolled back rather
than creating duplicate games. Public tag listing is intentionally based on `game_tags`, so unused tags
do not appear.

## Indexes

The migration creates:

- A unique index on `games(platform, external_id)`.
- A platform/creation-time index for platform + newest/oldest browsing.
- A title index for title lookups/order.
- The database-provided primary-key and normalized-tag uniqueness indexes.
- A click-count index supports popularity-oriented admin queries.

Text search currently uses PostgREST `ilike` over `title` and `description`.
At larger data volumes, evaluate a trigram or full-text strategy rather than
assuming the existing B-tree indexes accelerate substring search.

## Atomic write functions

Create and update write a game plus all of its tag links as one transaction.

### `create_game_with_tags(jsonb)`

1. Inserts the `games` row.
2. Upserts each normalized tag.
3. Inserts each `game_tags` link.
4. Returns the created UUID.

### `update_game_with_tags(uuid, jsonb)`

1. Updates mutable game fields and `updated_at`.
2. Returns `null` if the game does not exist.
3. Deletes all existing links for that game.
4. Recreates the submitted normalized tags and links.
5. Returns the updated UUID.

Both functions are `security definer` and execute with an explicit
`search_path = public`. Public execution is revoked and execution is granted
only to `service_role`, matching the server-only key used by the application.

### `increment_game_click_count(uuid)`

Atomically increments and returns one entry's counter. The function is also
`security definer`, exposes no direct table access, and can only be executed by
the service role.

## Row-level security

RLS is enabled on `games`, `tags`, and `game_tags`, but no public policies are
defined. Direct anonymous or publishable-key access is therefore denied by
default. The Nitro server uses the service-role-capable secret key and bypasses
RLS only inside the trusted server boundary.

Never move this database client into Vue/client code. If a future feature uses
client-side Supabase, create narrow RLS policies and use only the publishable
key.

## Schema deployment

Run every migration in filename order once in the target project's Supabase SQL
Editor:

- `supabase/migrations/20261122000000_initial.sql`
- `supabase/migrations/20261122010000_websites.sql` (adds `website` to the
  existing `game_platform` enum)
- `supabase/migrations/20261124000000_click_stats.sql` (adds click counters and
  the atomic increment function)
- `supabase/migrations/20261124020000_game_requests.sql` (adds game requests and
  transactional approval)

The migration uses idempotent enum/table/index/function statements where
appropriate. It is not a substitute for a future ordered migration framework:
after this initial deployment, add new migration files rather than silently
editing already-applied production SQL.

See [Local and deployment setup](./DEPLOYMENT.md) for the complete setup flow.

