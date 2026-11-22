import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  inArray,
  or,
  type SQL,
} from 'drizzle-orm'
import type {
  CreateGameInput,
  Game,
  GameListQuery,
  PaginatedGames,
  UpdateGameInput,
} from '../../shared/schemas/game'
import { normalizeTagName } from '../../shared/utils/provider-reference'
import { useDatabase } from '../database/client'
import { games, gameTags, tags } from '../database/schema'

function cleanTags(values: string[]) {
  return [...new Map(
    values.map((value) => {
      const name = value.trim().replace(/\s+/g, ' ')
      return [normalizeTagName(name), name]
    }),
  ).values()]
}

function toGame(
  row: typeof games.$inferSelect,
  gameTagRows: Array<{ id: string; name: string }>,
): Game {
  return {
    id: row.id,
    platform: row.platform,
    externalId: row.externalId,
    title: row.title,
    coverImageUrl: row.coverImageUrl,
    sourceUrl: row.sourceUrl,
    description: row.description,
    metadataSource: row.metadataSource,
    igdbId: row.igdbId,
    tags: gameTagRows.map(({ id, name }) => ({ id, name })),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

async function loadGameTags(gameIds: string[]) {
  if (gameIds.length === 0) {
    return new Map<string, Array<{ id: string; name: string }>>()
  }

  const rows = await useDatabase()
    .select({
      gameId: gameTags.gameId,
      id: tags.id,
      name: tags.name,
    })
    .from(gameTags)
    .innerJoin(tags, eq(gameTags.tagId, tags.id))
    .where(inArray(gameTags.gameId, gameIds))
    .orderBy(asc(tags.name))

  const result = new Map<string, Array<{ id: string; name: string }>>()
  for (const row of rows) {
    const values = result.get(row.gameId) ?? []
    values.push({ id: row.id, name: row.name })
    result.set(row.gameId, values)
  }

  return result
}

async function saveTags(
  transaction: Parameters<Parameters<ReturnType<typeof useDatabase>['transaction']>[0]>[0],
  gameId: string,
  tagNames: string[],
): Promise<Array<{ id: string; name: string }>> {
  const uniqueTagNames = cleanTags(tagNames)
  await transaction.delete(gameTags).where(eq(gameTags.gameId, gameId))

  if (uniqueTagNames.length === 0) {
    return []
  }

  await transaction
    .insert(tags)
    .values(
      uniqueTagNames.map((name) => ({
        name,
        normalizedName: normalizeTagName(name),
      })),
    )
    .onConflictDoNothing({ target: tags.normalizedName })

  const savedTags = await transaction
    .select({ id: tags.id, name: tags.name })
    .from(tags)
    .where(
      inArray(
        tags.normalizedName,
        uniqueTagNames.map(normalizeTagName),
      ),
    )

  await transaction.insert(gameTags).values(
    savedTags.map(({ id }) => ({
      gameId,
      tagId: id,
    })),
  )

  return savedTags
}

export async function listGames(
  query: GameListQuery,
): Promise<PaginatedGames> {
  const filters: SQL[] = []

  if (query.platform) {
    filters.push(eq(games.platform, query.platform))
  }

  if (query.query) {
    const pattern = `%${query.query.replaceAll('%', '\\%').replaceAll('_', '\\_')}%`
    filters.push(
      or(
        ilike(games.title, pattern),
        ilike(games.description, pattern),
      ) as SQL,
    )
  }

  if (query.tag) {
    const taggedGames = useDatabase()
      .select({ id: gameTags.gameId })
      .from(gameTags)
      .innerJoin(tags, eq(gameTags.tagId, tags.id))
      .where(eq(tags.normalizedName, normalizeTagName(query.tag)))
    filters.push(inArray(games.id, taggedGames))
  }

  const where = filters.length > 0 ? and(...filters) : undefined
  const offset = (query.page - 1) * query.limit
  const order =
    query.sort === 'title'
      ? asc(games.title)
      : query.sort === 'oldest'
        ? asc(games.createdAt)
        : desc(games.createdAt)

  const [rows, totalRows] = await Promise.all([
    useDatabase()
      .select()
      .from(games)
      .where(where)
      .orderBy(order)
      .limit(query.limit)
      .offset(offset),
    useDatabase()
      .select({ value: count() })
      .from(games)
      .where(where),
  ])

  const tagsByGame = await loadGameTags(rows.map((row) => row.id))
  return {
    items: rows.map((row) => toGame(row, tagsByGame.get(row.id) ?? [])),
    total: totalRows[0]?.value ?? 0,
    page: query.page,
    limit: query.limit,
    hasMore: offset + rows.length < (totalRows[0]?.value ?? 0),
  }
}

export async function listTags() {
  return useDatabase()
    .select({
      id: tags.id,
      name: tags.name,
      normalizedName: tags.normalizedName,
      gameCount: count(gameTags.gameId),
    })
    .from(tags)
    .innerJoin(gameTags, eq(tags.id, gameTags.tagId))
    .groupBy(tags.id, tags.name, tags.normalizedName)
    .orderBy(asc(tags.name))
}

export async function getGame(id: string) {
  const [row] = await useDatabase()
    .select()
    .from(games)
    .where(eq(games.id, id))
    .limit(1)

  if (!row) {
    return null
  }

  const tagsByGame = await loadGameTags([row.id])
  return toGame(row, tagsByGame.get(row.id) ?? [])
}

export async function createGame(input: CreateGameInput) {
  return useDatabase().transaction(async (transaction) => {
    const [row] = await transaction
      .insert(games)
      .values({
        platform: input.platform,
        externalId: input.externalId,
        title: input.title,
        coverImageUrl: input.coverImageUrl,
        sourceUrl: input.sourceUrl,
        description: input.description || null,
        metadataSource: input.metadataSource,
        igdbId: input.igdbId || null,
      })
      .returning()

    if (!row) {
      throw new Error('The database did not return the created game.')
    }

    const savedTags = await saveTags(transaction, row.id, input.tags)
    return toGame(row, savedTags)
  })
}

export async function updateGame(id: string, input: UpdateGameInput) {
  return useDatabase().transaction(async (transaction) => {
    const [row] = await transaction
      .update(games)
      .set({
        title: input.title,
        coverImageUrl: input.coverImageUrl,
        sourceUrl: input.sourceUrl,
        description: input.description || null,
        metadataSource: input.metadataSource,
        igdbId: input.igdbId || null,
        updatedAt: new Date(),
      })
      .where(eq(games.id, id))
      .returning()

    if (!row) {
      return null
    }

    const savedTags = await saveTags(transaction, row.id, input.tags)
    return toGame(row, savedTags)
  })
}

export async function deleteGame(id: string) {
  const [deleted] = await useDatabase()
    .delete(games)
    .where(eq(games.id, id))
    .returning({ id: games.id })

  return deleted?.id ?? null
}
