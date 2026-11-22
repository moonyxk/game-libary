import { describe, expect, it } from 'vitest'
import {
  normalizeTagName,
  normalizeUniqueTagNames,
  parseProviderReference,
} from '../../shared/utils/provider-reference'

describe('parseProviderReference', () => {
  it('parses Steam app URLs and numeric IDs', () => {
    expect(
      parseProviderReference(
        'steam',
        'https://store.steampowered.com/app/730/CounterStrike_2/?l=german',
      ),
    ).toEqual({ platform: 'steam', id: '730' })
    expect(parseProviderReference('steam', ' 570 ')).toEqual({
      platform: 'steam',
      id: '570',
    })
  })

  it('parses Roblox experience URLs as place IDs', () => {
    expect(
      parseProviderReference(
        'roblox',
        'https://www.roblox.com/games/123456789/My-Game',
      ),
    ).toEqual({
      platform: 'roblox',
      id: '123456789',
      robloxIdType: 'place',
    })
  })

  it('allows an explicitly selected Roblox universe ID', () => {
    expect(parseProviderReference('roblox', '987654321', 'universe')).toEqual({
      platform: 'roblox',
      id: '987654321',
      robloxIdType: 'universe',
    })
  })

  it('rejects unsupported hosts and malformed paths', () => {
    expect(() =>
      parseProviderReference('steam', 'https://example.com/app/730'),
    ).toThrow('Steam Store')
    expect(() =>
      parseProviderReference('roblox', 'https://roblox.com/profile/123'),
    ).toThrow('/games/')
  })
})

describe('normalizeTagName', () => {
  it('normalizes whitespace and casing', () => {
    expect(normalizeTagName('  Co-op   Games ')).toBe('co-op games')
  })

  it('deduplicates tags without replacing the first display casing', () => {
    expect(normalizeUniqueTagNames(['Shooter', 'Co-op  Games', 'shooter'])).toEqual([
      'Shooter',
      'Co-op Games',
    ])
  })
})
