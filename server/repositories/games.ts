import type {
  AdminClickStat,
  CreateGameInput,
  Game,
  GameListQuery,
  PaginatedGames,
  UpdateGameInput,
} from '../../shared/schemas/game'
import {
  normalizeTagName,
  normalizeUniqueTagNames,
} from '../../shared/utils/provider-reference'
import { summarizeClickStats } from '../../shared/utils/click-stats'
import {
  throwSupabaseError,
  useSupabase,
  type SupabaseGameRow,
} from '../database/supabase'

const gameSelect =
  '*,game_tags(tag:tags!game_tags_tag_id_fkey(id,name,normalized_name))'

function toGame(row: SupabaseGameRow): Game {
  return {
    id: row.id,
    platform: row.platform,
    externalId: row.external_id,
    title: row.title,
    coverImageUrl: row.cover_image_url,
    sourceUrl: row.source_url,
    description: row.description,
    metadataSource: row.metadata_source,
    igdbId: row.igdb_id,
    tags: (row.game_tags ?? [])
      .flatMap(({ tag }) =>
        tag
          ? [{ id: tag.id, name: tag.name, normalizedName: tag.normalized_name }]
          : [],
      )
      .sort((left, right) => left.name.localeCompare(right.name))
      .map(({ id, name }) => ({ id, name })),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function escapePostgrestPattern(value: string) {
  return value.replaceAll('\\', '\\\\').replaceAll('%', '\\%').replaceAll(',', '\\,')
}

function toSupabasePayload(
  input: CreateGameInput | UpdateGameInput,
) {
  return {
    title: input.title,
    cover_image_url: input.coverImageUrl,
    source_url: input.sourceUrl,
    description: input.description || null,
    metadata_source: input.metadataSource || null,
    igdb_id: input.igdbId || null,
    tags: normalizeUniqueTagNames(input.tags),
  }
}

async function gameIdsForTag(tagName: string) {
  const { data: tag, error: tagError } = await useSupabase()
    .from('tags')
    .select('id')
    .eq('normalized_name', normalizeTagName(tagName))
    .maybeSingle()

  if (tagError) {
    throwSupabaseError(tagError)
  }
  if (!tag) {
    return []
  }

  const { data: links, error: linksError } = await useSupabase()
    .from('game_tags')
    .select('game_id')
    .eq('tag_id', tag.id)

  if (linksError) {
    throwSupabaseError(linksError)
  }

  return links?.map((link) => link.game_id as string) ?? []
}

export async function listGames(
  query: GameListQuery,
): Promise<PaginatedGames> {
  let request = useSupabase().from('games').select(gameSelect, {
    count: 'exact',
  })

  if (query.platform) {
    request = request.eq('platform', query.platform)
  }

  if (query.query) {
    const pattern = `%${escapePostgrestPattern(query.query)}%`
    request = request.or(
      `title.ilike.${pattern},description.ilike.${pattern}`,
    )
  }

  if (query.tag) {
    const gameIds = await gameIdsForTag(query.tag)
    if (gameIds.length === 0) {
      return {
        items: [],
        total: 0,
        platform: query.platform ?? null,
        page: query.page,
        limit: query.limit,
        hasMore: false,
      }
    }
    request = request.in('id', gameIds)
  }

  const ascending = query.sort === 'oldest' || query.sort === 'title'
  const orderColumn = query.sort === 'title' ? 'title' : 'created_at'
  const offset = (query.page - 1) * query.limit
  const { data, error, count } = await request
    .order(orderColumn, { ascending })
    .range(offset, offset + query.limit - 1)

  if (error) {
    throwSupabaseError(error)
  }

  const total = count ?? 0
  return {
    items: ((data ?? []) as SupabaseGameRow[]).map(toGame),
    total,
    platform: query.platform ?? null,
    page: query.page,
    limit: query.limit,
    hasMore: offset + (data?.length ?? 0) < total,
  }
}

export async function listTags() {
  const { data, error } = await useSupabase()
    .from('game_tags')
    .select('tag:tags(id,name,normalized_name)')

  if (error) {
    throwSupabaseError(error)
  }

  const counts = new Map<
    string,
    { id: string; name: string; normalizedName: string; gameCount: number }
  >()

  for (const link of data ?? []) {
    const tag = Array.isArray(link.tag) ? link.tag[0] : link.tag
    if (!tag) {
      continue
    }

    const current = counts.get(tag.id) ?? {
      id: tag.id,
      name: tag.name,
      normalizedName: tag.normalized_name,
      gameCount: 0,
    }
    current.gameCount += 1
    counts.set(tag.id, current)
  }

  return [...counts.values()].sort((left, right) =>
    left.name.localeCompare(right.name),
  )
}

export async function getGame(id: string) {
  const { data, error } = await useSupabase()
    .from('games')
    .select(gameSelect)
    .eq('id', id)
    .maybeSingle()

  if (error) {
    throwSupabaseError(error)
  }

  return data ? toGame(data as SupabaseGameRow) : null
}

export async function createGame(input: CreateGameInput) {
  const { data, error } = await useSupabase().rpc('create_game_with_tags', {
    p_game: {
      ...toSupabasePayload(input),
      platform: input.platform,
      external_id: input.externalId,
    },
  })

  if (error) {
    throwSupabaseError(error)
  }
  if (typeof data !== 'string') {
    throw new Error('Supabase did not return the created game ID.')
  }

  const game = await getGame(data)
  if (!game) {
    throw new Error('The created game could not be reloaded.')
  }
  return game
}

export async function updateGame(id: string, input: UpdateGameInput) {
  const { data, error } = await useSupabase().rpc('update_game_with_tags', {
    p_game_id: id,
    p_game: toSupabasePayload(input),
  })

  if (error) {
    throwSupabaseError(error)
  }
  if (data === null) {
    return null
  }

  return getGame(id)
}

export async function deleteGame(id: string) {
  const { data, error } = await useSupabase()
    .from('games')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle()

  if (error) {
    throwSupabaseError(error)
  }

  return data?.id ?? null
}

export async function incrementGameClickCount(id: string) {
  const { data, error } = await useSupabase().rpc(
    'increment_game_click_count',
    { p_game_id: id },
  )

  if (error) {
    throwSupabaseError(error)
  }

  const clickCount = typeof data === 'number' || typeof data === 'string'
    ? Number(data)
    : Number.NaN
  if (!Number.isSafeInteger(clickCount)) {
    return null
  }

  return clickCount
}

export async function getAdminClickStats() {
  const { data, error } = await useSupabase()
    .from('games')
    .select('id,title,platform,click_count')

  if (error) {
    throwSupabaseError(error)
  }

  const entries = (data ?? []).map((row): AdminClickStat => ({
    id: row.id,
    title: row.title,
    platform: row.platform as AdminClickStat['platform'],
    clickCount: Number(row.click_count) || 0,
  }))

  return summarizeClickStats(entries)
}
