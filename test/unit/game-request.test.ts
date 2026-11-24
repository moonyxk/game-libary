import { describe, expect, it } from 'vitest'
import {
  createGameRequestSchema,
  rejectGameRequestSchema,
} from '../../shared/schemas/game-request'

describe('game request validation', () => {
  it('normalizes an optional request note', () => {
    const request = createGameRequestSchema.parse({
      platform: 'roblox',
      reference: '  https://www.roblox.com/games/286090429  ',
      robloxIdType: 'place',
      note: '  Good for the collection.  ',
    })

    expect(request.reference).toBe('https://www.roblox.com/games/286090429')
    expect(request.note).toBe('Good for the collection.')
  })

  it('rejects websites and oversized review notes', () => {
    expect(() => createGameRequestSchema.parse({
      platform: 'website',
      reference: 'https://example.com',
    })).toThrow()
    expect(() => rejectGameRequestSchema.parse({
      reason: 'x'.repeat(501),
    })).toThrow()
  })
})
