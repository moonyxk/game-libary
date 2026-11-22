# Troubleshooting

## `SUPABASE_UNAVAILABLE`

The API cannot read the required Supabase server configuration, resolve the
project, or reach the REST endpoint.

1. Confirm `.env` contains `SUPABASE_URL` and `SUPABASE_SECRET_KEY`.
2. Restart `pnpm dev` after changing environment variables.
3. Confirm the values point to the same Supabase project.
4. Confirm outbound HTTPS is available from the server.

Never put the secret key under `runtimeConfig.public` or in browser code.

## `SUPABASE_SCHEMA_REQUIRED`

The server connected to Supabase, but PostgREST could not find one or more
tables/functions.

Run every file in `supabase/migrations/` in filename order in **Supabase → SQL
Editor**, then retry. PostgREST may briefly retain schema-cache information
after schema changes; retry after the project reports the SQL operations as
complete. The `websites` migration must add `website` to `game_platform`; it
does not create a separate table.

## `SUPABASE_CREDENTIALS_REQUIRED`

Supabase rejected the server key. Confirm the value is the current server-only
secret key for `SUPABASE_URL`. Replace a revoked or accidentally exposed key at
the source and update both local/hosted environment settings. Do not paste the
key into an issue, commit, screenshot, or documentation.

## Admin login returns 503

`NUXT_ADMIN_PASSWORD` is absent in the runtime configuration. Add a strong
password, restart the process, and confirm the host environment uses the
`NUXT_` variable name expected by Nuxt.

## Existing admin sessions stop working

This is expected after `NUXT_APP_SECRET` changes. Log in again to obtain a
session sealed with the new secret. In production, rotate this value together
with the admin password when invalidating all admin sessions.

## Login returns 429

Five failed attempts were recorded for the detected address within 10 minutes.
Wait for the in-memory window to expire or restart the affected server process.
This state is process-local, so load-balanced instances do not share counters.

## Game preview returns 404

Check the platform and reference format:

- Steam accepts a numeric app ID or a Steam Store `/app/<id>` URL.
- Roblox accepts a place URL or numeric place/universe ID. For a numeric Roblox
  ID, select the matching place/universe input type.

Private, removed, region-restricted, or incomplete provider records can also
produce no usable public metadata. Use manual entry if appropriate.

## IGDB is configured but unavailable

Check `NUXT_IGDB_CLIENT_ID` and `NUXT_IGDB_CLIENT_SECRET`, then restart the
server. The credentials must belong to a Twitch application with access to
IGDB. Twitch OAuth is used only server-to-server; it does not provide a user
login flow in this project.

## Create returns 409

The selected `(platform, externalId)` pair already exists. Use the management
list to edit the existing row. IGDB metadata does not change the provider
identity, so it cannot be used to create a duplicate platform record. Website
entries use the hostname as their platform identity.

## Gallery loads but images are broken

The stored URL may no longer be public, use HTTP, or reject hotlinking. Verify
the value through an HTTPS browser request. Then edit the game to replace the
cover URL. Add newly supported image hosts to `nuxt.config.ts` only if the
component uses Nuxt Image optimization; the current gallery uses plain `<img>`.

## Tags do not appear as expected

- Create/update accepts at most 20 non-empty tags of 40 characters.
- Tags are compared by trimmed, whitespace-collapsed, case-insensitive name.
- The tag filter uses the normalized value.
- Public tag counts include only tags still linked through `game_tags`.

Preset tags are UI shortcuts, not a database-owned enum. Their source list is
in `app/pages/admin/index.vue`.

## Local checks fail

Use Node.js 22+ and pnpm 11, then reinstall from the committed lockfile:

```bash
pnpm install --frozen-lockfile
```

Run the failing command directly to get an unmodified stack trace. For
type/schema failures, start with `shared/schemas/game.ts`, the affected route,
and the repository mapping before changing generated `.nuxt` output.

