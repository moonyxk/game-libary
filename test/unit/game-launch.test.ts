import { describe, expect, it } from 'vitest'
import {
  getGameDeepLink,
  getGameLauncherPath,
} from '../../shared/utils/game-launch'

describe('game launch links', () => {
  it('builds a Steam protocol URL from the app ID', () => {
    expect(getGameDeepLink({
      platform: 'steam',
      externalId: '730',
      sourceUrl: 'https://store.steampowered.com/app/730',
    })).toBe('steam://rungameid/730')
  })

  it('uses the Roblox root place ID instead of the stored universe ID', () => {
    expect(getGameDeepLink({
      platform: 'roblox',
      externalId: '994732206',
      sourceUrl: 'https://www.roblox.com/games/286090429/Arsenal',
    })).toBe('roblox://placeId=286090429')
  })

  it('falls back for websites and malformed Roblox URLs', () => {
    expect(getGameDeepLink({
      platform: 'website',
      externalId: 'example.com',
      sourceUrl: 'https://example.com',
    })).toBeNull()
    expect(getGameDeepLink({
      platform: 'roblox',
      externalId: '994732206',
      sourceUrl: 'https://www.roblox.com/discover',
    })).toBeNull()
  })

  it('keeps bookmark launcher URLs stable', () => {
    expect(getGameLauncherPath('example-id')).toBe('/launch/example-id')
  })
})
