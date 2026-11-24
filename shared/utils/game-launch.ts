import type { Game } from '../schemas/game'

type LaunchableGame = Pick<
  Game,
  'platform' | 'externalId' | 'sourceUrl'
>

export function getGameLauncherPath(gameId: string) {
  return `/launch/${gameId}`
}

export function getGameDeepLink(game: LaunchableGame) {
  if (game.platform === 'steam') {
    return `steam://rungameid/${game.externalId}`
  }

  if (game.platform === 'roblox') {
    try {
      const sourcePath = new URL(game.sourceUrl).pathname
      const placeId = sourcePath.match(/^\/games\/(\d+)/)?.[1]
      if (placeId) {
        return `roblox://placeId=${placeId}`
      }
    } catch {
      return null
    }
  }

  return null
}
