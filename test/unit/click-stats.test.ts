import { describe, expect, it } from 'vitest'
import type { AdminClickStat } from '../../shared/schemas/game'
import { summarizeClickStats } from '../../shared/utils/click-stats'

describe('click statistics', () => {
  it('totals clicks by platform and sorts the entries by popularity', () => {
    const entries: AdminClickStat[] = [
      { id: '1', title: 'Roblox game', platform: 'roblox', clickCount: 3 },
      { id: '2', title: 'Useful site', platform: 'website', clickCount: 8 },
      { id: '3', title: 'Steam game', platform: 'steam', clickCount: 5 },
    ]

    const result = summarizeClickStats(entries)

    expect(result.totalClicks).toBe(16)
    expect(result.byPlatform).toEqual({
      steam: 5,
      roblox: 3,
      website: 8,
    })
    expect(result.entries.map(entry => entry.id)).toEqual(['2', '3', '1'])
    expect(entries.map(entry => entry.id)).toEqual(['1', '2', '3'])
  })

  it('does not include invalid negative or unsafe counts in totals', () => {
    const result = summarizeClickStats([
      { id: '1', title: 'Negative', platform: 'steam', clickCount: -4 },
      {
        id: '2',
        title: 'Unsafe',
        platform: 'website',
        clickCount: Number.MAX_SAFE_INTEGER + 1,
      },
    ])

    expect(result.totalClicks).toBe(0)
    expect(result.byPlatform).toEqual({ steam: 0, roblox: 0, website: 0 })
    expect(result.entries.every(entry => entry.clickCount === 0)).toBe(true)
  })
})
