import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { closeDatabase, useDatabase } from '../../server/database/client'
import { games } from '../../server/database/schema'
import {
  createGame,
  deleteGame,
  getGame,
  listGames,
  listTags,
  updateGame,
} from '../../server/repositories/games'

const runIntegrationTests =
  process.env.CI === 'true' && Boolean(process.env.NUXT_DATABASE_URL)

describe.skipIf(!runIntegrationTests)('games repository', () => {
  beforeAll(async () => {
    await useDatabase().delete(games)
  })

  afterAll(async () => {
    await useDatabase().delete(games)
    await closeDatabase()
  })

  it('creates, filters, updates, tags, and deletes a game', async () => {
    const created = await createGame({
      platform: 'steam',
      externalId: '730',
      title: 'Counter-Strike 2',
      coverImageUrl: 'https://shared.fastly.steamstatic.com/app.jpg',
      sourceUrl: 'https://store.steampowered.com/app/730',
      description: 'A tactical shooter.',
      tags: ['Shooter', 'Multiplayer', 'shooter'],
      metadataSource: 'steam',
      igdbId: null,
    })

    expect(created.tags.map((tag) => tag.name)).toEqual([
      'Multiplayer',
      'Shooter',
    ])

    const filtered = await listGames({
      platform: 'steam',
      query: 'Counter',
      tag: 'shooter',
      sort: 'title',
      page: 1,
      limit: 10,
    })
    expect(filtered.items.map((game) => game.id)).toEqual([created.id])

    const updated = await updateGame(created.id, {
      title: 'Counter-Strike 2 Updated',
      coverImageUrl: created.coverImageUrl,
      sourceUrl: created.sourceUrl,
      description: null,
      tags: ['Competitive'],
      metadataSource: 'steam',
      igdbId: '1',
    })
    expect(updated?.description).toBeNull()
    expect(updated?.tags.map((tag) => tag.name)).toEqual(['Competitive'])

    expect((await listTags()).map((tag) => tag.name)).toEqual(['Competitive'])
    expect((await getGame(created.id))?.title).toBe('Counter-Strike 2 Updated')
    expect(await deleteGame(created.id)).toBe(created.id)
    expect(await getGame(created.id)).toBeNull()
  })
})
