import type {
  AdminClickStat,
  AdminClickStats,
  GamePlatform,
} from '../schemas/game'

export function summarizeClickStats(
  entries: AdminClickStat[],
): AdminClickStats {
  const byPlatform: Record<GamePlatform, number> = {
    steam: 0,
    roblox: 0,
    website: 0,
  }
  let totalClicks = 0

  const normalizedEntries = entries.map(entry => ({
    ...entry,
    clickCount: Number.isSafeInteger(entry.clickCount)
      ? Math.max(0, entry.clickCount)
      : 0,
  }))

  for (const entry of normalizedEntries) {
    const clickCount = entry.clickCount
    byPlatform[entry.platform] += clickCount
    totalClicks += clickCount
  }

  return {
    totalClicks,
    byPlatform,
    entries: normalizedEntries
      .sort((left, right) =>
        right.clickCount - left.clickCount
        || left.title.localeCompare(right.title),
      ),
  }
}
